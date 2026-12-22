/* Clickable module cards (Launch pack / New features / all modules)
   + clickable dashboard KPI cards. Each card opens its own working
   detail screen: form + list + actions stored via api.js data layer.
   Live integrations are honestly labelled "Needs activation". */
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function modStore(slug){if(!DB.modules)DB.modules={};if(!DB.modules[slug])DB.modules[slug]=[];return DB.modules[slug]}

/* Expand Launch pack to full Muse-preview module list */
MODULES.launch.f=[
['rocket','Public website builder','Landing pages with enquiries routed to your CRM.','Preview'],
['home','Home loans','Loan applications, bank, sanction and disbursement tracking.','Preview'],
['key','E-sign & payment links','Agreement e-sign workflow and payment-link records.','Needs activation'],
['card','RERA / GST / TDS','Compliance fields, GST invoices, TDS tracking.','Preview'],
['msg','Support helpdesk','Tickets with internal notes hidden from clients.','Preview'],
['zap','Offline queue','Work offline, actions sync when internet returns.','Preview'],
['cal','Calendar','Site visits, follow-ups and events with .ics export.','Preview'],
['inbox','Email log','Email history per lead with templates.','Needs activation'],
['spark','Reviews & disputes','Moderated client reviews and dispute records.','Preview'],
['building','Rental / resale / maintenance','Rental, resale and society maintenance modules.','Preview'],
['chart','Valuation','Locality rates and comparables for price estimate.','Preview'],
['users','Attendance & payroll','Attendance, expenses, simple payroll summary.','Preview'],
['inbox','Migration wizard','Import from TeleCRM, Excel, 99acres via CSV.','Preview'],
['zap','API keys & webhooks','For integrations and custom workflows.','Needs activation']];

