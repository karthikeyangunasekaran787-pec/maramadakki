import { createClient } from "npm:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
function reply(status:number, body:Record<string,unknown>) {
  return new Response(JSON.stringify(body), {status, headers});
}
async function readJsonLimited(req:Request,maximumBytes:number){
 const reader=req.body?.getReader();
 if(!reader)throw new Error("Request body is required");
 const chunks:Uint8Array[]=[];let total=0;
 while(true){
  const {done,value}=await reader.read();if(done)break;
  total+=value.byteLength;
  if(total>maximumBytes){await reader.cancel();throw new Error("Request body too large");}
  chunks.push(value);
 }
 const bytes=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return JSON.parse(new TextDecoder().decode(bytes));
}
async function sha256(value:string) {
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
}
function clean(value:unknown,max:number,required=false) {
  if(typeof value!=="string") return required ? null : "";
  const result=value.trim();
  return result.length>max || (required && !result) ? null : result;
}
Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS") return new Response("ok",{headers});
  if(req.method!=="POST") return reply(405,{error:"Method not allowed"});
  let data:Record<string,unknown>;
  try { data=await readJsonLimited(req,12000); }
  catch(error) {
    if(error instanceof Error&&error.message==="Request body too large")return reply(413,{error:"Request too large"});
    return reply(400,{error:"Invalid JSON"});
  }
  if(data.website) return reply(200,{accepted:true});
  const category=clean(data.category,80,true);
  const subject=clean(data.subject,140,true);
  const description=clean(data.description,3000,true);
  const location=clean(data.location_text,240);
  const contactName=clean(data.contact_name,100);
  const contactPhone=clean(data.contact_phone,30);
  if(!category||!subject||!description||location===null||contactName===null||contactPhone===null) return reply(400,{error:"Please check the required fields and maximum lengths"});
  if(contactPhone && !/^[+()0-9 -]{7,30}$/.test(contactPhone)) return reply(400,{error:"Invalid phone number"});
  const allowed=["Roads and streetlights","Water and drainage","Waste management","Public transport","Public facilities","Other"];
  if(!allowed.includes(category)) return reply(400,{error:"Invalid category"});
  const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
  const secret=keys.default;
  const url=Deno.env.get("SUPABASE_URL");
  if(!url||!secret) return reply(503,{error:"Complaint service is not configured"});
  const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")||"").split(",")[0].trim();
  if(!ip) return reply(503,{error:"Could not determine a safe submission rate-limit identity"});
  const ipHash=await sha256(ip+":"+secret);
  const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:rateAllowed,error:rateError}=await admin.rpc("consume_api_rate_limit",{p_scope:"complaint-submit",p_ip_hash:ipHash,p_window_seconds:900,p_maximum:3});
  if(rateError) return reply(503,{error:"Could not validate submission limit"});
  if(!rateAllowed) return reply(429,{error:"Submission limit reached. Please try again later."});
  const reference="MM-"+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
  const {data:created,error:insertError}=await admin.from("complaints").insert({
    reference_code:reference,category,subject,description,location_text:location||null,
    contact_name:contactName||null,contact_phone:contactPhone||null,status:"received"
  }).select("reference_code").single();
  if(insertError) return reply(500,{error:"Could not save the report"});
  await admin.from("api_rate_limit_events").delete().lt("created_at",new Date(Date.now()-24*60*60*1000).toISOString());
  return reply(201,{accepted:true,reference_code:created.reference_code});
});
