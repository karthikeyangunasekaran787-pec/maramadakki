import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  'https://vrcitjefafdpigcsebiv.supabase.co',
  'sb_publishable_O_8Vafm12atS38AbjB21Eg_X0QfGOIv'
);
const el = (id) => document.getElementById(id);
const adminLocale=()=>document.documentElement.lang==='ta'?'ta-IN':'en-IN';
const adminText=(english,tamil)=>document.documentElement.lang==='ta'?tamil:english;
const formatAdminDate=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?'—':date.toLocaleString(adminLocale(),{dateStyle:'medium',timeStyle:'short'});};
const loginPanel = el('adminLoginPanel');
const dashboard = el('adminDashboard');
const loginMessage = el('adminLoginMessage');
const status = el('adminStatus');
let operators = [], buses = [], routes = [], schedules = [], gpsDevices = [], trips = [], newsItems = [], events = [], businesses = [], complaints = [], complaintUpdates = [], platformContent = [];

// Register login controls before dashboard setup so unrelated dashboard initialisation
// cannot leave the sign-in form without working event handlers.
const adminLoginForm = el('adminLoginForm');
const adminPasswordInput = el('adminPassword');
const adminPasswordToggle = el('toggleAdminPassword');
adminPasswordToggle?.addEventListener('click', () => {
  if (!adminPasswordInput) return;
  const visible = adminPasswordInput.type === 'password';
  adminPasswordInput.type = visible ? 'text' : 'password';
  adminPasswordToggle.textContent = visible ? 'Hide' : 'Show';
  adminPasswordToggle.setAttribute('aria-pressed', String(visible));
  adminPasswordInput.focus({ preventScroll: true });
});
adminLoginForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const emailInput = el('adminEmail');
  const passwordInput = el('adminPassword');
  const button = form.querySelector('button[type="submit"]');
  if (!emailInput?.value.trim() || !passwordInput?.value) {
    message(loginMessage, 'Enter both your administrator email and password.', 'error');
    (!emailInput?.value.trim() ? emailInput : passwordInput)?.focus();
    return;
  }
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = 'Signing in…';
  form.setAttribute('aria-busy', 'true');
  message(loginMessage, 'Signing in…');
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailInput.value.trim(),
      password: passwordInput.value
    });
    if (error) {
      if (/invalid login credentials/i.test(error.message || '')) {
        throw new Error('Email or password is incorrect. Check both fields or reset the account password in Supabase.');
      }
      throw error;
    }
    if (!data?.user || !requireAdmin(data.user)) {
      await supabase.auth.signOut();
      throw new Error('This account is not authorised as the platform administrator.');
    }
    await showDashboard(data.user);
  } catch (error) {
    message(loginMessage, error?.message || 'Sign in failed. Check your connection and try again.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
    form.removeAttribute('aria-busy');
  }
});
[adminPasswordInput, el('adminEmail')].forEach(input => input?.addEventListener('input', () => {
  if (loginMessage?.dataset.state === 'error') message(loginMessage, '');
}));


// Protect administrator work from accidental navigation before a form is saved.
function hasUnsavedAdminChanges() {
  return [...document.querySelectorAll('#adminDashboard form, #adminEditForm')]
    .some(form => form.dataset.dirty === 'true');
}
document.addEventListener('input', event => {
  const form = event.target.closest('#adminDashboard form, #adminEditForm');
  if (form) form.dataset.dirty = 'true';
}, true);
document.addEventListener('change', event => {
  const form = event.target.closest('#adminDashboard form, #adminEditForm');
  if (form) form.dataset.dirty = 'true';
}, true);
document.addEventListener('reset', event => {
  const form = event.target;
  if (form.matches?.('#adminDashboard form, #adminEditForm')) form.dataset.dirty = 'false';
}, true);
window.addEventListener('beforeunload', event => {
  if (!hasUnsavedAdminChanges()) return;
  event.preventDefault();
  event.returnValue = '';
});