/* Per-module working-screen definitions: fields, statuses, sample rows */
const F=(n,l,t='text',o)=>[n,l,t,o];
const DEFS={
'public-website-builder':{fields:[F('title','Page / project name','text'),F('headline','Headline','text'),F('city','City','text'),F('status','Status','select',['Draft','Published (preview)','Paused'])],seed:[{title:'Skyline Heights landing page',headline:'3 BHK in Sector 62, Noida — site visit this weekend',city:'Noida',status:'Published (preview)'}],note:'Public domain publishing needs activation in hosted version. Enquiry form below routes into CRM leads.'},
'home-loans':{fields:[F('title','Customer name','text'),F('bank','Bank / NBFC','text'),F('amount','Loan amount (₹)','number'),F('status','Status','select',['Applied','Documents pending','Sanctioned','Disbursed','Rejected'])],seed:[{title:'Vikram Singh',bank:'HDFC Bank',amount:9500000,status:'Sanctioned'}]},
'e-sign-payment-links':{fields:[F('title','Document / purpose','text'),F('party','Customer','text'),F('amount','Amount (₹)','number'),F('status','Status','select',['Link created','Sent','Signed / Paid','Expired'])],seed:[{title:'Booking agreement — Palm Villa',party:'Rahul Mehta',amount:500000,status:'Sent'}],note:'Real e-sign provider and payment gateway need activation; preview records the workflow with typed-name signing.'},
'rera-gst-tds':{fields:[F('title','Project / invoice','text'),F('rera','RERA number','text'),F('amount','Amount (₹)','number'),F('status','Status','select',['Draft','GST invoice issued','TDS deducted','Filed'])],seed:[{title:'Skyline Heights — booking invoice',rera:'UPRERA12345',amount:8500000,status:'GST invoice issued'}]},
'support-helpdesk':{fields:[F('title','Ticket subject','text'),F('firm','Client firm','text'),F('priority','Priority','select',['Low','Medium','High']),F('status','Status','select',['Open','In progress','Resolved'])],seed:[{title:'WhatsApp templates not sending',firm:'Skyline Realty',priority:'High',status:'Open'}]},
'offline-queue':{fields:[F('title','Queued action','text'),F('detail','Detail','text'),F('status','Status','select',['Queued offline','Synced','Failed — retry'])],seed:[{title:'Add lead from site visit',detail:'Captured without internet at project site',status:'Queued offline'}],note:'Preview queue stored in browser. True PWA service-worker sync activates in hosted version.'},
'calendar':{fields:[F('title','Event','text'),F('date','Date','date'),F('time','Time','time'),F('status','Type','select',['Site visit','Follow-up call','Meeting','Booking'])],seed:[]},
'email-log':{fields:[F('title','Subject','text'),F('to','To (lead email)','email'),F('template','Template','select',['Brochure','Site visit reminder','Price list','Payment reminder','Custom']),F('status','Status','select',['Draft','Logged','Sent (needs activation)'])],seed:[{title:'Brochure — Skyline Heights 3 BHK',to:'sneha@example.com',template:'Brochure',status:'Logged'}],note:'Gmail/Outlook sync and real sending need activation; preview logs the email per lead.'},
'reviews-disputes':{fields:[F('title','Review / dispute','text'),F('party','Client / firm','text'),F('rating','Rating (1-5)','number'),F('status','Status','select',['Pending moderation','Approved','Rejected','Dispute open','Dispute resolved'])],seed:[{title:'Great follow-up, visit arranged in one day',party:'Sneha Patel',rating:5,status:'Pending moderation'}]},
'rental-resale-maintenance':{fields:[F('title','Property / unit','text'),F('type','Type','select',['Rental','Resale','Maintenance']),F('amount','Rent / price / dues (₹)','number'),F('status','Status','select',['Open','In progress','Closed','Overdue'])],seed:[{title:'Palm Villa — monthly maintenance',type:'Maintenance',amount:8500,status:'Open'}]},
'valuation':{fields:[F('title','Property','text'),F('area','Area (sq.ft)','number'),F('rate','Locality rate (₹/sq.ft)','number'),F('status','Status','select',['Estimate','Shared with client','Accepted'])],seed:[{title:'Skyline Heights 3 BHK',area:1450,rate:8200,status:'Estimate'}]},
'attendance-payroll':{fields:[F('title','Employee','text'),F('present','Days present','number'),F('salary','Monthly salary (₹)','number'),F('expenses','Expenses (₹)','number'),F('status','Status','select',['Attendance marked','Payroll ready','Paid'])],seed:[{title:'Aarav Sharma',present:24,salary:45000,expenses:3200,status:'Payroll ready'}]},
'migration-wizard':{fields:[F('title','Import batch','text'),F('source','Source','select',['TeleCRM','Excel / CSV','99acres','MagicBricks','Other CRM']),F('count','Records','number'),F('status','Status','select',['Uploaded','Mapped','Imported','Failed'])],seed:[],note:'Upload a CSV with name,phone columns — leads import straight into this CRM preview.'},
'api-keys-webhooks':{fields:[F('title','Key / webhook name','text'),F('url','Webhook URL','url'),F('event','Event','select',['lead.created','lead.stage_changed','booking.created','payment.received']),F('status','Status','select',['Active','Paused','Test sent (simulated)'])],seed:[],note:'Live external API serving needs activation in hosted version; preview generates keys and simulates webhook delivery.'},
'ai-call-summary':{fields:[F('title','Lead / call','text'),F('status','Status','select',['Summary ready','Shared with agent'])],seed:[],note:'True AI transcription needs activation; preview makes an extractive summary from pasted transcript/notes.'},
'whatsapp-chatbot':{fields:[F('title','Flow name','text'),F('trigger','Trigger keyword','text'),F('status','Status','select',['Draft','Active (preview)','Paused'])],seed:[{title:'New lead qualification',trigger:'Hi',status:'Active (preview)'}],note:'Live WhatsApp sending needs WhatsApp API activation; simulator below works in preview.'},
'white-label-branding':{fields:[F('title','Firm brand name','text'),F('color','Accent colour','color'),F('status','Status','select',['Preview applied','Saved'])],seed:[]},
'lead-marketplace':{fields:[F('title','Lead requirement','text'),F('city','City','text'),F('budget','Budget (₹)','number'),F('status','Status','select',['Masked','Unlocked','Purchased'])],seed:[{title:'3 BHK buyer — masked contact 98XXXXXX45',city:'Noida',budget:8500000,status:'Masked'},{title:'Plot investor — masked contact 97XXXXXX10',city:'Jaipur',budget:4500000,status:'Masked'}],note:'Online credit payments need activation; preview uses demo credits.'},
'gps-site-visit-check-in':{fields:[F('title','Site visit','text'),F('place','Location','text'),F('status','Status','select',['Checked in','Checked out','Missed'])],seed:[]},
'ai-brochure-generator':{fields:[F('title','Brochure for','text'),F('status','Status','select',['Draft generated','Shared'])],seed:[],note:'AI image/text generation needs activation; preview generates brochure copy from property data.'},
'emi-roi-calculators':{fields:[F('title','Calculation name','text'),F('status','Status','select',['Saved','Shared with client'])],seed:[]},
'voice-note-updates':{fields:[F('title','Lead update','text'),F('note','Transcribed note','text'),F('status','Status','select',['Saved to timeline','Pending'])],seed:[],note:'True voice transcription needs activation; preview saves typed/dictated note to lead timeline.'},
'meta-ads-report':{fields:[F('title','Campaign','text'),F('spend','Ad spend (₹)','number'),F('leads','Leads','number'),F('status','Status','select',['Running','Paused','Completed'])],seed:[{title:'Skyline Heights — Lead Ads',spend:25000,leads:64,status:'Running'}],note:'Live Meta sync needs activation; preview works with manual spend entry.'},
'referral-program':{fields:[F('title','Referrer','text'),F('referred','Referred firm / person','text'),F('status','Status','select',['Referred','Demo done','Converted — commission due','Paid'])],seed:[{title:'Malhotra Realty',referred:'CityNest Brokers',status:'Referred'}]},
'targets-badges':{fields:[F('title','Agent','text'),F('target','Monthly booking target','number'),F('achieved','Achieved','number'),F('status','Status','select',['On track','Behind','Target hit — badge'])],seed:[{title:'Aarav Sharma',target:4,achieved:2,status:'On track'}]},
'otp-verified-leads':{fields:[F('title','Lead name','text'),F('phone','Phone','tel'),F('status','Status','select',['OTP sent (preview)','Verified','Failed'])],seed:[],note:'Real SMS/WhatsApp OTP needs activation; preview shows the code on screen for testing.'}
};
function defFor(slug,title){return DEFS[slug]||{fields:[F('title',title+' — record','text'),F('detail','Detail','text'),F('status','Status','select',['Open','In progress','Done'])],seed:[]}}

