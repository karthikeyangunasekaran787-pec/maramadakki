const APP_SUPABASE_URL="https://vrcitjefafdpigcsebiv.supabase.co";
const APP_PUBLISHABLE_KEY="sb_publishable_O_8Vafm12atS38AbjB21Eg_X0QfGOIv";
const PUSH_ENDPOINT=APP_SUPABASE_URL+"/functions/v1/push-subscribe";
let installPrompt=null;
const byId=id=>document.getElementById(id);
const tamil=()=>document.documentElement.lang==="ta";
const say=(en,ta)=>tamil()?ta:en;
const appStatus=()=>byId("appStatus");
function appMessage(en,ta){if(appStatus())appStatus().textContent=say(en,ta);}
const COMPLAINT_STATUS_ENDPOINT=APP_SUPABASE_URL+"/functions/v1/complaint-status";
const complaintStatusLabels={
 received:["Received","பெறப்பட்டது"],
 reviewing:["Reviewing","பரிசீலனையில் உள்ளது"],
 in_progress:["In progress","நடவடிக்கையில் உள்ளது"],
 resolved:["Resolved","தீர்க்கப்பட்டது"],
 rejected:["Rejected","நிராகரிக்கப்பட்டது"]
};
function formatLookupDate(value){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?"—":date.toLocaleString(tamil()?"ta-IN":"en-IN",{dateStyle:"medium",timeStyle:"short"});
}
function initComplaintLookup(){
 const form=byId("complaintLookupForm"),result=byId("complaintLookupResult"),input=byId("complaintLookupReference");
 if(!form||!result||!input)return;
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!form.reportValidity()){form.querySelector(":invalid")?.focus();return;}
  const reference=input.value.trim().toUpperCase();
  if(!/^MM-[A-F0-9]{10,16}$/.test(reference)){
   input.setCustomValidity(say("Enter the reference in the format MM- followed by 10–16 hexadecimal characters.","MM- என்பதற்குப் பின் 10–16 எழுத்துகள்/எண்கள் கொண்ட குறிப்பு எண்ணை உள்ளிடவும்."));
   input.reportValidity();input.setCustomValidity("");return;
  }
  const button=form.querySelector('button[type="submit"]');
  button.disabled=true;result.textContent=say("Checking report status…","புகார் நிலை சரிபார்க்கப்படுகிறது…");
  try{
   const response=await fetch(COMPLAINT_STATUS_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","apikey":APP_PUBLISHABLE_KEY,"Authorization":"Bearer "+APP_PUBLISHABLE_KEY},body:JSON.stringify({reference_code:reference})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||!data.found)throw new Error(data.error||say("No report was found for that reference.","இந்தக் குறிப்பு எண்ணில் புகார் எதுவும் கிடைக்கவில்லை."));
   const label=complaintStatusLabels[data.status]||[data.status,""];
   result.replaceChildren();
   const heading=document.createElement("h4");heading.textContent=say("Report status","புகார் நிலை")+": "+(tamil()?label[1]:label[0]);
   const ref=document.createElement("p");ref.textContent=say("Reference","குறிப்பு எண்")+": "+data.reference_code;
   const received=document.createElement("p");received.textContent=say("Received","பெறப்பட்ட தேதி")+": "+formatLookupDate(data.received_at);
   const updated=document.createElement("p");updated.textContent=say("Status last updated","நிலை கடைசியாகப் புதுப்பிக்கப்பட்டது")+": "+formatLookupDate(data.status_updated_at);
   result.append(heading,ref,received,updated);
  }catch(error){result.textContent=error.message||say("Status lookup is temporarily unavailable.","புகார் நிலை தற்போது கிடைக்கவில்லை.");}
  finally{button.disabled=false;}
 });
}
function selectedTopics(){return [...document.querySelectorAll("[data-push-topic]:checked")].map(input=>input.value);}
function saveTopics(){try{localStorage.setItem("maramadakki-push-topics",JSON.stringify(selectedTopics()));}catch{}}
function loadTopics(){try{const saved=JSON.parse(localStorage.getItem("maramadakki-push-topics")||"null");if(Array.isArray(saved))document.querySelectorAll("[data-push-topic]").forEach(input=>input.checked=saved.includes(input.value));}catch{}}
function urlBase64ToUint8Array(value){
 const padding="=".repeat((4-value.length%4)%4);
 const raw=atob((value+padding).replace(/-/g,"+").replace(/_/g,"/"));
 return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
async function postSubscription(subscription,action="subscribe"){
 const json=subscription.toJSON();
 const response=await fetch(PUSH_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","apikey":APP_PUBLISHABLE_KEY,"Authorization":"Bearer "+APP_PUBLISHABLE_KEY},body:JSON.stringify({action,endpoint:json.endpoint,keys:json.keys,topics:selectedTopics(),language:tamil()?'ta':'en'})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||"Notification settings could not be saved");
 return result;
}
async function updateNotificationButton(){
 const button=byId("notificationButton");if(!button)return;
 if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){button.disabled=true;button.textContent=say("Notifications unavailable","அறிவிப்புகள் ஆதரிக்கப்படவில்லை");return;}
 try{
  const registration=await navigator.serviceWorker.ready;
  const subscription=await registration.pushManager.getSubscription();
  button.textContent=subscription?say("Save notification preferences","அறிவிப்பு விருப்பங்களைச் சேமிக்கவும்"):say("Enable notifications","அறிவிப்புகளை இயக்கு");
  const off=byId("notificationOffButton");if(off)off.hidden=!subscription;
  if(Notification.permission==="denied")button.textContent=say("Allow notifications in browser settings","உலாவி அமைப்புகளில் அறிவிப்புகளை அனுமதிக்கவும்");
 }catch{button.disabled=true;}
}
async function enableOrUpdateNotifications(){
 const button=byId("notificationButton");if(button)button.disabled=true;
 try{
  if(!("Notification" in window)||!("serviceWorker" in navigator)||!("PushManager" in window))throw new Error(say("This browser does not support push notifications.","இந்த உலாவியில் புஷ் அறிவிப்புகள் ஆதரிக்கப்படவில்லை."));
  if(Notification.permission==="denied")throw new Error(say("Notifications are blocked. Allow them in your browser settings.","அறிவிப்புகள் தடுக்கப்பட்டுள்ளன. உலாவி அமைப்புகளில் அனுமதிக்கவும்."));
  const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
  if(permission!=="granted")throw new Error(say("Notification permission was not granted.","அறிவிப்பு அனுமதி வழங்கப்படவில்லை."));
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription){
   const configResponse=await fetch(PUSH_ENDPOINT,{headers:{"apikey":APP_PUBLISHABLE_KEY,"Authorization":"Bearer "+APP_PUBLISHABLE_KEY}});
   const config=await configResponse.json();
   if(!configResponse.ok||!config.publicKey)throw new Error(config.error||"Push notification service is not ready.");
   subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(config.publicKey)});
  }
  saveTopics();
  await postSubscription(subscription);
  appMessage("Notifications are enabled on this device.","இந்தச் சாதனத்தில் அறிவிப்புகள் இயக்கப்பட்டுள்ளன.");
  await updateNotificationButton();
 }catch(error){appMessage(error.message||"Could not enable notifications.","அறிவிப்புகளை இயக்க முடியவில்லை.");}
 finally{if(button)button.disabled=false;}
}
async function disableNotifications(){
 const button=byId("notificationOffButton");if(button)button.disabled=true;
 try{
  const registration=await navigator.serviceWorker.ready;
  const subscription=await registration.pushManager.getSubscription();
  if(subscription){await postSubscription(subscription,"unsubscribe");await subscription.unsubscribe();}
  appMessage("Notifications are turned off on this device.","இந்தச் சாதனத்தில் அறிவிப்புகள் நிறுத்தப்பட்டுள்ளன.");
  await updateNotificationButton();
 }catch(error){appMessage(error.message||"Could not turn notifications off.","அறிவிப்புகளை நிறுத்த முடியவில்லை.");}
 finally{if(button)button.disabled=false;}
}
window.addEventListener("beforeinstallprompt",event=>{
 event.preventDefault();installPrompt=event;
 const button=byId("installAppButton");if(button){button.hidden=false;button.textContent=say("Install Maramadakki App","மரமடக்கி செயலியை நிறுவு");}
});
window.addEventListener("appinstalled",()=>{
 installPrompt=null;const button=byId("installAppButton");if(button)button.hidden=true;
 appMessage("Maramadakki has been installed.","மரமடக்கி செயலி நிறுவப்பட்டது.");
});
document.addEventListener("DOMContentLoaded",()=>{
 const install=byId("installAppButton");
 if(install){
  const standalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
  install.hidden=standalone;
  install.addEventListener("click",async()=>{
   if(installPrompt){installPrompt.prompt();const choice=await installPrompt.userChoice;installPrompt=null;if(choice.outcome==='accepted')install.hidden=true;else appMessage('You can install the app whenever you are ready.','நீங்கள் விரும்பும் போது செயலியை நிறுவலாம்.');}
   else appMessage("To install: open this page in Chrome (not an in-app preview), tap ⋮, then choose Install app. If you see Add to Home screen, choose that. On iPhone: Share → Add to Home Screen.","நிறுவ: இந்தப் பக்கத்தை Chrome-இல் திறந்து ⋮ என்பதைத் தட்டி Install app என்பதைத் தேர்ந்தெடுக்கவும். Add to Home screen தெரிந்தால் அதனைத் தேர்ந்தெடுக்கவும். iPhone: Share → Add to Home Screen.");
  });
 }
 initComplaintLookup();
 loadTopics();
 document.querySelectorAll("[data-push-topic]").forEach(input=>input.addEventListener("change",saveTopics));
 byId("notificationButton")?.addEventListener("click",enableOrUpdateNotifications);
 byId("notificationOffButton")?.addEventListener("click",disableNotifications);
 updateNotificationButton();
});

window.addEventListener("maramadakki:language-change",()=>{
 const install=byId("installAppButton");
 if(install&&!install.hidden)install.textContent=say("Install Maramadakki App","மரமடக்கி செயலியை நிறுவு");
 updateNotificationButton();
});