function localizeAdminMessage(value) {
  const raw = String(value ?? '');
  if (document.documentElement.lang !== 'ta') return raw;
  const rules = [
    [/invalid login credentials/i, 'உள்நுழைவு விவரங்கள் தவறானவை.'],
    [/email not confirmed/i, 'மின்னஞ்சல் இன்னும் உறுதிப்படுத்தப்படவில்லை.'],
    [/failed to fetch|network request failed|networkerror|load failed/i, 'இணைய இணைப்பில் சிக்கல் உள்ளது. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'],
    [/jwt expired|session.*expired|token.*expired/i, 'நிர்வாகி அமர்வு காலாவதியானது. மீண்டும் உள்நுழையவும்.'],
    [/permission denied|row-level security|not authorized|unauthorized|user not allowed/i, 'இந்தச் செயலைச் செய்ய உங்களுக்கு அனுமதி இல்லை.'],
    [/too many requests|rate limit/i, 'பல முயற்சிகள் செய்யப்பட்டுள்ளன. சிறிது நேரம் கழித்து முயற்சிக்கவும்.'],
    [/timed out|timeout/i, 'கோரிக்கை நேரம் முடிந்தது. மீண்டும் முயற்சிக்கவும்.']
  ];
  for (const [pattern, translated] of rules) if (pattern.test(raw)) return translated;
  return raw;
}
function message(node, text, state = '') {
  node.textContent = localizeAdminMessage(text);
  node.dataset.state = state;
}
function installAccessibleValidation(){
  const copy=()=>{
    const ta=document.documentElement.lang==='ta';
    return {
      required:ta?'இந்தப் புலத்தை நிரப்பவும்.':'Please complete this field.',
      email:ta?'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.':'Enter a valid email address.',
      url:ta?'சரியான இணைய முகவரியை உள்ளிடவும்.':'Enter a valid URL.',
      pattern:ta?'குறிப்பிட்ட வடிவத்தில் உள்ளிடவும்.':'Use the requested format.',
      short:ta?'தேவையான அளவு எழுத்துகளை உள்ளிடவும்.':'Enter more characters.',
      long:ta?'அனுமதிக்கப்பட்ட அளவை விட அதிக எழுத்துகள் உள்ளன.':'This value is too long.',
      invalid:ta?'சரியான மதிப்பை உள்ளிடவும்.':'Enter a valid value.'
    };
  };
  document.querySelectorAll('form').forEach(form=>{
    form.addEventListener('invalid',event=>{
      const field=event.target;
      if(!(field instanceof HTMLElement))return;
      field.setAttribute('aria-invalid','true');
      const id=field.id?field.id+'-validation-error':'';
      if(!id)return;
      let hint=document.getElementById(id);
      if(!hint){hint=document.createElement('small');hint.id=id;hint.className='admin-field-error';field.insertAdjacentElement('afterend',hint);}
      const words=copy(),validity=field.validity;
      hint.textContent=validity.valueMissing?words.required:validity.typeMismatch?(field.type==='email'?words.email:field.type==='url'?words.url:words.invalid):validity.patternMismatch?words.pattern:validity.tooShort?words.short:validity.tooLong?words.long:words.invalid;
      const described=(field.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
      if(!described.includes(id))field.setAttribute('aria-describedby',[...described,id].join(' '));
    },true);
    const clear=event=>{
      const field=event.target;
      if(!(field instanceof HTMLElement)||!field.id)return;
      const id=field.id+'-validation-error';
      document.getElementById(id)?.remove();
      field.removeAttribute('aria-invalid');
      const described=(field.getAttribute('aria-describedby')||'').split(/\s+/).filter(x=>x&&x!==id);
      if(described.length)field.setAttribute('aria-describedby',described.join(' '));else field.removeAttribute('aria-describedby');
    };
    form.addEventListener('input',clear,true);
    form.addEventListener('change',clear,true);
    form.addEventListener('reset',()=>form.querySelectorAll('[aria-invalid="true"]').forEach(field=>clear({target:field})));
  });
}
installAccessibleValidation();

function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

async function uploadVillageImage(file) {
  if (!file) throw new Error('Choose an image first.');
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) throw new Error('Use a JPG, PNG or WebP image.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
  let uploadFile=file;
  let qualityWarning='';
  if(typeof createImageBitmap==='function'){
    try{
      const bitmap=await createImageBitmap(file);
      if(bitmap.width<800||bitmap.height<500)qualityWarning=' The selected image has low pixel dimensions and may look soft when enlarged.';
      if(Math.max(bitmap.width/bitmap.height,bitmap.height/bitmap.width)>3.5)qualityWarning+=' The image is unusually wide or tall; check its crop.';
      const maxDimension=1600;
      const scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      const context=canvas.getContext('2d');
      if(context){
        context.drawImage(bitmap,0,0,canvas.width,canvas.height);
        const compressed=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.82));
        if(compressed)uploadFile=new File([compressed],file.name.replace(/\.[^.]+$/i,'')+'.webp',{type:'image/webp',lastModified:Date.now()});
      }
      bitmap.close?.();
    }catch(compressionError){console.warn('Image compression unavailable; uploading original file.',compressionError);}
  }
  const path = 'uploads/' + new Date().toISOString().slice(0,10) + '/' + crypto.randomUUID() + (uploadFile.type==='image/webp'?'.webp':uploadFile.type==='image/png'?'.png':'.jpg');
  const { error } = await supabase.storage.from('village-media').upload(path, uploadFile, {
    cacheControl: '3600',
    upsert: false,
    contentType: uploadFile.type
  });
  if (error) throw error;
  const { data } = supabase.storage.from('village-media').getPublicUrl(path);
  if (!data?.publicUrl) throw new Error('Upload completed but the public image URL could not be created.');
  return {url:data.publicUrl,qualityWarning};
}
function wireVillageImageUpload(fileInputId, urlInputId, statusId, previewId) {
  const picker = el(fileInputId);
  if (!picker) return;
  picker.addEventListener('change', async () => {
    const file = picker.files?.[0];
    if (!file) return;
    const output = el(statusId);
    const urlField = el(urlInputId);
    const preview = el(previewId);
    picker.disabled = true;
    if (output) output.textContent = 'Uploading image…';
    try {
      const result = await uploadVillageImage(file);
      urlField.value = result.url;
      if (preview) { preview.src = result.url; preview.hidden = false; }
      if (output) output.textContent = document.documentElement.lang==='ta'?'படம் பதிவேற்றப்பட்டது. பட URL சேர்க்கப்பட்டது.'+(result.qualityWarning?' படத்தின் தெளிவுத்திறன் அல்லது வெட்டப்பட்ட அமைப்பைச் சரிபார்க்கவும்.':''):'Upload complete. Image URL added automatically.'+(result.qualityWarning||'');
      message(status, 'Image uploaded successfully. Save the content form to publish it.', 'success');
    } catch (error) {
      if (output) output.textContent = localizeAdminMessage(error.message || 'Image upload failed.');
      message(status, error.message || 'Image upload failed.', 'error');
    } finally {
      picker.disabled = false;
      picker.value = '';
    }
  });
}

