import { createClient } from "npm:@supabase/supabase-js@2";
const corsHeaders = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
function reply(status:number, body:Record<string,unknown>){return new Response(JSON.stringify(body),{status,headers:corsHeaders});}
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
async function sha256Hex(value:string){const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return Array.from(new Uint8Array(digest),(b)=>b.toString(16).padStart(2,"0")).join("");}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 const match=(req.headers.get("authorization")||"").match(/^Bearer\s+([a-f0-9]{64})$/i);
 if(!match)return reply(401,{error:"A valid device token is required"});
 if(Number(req.headers.get("content-length")||0)>4096)return reply(413,{error:"Request too large"});
 let payload:Record<string,unknown>;try{payload=await readJsonLimited(req,4096);}catch(error){
  if(error instanceof Error&&error.message==="Request body too large")return reply(413,{error:"Request too large"});
  return reply(400,{error:"Invalid JSON body"});
 }
 const tripId=typeof payload.trip_id==="string"?payload.trip_id:"";
 const latitude=Number(payload.latitude),longitude=Number(payload.longitude);
 const speed=payload.speed_kmh==null?null:Number(payload.speed_kmh);
 const recordedAt=typeof payload.recorded_at==="string"?new Date(payload.recorded_at):new Date(NaN);
 if(!/^[0-9a-f-]{36}$/i.test(tripId)||!Number.isFinite(latitude)||latitude < -90||latitude > 90||!Number.isFinite(longitude)||longitude < -180||longitude > 180||(speed!==null&&(!Number.isFinite(speed)||speed<0||speed>180))||!Number.isFinite(recordedAt.getTime()))return reply(400,{error:"Invalid trip, coordinates, speed, or timestamp"});
 const age=Date.now()-recordedAt.getTime();if(age < -60000||age>600000)return reply(422,{error:"GPS timestamp outside accepted 10-minute window"});
 const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");const secretKey=keys.default;const url=Deno.env.get("SUPABASE_URL");
 if(!url||!secretKey)return reply(503,{error:"GPS service is not configured"});
 const admin=createClient(url,secretKey,{auth:{persistSession:false,autoRefreshToken:false}});
 const hash=await sha256Hex(match[1]);
 const {data:device,error:deviceError}=await admin.from("gps_devices").select("id,bus_id").eq("token_hash",hash).eq("is_active",true).maybeSingle();
 if(deviceError||!device)return reply(401,{error:"Device is not authorised"});
 const {data:trip,error:tripError}=await admin.from("trips").select("id,bus_id,status").eq("id",tripId).maybeSingle();
 if(tripError||!trip||trip.bus_id!==device.bus_id||trip.status!=="running")return reply(403,{error:"Trip is not active for this device's bus"});
 const {data:latest,error:latestError}=await admin.from("vehicle_positions").select("recorded_at,received_at").eq("trip_id",tripId).order("recorded_at",{ascending:false}).limit(1).maybeSingle();
 if(latestError)return reply(503,{error:"Could not verify latest GPS position"});
 if(latest&&recordedAt.getTime()<=new Date(latest.recorded_at).getTime())return reply(409,{error:"Out-of-order GPS update rejected"});
 if(latest&&Date.now()-new Date(latest.received_at).getTime()<4000)return reply(429,{error:"GPS updates limited to one every four seconds"});
 const {error:saveError}=await admin.from("vehicle_positions").insert({trip_id:tripId,latitude,longitude,speed_kmh:speed,recorded_at:recordedAt.toISOString()});
 if(saveError)return reply(500,{error:"Could not save GPS position"});
 await admin.from("gps_devices").update({last_seen_at:new Date().toISOString()}).eq("id",device.id);
 return reply(201,{accepted:true,received_at:new Date().toISOString()});
});