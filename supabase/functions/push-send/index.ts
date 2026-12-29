import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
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
const getAdmin=()=>{
 const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
 if(!keys.default||!Deno.env.get("SUPABASE_URL"))throw new Error("Push service is not configured");
 return createClient(Deno.env.get("SUPABASE_URL")!,keys.default,{auth:{persistSession:false,autoRefreshToken:false}});
};
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 const auth=(req.headers.get("authorization")||"").match(/^Bearer\s+(.+)$/i)?.[1];
 if(!auth)return reply(401,{error:"Administrator sign-in required"});
 try{
  const admin=getAdmin();
  const {data:{user},error:userError}=await admin.auth.getUser(auth);
  if(userError||!user||user.app_metadata?.role!=="admin")return reply(403,{error:"Administrator access required"});
  let body;
  try{body=await readJsonLimited(req,8000);}
  catch(error){
   if(error instanceof Error&&error.message==="Request body too large")return reply(413,{error:"Request too large"});
   return reply(400,{error:"Invalid JSON body"});
  }
  const title=typeof body?.title==="string"?body.title.trim():"";
  const message=typeof body?.body==="string"?body.body.trim():"";
  const titleTa=typeof body?.title_ta==="string"?body.title_ta.trim():"";
  const messageTa=typeof body?.body_ta==="string"?body.body_ta.trim():"";
  const topic=typeof body?.topic==="string"?body.topic:"alerts";
  const path=typeof body?.url==="string"?body.url:"/";
  if(!title||title.length>100||titleTa.length>100||!message||message.length>240||messageTa.length>240||!["news","events","bus","alerts"].includes(topic)||!path.startsWith("/")||path.startsWith("//")||path.includes("\\"))return reply(400,{error:"Invalid notification title, message, category or link"});
  const {data:vapid,error:vapidError}=await admin.from("push_vapid_keys").select("public_key,private_key,subject").eq("id",1).single();
  if(vapidError||!vapid)return reply(503,{error:"Push keys are not initialised. Enable notifications from the public website first."});
  webpush.setVapidDetails(vapid.subject,vapid.public_key,vapid.private_key);
  const {data:subscriptions,error:subError}=await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth,language").eq("is_active",true).contains("topics",[topic]).limit(5000);
  if(subError)return reply(500,{error:"Could not load notification recipients"});
  let sent=0,failed=0,expired=0;
  for(const item of subscriptions||[]){
   const tamil=item.language==="ta";
   const payload=JSON.stringify({title:tamil?(titleTa||title):title,body:tamil?(messageTa||message):message,url:path,tag:"maramadakki-"+topic,icon:"/icons/maramadakki-icon.svg",badge:"/icons/maramadakki-icon.svg"});
   try{
    await webpush.sendNotification({endpoint:item.endpoint,keys:{p256dh:item.p256dh,auth:item.auth}},payload,{TTL:3600});
    sent++;
    await admin.from("push_subscriptions").update({last_success_at:new Date().toISOString()}).eq("id",item.id);
   }catch(error){
    failed++;
    const code=Number((error as any)?.statusCode||0);
    if(code===404||code===410){expired++;await admin.from("push_subscriptions").update({is_active:false,updated_at:new Date().toISOString()}).eq("id",item.id);}
   }
  }
  return reply(200,{ok:true,sent,failed,expired,recipients:(subscriptions||[]).length});
 }catch(error){console.error("push-send error",error);return reply(503,{error:"Could not send notifications"});}
});
