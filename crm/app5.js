/* Super Admin platform screens — CRM company management ONLY.
   No client operational data (their leads/visits/bookings) appears here. */
function ensurePlatform(){if(!DB.platform)DB.platform={sample:false,vendors:[],demoRequests:[],resellerSales:0,resellerCount:0,trialConversions:0,churnThisMonth:0};
if(!DB.platform.sellers)DB.platform.sellers=[{id:'SLR-1001',name:'Rajesh Gupta',city:'Noida',listings:3,kyc:'Pending verification',status:'Pending approval'},{id:'SLR-1002',name:'Farah Sheikh',city:'Pune',listings:5,kyc:'Verified',status:'Approved'},{id:'SLR-1003',name:'Manoj Yadav',city:'Jaipur',listings:2,kyc:'Verified',status:'Approved'}];
if(!DB.platform.listings)DB.platform.listings=[{id:'LST-501',title:'3 BHK Skyline Heights',seller:'Rajesh Gupta',city:'Noida',price:8500000,status:'Pending approval'},{id:'LST-502',title:'Palm Villa 4 BHK',seller:'Farah Sheikh',city:'Pune',price:25000000,status:'Approved'},{id:'LST-503',title:'Green Acres Plot',seller:'Manoj Yadav',city:'Jaipur',price:4500000,status:'Pending approval'}];
return DB.platform}
function platformAlerts(){const p=DB.platform;if(!p)return[];const a=[];
(p.vendors||[]).filter(v=>v.status==='Pending KYC').forEach(v=>a.push({t:'KYC pending',d:v.name+' — vendor ID/KYC verification pending',badge:'amber'}));
(p.vendors||[]).filter(v=>+v.pendingPayment>0).forEach(v=>a.push({t:'Payment pending',d:v.name+' — '+money(v.pendingPayment)+' due',badge:'red'}));
(p.vendors||[]).filter(v=>v.status==='Trial').forEach(v=>a.push({t:'Trial ending',d:v.name+' — trial renews/ends '+v.renewal,badge:'teal'}));
(p.vendors||[]).filter(v=>v.status==='Active'&&v.renewal>=today()&&v.renewal<=new Date(Date.now()+30*864e5).toISOString().slice(0,10)).forEach(v=>a.push({t:'Renewal due',d:v.name+' — '+v.plan+' renews '+v.renewal+' · '+money(v.mrr)+'/mo',badge:'teal'}));
(p.demoRequests||[]).filter(r=>r.status==='New').forEach(r=>a.push({t:'New demo request',d:r.name+' — '+r.firm+' ('+r.source+')',badge:'green'}));
(DB.crmLeads||[]).filter(l=>l.status==='New').forEach(l=>a.push({t:'New CRM lead',d:l.firm+' — '+l.plan+' · '+l.teamSize+' users · '+l.source,badge:'green'}));
return a}
function saEmpty(what){return empty('No '+what+' yet','Load sample platform data to preview, or convert a CRM lead to create your first client.',`<button class="btn primary" onclick="loadSample()">Load sample data</button> <button class="btn" onclick="go('leads')">CRM Leads</button>`)}
function statusBadge(s){return `<span class="badge ${s==='Active'||s==='Approved'||s==='Paid'?'green':s==='Trial'||s==='Pending approval'?'teal':s==='Cancelled'||s==='Rejected'||s==='Suspended'?'red':'amber'}">${esc(s)}</span>`}
function vSaVendors(){const p=ensurePlatform();const vs=p.vendors||[];const q=($('#globalSearch').value||'').toLowerCase();
const rows=vs.filter(v=>!q||JSON.stringify(v).toLowerCase().includes(q));
$('#view').innerHTML=head('Vendor firms','Your CRM clients — plan, users, subscription, KYC and renewal. Internal only, clients never see this list.',`<button class="btn primary" onclick="go('leads')">+ From CRM Leads</button>`)+
(vs.length?`<div class="grid">
<div class="card kpi"><div class="kicon">${ic('users')}</div><span>Active clients</span><b>${vs.filter(v=>v.status==='Active').length}</b><small>${vs.length} total firms</small></div>
<div class="card kpi"><div class="kicon">${ic('zap')}</div><span>Trials</span><b>${vs.filter(v=>v.status==='Trial').length}</b><small>Convert before expiry</small></div>
<div class="card kpi"><div class="kicon">${ic('rupee')}</div><span>MRR</span><b>${money(vs.filter(v=>v.status==='Active').reduce((a,v)=>a+(+v.mrr||0),0))}/mo</b><small>Active subscriptions</small></div>
<div class="card kpi amber"><div class="kicon">${ic('bell')}</div><span>KYC pending</span><b>${vs.filter(v=>v.status==='Pending KYC').length}</b><small>Approve to activate</small></div></div>
<div class="card"><div class="tablewrap"><table><tr><th>Firm</th><th>Plan / Users</th><th>Status</th><th>Renewal</th><th>MRR</th><th>Action</th></tr>
${rows.map((v,i)=>`<tr><td><b>${esc(v.name)}</b><br><small>${esc(v.id||'')} · Joined ${esc(v.joined||'—')}</small></td><td><b>${esc(v.plan)}</b><br><small>${v.users} users</small></td><td>${statusBadge(v.status)}${+v.pendingPayment?` <span class="badge red">${money(v.pendingPayment)} due</span>`:''}</td><td>${esc(v.renewal||'—')}</td><td>${money(v.mrr)}/mo</td>
<td><div class="actions">${v.status==='Pending KYC'?`<button class="btn sm primary" onclick="vendorAction(${vs.indexOf(v)},'Active')">Approve KYC</button>`:''}${v.status==='Active'?`<button class="btn sm" onclick="vendorAction(${vs.indexOf(v)},'Suspended')">Suspend</button>`:''}${v.status==='Suspended'?`<button class="btn sm primary" onclick="vendorAction(${vs.indexOf(v)},'Active')">Reactivate</button>`:''}${v.status!=='Cancelled'?`<button class="btn sm" onclick="churnVendor(${vs.indexOf(v)})">Churn</button>`:''}</div></td></tr>`).join('')}
</table></div></div>`:saEmpty('vendor firms'))}
function vendorAction(i,status){ensurePlatform().vendors[i].status=status;save();render();toast('Vendor '+status)}
function vSaSellers(){const p=ensurePlatform();
$('#view').innerHTML=head('Sellers','Property sellers on the platform — approval and KYC. Internal only.')+
`<div class="card"><div class="tablewrap"><table><tr><th>Seller</th><th>City</th><th>Listings</th><th>KYC</th><th>Status</th><th>Action</th></tr>
${p.sellers.map((s,i)=>`<tr><td><b>${esc(s.name)}</b><br><small>${esc(s.id)}</small></td><td>${esc(s.city)}</td><td>${s.listings}</td><td>${statusBadge(s.kyc)}</td><td>${statusBadge(s.status)}</td>
<td><div class="actions">${s.status!=='Approved'?`<button class="btn sm primary" onclick="sellerAction(${i},'Approved')">Approve</button>`:''}${s.status!=='Rejected'?`<button class="btn sm" onclick="sellerAction(${i},'Rejected')">Reject</button>`:''}</div></td></tr>`).join('')}
</table></div></div>`}
function sellerAction(i,status){const s=ensurePlatform().sellers[i];s.status=status;if(status==='Approved')s.kyc='Verified';save();render();toast('Seller '+status)}
function vSaPlans(){const p=ensurePlatform();const vs=p.vendors||[];const m=platformMetrics();const pr=getPricing();
$('#view').innerHTML=head('Plans & billing','Subscriptions, invoices, pending payments and renewals. Plan prices yahan se kabhi bhi change kar sakte ho.',`<button class="btn" onclick="resetPricing()">Reset to standard pricing</button>`)+
`<div class="card" style="padding:12px 16px"><span class="badge teal">Price lock</span> <b>Price change sirf naye clients/subscriptions par lagega.</b> <span style="color:var(--muted)">Existing active clients apne locked price par rahenge — unka MRR/invoice nahi badlega.</span></div>`+
`<div class="grid3">${pr.plans.filter(x=>x.name!=='Enterprise').map(pl=>`<div class="card plan ${pl.popular?'pop':''}">${pl.popular?'<span class="badge green">Most Popular</span>':''}<h3>${esc(pl.name)}</h3><div class="price">₹${(+pl.annual).toLocaleString('en-IN')}<small style="font-size:14px;color:var(--muted)">/user/month</small></div><p style="color:var(--muted)">billed annually · ₹${(+pl.quarterly).toLocaleString('en-IN')} quarterly · min ${pl.minUsers} users<br>${vs.filter(v=>v.plan===pl.name&&v.status!=='Cancelled').length} client(s) on this plan</p><p style="color:var(--muted);line-height:1.6">${esc(pl.features)}</p><button class="btn primary" onclick="openPlanEdit('${pl.name}')">Edit price</button></div>`).join('')}</div>
<div class="grid2"><div class="card"><h3>Enterprise — custom price</h3><p style="color:var(--muted)">${planOf('Enterprise').minUsers}+ users · ${esc(planOf('Enterprise').features)}<br>${vs.filter(v=>v.plan==='Enterprise'&&v.status!=='Cancelled').length} client(s) on this plan</p><button class="btn" onclick="openPlanEdit('Enterprise')">Edit Enterprise</button></div>
<div class="card"><h3>Trial & offers settings</h3><p style="color:var(--muted);line-height:1.7">${pr.trialDays}-day free trial, no card · ${pr.moneyBackDays}-day money-back guarantee${pr.whatsappSetupFree?' · WhatsApp API setup free on annual Growth/Pro':''}${pr.freeOnboarding?' · Free onboarding & migration':''}</p><button class="btn primary" onclick="openPricingSettings()">Edit trial & offers</button></div></div>`+
(vs.length?`<div class="card"><h3>Subscriptions & invoices</h3><div class="tablewrap"><table><tr><th>Client</th><th>Plan</th><th>Invoice</th><th>Amount</th><th>Status</th><th>Renewal</th></tr>
${vs.filter(v=>v.status!=='Cancelled').map((v,i)=>`<tr><td><b>${esc(v.name)}</b></td><td>${esc(v.plan)} · ${v.users} users</td><td>INV-${1001+i} <small>(GST invoice preview)</small></td><td>${money(v.mrr)}/mo</td><td>${+v.pendingPayment?`<span class="badge red">Pending ${money(v.pendingPayment)}</span>`:'<span class="badge green">Paid</span>'}</td><td>${esc(v.renewal||'—')}</td></tr>`).join('')}
</table></div></div>
<div class="grid2"><div class="card"><h3>Pending payments</h3>${vs.filter(v=>+v.pendingPayment>0).map(v=>`<p><b>${esc(v.name)}</b> — ${money(v.pendingPayment)} due <button class="btn sm primary" onclick="markVendorPaid(${vs.indexOf(v)})">Mark paid</button> <button class="btn sm" onclick="toast('Payment reminder noted — online payments need activation')">Send reminder</button></p>`).join('')||'<p style="color:var(--muted)">No pending payments.</p>'}
<hr class="divider"><h3>Upcoming renewals (30 days)</h3>${(m?m.renewals:[]).map(v=>`<p><b>${esc(v.name)}</b> — ${esc(v.plan)} renews ${esc(v.renewal)} · ${money(v.mrr)}/mo</p>`).join('')||'<p style="color:var(--muted)">None due in 30 days.</p>'}</div>
<div class="card"><h3>Coupons & offers</h3><p><b>LAUNCH20</b> — 20% off first year <span class="badge teal">Preview</span></p><p><b>FREESETUP</b> — free WhatsApp API setup on annual Growth/Pro</p><p style="color:var(--muted)">${pr.trialDays}-day free trial, no card · ${pr.moneyBackDays}-day money-back · price lock. Online payment gateway needs activation in hosted version.</p></div></div><div class="grid2"><div class="card"><h3>Recent invoices</h3><p><b>Total revenue collected: ${money(m?m.totalRevenue:0)}</b> <span style="color:var(--muted)">(${m?m.paidInvoiceCount:0} paid invoices · ${money(m?m.pendingAmount:0)} pending)</span></p>${platformInvoices(p).length?platformInvoices(p).map(x=>`<p><b>${esc(x.id)}</b> — ${esc(x.firm)} · ${money(x.amount)} ${statusBadge(x.status)}<br><small style="color:var(--muted)">${esc(x.plan)} · ${esc(x.date)} · due ${esc(x.due)}</small></p>`).join(''):'<p style="color:var(--muted)">Invoices appear when a CRM lead converts to a client.</p>'}</div>
<div class="card"><h3>Reseller commissions</h3>${(p.commissions||[]).length?p.commissions.map(x=>`<p><b>${esc(x.firm)}</b> — ${money(x.amount)} <span class="badge amber">${esc(x.status)}</span><br><small style="color:var(--muted)">${esc(x.reseller)} · ${esc(x.date)}</small></p>`).join(''):'<p style="color:var(--muted)">Referral/reseller CRM lead convert hone par commission record yahan aayega.</p>'}</div></div>`:saEmpty('subscriptions'))}
function vSaMarketplace(){const p=ensurePlatform();
$('#view').innerHTML=head('Marketplace approvals','Seller listings waiting for approval. Only approved listings go to vendor firms. No client leads here.')+
`<div class="card"><div class="tablewrap"><table><tr><th>Listing</th><th>Seller</th><th>City</th><th>Price</th><th>Status</th><th>Action</th></tr>
${p.listings.map((l,i)=>`<tr><td><b>${esc(l.title)}</b><br><small>${esc(l.id)}</small></td><td>${esc(l.seller)}</td><td>${esc(l.city)}</td><td>${money(l.price)}</td><td>${statusBadge(l.status)}</td>
<td><div class="actions">${l.status!=='Approved'?`<button class="btn sm primary" onclick="listingAction(${i},'Approved')">Approve</button>`:''}${l.status!=='Rejected'?`<button class="btn sm" onclick="listingAction(${i},'Rejected')">Reject</button>`:''}</div></td></tr>`).join('')}
</table></div></div>`}
function listingAction(i,status){ensurePlatform().listings[i].status=status;save();render();toast('Listing '+status)}
function vSaReports(){const m=platformMetrics();const crm=DB.crmLeads||[];
const bySrc={};crm.forEach(l=>bySrc[l.source]=(bySrc[l.source]||0)+1);
const conv=crm.length?Math.round(crm.filter(l=>l.status==='Converted/Won').length/crm.length*100):0;
$('#view').innerHTML=head('Company sales reports','CRM business performance — MRR, plan mix, trial conversion, churn and CRM lead sources.')+
(m?`<div class="grid">
<div class="card kpi"><span>MRR</span><b>${money(m.mrr)}/mo</b><small>${m.active.length} active clients</small></div>
<div class="card kpi"><span>Trial conversion</span><b>${m.p.trialConversions||0}</b><small>${m.trials.length} trials running</small></div>
<div class="card kpi"><span>CRM lead conversion</span><b>${conv}%</b><small>${crm.length} CRM leads</small></div>
<div class="card kpi amber"><span>Churn this month</span><b>${m.p.churnThisMonth||0}</b><small>Cancelled clients</small></div></div>
<div class="grid2"><div class="card"><h3>Plan mix</h3>${m.plans.map(x=>`<div class="frow"><span>${x.plan}</span><div class="bar"><i style="width:${m.vs.length?x.count/m.vs.length*100:0}%"></i></div><span>${x.count}</span></div><p style="margin:2px 0 10px;color:var(--muted);font-size:13px">${money(x.mrr)}/mo</p>`).join('')}</div>
<div class="card"><h3>CRM leads by source</h3>${Object.entries(bySrc).map(([k,v])=>`<p>${esc(k)} — <b>${v}</b></p>`).join('')||'<p style="color:var(--muted)">No CRM leads yet.</p>'}
<hr class="divider"><h3>CRM sales pipeline</h3>${CRM_STAGES.map(s=>`<p>${s} — <b>${crm.filter(l=>l.status===s).length}</b></p>`).join('')}</div></div>`:saEmpty('sales reports'))}
function vSaNotifications(){const a=platformAlerts();
$('#view').innerHTML=head('Platform notifications','New signups, demo requests, KYC, payments and renewals — company alerts only.')+
`<div class="card">${a.length?a.map(x=>`<p><span class="badge ${x.badge}">${esc(x.t)}</span> <b>${esc(x.d)}</b></p>`).join(''):'<p style="color:var(--muted)">No platform alerts. New signups, payment failures, KYC and renewals will appear here.</p>'}</div>`}
function vSaSettings(){$('#view').innerHTML=head('Admin / Settings','Platform settings for your CRM company. Internal only.')+`<div class="grid2">
<div class="card"><h3>Platform branding</h3><p style="color:var(--muted);line-height:1.7">Brand: <b>PropCRM</b> (placeholder — final name pending) · Accent: teal #0f766e · Amounts in ₹ lakh/crore.</p><button class="btn" onclick="toast('Branding updates after final brand name is chosen')">Edit branding</button></div>
<div class="card"><h3>Pricing</h3><p style="color:var(--muted);line-height:1.7">${getPricing().plans.filter(x=>x.name!=='Enterprise').map(x=>x.name+' ₹'+(+x.annual).toLocaleString('en-IN')+(x.popular?' Most Popular':'')).join(' · ')} per user/month annual. Enterprise ${planOf('Enterprise').minUsers}+ custom. Prices Plans & billing se edit ho sakte hain.</p><div class="actions"><button class="btn" onclick="go('pricing')">View pricing</button><button class="btn" onclick="go('plans')">Plans & billing</button></div></div>
<div class="card"><h3>Integrations (needs activation)</h3><ul class="tick"><li>Meta / Google lead ads for CRM sales</li><li>WhatsApp API for demo/trial follow-ups</li><li>Payment gateway for subscriptions</li><li>Cloud telephony & IVR</li><li>Email (demo/trial notifications)</li></ul></div>
<div class="card"><h3>Support helpdesk</h3><p style="color:var(--muted);line-height:1.7">Client support tickets with internal notes — internal notes are never shown to clients.</p><button class="btn" onclick="toast('Helpdesk preview — tickets appear here in hosted version')">Open helpdesk</button></div>
<div class="card"><h3>Data</h3><p style="color:var(--muted);line-height:1.7">Preview data is stored only in this browser. Database stays with Muse until final hosting.</p><div class="actions"><button class="btn" onclick="exportCrmCSV()">Export CRM leads CSV</button><button class="btn" onclick="loadSample()">Load sample data</button><button class="btn danger" onclick="clearData()">Clear all data</button></div></div>
<div class="card"><h3>Sales team</h3>${SALES_TEAM.map(a=>`<p><b>${a}</b> · CRM sales</p>`).join('')}</div></div>`}