let detail=null; /* {mod,slug,title,desc,badge,icon} */
function openModuleDetail(mod,idx){const f=MODULES[mod].f[idx];if(!f)return;
detail={mod,slug:slugify(f[1]),title:f[1],desc:f[2],badge:f[3],icon:f[0]};
const d=defFor(detail.slug,detail.title);
if(!DB.modules)DB.modules={};
if(!DB.modules[detail.slug]){DB.modules[detail.slug]=(d.seed||[]).map(s=>({id:uid(),...s}));save()}
renderDetail();window.scrollTo({top:0})}
function backToModule(){const m=detail?detail.mod:page;detail=null;go(m)}
function recTitle(r){return r.title||Object.values(r)[1]||'Record'}
function recMeta(r,d){return d.fields.slice(1).map(f=>{let v=r[f[0]];if(v===''||v==null)return '';
if(f[2]==='number'&&+v>=1000)v=money(+v);return `<span>${esc(f[1].replace(/ \(.*\)/,''))}: <b>${esc(v)}</b></span>`}).filter(Boolean).join(' · ')}
function renderDetail(){if(!detail)return;const d=defFor(detail.slug,detail.title),rows=modStore(detail.slug);
$('#view').innerHTML=head(detail.title,detail.desc,`<button class="btn" onclick="backToModule()">← Back to ${MODULES[detail.mod].t}</button>`)+
`<div class="card" style="padding:12px 16px"><span class="badge ${detail.badge==='Preview'?'teal':'amber'}">${detail.badge}</span>
<span style="color:var(--muted)"> ${detail.badge==='Preview'?'Working in this preview — data saved in browser via the api.js data layer.':'Workflow works in preview; live integration activates in hosted version.'}</span>
${d.note?`<p style="color:var(--muted);margin:8px 0 0">${esc(d.note)}</p>`:''}</div>`+
customPanel(detail.slug)+
`<div class="grid2"><div class="card"><h3>Add / create</h3>
<form class="form" onsubmit="saveModuleRecord(event)">${d.fields.map(f=>f[2]==='select'
?`<label>${f[1]}<select name="${f[0]}">${f[3].map(o=>`<option>${o}</option>`).join('')}</select></label>`
:f[2]==='color'?`<label>${f[1]}<input name="${f[0]}" type="color" value="#0f766e"></label>`
:field(f[1],f[0],f[2],'',f[0]==='title'?'required':'')) .join('')}
<div class="full actions"><button class="btn primary">Save</button></div></form></div>
<div class="card"><h3>Records (${rows.length})</h3>
${rows.length?rows.map((r,i)=>`<div class="recrow"><div class="grow"><b>${esc(recTitle(r))}</b>
<p style="margin:2px 0;color:var(--muted);font-size:13px">${recMeta(r,d)}</p></div>
${r.status?`<span class="badge teal">${esc(r.status)}</span>`:''}
<button class="btn sm" onclick="cycleRecord(${i})" title="Next status">↻ Status</button>
<button class="btn sm danger" onclick="deleteRecord(${i})">Delete</button></div>`).join('')
:'<p style="color:var(--muted)">No records yet — add the first one from the form.</p>'}
</div></div>`;
enhanceCards()}
function saveModuleRecord(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
modStore(detail.slug).unshift({id:uid(),...f});save();renderDetail();toast(detail.title+' — record saved')}
function cycleRecord(i){const d=defFor(detail.slug,detail.title),r=modStore(detail.slug)[i];
const sf=d.fields.find(f=>f[0]==='status');if(sf&&sf[3]){const ix=sf[3].indexOf(r.status);r.status=sf[3][(ix+1)%sf[3].length]}
save();renderDetail();toast('Status: '+r.status)}
function deleteRecord(i){if(!confirm('Delete this record?'))return;modStore(detail.slug).splice(i,1);save();renderDetail();toast('Deleted')}