function requireAdmin(user) {
  return user?.app_metadata?.role === 'admin';
}
function option(value, label) {
  return '<option value="' + escapeText(value) + '">' + escapeText(label) + '</option>';
}
function renderList(id, items, label, deactivate, edit = null, deleteTable = null) {
  const host = el(id);
  host.replaceChildren();
  if (!items.length) { host.textContent = 'No records yet.'; return; }
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'admin-list-row';
    const detail = document.createElement('span');
    detail.textContent = label(item);
    const actions = document.createElement('span');
    actions.className = 'admin-row-actions';
    if (edit) {
      const editButton = document.createElement('button');
      editButton.type = 'button'; editButton.textContent = 'Edit'; editButton.className = 'edit-button';
      editButton.addEventListener('click', () => edit(item)); actions.appendChild(editButton);
    }
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = 'Deactivate';
    button.addEventListener('click', () => deactivate(item));
    actions.appendChild(button);
    if (deleteTable) {
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Delete permanently'; remove.className = 'danger-button';
      remove.addEventListener('click', () => deleteRecord(deleteTable, item.id, label(item)));
      actions.appendChild(remove);
    }
    row.append(detail, actions);
    host.appendChild(row);
  });
}
async function fetchAllAdminRows(buildQuery,pageSize=500,maxRows=20000){
  const rows=[];
  for(let offset=0;offset<maxRows;offset+=pageSize){
    const {data,error}=await buildQuery().range(offset,offset+pageSize-1);
    if(error)return {data:null,error};
    const page=data||[];
    rows.push(...page);
    if(page.length<pageSize)return {data:rows,error:null};
  }
  return {data:null,error:new Error('This admin list exceeds the safe 20,000-record load limit. Narrow the records or use a dedicated server-side page.')};
}
async function loadAll() {
  const [o,b,r,s,g,t,n,e,bs,cs,cu,pc] = await Promise.all([
    fetchAllAdminRows(()=>supabase.from('bus_operators').select('id,name,operator_type,phone,is_active').order('name')),
    fetchAllAdminRows(()=>supabase.from('buses').select('id,display_name,registration_number,bus_type,operator_id,is_active').order('display_name')),
    fetchAllAdminRows(()=>supabase.from('routes').select('id,name,origin,destination,via_stops,is_active').order('destination')),
    fetchAllAdminRows(()=>supabase.from('bus_schedules').select('id,departure_time,arrival_time,days_of_week,service_label,is_active,route_id,bus_id,routes(destination),buses(display_name)').order('departure_time')),
    fetchAllAdminRows(()=>supabase.from('gps_devices').select('id,bus_id,label,is_active,last_seen_at,buses(display_name)').order('created_at',{ascending:false})),
    fetchAllAdminRows(()=>supabase.from('trips').select('id,bus_id,route_id,service_date,scheduled_departure,scheduled_arrival,status,buses(display_name),routes(destination)').order('service_date',{ascending:false})),
    fetchAllAdminRows(()=>supabase.from('news').select('*').order('created_at',{ascending:false})),
    fetchAllAdminRows(()=>supabase.from('events').select('*').order('starts_at',{ascending:false})),
    fetchAllAdminRows(()=>supabase.from('businesses').select('*').order('name')),
    fetchAllAdminRows(()=>supabase.from('complaints').select('*').order('created_at',{ascending:false})),
    fetchAllAdminRows(()=>supabase.from('complaint_updates').select('id,complaint_id,status,note,created_at').order('created_at',{ascending:false})),
    fetchAllAdminRows(()=>supabase.from('platform_content').select('*').order('content_type').order('sort_order').order('created_at',{ascending:false}))
  ]);
  for (const result of [o,b,r,s,g,t,n,e,bs,cs,cu,pc]) if (result.error) throw result.error;
  const auditResult=await supabase.from('admin_audit_log').select('id,table_name,record_id,action,actor_id,created_at').order('created_at',{ascending:false}).limit(100);
  if(auditResult.error)throw auditResult.error;
  operators=o.data||[]; buses=b.data||[]; routes=r.data||[]; schedules=s.data||[]; gpsDevices=g.data||[]; trips=t.data||[]; newsItems=n.data||[]; events=e.data||[]; businesses=bs.data||[]; complaints=cs.data||[]; complaintUpdates=cu.data||[]; platformContent=pc.data||[];
  el('busOperator').innerHTML = option('', 'Not specified') + operators.filter(x=>x.is_active).map(x=>option(x.id,x.name)).join('');
  el('scheduleRoute').innerHTML = routes.filter(x=>x.is_active).map(x=>option(x.id,x.origin+' → '+x.destination)).join('');
  el('scheduleBus').innerHTML = buses.filter(x=>x.is_active).map(x=>option(x.id,x.display_name)).join('');
  if (el('gpsDeviceBus')) el('gpsDeviceBus').innerHTML = buses.filter(x=>x.is_active).map(x=>option(x.id,x.display_name)).join('');
  if (el('tripBus')) el('tripBus').innerHTML = buses.filter(x=>x.is_active).map(x=>option(x.id,x.display_name)).join('');
  if (el('tripRoute')) el('tripRoute').innerHTML = routes.filter(x=>x.is_active).map(x=>option(x.id,x.origin+' → '+x.destination)).join('');
  renderList('operatorList',operators.filter(x=>x.is_active),x=>x.name+' · '+(x.operator_type==='government'?'Government':'Private'),async x=>setActive('bus_operators',x.id,false),async x=>editRecord('bus_operators',x,[['name','Operator name'],['phone','Phone']]),'bus_operators');
  renderList('busList',buses.filter(x=>x.is_active),x=>x.display_name+(x.registration_number?' · '+x.registration_number:''),async x=>setActive('buses',x.id,false),async x=>editRecord('buses',x,[['display_name','Bus name / number'],['registration_number','Registration number'],['bus_type','Bus type']]),'buses');
  renderList('routeList',routes.filter(x=>x.is_active),x=>x.origin+' → '+x.destination,async x=>setActive('routes',x.id,false),async x=>{const patch=await openEditDialog('Edit route',[['origin','Origin'],['destination','Destination'],['via_stops','Via stops (comma separated)']],x);if(!patch)return;const payload={...patch,name:patch.origin+' to '+patch.destination};const {error}=await supabase.from('routes').update(payload).eq('id',x.id);if(error){message(status,error.message,'error');return;}message(status,'Route updated.','success');await loadAll();},'routes');

  renderAdminAttention();
  renderTrips();
  renderContentList('newsList', newsItems, x => publicationLabel(x)+' · '+x.title, 'news');
  renderContentList('eventList', events, x => publicationLabel(x)+' · '+x.title+' · '+(x.starts_at||'Date not set'), 'events');
  renderContentList('businessList', businesses, x => (x.is_published?'Published':'Draft')+' · '+x.name+' · '+(x.category||'Uncategorised'), 'businesses');
  renderComplaints();
  renderPlatformContent();
  renderAdminAuditLog(auditResult.data||[]);
  applyAdminRecordSearch();
  el('adminStatNews').textContent=newsItems.length;
  el('adminStatEvents').textContent=events.length;
  el('adminStatBusinesses').textContent=businesses.length;
  el('adminStatReports').textContent=complaints.length;

  renderList('gpsDeviceList',gpsDevices.filter(x=>x.is_active),x=>(x.buses?.display_name||'Bus')+' · '+(x.label||'GPS device')+' · '+(x.last_seen_at?'Last seen '+formatAdminDate(x.last_seen_at):'Not connected yet'),async x=>setActive('gps_devices',x.id,false));
  renderList(
    'scheduleList',
    schedules.filter(x => x.is_active),
    x => x.routes?.destination + ' · ' + x.buses?.display_name + ' · ' + String(x.departure_time).slice(0,5) + (x.service_label ? ' · ' + x.service_label : ''),
    async x => setActive('bus_schedules', x.id, false),
    async x => {
      const patch=await openEditDialog('Edit timetable entry',[['departure_time','Departure time (HH:MM)'],['arrival_time','Arrival time (HH:MM; blank if unknown)'],['service_label','Via / service note']],{departure_time:String(x.departure_time).slice(0,5),arrival_time:x.arrival_time?String(x.arrival_time).slice(0,5):'',service_label:x.service_label||''});
      if(!patch)return;
      const validTime=value=>!value||/^([01]\d|2[0-3]):[0-5]\d$/.test(value);
      if(!validTime(patch.departure_time)||!validTime(patch.arrival_time)){message(status,'Enter time in 24-hour HH:MM format.','error');return;}
      const { error } = await supabase.from('bus_schedules')
        .update({ departure_time: patch.departure_time, arrival_time: patch.arrival_time, service_label: patch.service_label })
        .eq('id', x.id);
      if (error) { message(status, error.message, 'error'); return; }
      message(status, 'Timetable updated.', 'success');
      await loadAll();
    }
  , 'bus_schedules');
}

function renderAdminAuditLog(items){
  const host=el('adminAuditLog');if(!host)return;
  host.replaceChildren();
  if(!items.length){host.textContent='No administrator activity has been recorded yet.';return;}
  items.forEach(item=>{
    const row=document.createElement('div');row.className='admin-list-row';
    const detail=document.createElement('span');
    detail.textContent=formatAdminDate(item.created_at)+' · '+item.action+' · '+item.table_name+' · '+(item.record_id||'Record')+' · '+(item.actor_id||'Public/system action');
    row.appendChild(detail);host.appendChild(row);
  });
}
function applyAdminRecordSearch(){
  const input=el('adminRecordSearch'),output=el('adminRecordSearchStatus');
  if(!input)return;
  const term=input.value.trim().toLocaleLowerCase();
  const records=Array.from(dashboard.querySelectorAll('.admin-list-row,.admin-complaint'));
  let visible=0;
  records.forEach(record=>{
    const matches=!term||record.textContent.toLocaleLowerCase().includes(term);
    record.hidden=!matches;
    if(matches)visible++;
  });
  if(output)output.textContent=document.documentElement.lang==='ta'?(term?'ஏற்றப்பட்ட பட்டியல்களில் '+visible+' பொருத்தமான பதிவுகள்.':'இந்த நிர்வாகப் பலகையில் தற்போது ஏற்றப்பட்ட பதிவுகளைத் தேடலாம்.'):(term?visible+' matching records in the loaded lists.':'Search covers the records currently loaded in this dashboard.');
}
el('adminRecordSearch')?.addEventListener('input',applyAdminRecordSearch);

