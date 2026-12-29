import { createClient } from "npm:@supabase/supabase-js@2";

const headers={
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Content-Type":"application/json",
  "Cache-Control":"no-store"
};
const reply=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers});
async function readJsonLimited(req:Request,maximumBytes:number){
  if(!req.body)throw new Error("Request body is required");
  const reader=req.body.getReader(),chunks:Uint8Array[]=[];
  let total=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    total+=value.byteLength;
    if(total>maximumBytes){await reader.cancel();throw new Error("Request body too large");}
    chunks.push(value);
  }
  const bytes=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return JSON.parse(new TextDecoder().decode(bytes));
}
async function sha256(value:string){
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
}
Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers});
  if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
  if(Number(req.headers.get("content-length")||0)>2000)return reply(413,{error:"Request too large"});
  const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")||"").split(",")[0].trim();
  if(!ip)return reply(503,{error:"Status lookup is temporarily unavailable"});
  try{
    const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
    const secret=keys.default,url=Deno.env.get("SUPABASE_URL");
    if(!url||!secret)throw new Error("Service is not configured");
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    const ipHash=await sha256(ip+":"+secret);
    const {data:allowed,error:rateError}=await admin.rpc("consume_api_rate_limit",{
      p_scope:"complaint-lookup",p_ip_hash:ipHash,p_window_seconds:900,p_maximum:10
    });
    if(rateError)throw rateError;
    if(!allowed)return reply(429,{error:"Too many lookup attempts. Please try again in 15 minutes."});
    let body;
    try{body=await readJsonLimited(req,2000);}
    catch(error){
      if(error instanceof Error&&error.message==="Request body too large")return reply(413,{error:"Request too large"});
      return reply(400,{error:"Invalid JSON body"});
    }
    const reference=typeof body?.reference_code==="string"?body.reference_code.trim().toUpperCase():"";
    if(!/^MM-[A-F0-9]{10,16}$/.test(reference))return reply(404,{found:false,error:"No report was found for that reference."});
    const {data,error}=await admin.from("complaints")
      .select("reference_code,status,created_at,updated_at")
      .eq("reference_code",reference).maybeSingle();
    if(error)throw error;
    if(!data)return reply(404,{found:false,error:"No report was found for that reference."});
    return reply(200,{
      found:true,
      reference_code:data.reference_code,
      status:data.status,
      received_at:data.created_at,
      status_updated_at:data.updated_at
    });
  }catch(error){
    console.error("complaint-status error",error);
    return reply(503,{error:"Status lookup is temporarily unavailable. Please try again later."});
  }
});