/* Special working panels per module */
function customPanel(slug){
const card=(t,inner)=>`<div class="card"><h3>${t}</h3>${inner}</div>`;
if(slug==='public-website-builder')return card('Live preview + enquiry form',
`<div style="border:1px solid var(--line);border-radius:14px;padding:20px;background:linear-gradient(135deg,#e6f4f1,#fff)">
<h2 style="margin:0 0 6px">Turn every lead into a site visit</h2><p style="color:var(--muted)">Your project landing page preview. Enquiries route straight into CRM leads with the 2-hour timer.</p></div>
<form class="form" style="margin-top:14px" onsubmit="websiteEnquiry(event)">${field('Visitor name','name','text','','required')}${field('Phone / WhatsApp','phone','tel','','required')}${field('Interested in','interest','text','Skyline Heights 3 BHK')}
<div class="full actions"><button class="btn primary">Submit enquiry → CRM lead</button></div></form>`);
if(slug==='rera-gst-tds')return card('GST / TDS calculator',
`<form class="form" onsubmit="calcGst(event)">${field('Amount (₹)','amount','number','8500000','required')}
<label>GST %<select name="gst"><option>5</option><option>12</option><option selected>18</option></select></label>
<label>TDS %<select name="tds"><option selected>1</option><option>2</option><option>10</option></select></label>
<div class="full actions"><button class="btn primary">Calculate</button></div></form><p id="gstOut" style="font-weight:700"></p>`);
if(slug==='valuation')return card('Price estimate calculator',
`<form class="form" onsubmit="calcValuation(event)">${field('Area (sq.ft)','area','number','1450','required')}${field('Locality rate (₹/sq.ft)','rate','number','8200','required')}${field('Floor / facing premium %','premium','number','3')}
<div class="full actions"><button class="btn primary">Estimate value</button></div></form><p id="valOut" style="font-weight:700"></p>
<p style="color:var(--muted)">Comparables: similar 3 BHK nearby listed ${money(11500000)}–${money(12800000)} (sample).</p>`);
if(slug==='emi-roi-calculators')return card('EMI / rental yield calculator',
`<form class="form" onsubmit="calcEmi(event)">${field('Loan amount (₹)','loan','number','6000000','required')}${field('Interest % / year','rate','number','8.5','required')}${field('Tenure (years)','years','number','20','required')}${field('Monthly rent (₹, for yield)','rent','number','35000')}${field('Property price (₹, for yield)','price','number','8500000')}
<div class="full actions"><button class="btn primary">Calculate EMI + yield</button></div></form><p id="emiOut" style="font-weight:700;line-height:1.8"></p>`);
if(slug==='migration-wizard')return card('Import leads from CSV',
`<p style="color:var(--muted)">CSV with header <b>name,phone</b> (budget, area, source optional). Works for TeleCRM / Excel / 99acres exports.</p>
<div class="actions"><label class="btn primary" style="cursor:pointer">Upload CSV<input type="file" accept=".csv" hidden onchange="importCsv(this)"></label>
<button class="btn" onclick="downloadTemplate()">Download template</button></div><p id="migOut" style="font-weight:700"></p>`);
if(slug==='api-keys-webhooks')return card('API key + webhook test',
`<div class="actions"><button class="btn primary" onclick="genApiKey()">Generate API key</button>
<button class="btn" onclick="testWebhook()">Send test webhook (simulated)</button></div>
<p id="apiOut" style="font-weight:700;word-break:break-all"></p>`);
if(slug==='offline-queue')return card('Sync queue',
`<p style="color:var(--muted)">${modStore('offline-queue').filter(r=>r.status!=='Synced').length} action(s) waiting. Internet: <b>${navigator.onLine?'online':'offline'}</b></p>
<button class="btn primary" onclick="syncQueue()">Sync now</button>`);
if(slug==='calendar'){const ev=[...(DB.visits||[]).map(v=>({t:'Site visit — '+v.lead+' · '+v.property,d:v.date})),...(DB.tasks||[]).filter(t=>!t.done).map(t=>({t:'Follow-up — '+t.title,d:t.due}))].sort((a,b)=>a.d<b.d?-1:1);
return card('Upcoming from CRM',`${ev.length?ev.map(e=>`<p><b>${esc(e.d)}</b> — ${esc(e.t)}</p>`).join(''):'<p style="color:var(--muted)">No visits/follow-ups yet.</p>'}
<div class="actions"><button class="btn" onclick="downloadIcs()">Download .ics</button><button class="btn" onclick="go('visits')">Site visits</button><button class="btn" onclick="go('tasks')">Follow-ups</button></div>`)}
if(slug==='support-helpdesk'&&role==='Super Admin')return card('Super Admin helpdesk',`<p style="color:var(--muted)">Full ticket list with internal notes is in the Support helpdesk screen.</p><button class="btn primary" onclick="go('helpdesk')">Open helpdesk</button>`);
if(slug==='ai-call-summary')return card('Summarise a call',
`<form class="form" onsubmit="aiSummary(event)"><label class="full">Paste call transcript / notes<textarea name="text" rows="4" required placeholder="Customer wants 3 BHK under 90 lakh in Noida. Site visit agreed Saturday 12 pm. Asked for home loan help."></textarea></label>
<div class="full actions"><button class="btn primary">Generate summary (preview)</button></div></form><div id="sumOut"></div>`);
if(slug==='whatsapp-chatbot')return card('Chatbot simulator',
`<div id="chatBox" style="border:1px solid var(--line);border-radius:12px;padding:14px;min-height:90px"><p style="color:var(--muted);margin:0">Type “Hi”, “price” or “visit” as a customer…</p></div>
<form class="form" style="margin-top:12px" onsubmit="chatSim(event)">${field('Customer message','msg','text','','required')}
<div class="full actions"><button class="btn primary">Send</button></div></form>`);
if(slug==='white-label-branding')return card('Apply branding preview',
`<p style="color:var(--muted)">Save a brand record, then apply — logo text and accent update across this preview.</p>
<button class="btn primary" onclick="applyBrand()">Apply latest brand record</button>`);
if(slug==='lead-marketplace')return card('Demo credits',`<p>Balance: <b id="creditBal">${(DB.credits??100)} credits</b> · Unlock masked lead = 10 credits (preview)</p>
<button class="btn" onclick="unlockLead()">Unlock first masked lead</button>`);
if(slug==='gps-site-visit-check-in')return card('Check in at site',
`<div class="actions"><button class="btn primary" onclick="gpsCheckin()">📍 GPS check-in</button></div><p id="gpsOut" style="font-weight:700"></p>`);
if(slug==='ai-brochure-generator')return card('Generate brochure copy',
`<div class="actions"><button class="btn primary" onclick="genBrochure()">Generate from first property</button></div><div id="broOut"></div>`);
if(slug==='voice-note-updates')return card('Dictate update',`<p style="color:var(--muted)">Use your keyboard mic in the note field, or type — saving adds it to the first lead's timeline.</p>`);
if(slug==='meta-ads-report'){const rows=modStore(slug);return card('Cost per lead',
rows.length?rows.map(r=>`<p><b>${esc(r.title)}</b> — spend ${money(+r.spend||0)}, ${r.leads||0} leads, CPL <b>${r.leads?money(Math.round(r.spend/r.leads)):'—'}</b></p>`).join(''):'<p style="color:var(--muted)">Add a campaign record below.</p>')}
if(slug==='otp-verified-leads')return card('OTP test (preview)',
`<div class="actions"><button class="btn primary" onclick="sendOtp()">Send OTP (preview)</button></div>
<form class="form" style="margin-top:12px" onsubmit="verifyOtp(event)">${field('Enter OTP','code','text','','required')}
<div class="full actions"><button class="btn">Verify</button></div></form><p id="otpOut" style="font-weight:700"></p>`);
if(slug==='attendance-payroll'){const rows=modStore(slug);return card('Payroll summary',
rows.length?rows.map(r=>{const pay=Math.round((+r.salary||0)/26*(+r.present||0))+(+r.expenses||0);return `<p><b>${esc(r.title)}</b> — ${r.present} days, payable <b>${money(pay)}</b> (salary pro-rata + expenses)</p>`}).join(''):'<p style="color:var(--muted)">Add employee records below.</p>')}
return ''}