function renderAdminAttention(){
  const host=el('adminAttentionList');
  if(!host)return;
  host.replaceChildren();
  const now=Date.now();
  const isExpired=item=>Boolean(item.expires_at&&Date.parse(item.expires_at)<=now);
  const unpublished=[
    ...newsItems.filter(item=>!item.is_published&&!item.is_archived&&!isExpired(item)),
    ...events.filter(item=>!item.is_published&&!item.is_archived&&!isExpired(item)),
    ...businesses.filter(item=>!item.is_published&&!item.is_archived&&!isExpired(item)),
    ...platformContent.filter(item=>!item.is_published&&!item.is_archived&&!isExpired(item))
  ].length;
  const unresolved=complaints.filter(item=>!['resolved','rejected'].includes(item.status)).length;
  const cutoff=now-10*60*1000;
  const disconnected=gpsDevices.filter(device=>{
    if(!device.is_active)return false;
    if(!device.last_seen_at)return true;
    const lastSeen=Date.parse(device.last_seen_at);
    return !Number.isFinite(lastSeen)||lastSeen<cutoff;
  }).length;
  const ta=document.documentElement.lang==='ta';
  const items=[
    [unpublished,ta?'வெளியிடப்படாத உள்ளடக்கம்':'Content not yet published','#admin-extra-content'],
    [unresolved,ta?'முடிக்கப்படாத சமூகப் புகார்கள்':'Community reports not yet closed','#admin-community'],
    [disconnected,ta?'சமீபத்திய புதுப்பிப்பு இல்லாத செயலில் உள்ள GPS சாதனங்கள்':'Active GPS devices without a recent update','#admin-transport']
  ];
  items.forEach(([count,label,href])=>{
    const li=document.createElement('li');
    const strong=document.createElement('strong');strong.textContent=String(count);
    const link=document.createElement('a');link.href=href;link.textContent=label;
    li.append(strong,document.createTextNode(' '),link);
    host.appendChild(li);
  });
  if(items.every(([count])=>count===0)){
    const li=document.createElement('li');
    li.textContent=ta?'ஏற்றப்பட்ட பதிவுகளில் நிலுவையில் உள்ளவை எதுவும் இல்லை.':'No pending items were found in the records currently loaded.';
    host.appendChild(li);
  }
}
function renderTrips(){
  const host=el('tripList'); if(!host)return; host.replaceChildren();
  if(!trips.length){host.textContent='No trips created yet.';return;}
  trips.forEach(trip=>{
    const row=document.createElement('div');row.className='admin-list-row';
    const detail=document.createElement('span');
    detail.textContent=(trip.buses?.display_name||'Bus')+' · '+(trip.routes?.destination||'Route')+' · '+new Date(trip.service_date+'T00:00:00').toLocaleDateString(adminLocale())+' · '+(trip.status||'scheduled');
    const actions=document.createElement('span');actions.className='admin-row-actions';
    const addAction=(label,nextStatus)=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.addEventListener('click',async()=>{
      if(!confirm(adminText(label+' this trip?',label==='Start trip'?'பயணத்தைத் தொடங்கவா?':label==='Complete'?'பயணத்தை முடிக்கவா?':'பயணத்தை ரத்து செய்யவா?')))return;
      const {error}=await supabase.from('trips').update({status:nextStatus}).eq('id',trip.id);
      if(error){message(status,error.message,'error');return;}
      message(status,'Trip status updated.','success');await loadAll();
    });actions.appendChild(button);};
    if(trip.status==='scheduled')addAction('Start trip','running');
    if(trip.status==='running'){addAction('Complete','completed');addAction('Cancel','cancelled');}
    const remove=document.createElement('button');remove.type='button';remove.textContent='Delete permanently';remove.className='danger-button';
    remove.addEventListener('click',()=>deleteRecord('trips',trip.id,detail.textContent));actions.appendChild(remove);
    row.append(detail,actions);host.appendChild(row);
  });
}

async function openEditDialog(title,fields,values){
  const dialog=el('adminEditDialog'),form=el('adminEditForm'),host=el('adminEditFields');
  if(!dialog||!form||!host)return null;
  el('adminEditTitle').textContent=title;
  host.replaceChildren();
  fields.forEach(([key,label])=>{
    const wrapper=document.createElement('label');
    const caption=document.createElement('span');caption.textContent=label;
    const multiline=/body|description/i.test(key);
    const control=document.createElement(multiline?'textarea':'input');
    control.name=key;
    if(!multiline)control.type=key==='image_url'||key==='target_url'?'url':key==='phone'?'tel':key==='sort_order'?'number':/^(starts_at|ends_at|publish_at|expires_at)$/.test(key)?'datetime-local':/^(departure_time|arrival_time)$/.test(key)?'time':'text';
    const raw=values[key];
    if(control.type==='datetime-local'&&raw){const date=new Date(raw);control.value=Number.isNaN(date.getTime())?'':new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);}
    else control.value=Array.isArray(raw)?raw.join(', '):(raw==null?'':String(raw));
    if(/title|^name$|^origin$|^destination$/i.test(key))control.required=true;
    wrapper.append(caption,control);
    if(multiline)wrapper.classList.add('wide');
    host.appendChild(wrapper);
  });
  return await new Promise(resolve=>{
    form.onsubmit=event=>{
      event.preventDefault();
      if(!form.reportValidity())return;
      const patch={};
      fields.forEach(([key])=>{
        const value=String(form.elements.namedItem(key).value||'').trim();
        patch[key]=value||null;
        if(['starts_at','ends_at','publish_at','expires_at'].includes(key))patch[key]=localDateValue(value);
        if(key==='via_stops')patch[key]=value.split(',').map(part=>part.trim()).filter(Boolean);
      });
      dialog.close('save');
      resolve(patch);
    };
    el('adminEditCancel').onclick=()=>dialog.close('cancel');
    dialog.onclose=()=>{form.dataset.dirty='false';if(dialog.returnValue!=='save')resolve(null);};
    dialog.showModal();
    host.querySelector('input,textarea')?.focus();
  });
}
async function editRecord(table,item,fields) {
  const patch=await openEditDialog('Edit record',fields,item);
  if(!patch)return;
  const {error}=await supabase.from(table).update(patch).eq('id',item.id);
  if(error){message(status,'Update failed: '+error.message,'error');return;}
  message(status,'Record updated.','success');await loadAll();
}
async function setActive(table,id,isActive) {
  if (!confirm(adminText('Deactivate this record? It will no longer appear on the public timetable.','இந்தப் பதிவைச் செயலிழக்கச் செய்யவா? இது பொதுப் பேருந்து அட்டவணையில் இனி காட்டப்படாது.'))) return;
  const {error}=await supabase.from(table).update({is_active:isActive}).eq('id',id);
  if(error){message(status,error.message,'error');return;}
  message(status,'Record updated.','success'); await loadAll();
}
async function runForm(formId, action, successLabel) {
  const form=el(formId);
  if(!form){console.error('Admin form not found:',formId);return;}
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.submitter||form.querySelector('button[type=submit]');
    const originalLabel=button?.textContent||'Save';
    if(button){button.disabled=true;button.textContent='Saving…';}
    form.setAttribute('aria-busy','true');
    message(status,'Saving '+successLabel.toLowerCase()+'…');
    try {
      const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
      if(sessionError)throw sessionError;
      if(!sessionData.session)throw new Error('Your administrator session has expired. Sign out and sign in again.');
      const {data:refreshed,error:refreshError}=await supabase.auth.refreshSession();
      if(refreshError)throw refreshError;
      if(refreshed.session?.user?.app_metadata?.role!=='admin')throw new Error('Administrator permission is missing from the refreshed session. Sign out and sign in again.');
      const {data,error}=await action();
      if(error)throw error;
      if(!data?.id)throw new Error('The database did not confirm the new '+successLabel+'. Please refresh and check the list before retrying.');
      form.reset();
      message(status,successLabel+' added successfully.','success');
      try{await loadAll();}
      catch(refreshError){message(status,successLabel+' was saved, but the lists could not refresh: '+refreshError.message+'. Reload this page.','error');}
    } catch(error){
      const detail=error?.message||'Unknown database error.';
      const code=error?.code?' ('+error.code+')':'';
      message(status,'Could not add '+successLabel.toLowerCase()+': '+detail+code+'. Check your admin session and required fields.','error');
    } finally {
      if(button){button.disabled=false;button.textContent=originalLabel;}
      form.removeAttribute('aria-busy');
    }
  });
}
runForm('operatorForm',async()=>{
  const name=el('operatorName').value.trim();
  if(!name)throw new Error('Enter the transport operator name.');
  return supabase.from('bus_operators').insert({name,operator_type:el('operatorType').value,phone:el('operatorPhone').value.trim()||null}).select('id').single();
},'Transport operator');
runForm('busForm',async()=>{
  const display_name=el('busName').value.trim();
  if(!display_name)throw new Error('Enter the bus name or route number.');
  const registration_number=el('busRegistration').value.trim()||null;
  return supabase.from('buses').insert({display_name,operator_id:el('busOperator').value||null,registration_number,bus_type:el('busType').value.trim()||null}).select('id').single();
},'Bus');
runForm('routeForm',async()=>{
  const origin=el('routeOrigin').value.trim(), destination=el('routeDestination').value.trim();
  if(!origin||!destination)throw new Error('Enter both the route origin and destination.');
  if(origin.toLowerCase()===destination.toLowerCase())throw new Error('Origin and destination must be different.');
  const via=el('routeVia').value.split(',').map(x=>x.trim()).filter(Boolean);
  return supabase.from('routes').insert({name:origin+' to '+destination,origin,destination,via_stops:via}).select('id').single();
},'Route');


