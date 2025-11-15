/* Full prototype with Rural Impact + images (Unsplash) + Hindi/Voice preserved */

// selectors
const $ = id => document.getElementById(id);
const qsAll = sel => document.querySelectorAll(sel);

// i18n short (same as before) - keep simple keys used in UI
const I18N = { en: { brand:'MIRAE', heroTitle:'Breaking stereotypes. Growing together.', heroSub:'Dedicated to rural and urban women — health, community reviews, and trusted information.' }, hi: { brand:'मिराए', heroTitle:'रिवाज तोड़ें। साथ में बढ़ें।', heroSub:'ग्रामीण और शहरी महिलाओं के लिए — स्वास्थ्य, समुदाय समीक्षा और भरोसेमंद जानकारी।' } };
let LANG = localStorage.getItem('mirae_lang') || 'en';

function applyTranslations(){
  $('brand-title').textContent = I18N[LANG].brand;
  $('hero-title').textContent = I18N[LANG].heroTitle;
  $('hero-sub').textContent = I18N[LANG].heroSub;
}
applyTranslations();
$('lang-select').value = LANG;
$('lang-select').addEventListener('change', e=>{ LANG = e.target.value; localStorage.setItem('mirae_lang', LANG); applyTranslations(); populateInfo(); });

// NAV
document.querySelectorAll('.nav-btn').forEach(btn=>{
  btn.addEventListener('click', e=>{
    qsAll('.nav-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const sec = btn.dataset.section;
    qsAll('.section').forEach(s=>s.classList.remove('visible'));
    document.getElementById(sec).classList.add('visible');
  });
});

// Period tracker - same as before
let periods = JSON.parse(localStorage.getItem('mirae_periods') || '[]');
function formatDateStr(d){ return new Date(d).toLocaleDateString(); }
function renderPeriods(){ const list=$('period-list'); list.innerHTML=''; periods.sort((a,b)=>new Date(b)-new Date(a)).forEach(d=>{const li=document.createElement('li');li.textContent=formatDateStr(d);list.appendChild(li)}); $('count').textContent=periods.length; if(periods.length<2){$('avg').textContent='—';$('next').textContent='—';return;} const sorted=[...periods].sort((a,b)=>new Date(a)-new Date(b)); let diffs=[]; for(let i=1;i<sorted.length;i++){diffs.push(Math.round((new Date(sorted[i])-new Date(sorted[i-1]))/(1000*60*60*24)))} const avg=Math.round(diffs.reduce((a,b)=>a+b,0)/diffs.length); $('avg').textContent=avg; const last=new Date(sorted[sorted.length-1]); const next=new Date(last); next.setDate(last.getDate()+avg); $('next').textContent=next.toLocaleDateString(); }
$('add-period').addEventListener('click', ()=>{ const v=$('period-date').value; if(!v) return alert(LANG==='hi'?'कृपया एक तारीख चुनें':'Choose a date'); periods.push(v); localStorage.setItem('mirae_periods', JSON.stringify(periods)); renderPeriods(); $('period-date').value='';});
$('clear-periods').addEventListener('click', ()=>{ if(!confirm(LANG==='hi'?'सभी पीरियड हटाएं?':'Clear all saved periods?')) return; periods=[]; localStorage.removeItem('mirae_periods'); renderPeriods();});
renderPeriods();

// Symptoms + analysis (same-ish)
let symptoms = JSON.parse(localStorage.getItem('mirae_symptoms') || '[]');
function renderSymptoms(){ const ul=$('symptom-list'); ul.innerHTML=''; symptoms.slice().reverse().forEach(it=>{const li=document.createElement('li');li.textContent=`${new Date(it.ts).toLocaleString()}: ${it.text}`;ul.appendChild(li)}); }
$('analyze').addEventListener('click', analyzeSymptoms);
$('clear-symptoms').addEventListener('click', ()=>{ if(!confirm(LANG==='hi'?'लॉग हटाएँ?':'Clear symptom logs?')) return; symptoms=[]; localStorage.removeItem('mirae_symptoms'); renderSymptoms(); });
renderSymptoms();

function analyzeSymptoms(){
  const raw=$('symptom-input').value.trim(); if(!raw) return alert(LANG==='hi'?'कृपया लक्षण दर्ज करें':'Enter symptoms to analyze');
  symptoms.push({text:raw,ts:Date.now()}); localStorage.setItem('mirae_symptoms', JSON.stringify(symptoms)); renderSymptoms(); $('symptom-input').value='';
  const lower=raw.toLowerCase();
  const adv=[];
  if(lower.includes('cramp')||lower.includes('cramps')||lower.includes('पेट')) adv.push(LANG==='hi'?'गर्म सेक और हल्का व्यायाम सहायक हो सकते हैं।':'Heat, light exercise and pain relief can help for cramps.');
  if(lower.includes('fatigue')||lower.includes('थकान')) adv.push(LANG==='hi'?'आयरन समृद्ध भोजन और आराम करें।':'Check iron and rest; consider iron-rich foods.');
  if(lower.includes('bloat')||lower.includes('बदहजमी')) adv.push(LANG==='hi'?'कम नमक और हाइड्रेशन मददगार।':'Less salt, hydrate and move gently.');
  if(adv.length===0) adv.push(LANG==='hi'?'लक्षण दर्ज हो गए — डॉक्टर से संपर्क करें।':'Symptoms noted — consult a health professional for diagnosis.');
  const out=$('analysis-result'); out.innerHTML=`<h4>${LANG==='hi'?'विश्लेषण ':'Analysis '}</h4><ul>${adv.map(a=>`<li>${a}</li>`).join('')}</ul><p style="color:var(--muted)">Trusted: <a href="https://www.nhs.uk" target="_blank">NHS</a>, <a href="https://www.who.int" target="_blank">WHO</a></p>`;
  speakText(adv.slice(0,2).join('. '));
}

// Reviews (same)
let reviews = JSON.parse(localStorage.getItem('mirae_reviews') || '[]');
function escapeHtml(s){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
function renderReviews(list){ const ul=$('reviews-list'); ul.innerHTML=''; (list||reviews).slice().reverse().forEach(r=>{ const li=document.createElement('li'); li.innerHTML=`<strong>${escapeHtml(r.name)}</strong> <em>(${r.cat})</em><p style="color:var(--muted);margin:6px 0">${escapeHtml(r.text||'')}</p><small style="color:var(--muted)">${new Date(r.ts).toLocaleString()}</small>`; ul.appendChild(li); }); }
renderReviews();
$('submit-review').addEventListener('click', ()=>{ const name=$('product-name').value.trim(); const cat=$('product-category').value; const text=$('product-review').value.trim(); if(!name) return alert(LANG==='hi'?'कृपया उत्पाद नाम दर्ज करें':'Enter product name'); reviews.push({name,cat,text,ts:Date.now()}); localStorage.setItem('mirae_reviews', JSON.stringify(reviews)); $('product-name').value=''; $('product-review').value=''; renderReviews(reviews); });
$('review-search').addEventListener('input', e=>{ const q=e.target.value.toLowerCase().trim(); if(!q) return renderReviews(reviews); const filtered=reviews.filter(r=> (r.name+' '+r.cat+' '+r.text).toLowerCase().includes(q)); renderReviews(filtered); });
$('clear-search').addEventListener('click', ()=>{$('review-search').value=''; renderReviews(reviews);});

// Info palette
const infoItems = [
  { title_en:'Menstruation 101', title_hi:'मासिक धर्म 101', desc_en:'Phases, symptoms and tracking tips.', desc_hi:'चरण, लक्षण और ट्रैकिंग सुझाव।' },
  { title_en:'PCOS — Overview', title_hi:'PCOS — संक्षेप', desc_en:'Signs, management and when to seek care.', desc_hi:'संकेत, प्रबंधन और कब डॉक्टर से मिलें।' },
  { title_en:'Nutrition & Iron', title_hi:'पोषण और आयरन', desc_en:'Foods to boost iron and reduce fatigue.', desc_hi:'आयरन बढ़ाने वाले खाद्य और सुझाव।' }
];

function populateInfo(){
  const grid=$('info-grid'); grid.innerHTML=''; infoItems.forEach(it=>{ const card=document.createElement('div'); card.className='info-card'; const title=(LANG==='hi'?it.title_hi:it.title_en); const desc=(LANG==='hi'?it.desc_hi:it.desc_en); card.innerHTML=`<h4>${title}</h4><p>${desc}</p>`; card.addEventListener('click', ()=> alert(`${title}\n\n${desc}\n\nFor more, check NHS/Mayo (prototype).`)); grid.appendChild(card); });
}
populateInfo();

// ----- Rural Impact content (injected with links to sources we used) -----
const ruralCases = [
  { title: 'Maternal health crisis — Haridwar (Nov 2025)', text_en: 'Authorities identified thousands of at-risk expectant mothers after maternal deaths in Haridwar. This shows gaps in rural maternal care and the need for oversight.', text_hi:'हारिद्वार में मातृ-स्वास्थ्य से जुड़ी घटनाओं के बाद हजारों जोखिमग्रस्त गर्भवती महिलाओं की पहचान हुई — यह ग्रामीण स्वास्थ्य पहुंच की कमी दिखाता है।', link:'https://timesofindia.indiatimes.com/city/dehradun/3400-expectant-mothers-at-high-risk-in-haridwar-under-supervision/articleshow/125229975.cms', source:'Times of India' },
  { title: 'Menstrual misinformation & period poverty', text_en: 'NGO reports and media continue to document menstrual stigma and period poverty in many rural areas.', text_hi:'एनजीओ और मीडिया रिपोर्ट ग्रामीण इलाकों में माहवारी से जुड़ी कलंक और पीरियड गरीबी को दर्शाती हैं।', link:'https://www.thenewsminute.com/connecting-the-unconnected/tackling-menstrual-misinformation-and-period-poverty-in-rural-india', source:'The News Minute' },
  { title: 'Health & body image study (rural)', text_en:'Recent local research found high obesity and poor body image among rural homemakers — a reminder that physical and mental health needs intersect.', text_hi:'हालिया अध्ययन में ग्रामीण गृहणियों में मोटापा और खराब बॉडी-इमेज सामने आया — यह दर्शाता है कि शारीरिक और मानसिक स्वास्थ्य जुड़े हुए हैं।', link:'https://timesofindia.indiatimes.com/city/ludhiana/70-rural-homemakers-found-obese-in-ludhiana-study-most-lug-negative-body-image-/articleshow/125284516.cms', source:'Times of India' }
];

function renderRuralCases(){
  const ul = $('rural-cases'); ul.innerHTML = '';
  ruralCases.forEach(c=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${escapeHtml(c.title)}</strong><br><span style="color:var(--muted)">${escapeHtml(LANG==='hi'?c.text_hi:c.text_en)}</span><br><a href="${c.link}" target="_blank" style="color:var(--accent)">${escapeHtml(c.source)}</a>`;
    ul.appendChild(li);
  });
}
renderRuralCases();

// Voice (same simple setup)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let recog = null;
if(SpeechRecognition){
  recog = new SpeechRecognition();
  recog.interimResults = false;
  recog.maxAlternatives = 1;
  recog.continuous = false;
}

function speakText(text){
  if(!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = (LANG==='hi')?'hi-IN':'en-US';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

$('symptom-voice').addEventListener('click', ()=>startVoiceFor('symptom-input'));
$('product-voice').addEventListener('click', ()=>startVoiceFor('product-name'));

function startVoiceFor(elementId){
  if(!recog){ alert(LANG==='hi'?'वॉयस इनपुट नहीं उपलब्ध':'Voice input not available in this browser. Use Chrome.'); return; }
  const el = $(elementId);
  recog.lang = (LANG==='hi') ? 'hi-IN' : 'en-US';
  recog.onstart = ()=>{ el.placeholder = (LANG==='hi'?'कहना शुरू करें...':'Start speaking...'); el.classList.add('listening'); };
  recog.onend = ()=>{ el.placeholder=''; el.classList.remove('listening'); };
  recog.onerror = ()=> alert(LANG==='hi'?'वॉयस त्रुटि':'Voice error');
  recog.onresult = (ev)=>{ const text = ev.results[0][0].transcript; if(el.value && el.value.trim()) el.value = el.value.trim() + ', ' + text; else el.value = text; };
  try { recog.start(); } catch(e){ console.error(e); }
}

$('speak-result').addEventListener('click', ()=> { const out = $('analysis-result').innerText || ''; if(!out) return; speakText(out); });

// initial section
document.querySelectorAll('.section').forEach(s=>s.classList.remove('visible'));
document.getElementById('tracker').classList.add('visible');
document.querySelectorAll('.nav-btn')[0].classList.add('active');

// small CSS hook for listening
const style = document.createElement('style'); style.innerHTML = `.listening{outline:2px dashed rgba(255,107,129,0.6);}`; document.head.appendChild(style);