/* Custom panel actions */
function websiteEnquiry(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
if(role==='Super Admin'){(DB.crmLeads=DB.crmLeads||[]).unshift({id:uid(),firm:f.interest||'Website enquiry',contact:f.name,phone:f.phone,email:'',city:'',teamSize:3,plan:'Growth',source:'Website demo form',status:'New',assigned:'Tushar',followUp:today(),notes:'Enquiry from public website builder preview',createdAt:Date.now(),responded:false,escalations:0,activities:[{t:Date.now(),text:'Website enquiry received'}]})}
else DB.leads.unshift({id:uid(),name:f.name,phone:f.phone,email:'',status:'New',budget:0,area:f.interest||'',source:'Website',agent:AGENTS[0],createdAt:Date.now(),responded:false,escalations:0,notes:'Enquiry from public website builder',activities:[{t:Date.now(),text:'Website enquiry received'}]});
save();toast('Enquiry saved as CRM lead — 2-hour timer started')}
function calcGst(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),a=+f.amount;
$('#gstOut').textContent=`Base ${money(a)} · GST ${f.gst}% = ${money(a*f.gst/100)} · Total ${money(a*(1+f.gst/100))} · TDS ${f.tds}% = ${money(a*f.tds/100)}`}
function calcValuation(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
const v=f.area*f.rate*(1+(+f.premium||0)/100);$('#valOut').textContent=`Estimated value: ${money(Math.round(v))} (${f.area} sq.ft × ₹${(+f.rate).toLocaleString('en-IN')}/sq.ft + ${f.premium||0}% premium)`}
function calcEmi(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
const r=f.rate/1200,n=f.years*12,emi=f.loan*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
const y=f.price?(f.rent*12/f.price*100).toFixed(2):'—';
$('#emiOut').innerHTML=`EMI: ${money(Math.round(emi))}/month · Total interest ${money(Math.round(emi*n-f.loan))}<br>Rental yield: ${y}%/year`}
function importCsv(inp){const file=inp.files[0];if(!file)return;file.text().then(txt=>{
const lines=txt.trim().split(/\r?\n/),head=lines[0].toLowerCase().split(',').map(s=>s.trim());
const ix=n=>head.indexOf(n);let added=0;
lines.slice(1).forEach(line=>{const c=line.split(',').map(s=>s.trim());const name=c[ix('name')],phone=c[ix('phone')];
if(name&&phone){DB.leads.unshift({id:uid(),name,phone,email:'',status:'New',budget:+c[ix('budget')]||0,area:c[ix('area')]||'',source:c[ix('source')]||'Migration import',agent:AGENTS[added%AGENTS.length],createdAt:Date.now(),responded:false,escalations:0,notes:'Imported via migration wizard',activities:[{t:Date.now(),text:'Imported from '+file.name}]});added++}});
modStore('migration-wizard').unshift({id:uid(),title:file.name,source:'Excel / CSV',count:added,status:'Imported'});save();renderDetail();
toast(added+' leads imported')})}
function downloadTemplate(){const b=new Blob(['name,phone,budget,area,source\nAmit Kumar,9810012345,8500000,Sector 62 Noida,Meta Ads\n'],{type:'text/csv'});
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='lead-import-template.csv';a.click()}
function genApiKey(){const k='pk_preview_'+uid()+uid();modStore('api-keys-webhooks').unshift({id:uid(),title:'API key '+k.slice(0,18)+'…',url:'',event:'lead.created',status:'Active'});save();renderDetail();
setTimeout(()=>{const o=$('#apiOut');if(o)o.textContent='Key (preview, shown once): '+k},50)}
function testWebhook(){modStore('api-keys-webhooks').unshift({id:uid(),title:'Test webhook — lead.created',url:'https://example.com/webhook',event:'lead.created',status:'Test sent (simulated)'});save();renderDetail();toast('Test webhook simulated — live delivery needs activation')}
function syncQueue(){let n=0;modStore('offline-queue').forEach(r=>{if(r.status!=='Synced'){r.status='Synced';n++}});save();renderDetail();toast(n+' queued action(s) synced (preview)')}
function downloadIcs(){const ev=[...(DB.visits||[]).map(v=>({t:'Site visit '+v.lead,d:v.date})),...(DB.tasks||[]).filter(t=>!t.done).map(t=>({t:t.title,d:t.due}))];
const ics='BEGIN:VCALENDAR\nVERSION:2.0\n'+ev.map(e=>'BEGIN:VEVENT\nSUMMARY:'+e.t+'\nDTSTART:'+e.d.replace(/-/g,'')+'T100000\nEND:VEVENT').join('\n')+'\nEND:VCALENDAR';
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='crm-calendar.ics';a.click();toast('Calendar .ics downloaded')}
function aiSummary(e){e.preventDefault();const t=new FormData(e.target).get('text');
const s=t.split(/[.!?]/).map(x=>x.trim()).filter(Boolean);
$('#sumOut').innerHTML=`<div class="card" style="margin-top:12px"><h3>Summary (preview)</h3><ul class="tick">${s.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
<p><b>Next step:</b> follow up within 2 hours; book site visit and share brochure on WhatsApp.</p></div>`;
modStore('ai-call-summary').unshift({id:uid(),title:s[0]||'Call summary',status:'Summary ready'});save()}
function chatSim(e){e.preventDefault();const m=new FormData(e.target).get('msg');const box=$('#chatBox');
const reply=/price|rate|cost/i.test(m)?'3 BHK starts at ₹85 Lakh. Shall I share the price list on WhatsApp?'
:/visit|site/i.test(m)?'Site visit slots: Saturday 12 pm or Sunday 11 am. Which suits you?'
:/loan|emi/i.test(m)?'Home loan help available — EMI from approx ₹52,000/month. Want a callback from our loan desk?'
:'Namaste! I can help with price, site visit or home loan. What would you like?';
box.innerHTML+=`<p style="text-align:right"><span class="badge teal">Customer</span> ${esc(m)}</p><p><span class="badge amber">Bot</span> ${esc(reply)}</p>`;e.target.reset()}
function applyBrand(){const r=modStore('white-label-branding')[0];if(!r){toast('Pehle brand record save karo');return}
document.querySelectorAll('.brand b,.mbrand').forEach(el=>{el.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.includes('PropCRM'))n.textContent=n.textContent.replace('PropCRM',r.title)})});
if(r.color)document.documentElement.style.setProperty('--accent',r.color);toast('Branding preview applied: '+r.title)}
function unlockLead(){const r=modStore('lead-marketplace').find(x=>x.status==='Masked');
if(!r){toast('No masked lead left');return}if((DB.credits??100)<10){toast('Credits khatam — online payment needs activation');return}
DB.credits=(DB.credits??100)-10;r.status='Unlocked';r.title=r.title.replace(/98X+45|97X+10/,'9810012345');save();renderDetail();toast('Lead unlocked — 10 credits used')}
function gpsCheckin(){const done=place=>{modStore('gps-site-visit-check-in').unshift({id:uid(),title:'Site visit check-in '+new Date().toLocaleTimeString('en-IN'),place,status:'Checked in'});save();renderDetail();toast('Checked in: '+place)};
if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>done(p.coords.latitude.toFixed(4)+', '+p.coords.longitude.toFixed(4)),()=>done('Location permission denied — manual check-in (preview)'),{timeout:4000});
else done('Manual check-in (preview)')}
function genBrochure(){const p=(DB.properties||[])[0]||{title:'Skyline Heights 3 BHK',location:'Sector 62, Noida',price:8500000,bhk:'3 BHK',size:'1450 sq.ft',desc:'Ready to move, clubhouse, metro nearby.'};
$('#broOut').innerHTML=`<div class="card" style="margin-top:12px;background:linear-gradient(135deg,#e6f4f1,#fff)"><h2>${esc(p.title)}</h2>
<p><b>${money(p.price)}</b> · ${esc(p.location)} · ${esc(p.bhk||'')} · ${esc(p.size||'')}</p><p>${esc(p.desc||'')}</p>
<p>Book your site visit today — every lead called in 2 hours.</p></div>`;
modStore('ai-brochure-generator').unshift({id:uid(),title:'Brochure — '+p.title,status:'Draft generated'});save()}
let _otp='';
function sendOtp(){_otp=String(Math.floor(100000+Math.random()*900000));
$('#otpOut').textContent='Preview OTP (real SMS needs activation): '+_otp}
function verifyOtp(e){e.preventDefault();const c=new FormData(e.target).get('code');
const ok=c===_otp&&_otp;$('#otpOut').textContent=ok?'✓ Phone verified (preview)':'✗ Galat OTP, dobara try karo';
if(ok){modStore('otp-verified-leads').unshift({id:uid(),title:'Verified lead',phone:'',status:'Verified'});save()}}