runForm('tripForm',async()=>{
  if(!el('tripBus').value||!el('tripRoute').value||!el('tripDate').value)throw new Error('Choose a bus, route and service date.');
  return supabase.from('trips').insert({
    bus_id:el('tripBus').value,route_id:el('tripRoute').value,service_date:el('tripDate').value,
    scheduled_departure:el('tripDeparture').value||null,scheduled_arrival:el('tripArrival').value||null,status:'scheduled'
  }).select('id').single();
},'Bus trip');

runForm('gpsDeviceForm',async()=>{
  const bytes=new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  const tokenHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  const result=await supabase.from('gps_devices').insert({
    bus_id:el('gpsDeviceBus').value,
    token_hash:tokenHash,
    label:el('gpsDeviceLabel').value.trim()||null
  }).select('id').single();
  if(result.error)throw result.error;
  if(!result.data?.id)throw new Error('The database did not confirm GPS device registration.');
  el('gpsTokenValue').textContent=token;
  el('gpsTokenPanel').hidden=false;
  el('copyGpsToken').dataset.token=token;
  return result;
});
runForm('scheduleForm',async()=>{
  const days=Array.from(document.querySelectorAll('.admin-days input:checked')).map(x=>Number(x.value));
  if(!el('scheduleRoute').value||!el('scheduleBus').value)throw new Error('Add/select a bus and route before creating a timetable entry.');
  if(!el('scheduleDeparture').value)throw new Error('Choose a departure time.');
  if(!days.length)throw new Error('Select at least one service day.');
  return supabase.from('bus_schedules').insert({route_id:el('scheduleRoute').value,bus_id:el('scheduleBus').value,departure_time:el('scheduleDeparture').value,arrival_time:el('scheduleArrival').value||null,days_of_week:days,service_label:el('scheduleLabel').value.trim()||null}).select('id').single();
},'Bus timetable entry');


