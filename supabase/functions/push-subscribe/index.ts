import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Content-Type":"application/json"};
const reply=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers:cors});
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
const b64url=(bytes:Uint8Array)=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const fromB64url=(value:string)=>Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-value.length%4)%4)),c=>c.charCodeAt(0));
async function sha(value:string){const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return b64url(new Uint8Array(d));}
function getAdmin(){
 const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
 const key=keys.default,url=Deno.env.get("SUPABASE_URL");
 if(!key||!url)throw new Error("Push service is not configured");
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
async function getVapid(admin:any){
 const {data,error}=await admin.from("push_vapid_keys").select("public_key,private_key,subject").eq("id",1).maybeSingle();
 if(error)throw error;
 if(data)return data;
 const pair=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
 const jwk=await crypto.subtle.exportKey("jwk",pair.privateKey);
 const x=fromB64url(jwk.x!),y=fromB64url(jwk.y!);
 const publicKey=b64url(new Uint8Array([4,...x,...y]));
 const privateKey=jwk.d!;
 const record={id:1,public_key:publicKey,private_key:privateKey,subject:"mailto:notifications@maramadakki.org"};
 const {error:insertError}=await admin.from("push_vapid_keys").upsert(record,{onConflict:"id",ignoreDuplicates:true});
 if(insertError)throw insertError;
 const {data:stored,error:readError}=await admin.from("push_vapid_keys").select("public_key,private_key,subject").eq("id",1).single();
 if(readError||!stored)throw readError||new Error("Could not initialise push keys");
 return stored;
}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 try{
  const admin=getAdmin();
  const vapid=await getVapid(admin);
  if(req.method==="GET")return reply(200,{publicKey:vapid.public_key,enabled:true});
  if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
  const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")||"").split(",")[0].trim();
  if(!ip)return reply(503,{error:"Could not determine safe rate-limit identity"});
  const ipHash=await sha(ip+":"+vapid.private_key);
  const {count,error:countError}=await admin.from("push_subscription_attempts").select("id",{count:"exact",head:true}).eq("ip_hash",ipHash).gte("created_at",new Date(Date.now()-60*60*1000).toISOString());
  if(countError)return reply(503,{error:"Subscription service temporarily unavailable"});
  if((count||0)>=10)return reply(429,{error:"Too many notification setting changes. Try again later."});
  const {error:attemptError}=await admin.from("push_subscription_attempts").insert({ip_hash:ipHash});
  if(attemptError)return reply(503,{error:"Could not record subscription request"});
  let body;
  try{body=await readJsonLimited(req,6000);}
  catch(error){
   if(error instanceof Error&&error.message==="Request body too large")return reply(413,{error:"Request too large"});
   return reply(400,{error:"Invalid JSON body"});
  }
  if(!body||typeof body!=="object")return reply(400,{error:"Invalid request"});
  const endpoint=typeof body.endpoint==="string"?body.endpoint:"";
  if(!endpoint||endpoint.length>2048||!endpoint.startsWith("https://"))return reply(400,{error:"Invalid push endpoint"});
  if(body.action==="unsubscribe"){
    const {error}=await admin.from("push_subscriptions").update({is_active:false,updated_at:new Date().toISOString()}).eq("endpoint",endpoint);
    if(error)return reply(500,{error:"Could not disable notifications"});
    return reply(200,{ok:true});
  }
  const p256dh=body.keys?.p256dh,auth=body.keys?.auth;
  if(typeof p256dh!=="string"||typeof auth!=="string"||p256dh.length>200||auth.length>100)return reply(400,{error:"Invalid browser subscription keys"});
  const allowedTopics=["news","events","bus","alerts"];
  const requested=Array.isArray(body.topics)?body.topics.filter((topic:unknown)=>typeof topic==="string"&&allowedTopics.includes(topic as string)):allowedTopics;
  if(!requested.length)return reply(400,{error:"Choose at least one notification category"});
  const topics=requested;
  const {error}=await admin.from("push_subscriptions").upsert({endpoint,p256dh,auth,user_agent:String(req.headers.get("user-agent")||"").slice(0,300),language:body.language==="ta"?"ta":"en",topics,is_active:true,updated_at:new Date().toISOString()},{onConflict:"endpoint"});
  if(error)return reply(500,{error:"Could not save notification subscription"});
  return reply(200,{ok:true});
 }catch(error){console.error("push-subscribe error",error);return reply(503,{error:"Notification service is not ready"});}
});