/* vModule override: every feature card clickable */
function vModule(k){const m=MODULES[k];if(!m)return vDashboard();detail=null;
let extra='';
if(k==='notifications'){const due=DB.tasks.filter(t=>!t.done&&t.due<=today());extra=`<div class="card"><h3>Due now (${due.length})</h3>${due.length?due.map(t=>`<p><b>${esc(t.title)}</b> <span class="badge ${t.due<today()?'red':'amber'}">${t.due<today()?'Overdue':'Today'}</span></p>`).join(''):'<p style="color:var(--muted)">Nothing due. You are all caught up.</p>'}</div>`}
if(k==='leaderboard'){extra=`<div class="card"><h3>Agent leaderboard</h3>${AGENTS.map(a=>{const ls=DB.leads.filter(l=>l.agent===a);return `<p><b>${a}</b> — ${ls.length} leads · ${ls.filter(l=>l.status==='Closed Won').length} won</p>`}).join('')}</div>`}
if(k==='dialer'){const q=DB.leads.filter(l=>l.status==='New'||DB.tasks.some(t=>!t.done&&t.lead===l.name));extra=`<div class="card"><h3>Call queue (${q.length})</h3>${q.length?q.map(l=>`<p><b>${esc(l.name)}</b> · ${esc(l.phone)} ${timerBadge(l)} <a class="btn sm primary" href="tel:${esc(l.phone)}" onclick="markResponded('${l.id}','Dialer call started')">Call</a></p>`).join(''):'<p style="color:var(--muted)">Queue empty. Load sample data or add a lead.</p>'}</div>`}
$('#view').innerHTML=head(m.t,m.s)+extra+
`<p style="color:var(--muted);margin:0 0 12px">Har card clickable hai — module kholne ke liye tap karo.</p>
<div class="featgrid">${m.f.map((f,i)=>`<div class="card feat clickable-card" role="button" tabindex="0" aria-label="Open ${esc(f[1])}"
onclick="openModuleDetail('${k}',${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openModuleDetail('${k}',${i})}">
<div class="kicon">${ic(f[0])}</div><h3>${f[1]}</h3><p>${f[2]}</p>
<p style="margin-top:10px"><span class="badge ${f[3]==='Preview'?'teal':'amber'}">${f[3]}</span>
<span class="openlink">Open →</span></p></div>`).join('')}</div>`;
enhanceCards()}