/* Editable plan pricing (Super Admin only) */
function openPlanEdit(name){const pl=planOf(name);const ent=name==='Enterprise';
modal(`<h2>Edit ${esc(name)} plan</h2><p style="color:var(--muted);margin-top:-6px">Naya price naye clients/subscriptions par lagega. Existing clients price-lock par rahenge.</p>
<form class="form" onsubmit="savePlanEdit(event,'${name}')">
${ent?'':field('Annual price ₹/user/month','annual','number',pl.annual,'required min=1 step=1')}
${ent?'':field('Quarterly price ₹/user/month','quarterly','number',pl.quarterly,'required min=1 step=1')}
${field('Minimum users','minUsers','number',pl.minUsers,'required min=1 step=1')}
<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="popular" style="width:auto" ${pl.popular?'checked':''}> Most Popular</label>
<label class="full">Features<textarea name="features" rows="4">${esc(pl.features)}</textarea></label>
<div class="full actions"><button class="btn primary">Save plan price</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`)}
function savePlanEdit(e,name){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
const annual=name==='Enterprise'?0:+f.annual,quarterly=name==='Enterprise'?0:+f.quarterly,minUsers=+f.minUsers;
if(name!=='Enterprise'&&(!(annual>0)||!(quarterly>0))){toast('Price 0 se zyada hona chahiye');return}
if(!(minUsers>=1)){toast('Minimum users kam se kam 1 hona chahiye');return}
const pr=getPricing();pr.plans=pr.plans.map(p=>p.name===name?{...p,annual:Math.round(annual),quarterly:Math.round(quarterly),minUsers:Math.round(minUsers),features:String(f.features||'').trim(),popular:!!f.popular}:(f.popular?{...p,popular:false}:p));
DB.pricing=pr;save();closeModal();render();toast(name+' plan updated — naya price naye clients par lagega')}
function openPricingSettings(){const pr=getPricing();
modal(`<h2>Trial & offers settings</h2><form class="form" onsubmit="savePricingSettings(event)">
${field('Free trial days','trialDays','number',pr.trialDays,'required min=0 step=1')}
${field('Money-back days','moneyBackDays','number',pr.moneyBackDays,'required min=0 step=1')}
<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="whatsappSetupFree" style="width:auto" ${pr.whatsappSetupFree?'checked':''}> WhatsApp API setup free (annual Growth/Pro)</label>
<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="freeOnboarding" style="width:auto" ${pr.freeOnboarding?'checked':''}> Free onboarding & migration</label>
<div class="full actions"><button class="btn primary">Save settings</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`)}
function savePricingSettings(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
const td=+f.trialDays,mb=+f.moneyBackDays;
if(!(td>=0&&td<=365)||!(mb>=0&&mb<=365)){toast('Days 0–365 ke beech hone chahiye');return}
const pr=getPricing();pr.trialDays=Math.round(td);pr.moneyBackDays=Math.round(mb);
pr.whatsappSetupFree=!!f.whatsappSetupFree;pr.freeOnboarding=!!f.freeOnboarding;
DB.pricing=pr;save();closeModal();render();toast('Trial & offers updated')}
function resetPricing(){if(!confirm('Standard pricing par reset karun? Starter ₹499 · Growth ₹799 · Pro ₹1,299. Existing clients price-lock par rahenge.'))return;
DB.pricing=defaultPricing();save();render();toast('Standard pricing reset ho gayi')}
