/* Super Admin CRM sales leads — firms/brokers who want to BUY the CRM.
   This is the CRM company's own sales pipeline. Property buyer leads
   (budget, area, site visit) belong only to Vendor/Agent dashboards. */
const CRM_STAGES=['New','Contacted','Demo Scheduled','Demo Done','Trial Active','Negotiation','Converted/Won','Lost'];
const CRM_SOURCES=['Website demo form','Trial signup','Meta Ads','Google Ads','Referral / Reseller','WhatsApp','Walk-in','Manual'];
const SALES_TEAM=['Tushar','Sales — Aarav','Sales — Priya'];
let crmFilterStatus='All',crmFilterSource='All';
function openAdd(){if(role==='Super Admin'&&page==='leads')return openCrmLeadForm();if(role==='Super Admin')return go('leads');openLeadForm()}
function sampleCrmLeads(){const now=Date.now(),d=864e5,iso=t=>new Date(t).toISOString().slice(0,10);
const mk=(firm,contact,phone,city,teamSize,plan,source,status,assigned,age,follow)=>({id:uid()+firm,firm,contact,phone,email:contact.split(' ')[0].toLowerCase()+'@'+firm.split(' ')[0].toLowerCase()+'.example',city,teamSize,plan,source,status,assigned,followUp:iso(now+follow*d),notes:'Sample CRM sales lead — firm interested in buying the CRM.',createdAt:now-age,responded:status!=='New',escalations:0,converted:false,activities:[{t:now-age,text:'CRM lead created via '+source+' · assigned to '+assigned}]});
return [
mk('Sharma Properties','Rohit Sharma','9811012345','Delhi',8,'Growth','Website demo form','New','Tushar',40*60000,0),
mk('Iyer Estates','Meena Iyer','9822023456','Chennai',5,'Starter','Meta Ads','Demo Scheduled','Sales — Priya',d,1),
mk('Malhotra Realty','Arjun Malhotra','9833034567','Chandigarh',12,'Growth','Referral / Reseller','Trial Active','Tushar',4*d,2),
mk('CityNest Brokers','Kavita Singh','9844045678','Lucknow',20,'Pro','Google Ads','Negotiation','Sales — Aarav',6*d,1),
mk('UrbanKeys Realty','Nikhil Verma','9855056789','Indore',3,'Starter','WhatsApp','Contacted','Sales — Priya',2*d,0),
mk('PrimePlot Group','Sana Khan','9866067890','Hyderabad',55,'Enterprise','Trial signup','Demo Done','Tushar',3*d,3)]}
function crmLeadRow(l){return `<tr class="clickable" onclick="openCrmLead('${l.id}')"><td><b>${esc(l.firm)}</b><br><small>${esc(l.contact)} · ${esc(l.phone)}</small></td><td><span class="badge teal">${esc(l.status)}</span> ${timerBadge(l)}${l.escalations?` <span class="badge red">Escalated ×${l.escalations}</span>`:''}</td><td><b>${esc(l.plan)}</b><br><small>${l.teamSize} users · ${esc(l.city||'')}</small></td><td>${esc(l.source||'')}</td><td>${esc(l.followUp||'—')}<br><small>${esc(l.assigned||'')}</small></td></tr>`}
function filteredCrmLeads(){const q=($('#globalSearch').value||'').toLowerCase();return (DB.crmLeads||[]).filter(l=>(crmFilterStatus==='All'||l.status===crmFilterStatus)&&(crmFilterSource==='All'||l.source===crmFilterSource)&&(!q||JSON.stringify(l).toLowerCase().includes(q)))}
function vCrmLeads(){const L=filteredCrmLeads();const all=DB.crmLeads||[];
$('#view').innerHTML=head('CRM Leads','Firms and brokers interested in buying your CRM — demo, trial and subscription sales. Property buyer leads stay in vendor dashboards.',`<button class="btn" onclick="exportCrmCSV()">Export CSV</button><button class="btn primary" onclick="openCrmLeadForm()">+ Add CRM Lead</button>`)+
`<div class="grid">
<div class="card kpi"><div class="kicon">${ic('users')}</div><span>CRM leads</span><b>${all.length}</b><small>${all.filter(l=>l.status==='New').length} new</small></div>
<div class="card kpi"><div class="kicon">${ic('cal')}</div><span>Demos scheduled</span><b>${all.filter(l=>l.status==='Demo Scheduled').length}</b><small>${all.filter(l=>l.status==='Demo Done').length} demo done</small></div>
<div class="card kpi"><div class="kicon">${ic('zap')}</div><span>Trials active</span><b>${all.filter(l=>l.status==='Trial Active').length}</b><small>From CRM sales pipeline</small></div>
<div class="card kpi"><div class="kicon">${ic('trophy')}</div><span>Converted</span><b>${all.filter(l=>l.status==='Converted/Won').length}</b><small>${money(all.filter(l=>l.status==='Converted/Won').reduce((a,l)=>a+planPrice(l.plan)*(+l.teamSize||0),0))}/mo potential MRR</small></div></div>
<div class="card" style="padding:14px 16px"><div class="actions" style="align-items:center">
<label style="margin:0">Status <select onchange="crmFilterStatus=this.value;render()">${['All',...CRM_STAGES].map(s=>`<option ${crmFilterStatus===s?'selected':''}>${s}</option>`).join('')}</select></label>
<label style="margin:0">Source <select onchange="crmFilterSource=this.value;render()">${['All',...CRM_SOURCES].map(s=>`<option ${crmFilterSource===s?'selected':''}>${s}</option>`).join('')}</select></label>
<span class="badge amber">Sample leads labelled in notes</span></div></div>`+
(L.length?`<div class="card"><div class="tablewrap"><table><tr><th>Firm / Contact</th><th>Status</th><th>Plan / Team</th><th>Source</th><th>Follow-up / Sales</th></tr>${L.map(crmLeadRow).join('')}</table></div></div>`
:empty('No CRM leads found','Add a firm interested in the CRM, or load sample CRM sales leads.',`<button class="btn primary" onclick="loadSample()">Load sample data</button> <button class="btn" onclick="openCrmLeadForm()">+ Add CRM Lead</button>`))}
function openCrmLeadForm(l={}){modal(`<h2>${l.id?'Edit':'Add'} CRM Lead</h2><p style="color:var(--muted);margin-top:-6px">A real-estate firm/broker interested in buying the CRM.</p><form class="form" onsubmit="saveCrmLead(event,'${l.id||''}')">
${field('Firm / company name','firm','text',l.firm,'required')}${field('Owner / contact person','contact','text',l.contact,'required')}
${field('Phone / WhatsApp','phone','tel',l.phone,'required')}${field('Email','email','email',l.email)}
${field('City','city','text',l.city)}${field('Team size (users)','teamSize','number',l.teamSize||5,'required min=1')}
<label>Plan interested<select name="plan">${getPricing().plans.map(s=>`<option value="${s.name}" ${l.plan===s.name?'selected':''}>${s.name}${s.annual?' — ₹'+(+s.annual).toLocaleString('en-IN')+'/user/mo':' — custom'}</option>`).join('')}</select></label>
<label>Source<select name="source">${CRM_SOURCES.map(s=>`<option ${l.source===s?'selected':''}>${s}</option>`).join('')}</select></label>
<label>Status<select name="status">${CRM_STAGES.map(s=>`<option ${l.status===s?'selected':''}>${s}</option>`).join('')}</select></label>
<label>Assigned sales person<select name="assigned">${SALES_TEAM.map(s=>`<option ${l.assigned===s?'selected':''}>${s}</option>`).join('')}</select></label>
${field('Follow-up date','followUp','date',l.followUp||today())}
<label class="full">Notes<textarea name="notes" rows="3">${esc(l.notes||'')}</textarea></label>
<div class="full actions"><button class="btn primary">Save CRM Lead</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`)}
function saveCrmLead(e,id){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));f.teamSize=+f.teamSize||1;
const dup=(DB.crmLeads||[]).find(l=>l.id!==id&&l.phone.replace(/\D/g,'').slice(-10)===f.phone.replace(/\D/g,'').slice(-10));
if(dup&&!confirm('Duplicate CRM lead found: '+dup.firm+' ('+dup.phone+'). Save anyway?'))return;
if(!DB.crmLeads)DB.crmLeads=[];
if(id){Object.assign(DB.crmLeads.find(l=>l.id===id),f)}else{DB.crmLeads.unshift({id:uid(),...f,createdAt:Date.now(),responded:f.status!=='New',escalations:0,converted:false,activities:[{t:Date.now(),text:'CRM lead created via '+f.source+' · assigned to '+f.assigned+' · 2-hour response timer started'}]})}
save();closeModal();page='leads';render();toast('CRM lead saved')}
function openCrmLead(id){const l=(DB.crmLeads||[]).find(x=>x.id===id);if(!l)return;const wa='https://wa.me/91'+l.phone.replace(/\D/g,'').slice(-10);
modal(`<h2>${esc(l.firm)}</h2><p><span class="badge teal">${esc(l.status)}</span> ${timerBadge(l)} ${l.escalations?`<span class="badge red">Escalated ×${l.escalations}</span>`:''} ${l.converted?'<span class="badge green">Converted client</span>':''}</p>
<p style="line-height:1.9;color:#42524d">Contact: <b>${esc(l.contact)}</b> · ${esc(l.phone)}<br>Email: ${esc(l.email||'—')} · City: ${esc(l.city||'—')}<br>Plan interested: <b>${esc(l.plan)}</b> · Team size: <b>${l.teamSize} users</b> · Potential MRR: <b>${money(planPrice(l.plan)*(+l.teamSize||0))}/mo</b><br>Source: ${esc(l.source||'')} · Assigned: ${esc(l.assigned||'')} · Follow-up: ${esc(l.followUp||'—')}<br>${esc(l.notes||'')}</p>
<div class="actions"><a class="btn primary" href="tel:${esc(l.phone)}" onclick="markCrmResponded('${l.id}','Call started')">Call</a>
<a class="btn" target="_blank" href="${wa}" onclick="markCrmResponded('${l.id}','WhatsApp opened')">WhatsApp</a>
<a class="btn" href="mailto:${esc(l.email||'')}" onclick="markCrmResponded('${l.id}','Email opened')">Email</a>
<button class="btn" onclick="markCrmResponded('${l.id}','Marked responded');openCrmLead('${l.id}')">Mark responded</button>
<button class="btn" onclick="openCrmLeadForm(DB.crmLeads.find(x=>x.id==='${l.id}'))">Edit</button></div>
<h3 style="margin-top:22px">Sales stage</h3><div class="actions">${CRM_STAGES.map(s=>`<button class="btn sm ${l.status===s?'primary':''}" onclick="setCrmStage('${l.id}','${s}')">${s}</button>`).join('')}</div>
<div class="actions" style="margin-top:18px"><button class="btn primary" onclick="convertCrmLead('${l.id}')">Convert to client</button>
<button class="btn danger" onclick="deleteCrmLead('${l.id}')">Delete</button><button class="btn" onclick="closeModal()">Close</button></div>
<h3 style="margin-top:22px">Activity timeline</h3><div class="timeline">${(l.activities||[]).map(a=>`<div><b>${esc(a.text)}</b><br><small style="color:#687872">${new Date(a.t).toLocaleString('en-IN')}</small></div>`).join('')||'<div>No activity yet</div>'}</div>`)}
function markCrmResponded(id,what){const l=DB.crmLeads.find(x=>x.id===id);l.responded=true;l.activities.unshift({t:Date.now(),text:what+' — first response logged'});save()}
function setCrmStage(id,s){const l=DB.crmLeads.find(x=>x.id===id);l.status=s;if(s!=='New')l.responded=true;l.activities.unshift({t:Date.now(),text:'CRM sales stage moved to '+s});save();render();openCrmLead(id)}
function deleteCrmLead(id){if(!confirm('Delete this CRM lead?'))return;DB.crmLeads=DB.crmLeads.filter(l=>l.id!==id);save();closeModal();render();toast('CRM lead deleted')}
function convertCrmLead(id){const l=DB.crmLeads.find(x=>x.id===id);if(!l)return;
if(!DB.platform)DB.platform={sample:false,vendors:[],demoRequests:[],resellerSales:0,resellerCount:0,trialConversions:0,churnThisMonth:0};
const name=l.firm+(l.city?', '+l.city:'');const mrr=planPrice(l.plan)*(+l.teamSize||0);
const renew=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
const ex=(DB.platform.vendors||[]).find(v=>v.name.toLowerCase().startsWith(l.firm.toLowerCase()));
if(ex){ex.plan=l.plan;ex.users=+l.teamSize||ex.users;ex.status='Active';ex.mrr=mrr;ex.renewal=renew}
else DB.platform.vendors.unshift({name,plan:l.plan,users:+l.teamSize||1,status:'Active',mrr,joined:today(),renewal:renew,pendingPayment:mrr});
l.status='Converted/Won';l.responded=true;l.converted=true;
l.activities.unshift({t:Date.now(),text:'Converted to client — vendor firm + '+l.plan+' subscription created ('+money(mrr)+'/mo)'});
save();render();openCrmLead(id);toast('Converted — vendor firm & subscription updated')}
function exportCrmCSV(){const rows=[['Firm','Contact','Phone','Email','City','Team size','Plan','Source','Status','Follow-up','Assigned sales','Notes'],...(DB.crmLeads||[]).map(l=>[l.firm,l.contact,l.phone,l.email,l.city,l.teamSize,l.plan,l.source,l.status,l.followUp,l.assigned,l.notes])];
const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='propcrm-crm-sales-leads.csv';a.click();toast('CRM leads CSV exported')}