/* Dashboard / KPI cards clickable */
function goCrmFilter(status){crmFilterStatus=status;crmFilterSource='All';const s=$('#globalSearch');if(s)s.value='';go('leads')}
function goVendorSearch(q){const s=$('#globalSearch');if(s)s.value=q;go('vendors');const s2=$('#globalSearch');if(s2)s2.value=q}
function goPlansSection(text){go('plans');setTimeout(()=>{const h=[...document.querySelectorAll('#view h3')].find(x=>x.textContent.includes(text));
if(h)h.scrollIntoView({behavior:'smooth',block:'start'})},80)}
function cardAction(label){
const L=label.toLowerCase();
if(role==='Super Admin'){
 if(L.includes('active clients'))return()=>goVendorSearch('Active');
 if(L.includes('new signups'))return()=>go('vendors');
 if(L.includes('trials'))return()=>goCrmFilter('Trial Active');
 if(L.includes('total revenue'))return()=>goPlansSection('Recent invoices');
 if(L.includes('mrr')||L.includes('revenue'))return()=>goPlansSection('Subscriptions');
 if(L.includes('pending payments'))return()=>goPlansSection('Pending payments');
 if(L.includes('renewals'))return()=>goPlansSection('Upcoming renewals');
 if(L.includes('pending approvals')||L.includes('kyc'))return()=>goVendorSearch('Pending KYC');
 if(L.includes('crm leads'))return()=>goCrmFilter('All');
 if(L.includes('demos'))return()=>goCrmFilter('Demo Scheduled');
 if(L.includes('converted')||L.includes('conversion'))return()=>goCrmFilter('Converted/Won');
 if(L.includes('churn'))return()=>goVendorSearch('Cancelled');
 return()=>go('reports')}
if(L.includes('total leads')||L==='leads')return()=>go('leads');
if(L.includes('site visits')||L.includes('visits'))return()=>go('visits');
if(L.includes('closed won')||L.includes('pipeline'))return()=>go('pipeline');
if(L.includes('follow'))return()=>go('tasks');
if(L.includes('properties'))return()=>go('properties');
if(L.includes('calls'))return()=>go('calls');
return()=>go('dashboard')}
function makeClickable(el,label){if(!el||el.dataset.clickable)return;el.dataset.clickable='1';
el.classList.add('clickable-card');el.setAttribute('role','button');el.setAttribute('tabindex','0');
el.setAttribute('aria-label','Open '+label);
const act=cardAction(label);
el.addEventListener('click',e=>{if(e.target.closest('button,a,input,select,textarea'))return;act()});
el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}})}
function enhanceCards(){
document.querySelectorAll('#view .card.kpi').forEach(c=>{const s=c.querySelector('span');if(s)makeClickable(c,s.textContent.trim())});
document.querySelectorAll('#view .overview > div').forEach(c=>{const s=c.querySelector('span');if(s)makeClickable(c,s.textContent.trim())});
document.querySelectorAll('#view .frow').forEach(r=>{const s=r.querySelector('span');if(!s)return;const label=s.textContent.trim();
if(r.dataset.clickable)return;r.dataset.clickable='1';r.classList.add('clickable-row');r.setAttribute('role','button');r.setAttribute('tabindex','0');
const act=()=>{if(STAGES.includes(label))go('pipeline');else if(['Starter','Growth','Pro','Enterprise'].includes(label))goVendorSearch(label)};
r.addEventListener('click',act);r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}})});
/* Sales pipeline / demo request cards on SA dashboard */
if(role==='Super Admin'&&page==='dashboard'){
document.querySelectorAll('#view .card').forEach(c=>{const h=c.querySelector('h3');if(!h)return;
if(h.textContent.includes('Demo / trial'))makeClickable(c,'CRM Leads');
if(h.textContent.includes('Recent client'))makeClickable(c,'Active clients');
if(h.textContent.includes('Plan-wise'))makeClickable(c,'MRR')})}}
/* Workflow strip stages -> filtered lists */
function workflowStrip(){const crm=DB.crmLeads||[];const vs=(DB.platform&&DB.platform.vendors)||[];
const step=(label,count,act)=>`<button onclick="${act}" style="flex:1;min-width:105px"><b>${count}</b><br><small>${label}</small></button>`;
return `<div class="card" style="padding:14px 16px"><h3 style="margin-top:0">Company workflow</h3><div class="quick" style="margin:0">
${step('CRM leads new',crm.filter(l=>l.status==='New').length,"goCrmFilter('New')")}
${step('Demos',crm.filter(l=>l.status.startsWith('Demo')).length,"goCrmFilter('Demo Scheduled')")}
${step('Trials active',crm.filter(l=>l.status==='Trial Active').length+vs.filter(v=>v.status==='Trial').length,"goCrmFilter('Trial Active')")}
${step('Negotiation',crm.filter(l=>l.status==='Negotiation').length,"goCrmFilter('Negotiation')")}
${step('Converted',crm.filter(l=>l.status==='Converted/Won').length,"goCrmFilter('Converted/Won')")}
${step('KYC pending',vs.filter(v=>v.status==='Pending KYC').length,"goVendorSearch('Pending KYC')")}
${step('Active clients',vs.filter(v=>v.status==='Active').length,"goVendorSearch('Active')")}
</div><p style="color:var(--muted);margin:10px 0 0;font-size:13px">Demo request → CRM lead → demo → 14-day trial → negotiation → converted → vendor ID + subscription + invoice → KYC verified → active client → renewal. Stage par click karo, filtered list khulegi.</p></div>`}
/* Enhance after every render */
const _render7=render;
render=function(){detail=null;_render7();enhanceCards()};
render();
