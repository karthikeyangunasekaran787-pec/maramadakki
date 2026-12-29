/* Complete English/Tamil interface translations. Dynamic community records use their Tamil database fields. */
(() => {
  const dictionary = {
  "Welcome to": "வரவேற்கிறோம்",
  "Village Portal": "கிராம இணையதளம்",
  "View Bus Timings": "பேருந்து நேரங்களைக் காண்க",
  "Village News & Updates": "கிராமச் செய்திகள் மற்றும் அறிவிப்புகள்",
  "Stay informed with latest community announcements": "சமூக அறிவிப்புகளை உடனுக்குடன் அறிந்து கொள்ளுங்கள்",
  "Community Alert:": "சமூக அறிவிப்பு:",
  "Village Meeting on Nov 15 at 5 PM near the temple. All residents welcome(under testing).": "நவம்பர் 15 மாலை 5 மணிக்கு கோயில் அருகே கிராமக் கூட்டம். அனைவரும் வரவேற்கப்படுகிறார்கள் (சோதனை அறிவிப்பு).",
  "Notice:": "அறிவிப்பு:",
  "School Scholarship applications open till March 31. Merit-based awards for(under testing) 50 students.": "மார்ச் 31 வரை பள்ளி உதவித்தொகைக்கு விண்ணப்பிக்கலாம். தகுதி அடிப்படையில் 50 மாணவர்களுக்கு வழங்கப்படும் (சோதனை அறிவிப்பு).",
  "Important:": "முக்கியம்:",
  "Water supply maintenance scheduled April 2-3. Make arrangements (under testing)accordingly.": "ஏப்ரல் 2–3 தேதிகளில் குடிநீர் பராமரிப்பு நடைபெறும் (சோதனை அறிவிப்பு). தேவையான ஏற்பாடுகளைச் செய்யவும்.",
  "Update:": "புதுப்பிப்பு:",
  "New health camp on March 25 at PHC. Free checkups for (under testing)all age groups.": "மார்ச் 25 அன்று அரசு ஆரம்ப சுகாதார நிலையத்தில் இலவச மருத்துவ முகாம் (சோதனை அறிவிப்பு).",
  "About Maramadakki": "மரமடக்கி பற்றி",
  "History & Map": "வரலாறு மற்றும் வரைபடம்",
  "Disclaimer": "பொறுப்புத் துறப்பு",
  "Bus Timings": "பேருந்து நேரங்கள்",
  "Departures from Maramadakki": "மரமடக்கியிலிருந்து புறப்படும் பேருந்துகள்",
  "Published timetable information — confirm with the operator before travel.": "வெளியிடப்பட்ட பேருந்து நேரங்கள் — பயணத்திற்கு முன் பேருந்து இயக்குநரிடம் உறுதிப்படுத்தவும்.",
  "GPS tracking: not live yet.": "GPS கண்காணிப்பு: இன்னும் நேரலை இல்லை.",
  "Live locations will appear only after participating bus operators connect an authorised GPS device. Timetable entries are not live vehicle locations.": "பங்கேற்கும் பேருந்து இயக்குநர்கள் அங்கீகரிக்கப்பட்ட GPS சாதனத்தை இணைத்த பிறகே நேரலை இருப்பிடம் காட்டப்படும். அட்டவணை நேரங்கள் நேரலை இருப்பிடங்கள் அல்ல.",
  "Database: checking connection…": "தரவுத்தளம்: இணைப்பு சரிபார்க்கப்படுகிறது…",
  "Search by destination or bus name...": "இடம் அல்லது பேருந்துப் பெயரைத் தேடுங்கள்...",
  "Bus Name": "பேருந்துப் பெயர்",
  "Time": "நேரம்",
  "Via": "வழியாக",
  "Destination": "செல்லுமிடம்",
  "Bus": "பேருந்து",
  "Departure": "புறப்படும் நேரம்",
  "Service days": "சேவை நாட்கள்",
  "Operator": "இயக்குநர்",
  "Village Events": "கிராம நிகழ்வுகள்",
  "Community programmes and upcoming events": "சமூக நிகழ்ச்சிகள் மற்றும் வரவிருக்கும் நிகழ்வுகள்",
  "Local Business Directory": "உள்ளூர் வணிகப் பட்டியல்",
  "Find shops and services in the village": "கிராமத்தில் உள்ள கடைகள் மற்றும் சேவைகளைக் கண்டறியுங்கள்",
  "Search businesses": "வணிகங்களைத் தேடுங்கள்",
  "Search by name or category": "பெயர் அல்லது வகை மூலம் தேடுங்கள்",
  "Community Issue Reporting": "சமூகப் பிரச்சினைகளைப் பதிவு செய்யுங்கள்",
  "Report a local issue to the platform administrator. This is a community reporting channel, not an official government grievance portal.": "உள்ளூர் பிரச்சினையை இணையதள நிர்வாகியிடம் தெரிவிக்கலாம். இது சமூகப் புகார் வசதி மட்டுமே; அரசு குறைதீர் இணையதளம் அல்ல.",
  "Issue category": "பிரச்சினையின் வகை",
  "Choose category": "வகையைத் தேர்ந்தெடுக்கவும்",
  "Roads and streetlights": "சாலைகள் மற்றும் தெருவிளக்குகள்",
  "Water and drainage": "குடிநீர் மற்றும் வடிகால்",
  "Waste management": "குப்பை மேலாண்மை",
  "Public transport": "பொதுப் போக்குவரத்து",
  "Public facilities": "பொது வசதிகள்",
  "Other": "மற்றவை",
  "Subject": "தலைப்பு",
  "Description": "விளக்கம்",
  "Location / landmark (optional)": "இடம் / அடையாளம் (விருப்பம்)",
  "Your name (optional)": "உங்கள் பெயர் (விருப்பம்)",
  "Phone (optional)": "தொலைபேசி எண் (விருப்பம்)",
  "I agree to share this information with the platform administrator for follow-up.": "தொடர்ந்து நடவடிக்கை எடுக்க இந்தத் தகவலை இணையதள நிர்வாகியுடன் பகிர ஒப்புக்கொள்கிறேன்.",
  "Submit issue": "பிரச்சினையைச் சமர்ப்பிக்கவும்",
  "Please do not submit emergencies, passwords, identity documents, or sensitive personal information. Your contact details are private to the administrator and are not shown publicly.": "அவசரநிலை விவரங்கள், கடவுச்சொற்கள், அடையாள ஆவணங்கள் அல்லது ரகசியத் தனிப்பட்ட தகவல்களை அனுப்ப வேண்டாம். உங்கள் தொடர்பு விவரங்கள் நிர்வாகிக்கு மட்டுமே தெரியும்; பொதுவில் காட்டப்படாது.",
  "Public Services": "பொது சேவைகள்",
  "Advertisements": "விளம்பரங்கள்",
  "Village Stories": "கிராமக் காட்சிகள்",
  "Watch scenes from the fields": "வயல்வெளிக் காட்சிகளைக் காணுங்கள்",
  "Gallery": "புகைப்படத் தொகுப்பு",
  "Send the village photos to our email or instagram page for uploading...": "கிராமப் புகைப்படங்களைப் பதிவேற்ற எங்கள் மின்னஞ்சல் அல்லது இன்ஸ்டாகிராம் பக்கத்திற்கு அனுப்புங்கள்...",
  "Contact": "தொடர்பு",
  "Stay connected with the council": "தொடர்பில் இருங்கள்",
  "Your Name": "உங்கள் பெயர்",
  "Enter your name": "உங்கள் பெயரை உள்ளிடுங்கள்",
  "Your Email": "உங்கள் மின்னஞ்சல்",
  "Message": "செய்தி",
  "Type your message here...": "உங்கள் செய்தியை இங்கே எழுதுங்கள்...",
  "Send Email": "மின்னஞ்சல் அனுப்புங்கள்",
  "This will open your email app with the message filled in.": "செய்தி நிரப்பப்பட்ட நிலையில் உங்கள் மின்னஞ்சல் செயலி திறக்கும்.",
  "Follow us on Instagram": "இன்ஸ்டாகிராமில் எங்களைப் பின்தொடருங்கள்",
  "Quick updates, village news, and community moments.": "உடனடி தகவல்கள், கிராமச் செய்திகள் மற்றும் சமூக நிகழ்வுகள்.",
  "Follow": "பின்தொடரவும்",
  "Home": "முகப்பு",
  "About": "அறிமுகம்",
  "Admin": "நிர்வாகம்",
  "Privacy Policy": "தனியுரிமைக் கொள்கை",
  "Secure administrator sign in": "பாதுகாப்பான நிர்வாகி உள்நுழைவு",
  "Only the authorised platform administrator can sign in. Public registration is disabled.": "அங்கீகரிக்கப்பட்ட இணையதள நிர்வாகி மட்டுமே உள்நுழைய முடியும். பொதுப் பதிவு முடக்கப்பட்டுள்ளது.",
  "Email": "மின்னஞ்சல்",
  "Password": "கடவுச்சொல்",
  "Sign in": "உள்நுழைக",
  "Sign out": "வெளியேறு",
  "Administrator": "நிர்வாகி",
  "Back to website": "இணையதளத்திற்குத் திரும்பு",
  "Bus operators": "பேருந்து இயக்குநர்கள்",
  "Buses": "பேருந்துகள்",
  "Routes": "வழித்தடங்கள்",
  "Daily bus trips": "தினசரி பேருந்துப் பயணங்கள்",
  "GPS device registration": "GPS சாதனப் பதிவு",
  "Bus timetable": "பேருந்து கால அட்டவணை",
  "Operator name": "இயக்குநர் பெயர்",
  "Operator type": "இயக்குநர் வகை",
  "Government": "அரசு",
  "Private": "தனியார்",
  "Add operator": "இயக்குநரைச் சேர்க்கவும்",
  "Bus name / number": "பேருந்துப் பெயர் / எண்",
  "Registration number (optional)": "பதிவு எண் (விருப்பம்)",
  "Bus type (optional)": "பேருந்து வகை (விருப்பம்)",
  "Add bus": "பேருந்தைச் சேர்க்கவும்",
  "Origin": "தொடக்கம்",
  "Via stops (comma separated)": "வழியிலுள்ள நிறுத்தங்கள் (காற்புள்ளியால் பிரிக்கவும்)",
  "Add route": "வழித்தடத்தைச் சேர்க்கவும்",
  "Service date": "சேவை தேதி",
  "Scheduled departure": "திட்டமிட்ட புறப்பாடு",
  "Scheduled arrival": "திட்டமிட்ட வருகை",
  "Create trip": "பயணத்தை உருவாக்கவும்",
  "Device label (optional)": "சாதனப் பெயர் (விருப்பம்)",
  "Create secure device token": "பாதுகாப்பான சாதனக் குறியீட்டை உருவாக்கவும்",
  "Copy token now. It cannot be displayed again.": "இந்தக் குறியீட்டை இப்போது நகலெடுக்கவும். மீண்டும் காட்ட முடியாது.",
  "Copy token": "குறியீட்டை நகலெடுக்கவும்",
  "Arrival time (optional)": "வருகை நேரம் (விருப்பம்)",
  "Via / service note": "வழி / சேவைக் குறிப்பு",
  "Add timetable entry": "அட்டவணை பதிவைச் சேர்க்கவும்",
  "News and announcements": "செய்திகள் மற்றும் அறிவிப்புகள்",
  "Title (English)": "தலைப்பு (ஆங்கிலம்)",
  "Title (Tamil)": "தலைப்பு (தமிழ்)",
  "News content (English)": "செய்தி விவரம் (ஆங்கிலம்)",
  "News content (Tamil)": "செய்தி விவரம் (தமிழ்)",
  "Image URL (HTTPS only)": "பட இணைப்பு (HTTPS மட்டும்)",
  "Publish immediately": "உடனடியாக வெளியிடு",
  "Save news": "செய்தியைச் சேமி",
  "Events": "நிகழ்வுகள்",
  "Event title (English)": "நிகழ்வுத் தலைப்பு (ஆங்கிலம்)",
  "Event title (Tamil)": "நிகழ்வுத் தலைப்பு (தமிழ்)",
  "Description (English)": "விளக்கம் (ஆங்கிலம்)",
  "Description (Tamil)": "விளக்கம் (தமிழ்)",
  "Venue": "இடம்",
  "Starts at": "தொடங்கும் நேரம்",
  "Ends at": "முடியும் நேரம்",
  "Save event": "நிகழ்வைச் சேமி",
  "Local business directory": "உள்ளூர் வணிகப் பட்டியல்",
  "Business name (English)": "வணிகப் பெயர் (ஆங்கிலம்)",
  "Business name (Tamil)": "வணிகப் பெயர் (தமிழ்)",
  "Category": "வகை",
  "Address / landmark": "முகவரி / அடையாளம்",
  "Phone (only with owner permission)": "தொலைபேசி (உரிமையாளர் ஒப்புதலுடன் மட்டும்)",
  "Publish listing (confirm owner consent)": "பட்டியலை வெளியிடு (உரிமையாளர் ஒப்புதலை உறுதிப்படுத்தவும்)",
  "Save business": "வணிகத்தைச் சேமி",
  "Community issue reports": "சமூகப் பிரச்சினை அறிக்கைகள்",
  "📅 Events": "📅 நிகழ்வுகள்",
  "🏪 Businesses": "🏪 வணிகங்கள்",
  "📝 Complaints": "📝 புகார்கள்",
  "Bus services": "பேருந்து சேவைகள்",
  "This website is an independent community initiative created for informational and communication purposes for the residents of MARAMADAKKI village.": "இந்த இணையதளம் மரமடக்கி கிராம மக்களுக்கான தகவல் மற்றும் தொடர்பு நோக்கங்களுக்காக உருவாக்கப்பட்ட சுயாதீன சமூக முயற்சியாகும்.",
  "This website is not an official government website and is not affiliated, associated, authorized, endorsed, or sponsored by any government authority, local body, or administrative office.": "இந்த இணையதளம் அரசு இணையதளம் அல்ல. எந்த அரசு அமைப்பு, உள்ளாட்சி அமைப்பு அல்லது நிர்வாக அலுவலகத்துடனும் இணைக்கப்படவில்லை அல்லது அங்கீகரிக்கப்படவில்லை.",
  "All information provided on this website is published in good faith and for general informational purposes only. While efforts are made to keep the information accurate and up to date, no warranties are made regarding the completeness, reliability, or accuracy of the information.": "இந்த இணையதளத்தில் உள்ள தகவல்கள் பொதுத் தகவலுக்காக நல்லெண்ணத்துடன் வெளியிடப்படுகின்றன. தகவல்களைச் சரியாகவும் புதுப்பித்தும் வைக்க முயற்சி செய்கிறோம்; இருப்பினும் முழுமை அல்லது துல்லியத்திற்கான உத்தரவாதம் இல்லை.",
  "The website administrators shall not be held responsible for any loss, damage, or inconvenience arising from the use of information provided on this website.": "இந்த இணையதளத் தகவல்களைப் பயன்படுத்துவதால் ஏற்படும் இழப்பு, சேதம் அல்லது சிரமங்களுக்கு இணையதள நிர்வாகிகள் பொறுப்பேற்க மாட்டார்கள்.",
  "VAO Office": "கிராம நிர்வாக அலுவலர் அலுவலகம்",
  "Administration": "நிர்வாகம்",
  "Maramadakki Post Office": "மரமடக்கி அஞ்சலகம்",
  "Mail & Banking": "அஞ்சல் மற்றும் வங்கி சேவைகள்",
  "Village Administrative Officer for certificates & permissions.": "சான்றிதழ்கள் மற்றும் அனுமதிகளுக்கான கிராம நிர்வாக அலுவலர்.",
  "Postal services, banking, and parcel delivery.": "அஞ்சல், வங்கி மற்றும் பார்சல் விநியோக சேவைகள்.",
  "Location:": "இடம்:",
  "Hours:": "நேரம்:",
  "Contact:": "தொடர்பு:",
  "near bus stand": "பேருந்து நிலையம் அருகில்",
  "near weekly market, maramadakki": "மரமடக்கி வாரச்சந்தை அருகில்",
  "Near weekly market, maramadakki": "மரமடக்கி வாரச்சந்தை அருகில்",
  "Advertise": "விளம்பரம்",
  "Advertise With Us": "எங்களுடன் விளம்பரம் செய்யுங்கள்",
  "Send poster images or booking requests via email or Instagram.": "விளம்பரப் படங்கள் அல்லது முன்பதிவு கோரிக்கைகளை மின்னஞ்சல் அல்லது இன்ஸ்டாகிராம் மூலம் அனுப்புங்கள்.",
  "Email Us": "மின்னஞ்சல் அனுப்புங்கள்",
  "Festival: Community Gathering": "திருவிழா: சமூகக் கூடுகை",
  "Weekly Market — Fresh Produce": "வாரச்சந்தை — புதிய விளைபொருட்கள்",
  "Free Health Screening": "இலவச மருத்துவப் பரிசோதனை",
  "Village Video": "கிராம வீடியோ",
  "No buses are sharing a live GPS position right now. Check the published timetable below.": "தற்போது எந்தப் பேருந்தும் நேரலை GPS இருப்பிடத்தைப் பகிரவில்லை. கீழே உள்ள பேருந்து அட்டவணையைப் பார்க்கவும்.",
  "Live bus locations are temporarily unavailable.": "நேரலை பேருந்து இருப்பிடங்கள் தற்காலிகமாகக் கிடைக்கவில்லை.",
  "No live bus positions are available yet.": "நேரலை பேருந்து இருப்பிடங்கள் இதுவரை இல்லை.",
  "Not specified": "குறிப்பிடப்படவில்லை",
  "Daily": "தினமும்",
  "Speed unavailable": "வேகம் கிடைக்கவில்லை",
  "View location map": "இருப்பிட வரைபடத்தைக் காண்க",
  "LIVE": "நேரலை",
  "STALE": "பழைய தகவல்"
};
  const reverse = Object.fromEntries(Object.entries(dictionary).map(([en,ta])=>[ta,en]));
  const key = 'maramadakki-language';
  let language = localStorage.getItem(key) === 'ta' ? 'ta' : 'en';
  const normal = value => value.replace(/\s+/g,' ').trim();
  function translateTextNodes(root=document.body) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      const original=node.nodeValue; const clean=normal(original);
      let translated=language==='ta'?dictionary[clean]:reverse[clean];
      if(!translated && language==='ta' && /^MARAMADAKKI To (.+)$/i.test(clean)) translated='மரமடக்கியிலிருந்து '+clean.replace(/^MARAMADAKKI To /i,'')+'-க்கு';
      if(!translated && language==='en' && /^மரமடக்கியிலிருந்து (.+)-க்கு$/.test(clean)) translated='MARAMADAKKI To '+clean.replace(/^மரமடக்கியிலிருந்து /,'').replace(/-க்கு$/,'');
      if(translated) node.nodeValue=original.replace(clean,translated);
    });
    root.querySelectorAll('input[placeholder],textarea[placeholder],button[aria-label],img[alt]').forEach(node=>{
      ['placeholder','aria-label','alt'].forEach(attr=>{
        const value=node.getAttribute(attr); if(!value)return;
        const translated=language==='ta'?dictionary[value]:reverse[value];
        if(translated)node.setAttribute(attr,translated);
      });
    });
  }
  function applyLanguage() {
    document.documentElement.lang=language;
    document.querySelectorAll('[data-language-toggle]').forEach(button=>{
      button.textContent=language==='ta'?'English':'தமிழ்';
      button.setAttribute('aria-label',language==='ta'?'Switch to English':'தமிழுக்கு மாற்றவும்');
    });
    translateTextNodes();
    window.dispatchEvent(new CustomEvent('maramadakki:language-change',{detail:{language}}));
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-language-toggle]')){
      language=language==='en'?'ta':'en';localStorage.setItem(key,language);applyLanguage();
    }
  });
  window.maradamLanguage=()=>language;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',applyLanguage,{once:true});else applyLanguage();
  new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{
    if(node.nodeType===Node.ELEMENT_NODE)translateTextNodes(node);
    else if(node.nodeType===Node.TEXT_NODE){const clean=normal(node.nodeValue);const translated=language==='ta'?dictionary[clean]:reverse[clean];if(translated)node.nodeValue=node.nodeValue.replace(clean,translated);}
  }))).observe(document.documentElement,{childList:true,subtree:true});
})();