function syncAdminSectionNavigation(){
  const nav=document.querySelector('.admin-nav');
  if(!nav)return;
  const links=[...nav.querySelectorAll('a[href^="#"]')];
  const current=location.hash;
  links.forEach(link=>{
    const active=Boolean(current)&&link.getAttribute('href')===current;
    if(active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function installAdminSectionNavigation(){
  const nav=document.querySelector('.admin-nav');
  if(!nav||nav.dataset.navigationReady==='true')return;
  nav.dataset.navigationReady='true';
  nav.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link||!nav.contains(link))return;
    const target=document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if(!target)return;
    target.setAttribute('tabindex','-1');
    window.setTimeout(()=>target.focus({preventScroll:true}),0);
  });
  window.addEventListener('hashchange',syncAdminSectionNavigation);
  syncAdminSectionNavigation();
}
async function showDashboard(user){
  if(!requireAdmin(user)){loginPanel.hidden=false;dashboard.hidden=true;return;}
  loginPanel.hidden=true;dashboard.hidden=false;
  installAdminSectionNavigation();
  el('adminIdentity').textContent='Signed in: '+(user.email||'Administrator');
  try{await loadAll();message(status,'Admin access verified.','success');}
  catch(error){message(status,'Could not load admin data: '+error.message,'error');}
}
el('adminSignOut').addEventListener('click',async()=>{await supabase.auth.signOut();dashboard.hidden=true;loginPanel.hidden=false;el('adminPassword').value='';});
supabase.auth.onAuthStateChange((event, session)=>{
  if(event==='SIGNED_OUT'||(event==='TOKEN_REFRESHED'&&!session)){
    dashboard.hidden=true;loginPanel.hidden=false;el('adminPassword').value='';
    message(loginMessage,'Your administrator session ended. Please sign in again.','error');
  }
});
const {data:{session}}=await supabase.auth.getSession();
if(session) await showDashboard(session.user);


async function deleteRecord(table,id,description){
  if(!confirm(adminText('Permanently delete this '+table.replaceAll('_',' ')+ '?\n'+description+'\nThis cannot be undone.','இந்தப் பதிவை நிரந்தரமாக நீக்கவா?\n'+description+'\nஇந்தச் செயலை மீட்டெடுக்க முடியாது.')))return;;
  message(status,'Deleting…');
  const {error}=await supabase.from(table).delete().eq('id',id);
  if(error){message(status,'Delete failed: '+error.message,'error');return;}
  message(status,'Record permanently deleted.','success'); await loadAll();
}
function publicationLabel(item){const now=Date.now();if(item.is_archived)return 'Archived';if(!item.is_published)return 'Draft';if(item.publish_at&&Date.parse(item.publish_at)>now)return 'Scheduled · '+formatAdminDate(item.publish_at);if(item.expires_at&&Date.parse(item.expires_at)<=now)return 'Expired';return 'Published';}
function renderContentList(hostId, items, label, table) {
  const host=el(hostId); if(!host)return; host.replaceChildren();
  if(!items.length){host.textContent='No records yet.';return;}
  items.forEach(item=>{
    const row=document.createElement('div');row.className='admin-list-row';
    const detail=document.createElement('span');detail.textContent=(item.is_archived?'Archived · ':'')+label(item);
    const actions=document.createElement('span');actions.className='admin-row-actions';
    const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';
    edit.addEventListener('click',()=>editContent(table,item).catch(error=>message(status,'Could not open editor: '+error.message,'error')));
    const button=document.createElement('button');button.type='button';button.textContent=item.is_published?'Unpublish':'Publish';
    button.addEventListener('click',async()=>{
      button.disabled=true;
      try{
        const publishing=!item.is_published;
        const patch={is_published:publishing};
        if(table==='news'){patch.published_at=publishing?new Date().toISOString():null;patch.publish_at=null;}
        if(table==='events')patch.publish_at=null;
        const {data,error}=await supabase.from(table).update(patch).eq('id',item.id).select('id,is_published');
        if(error)throw error;
        if(!data?.length)throw new Error('No record was updated. Your administrator session may have expired.');
        message(status,publishing?'Published successfully.':'Unpublished successfully.','success');await loadAll();
      }catch(error){message(status,error.message||'Publication failed.','error');}
      finally{button.disabled=false;}
    });
    const archive=document.createElement('button');archive.type='button';archive.textContent=item.is_archived?'Restore':'Archive';
    archive.addEventListener('click',async()=>{archive.disabled=true;try{const {error}=await supabase.from(table).update({is_archived:!item.is_archived}).eq('id',item.id);if(error)throw error;message(status,item.is_archived?'Record restored.':'Record archived.','success');await loadAll();}catch(error){message(status,error.message,'error');}finally{archive.disabled=false;}});
    const remove=document.createElement('button');remove.type='button';remove.textContent='Delete permanently';remove.className='danger-button';
    remove.addEventListener('click',()=>deleteRecord(table,item.id,label(item)).catch(error=>message(status,'Delete failed: '+error.message,'error')));
    actions.append(edit,button,archive,remove);row.append(detail,actions);host.appendChild(row);
  });
}

function renderPlatformContent(){
 const host=el('platformContentList');if(!host)return;host.replaceChildren();
 if(!platformContent.length){host.textContent='No extra website content yet.';return;}
 platformContent.forEach(item=>{
  const row=document.createElement('div');row.className='admin-list-row';const detail=document.createElement('span');detail.textContent=(item.is_archived?'Archived · ':'')+item.content_type+' · '+(item.is_published?'Published':'Draft')+' · '+item.title;
  const actions=document.createElement('span');actions.className='admin-row-actions';
  const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.addEventListener('click',async()=>{
   const fields=[['title','English title'],['title_ta','Tamil title'],['description','English description'],['description_ta','Tamil description'],['category','Category'],['target_url','HTTPS link URL'],['location_text','Location / venue'],['sort_order','Display order']];
   const patch=await openEditDialog('Edit website content',fields,item);
   if(!patch)return;
   patch.sort_order=Number(patch.sort_order)||0;
   if(patch.image_url&&!patch.image_alt){message(status,'Add meaningful alternative text for this image.','error');return;}
   if((patch.image_url&&!/^https:\/\//i.test(patch.image_url))||(patch.target_url&&!/^https:\/\//i.test(patch.target_url))){message(status,'Media and link URLs must use HTTPS.','error');return;}
   const {error}=await supabase.from('platform_content').update(patch).eq('id',item.id);if(error){message(status,error.message,'error');return;}message(status,'Website content updated.','success');await loadAll();
  });
  const moveUp=document.createElement('button');moveUp.type='button';moveUp.textContent='Move up';moveUp.setAttribute('aria-label','Move '+item.title+' up');moveUp.addEventListener('click',async()=>{moveUp.disabled=true;try{const {error}=await supabase.from('platform_content').update({sort_order:Number(item.sort_order||0)-1}).eq('id',item.id);if(error)throw error;await loadAll();}catch(error){message(status,error.message,'error');}finally{moveUp.disabled=false;}});
  const moveDown=document.createElement('button');moveDown.type='button';moveDown.textContent='Move down';moveDown.setAttribute('aria-label','Move '+item.title+' down');moveDown.addEventListener('click',async()=>{moveDown.disabled=true;try{const {error}=await supabase.from('platform_content').update({sort_order:Number(item.sort_order||0)+1}).eq('id',item.id);if(error)throw error;await loadAll();}catch(error){message(status,error.message,'error');}finally{moveDown.disabled=false;}});
  const toggle=document.createElement('button');toggle.type='button';toggle.textContent=item.is_published?'Unpublish':'Publish';toggle.addEventListener('click',async()=>{toggle.disabled=true;try{const {data,error}=await supabase.from('platform_content').update({is_published:!item.is_published}).eq('id',item.id).select('id,is_published');if(error)throw error;if(!data?.length)throw new Error('No record was updated. Check your administrator session.');message(status,item.is_published?'Content unpublished.':'Content published.','success');await loadAll();}catch(error){message(status,error.message||'Publication failed.','error');}finally{toggle.disabled=false;}});
  const archive=document.createElement('button');archive.type='button';archive.textContent=item.is_archived?'Restore':'Archive';archive.addEventListener('click',async()=>{archive.disabled=true;try{const {error}=await supabase.from('platform_content').update({is_archived:!item.is_archived}).eq('id',item.id);if(error)throw error;message(status,item.is_archived?'Content restored.':'Content archived.','success');await loadAll();}catch(error){message(status,error.message,'error');}finally{archive.disabled=false;}});
  const remove=document.createElement('button');remove.type='button';remove.textContent='Delete permanently';remove.className='danger-button';remove.addEventListener('click',()=>deleteRecord('platform_content',item.id,item.title));
  actions.append(edit,moveUp,moveDown,toggle,archive,remove);row.append(detail,actions);host.appendChild(row);
 });
}
wireVillageImageUpload('platformContentImageFile', 'platformContentImage', 'platformContentImageUploadStatus', 'platformContentImagePreview');
function wireImagePreview(urlId, previewId) {
  const field = el(urlId), preview = el(previewId);
  if (!field || !preview) return;
  field.addEventListener('input', () => {
    const value = field.value.trim();
    if (value.startsWith('https://')) { preview.src = value; preview.hidden = false; }
    else { preview.removeAttribute('src'); preview.hidden = true; }
  });
  field.form?.addEventListener('reset', () => {
    preview.removeAttribute('src');
    preview.hidden = true;
  });
}
wireImagePreview('platformContentImage', 'platformContentImagePreview');


/* Optional demo pack: create draft-only examples, never publish fabricated village facts. */
el('loadDemoContent')?.addEventListener('click',async()=>{
 const button=el('loadDemoContent'),output=el('demoContentStatus');
 if(!window.confirm('Add sample draft content for news, events, businesses, services, advertisements, gallery, videos and projects? Nothing will be published and existing records will not be changed.'))return;
 button.disabled=true;output.textContent='Adding sample drafts…';
 const news=[{title:'[DEMO] Village community update',title_ta:'[மாதிரி] கிராம சமூக அறிவிப்பு',body:'Sample content only. Replace this draft with a verified Maramadakki announcement before publishing.',body_ta:'இது மாதிரி உள்ளடக்கம் மட்டுமே. வெளியிடுவதற்கு முன் சரிபார்க்கப்பட்ட அறிவிப்பால் மாற்றவும்.',is_published:false}];
 const events=[{title:'[DEMO] Community gathering',title_ta:'[மாதிரி] சமூகக் கூட்டம்',description:'Sample event draft. Confirm the actual date, time and venue before publishing.',description_ta:'மாதிரி நிகழ்வு. வெளியிடுவதற்கு முன் உண்மையான தேதி, நேரம் மற்றும் இடத்தை உறுதிப்படுத்தவும்.',venue:'Venue to be confirmed',starts_at:null,ends_at:null,is_published:false}];
 const businesses=[{name:'[DEMO] Local business listing',name_ta:'[மாதிரி] உள்ளூர் வணிகப் பதிவு',category:'Sample category',description:'Replace this sample with a real business name, verified contact details and owner-approved description.',description_ta:'உண்மையான வணிகப் பெயர், சரிபார்க்கப்பட்ட தொடர்பு விவரங்கள் மற்றும் உரிமையாளர் ஒப்புதல் பெற்ற விளக்கத்தால் மாற்றவும்.',address:'Address to be confirmed',phone:null,is_published:false}];
 const content=[
 {content_type:'service',title:'[DEMO] Public service information',title_ta:'[மாதிரி] பொது சேவைத் தகவல்',description:'Add verified office details, opening hours and contact information.',description_ta:'சரிபார்க்கப்பட்ட அலுவலக விவரங்கள், வேலை நேரம் மற்றும் தொடர்புத் தகவலைச் சேர்க்கவும்.',category:'Sample · verify before publishing',is_published:false},
 {content_type:'advertisement',title:'[DEMO] Local advertisement',title_ta:'[மாதிரி] உள்ளூர் விளம்பரம்',description:'Replace with an owner-approved promotion and valid contact details.',description_ta:'உரிமையாளர் ஒப்புதல் பெற்ற விளம்பரம் மற்றும் சரியான தொடர்பு விவரங்களால் மாற்றவும்.',category:'Sample · verify before publishing',is_published:false},
 {content_type:'gallery',title:'[DEMO] Village photo placeholder',title_ta:'[மாதிரி] கிராமப் புகைப்பட இடமாற்று',description:'Upload an approved village photo and add accurate alternative text.',description_ta:'ஒப்புதல் பெற்ற கிராமப் புகைப்படத்தைப் பதிவேற்றி சரியான மாற்று உரையைச் சேர்க்கவும்.',category:'Sample · add real photo',is_published:false},
 {content_type:'video',title:'[DEMO] Village video placeholder',title_ta:'[மாதிரி] கிராமக் காணொளி இடமாற்று',description:'Add a verified HTTPS video link and a short description.',description_ta:'சரிபார்க்கப்பட்ட HTTPS காணொளி இணைப்பையும் சுருக்கமான விளக்கத்தையும் சேர்க்கவும்.',category:'Sample · add real video',is_published:false},
 {content_type:'project',title:'[DEMO] Village development project',title_ta:'[மாதிரி] கிராம வளர்ச்சித் திட்டம்',description:'Sample project draft. Replace with an approved project description and verified progress before publishing.',description_ta:'மாதிரி திட்ட வரைவு. வெளியிடுவதற்கு முன் அங்கீகரிக்கப்பட்ட திட்ட விளக்கம் மற்றும் சரிபார்க்கப்பட்ட முன்னேற்றத்தால் மாற்றவும்.',category:'Sample · verify before publishing',is_published:false}
 ];
 try{
  for(const [table,rows] of [['news',news],['events',events],['businesses',businesses],['platform_content',content]]){const {error}=await supabase.from(table).insert(rows);if(error)throw error;}
  output.textContent='Demo drafts added. Review and replace every [DEMO] item before publishing. Bus schedules were not changed.';
  await loadAll();
 }catch(error){output.textContent='Demo pack could not be completed: '+(error.message||'Please check permissions and try again.');}
 finally{button.disabled=false;}
});

el('platformContentForm')?.addEventListener('submit',async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type=submit]');button.disabled=true;
 try{
  const image=el('platformContentImage').value.trim()||null,target=el('platformContentTarget').value.trim()||null,imageAlt=el('platformContentImageAlt').value.trim()||null;
  if((image&&!/^https:\/\//i.test(image))||(target&&!/^https:\/\//i.test(target)))throw new Error('Image and link URLs must use HTTPS.');
  if(image&&!imageAlt)throw new Error('Add meaningful alternative text for this image.');
  const payload={content_type:el('platformContentType').value,title:el('platformContentTitle').value.trim(),title_ta:el('platformContentTitleTa').value.trim()||null,description:el('platformContentDescription').value.trim()||null,description_ta:el('platformContentDescriptionTa').value.trim()||null,category:el('platformContentCategory').value.trim()||null,image_url:image,image_alt:imageAlt,target_url:target,location_text:el('platformContentLocation').value.trim()||null,sort_order:Number(el('platformContentOrder').value)||0,is_published:el('platformContentPublish').checked};
  const {error}=await supabase.from('platform_content').insert(payload);if(error)throw error;form.reset();el('platformContentOrder').value='0';message(status,'Website content added.','success');await loadAll();
 }catch(error){message(status,error.message||'Could not save content.','error');}finally{button.disabled=false;}
});

function renderComplaints(){
  const host=el('complaintList');if(!host)return;host.replaceChildren();
  if(!complaints.length){host.textContent='No community reports have been submitted.';return;}
  complaints.forEach(item=>{
    const row=document.createElement('article');row.className='admin-complaint';
    const heading=document.createElement('h3');heading.textContent=item.reference_code+' · '+item.subject;
    const detail=document.createElement('p');detail.textContent=item.category+' · '+item.description+' · '+(item.location_text||'Location not supplied')+' · Submitted '+formatAdminDate(item.created_at);
    const contact=document.createElement('p');contact.textContent='Contact (private): '+[item.contact_name,item.contact_phone].filter(Boolean).join(' · ');
    const history=document.createElement('div');history.className='complaint-history';
    complaintUpdates.filter(update=>update.complaint_id===item.id).forEach(update=>{const line=document.createElement('p');line.textContent=formatAdminDate(update.created_at)+' · '+update.status+(update.note?' · '+update.note:'');history.appendChild(line);});
    const controls=document.createElement('div');controls.className='admin-row-actions';
    const select=document.createElement('select');
    [['received','Received'],['reviewing','Reviewing'],['in_progress','In progress'],['resolved','Resolved'],['rejected','Rejected']].forEach(([v,l])=>{const op=document.createElement('option');op.value=v;op.textContent=l;select.appendChild(op);});
    select.value=item.status;
    const note=document.createElement('input');note.type='text';note.maxLength=500;note.placeholder='Private admin note / action taken';
    const save=document.createElement('button');save.type='button';save.textContent='Update status';
    save.addEventListener('click',async()=>{
      save.disabled=true;
      try{
        const {error}=await supabase.from('complaints').update({status:select.value,updated_at:new Date().toISOString()}).eq('id',item.id);
        if(error)throw error;
        const {error:historyError}=await supabase.from('complaint_updates').insert({complaint_id:item.id,status:select.value,note:note.value.trim()||null});
        if(historyError)throw historyError;
        message(status,'Complaint updated.','success');await loadAll();
      }catch(error){message(status,error.message,'error');}
      finally{save.disabled=false;}
    });
    controls.append(select,note,save);row.append(heading,detail,contact,history,controls);host.appendChild(row);
  });
}
function localDateValue(value){return value?new Date(value).toISOString():null;}
async function sendAdminPush(topic,title,body,url,titleTa='',bodyTa=''){
 const {data:{session}}=await supabase.auth.getSession();
 if(!session?.access_token)throw new Error('Administrator session expired.');
 const response=await fetch('https://vrcitjefafdpigcsebiv.supabase.co/functions/v1/push-send',{
  method:'POST',
  headers:{'Content-Type':'application/json','apikey':'sb_publishable_O_8Vafm12atS38AbjB21Eg_X0QfGOIv','Authorization':'Bearer '+session.access_token},
  body:JSON.stringify({topic,title:String(title||'Maramadakki update').slice(0,100),body:String(body||'There is a new village update.').slice(0,240),title_ta:String(titleTa||'').slice(0,100),body_ta:String(bodyTa||'').slice(0,240),url})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||'Notification could not be sent.');
 return result;
}

function wireAdminForm(id, table, build){
  const form=el(id);if(!form)return;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.submitter||form.querySelector('button[type="submit"]');
    const mode=button?.dataset.publishMode||'draft';
    const buttons=[...form.querySelectorAll('button[type="submit"]')];
    buttons.forEach(item=>item.disabled=true);
    form.setAttribute('aria-busy','true');
    try{
      const payload=build(mode);
      if(!payload.title||!payload.title_ta)throw new Error('Enter the title in both English and Tamil.');
      if(table==='news'&&(!payload.body||!payload.body_ta))throw new Error('Enter the content in both English and Tamil.');
      if(table==='events'&&payload.starts_at&&payload.ends_at&&new Date(payload.ends_at)<new Date(payload.starts_at)) throw new Error('Event end time must be after start time.');
      if(payload.publish_at&&Date.parse(payload.publish_at)<=Date.now()) throw new Error('Choose a future publication date.');
      if(payload.expires_at&&Date.parse(payload.expires_at)<=(payload.publish_at?Date.parse(payload.publish_at):Date.now())) throw new Error('The hide-after date must be later than publication.');
      if(mode==='schedule'&&!payload.publish_at)throw new Error('Choose a future publication date before scheduling.');
      payload.is_published=mode==='publish'||mode==='schedule'||Boolean(payload.publish_at);
      if(mode==='publish'){payload.publish_at=null;if(table==='news')payload.published_at=new Date().toISOString();}
      if(mode==='draft'){payload.publish_at=null;if(table==='news')payload.published_at=null;payload.is_published=false;}
      const {data,error}=await supabase.from(table).insert(payload).select('id,is_published').single();
      if(error)throw error;
      if(!data?.id)throw new Error('The database did not confirm the new record.');
      let notice=payload.is_published?' Published successfully.':' Saved as draft.';
      const shouldNotify=table==='news'?el('newsNotify')?.checked:el('eventNotify')?.checked;
      if(mode==='publish'&&shouldNotify){
        try{
          const title=payload.title,summary=table==='news'?payload.body:payload.description;
          const result=await sendAdminPush(table==='news'?'news':'events',title,summary||title,table==='news'?'/#news':'/#events',payload.title_ta,table==='news'?payload.body_ta:payload.description_ta);
          notice+=' Notification sent to '+(result.sent??0)+' devices.';
        }catch(pushError){notice+=' Content is live, but notification failed: '+pushError.message;}
      }
      form.reset();message(status,notice,'success');await loadAll();
    }catch(error){message(status,(error.message||'Save failed.')+' Please check your administrator session and try again.','error');}
    finally{buttons.forEach(item=>item.disabled=false);form.removeAttribute('aria-busy');}
  });
}
wireAdminForm('newsForm','news',mode=>({
  title:el('newsTitle').value.trim(),title_ta:el('newsTitleTa').value.trim(),
  body:el('newsBody').value.trim(),body_ta:el('newsBodyTa').value.trim(),
  published_at:null,publish_at:mode==='publish'||mode==='draft'?null:localDateValue(el('newsPublishAt').value),expires_at:localDateValue(el('newsExpiresAt').value),is_published:false
}));
wireAdminForm('eventForm','events',mode=>({
  title:el('eventTitle').value.trim(),title_ta:el('eventTitleTa').value.trim(),
  description:el('eventDescription').value.trim()||null,description_ta:el('eventDescriptionTa').value.trim()||null,
  venue:el('eventVenue').value.trim()||null,starts_at:localDateValue(el('eventStarts').value),ends_at:localDateValue(el('eventEnds').value),
  publish_at:mode==='publish'||mode==='draft'?null:localDateValue(el('eventPublishAt').value),expires_at:localDateValue(el('eventExpiresAt').value),is_published:false
}));
wireAdminForm('businessForm','businesses',()=>({
  name:el('businessName').value.trim(),name_ta:el('businessNameTa').value.trim(),
  category:el('businessCategory').value.trim()||null,description:el('businessDescription').value.trim()||null,
  description_ta:el('businessDescriptionTa').value.trim()||null,address:el('businessAddress').value.trim()||null,
  phone:el('businessPhone').value.trim()||null,is_published:el('businessPublish').checked
}));


async function editContent(table,item){
  const fields=table==='news'
    ? [['title','English title'],['title_ta','Tamil title'],['body','English content'],['body_ta','Tamil content'],['image_url','HTTPS image URL'],['image_alt','Image alternative text'],['publish_at','Publish at (ISO date/time)'],['expires_at','Hide after (ISO date/time)']]
    : table==='events'
      ? [['title','English title'],['title_ta','Tamil title'],['description','English description'],['description_ta','Tamil description'],['venue','Venue'],['starts_at','Start date/time (ISO format)'],['ends_at','End date/time (ISO format)'],['publish_at','Publish at (ISO date/time)'],['expires_at','Hide after (ISO date/time)']]
      : [['name','English business name'],['name_ta','Tamil business name'],['category','Category'],['description','English description'],['description_ta','Tamil description'],['address','Address / landmark'],['phone','Phone (owner permission required)']];
  const patch=await openEditDialog('Edit '+table,fields,item);
  if(!patch)return;
  if(table==='events'&&patch.starts_at&&patch.ends_at&&new Date(patch.ends_at)<new Date(patch.starts_at)){message(status,'Event end time must be after start time.','error');return;}
  const {error}=await supabase.from(table).update(patch).eq('id',item.id);
  if(error){message(status,error.message,'error');return;}
  message(status,'Content updated.','success');await loadAll();
}

const pushForm=el('pushForm');
if(pushForm)pushForm.addEventListener('submit',async event=>{
 event.preventDefault();
 const output=el('pushMessage');
 const button=pushForm.querySelector('button[type="submit"]');button.disabled=true;
 try{
  const {data:{session}}=await supabase.auth.getSession();
  if(!session?.access_token)throw new Error('Administrator session expired. Please sign in again.');
  const payload={topic:el('pushTopic').value,title:el('pushTitle').value.trim(),body:el('pushBody').value.trim(),url:el('pushUrl').value.trim()||'/'};
  const response=await fetch('https://vrcitjefafdpigcsebiv.supabase.co/functions/v1/push-send',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_O_8Vafm12atS38AbjB21Eg_X0QfGOIv','Authorization':'Bearer '+session.access_token},body:JSON.stringify({...payload,title_ta:el('pushTitleTa').value.trim(),body_ta:el('pushBodyTa').value.trim()})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'Notification could not be sent.');
  message(output,'Sent: '+result.sent+' · Failed: '+result.failed+' · Expired devices removed: '+result.expired,'success');
 }catch(error){message(output,error.message||'Notification could not be sent.','error');}
 finally{button.disabled=false;}
});

window.addEventListener('maramadakki:language-change',()=>{if(dashboard&&!dashboard.hidden)loadAll().catch(error=>message(status,'Could not refresh admin data: '+error.message,'error'));});
