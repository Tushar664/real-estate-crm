/* Role-wise feature visibility + data scope.
   Customer = own booking portal only. Agent = own assigned work only.
   Seller = own listings/enquiries/KYC only. Vendor = own-firm CRM.
   Super Admin = CRM-company workflow only. Guard blocks direct go() too. */
const ME_AGENT='Aarav Sharma',ME_SELLER='Rajesh Gupta';
const ALLOWED={
 'Super Admin':['dashboard','leads','vendors','sellers','plans','marketplace','notifications','helpdesk','reports','pricing','launch','wow','settings'],
 'Vendor':['dashboard','leads','pipeline','properties','visits','tasks','capture','dialer','calls','projects','bookings','leaderboard','broadcasts','automations','notifications','helpdesk','reports','pricing','launch','wow','settings'],
 'Agent':['dashboard','leads','pipeline','visits','tasks','dialer','calls','properties','leaderboard','settings'],
 'Seller':['dashboard','listings','enquiries','approval','settings'],
 'Customer':['dashboard','booking','payments','documents','possession','visits','support','settings']};
function allowed(p){return (ALLOWED[role]||[]).includes(p)}
const _go=go;
go=function(p){if(!allowed(p)){page='dashboard';render();toast(role+' ko ye feature available nahi hai');return}_go(p)};
setRole=function(r){role=r;page='dashboard';const s=$('#globalSearch');if(s)s.value='';document.body.classList.remove('open');render()};
function goBell(){go(role==='Super Admin'||role==='Vendor'?'notifications':role==='Agent'?'tasks':role==='Seller'?'enquiries':'support')}

/* ---------- scoped data helpers ---------- */
const myLeads=()=>DB.leads.filter(l=>l.agent===ME_AGENT);
const myLeadNames=()=>new Set(myLeads().map(l=>l.name));
const myTasks=()=>DB.tasks.filter(t=>myLeadNames().has(t.lead)||myLeads().some(l=>t.title.includes(l.name)));
const myVisits=()=>DB.visits.filter(v=>myLeadNames().has(v.lead));
const myCalls=()=>DB.calls.filter(c=>myLeadNames().has(c.lead));
function sellerListings(){const p=ensurePlatform();return (p.listings||[]).filter(l=>l.seller===ME_SELLER)}
function sellerRecord(){const p=ensurePlatform();return (p.sellers||[]).find(s=>s.name===ME_SELLER)||{id:'SLR-1001',name:ME_SELLER,city:'Noida',kyc:'Pending verification',status:'Pending approval'}}
function sellerEnquiries(){if(!DB.sellerEnquiries)DB.sellerEnquiries=(DB.platform&&DB.platform.sample)?[
 {id:uid(),name:'Amit Kumar',listing:'3 BHK Skyline Heights',phone:'9810012345',date:today(),status:'New',msg:'Price aur site visit timing bata dijiye.'},
 {id:uid(),name:'Sneha Patel',listing:'3 BHK Skyline Heights',phone:'9820023456',date:today(),status:'Contacted',msg:'Home loan par EMI kitni padegi?'}]:[];
 return DB.sellerEnquiries}
function customerBooking(){if(DB.customerBooking)return DB.customerBooking;
 if(!(DB.properties||[]).length)return null;
 const prop=DB.properties[0],total=+prop.price||8500000;
 return {sample:true,customer:'Rahul Mehta',project:prop.title,location:prop.location,unit:'Tower A · Unit 1204',type:prop.bhk||'3 BHK',size:prop.size||'1450 sq.ft',
 total,paid:Math.round(total*0.35),bookingDate:today(),status:'Booked',possession:'Dec 2027',possessionPct:55,vendor:'Skyline Realty, Gurugram',agent:ME_AGENT,
 payments:[{label:'Booking amount',amount:Math.round(total*0.10),due:today(),status:'Paid'},{label:'Agreement / allotment',amount:Math.round(total*0.25),due:today(),status:'Paid'},
 {label:'Construction milestone 1',amount:Math.round(total*0.25),due:new Date(Date.now()+45*864e5).toISOString().slice(0,10),status:'Upcoming'},
 {label:'Construction milestone 2',amount:Math.round(total*0.25),due:new Date(Date.now()+120*864e5).toISOString().slice(0,10),status:'Upcoming'},
 {label:'Possession / registry',amount:total-Math.round(total*0.85),due:new Date(Date.now()+300*864e5).toISOString().slice(0,10),status:'Upcoming'}],
 documents:[{name:'Booking form',status:'Signed'},{name:'Allotment letter',status:'Available'},{name:'Payment receipts',status:'2 receipts'},{name:'Agreement',status:'Pending signature'}],
 checklist:[['Booking confirmed',true],['Agreement signed',false],['Loan disbursement',true],['Interior / snagging check',false],['Possession handover',false]]}}
const kpiCard=(icon,label,val,small,cls='')=>`<div class="card kpi ${cls}"><div class="kicon">${ic(icon)}</div><span>${label}</span><b>${val}</b><small>${small}</small></div>`;
const custEmpty=()=>empty('No booking yet','Load sample data to preview the customer portal, or your vendor will share your booking here.',`<button class="btn primary" onclick="loadSample()">Load sample data</button>`);

/* ---------- Agent ---------- */
function vAgentDashboard(){const L=myLeads(),due=myTasks().filter(t=>!t.done&&t.due<=today()),vis=myVisits().filter(v=>v.date>=today()),won=L.filter(l=>l.status==='Closed Won');
$('#view').innerHTML=head('Agent dashboard','Sirf aapko assigned leads aur aapka kaam — dusre agents ka data nahi dikhta.')+switchCard()+
`<div class="quick"><button onclick="go('dialer')">Call next lead</button><button onclick="go('leads')">My Leads</button><button onclick="go('tasks')">Follow-ups</button><button onclick="go('visits')">Site Visits</button></div>
<div class="grid">${kpiCard('users','My Leads',L.length,L.filter(l=>l.status==='New').length+' new · 2-hour rule')}
${kpiCard('task','Follow-ups Due',due.length,'Today & overdue',due.length?'amber':'')}
${kpiCard('cal','Site Visits',myVisits().length,vis.length+' upcoming')}
${kpiCard('trophy','Closed Won',won.length,money(won.reduce((a,l)=>a+(+l.budget||0),0))+' value')}</div>
<div class="grid2"><div class="card"><h3>Today's follow-ups</h3>${due.length?due.slice(0,5).map(t=>`<p>✓ ${esc(t.title)} <span class="badge ${t.due<today()?'red':'amber'}">${t.due<today()?'Overdue':'Today'}</span></p>`).join(''):'<p style="color:var(--muted)">No follow-ups due.</p>'}
<hr class="divider"><h3>Upcoming site visits</h3>${vis.length?vis.map(v=>`<p>◷ <b>${esc(v.lead)}</b> — ${esc(v.property)} · ${v.date} ${esc(v.time||'')}</p>`).join(''):'<p style="color:var(--muted)">No upcoming visits.</p>'}</div>
<div class="card"><h3>My recent leads</h3>${L.length?`<div class="tablewrap"><table><tr><th>Lead</th><th>Status</th><th>Budget</th><th>Source</th><th>Agent</th></tr>${L.slice(0,6).map(leadRow).join('')}</table></div>`:empty('No assigned leads','Load sample data to preview assigned leads.',`<button class="btn primary" onclick="loadSample()">Load sample data</button>`)}</div></div>`}

/* ---------- Seller ---------- */
function vSellerDashboard(){const ls=sellerListings(),en=sellerEnquiries();
$('#view').innerHTML=head('Seller dashboard','Sirf aapki listings, unpar aayi enquiries aur approval/KYC status.')+switchCard()+
`<div class="quick"><button onclick="openSellerListingForm()">+ Add Listing</button><button onclick="go('listings')">My Listings</button><button onclick="go('enquiries')">Enquiries</button><button onclick="go('approval')">Approval & KYC</button></div>
<div class="grid">${kpiCard('home','My Listings',ls.length,ls.filter(l=>l.status==='Approved').length+' approved')}
${kpiCard('inbox','Enquiries',en.length,en.filter(e=>e.status==='New').length+' new')}
${kpiCard('task','Pending Approval',ls.filter(l=>l.status==='Pending approval').length,'Marketplace approval')}
${kpiCard('user','KYC Status',sellerRecord().kyc==='Verified'?'Verified':'Pending',sellerRecord().id)}</div>
<div class="card"><h3>My listings</h3>${ls.length?ls.map(l=>`<p><b>${esc(l.title)}</b> — ${esc(l.city)} · ${money(l.price)} <span class="badge ${l.status==='Approved'?'green':'amber'}">${esc(l.status)}</span></p>`).join(''):empty('No listings yet','Add your first listing — approval ke baad marketplace me dikhegi.',`<button class="btn primary" onclick="openSellerListingForm()">+ Add Listing</button>`)}</div>`}
function vSellerListings(){const q=($('#globalSearch').value||'').toLowerCase();const ls=sellerListings().filter(l=>!q||JSON.stringify(l).toLowerCase().includes(q));
$('#view').innerHTML=head('My Listings','Aapki apni listings hi dikhti hain. Nayi listing approval ke baad vendor firms ko dikhti hai.',`<button class="btn primary" onclick="openSellerListingForm()">+ Add Listing</button>`)+
(ls.length?`<div class="grid3">${ls.map(l=>`<div class="card"><span class="badge ${l.status==='Approved'?'green':'amber'}">${esc(l.status)}</span><h3 style="margin:12px 0 4px">${esc(l.title)}</h3><p style="color:var(--muted);margin:0">${esc(l.city)} · ${esc(l.id)}</p><div class="price" style="font-size:24px;margin-top:12px">${money(l.price)}</div></div>`).join('')}</div>`:empty('No listings found','Add a listing or load sample data.',`<button class="btn primary" onclick="openSellerListingForm()">+ Add Listing</button> <button class="btn" onclick="loadSample()">Load sample data</button>`))}
function openSellerListingForm(){modal(`<h2>Add Listing</h2><form class="form" onsubmit="saveSellerListing(event)">${field('Title','title','text','','required')}${field('City','city','text','Noida','required')}${field('Price (₹)','price','number','','required')}<div class="full actions"><button class="btn primary">Submit for approval</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`)}
function saveSellerListing(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const p=ensurePlatform();
p.listings.unshift({id:'LST-'+(501+p.listings.length),title:f.title,seller:ME_SELLER,city:f.city,price:+f.price||0,status:'Pending approval'});
save();closeModal();go('listings');toast('Listing approval ke liye bhej di gayi')}
function vSellerEnquiries(){const en=sellerEnquiries();
$('#view').innerHTML=head('Enquiries','Sirf aapki listings par aayi enquiries.')+
(en.length?`<div class="card">${en.map((e,i)=>`<p><b>${esc(e.name)}</b> — ${esc(e.listing)} <span class="badge ${e.status==='New'?'amber':'teal'}">${esc(e.status)}</span><br><small style="color:var(--muted)">${esc(e.phone)} · ${esc(e.date)} · ${esc(e.msg||'')}</small> <a class="btn sm" href="tel:${esc(e.phone)}">Call</a> <a class="btn sm" target="_blank" href="https://wa.me/91${esc(e.phone.replace(/\D/g,'').slice(-10))}">WhatsApp</a>${e.status==='New'?` <button class="btn sm primary" onclick="sellerEnquiryDone(${i})">Mark contacted</button>`:''}</p>`).join('')}</div>`:empty('No enquiries yet','Listing approved hone par enquiries yahan aayengi.'))}
function sellerEnquiryDone(i){sellerEnquiries()[i].status='Contacted';save();render()}
function vSellerApproval(){const s=sellerRecord(),ls=sellerListings();
$('#view').innerHTML=head('Approval & KYC','Aapka seller account aur listing approval status.')+`<div class="grid2">
<div class="card"><h3>Seller account</h3><p><b>${esc(s.name)}</b> · ${esc(s.id)}</p><p>City: ${esc(s.city)}</p><p>KYC: <span class="badge ${s.kyc==='Verified'?'green':'amber'}">${esc(s.kyc)}</span></p><p>Status: <span class="badge ${s.status==='Approved'?'green':'amber'}">${esc(s.status)}</span></p><p style="color:var(--muted)">ID proof, PAN aur bank details verification ke liye hain — sirf aapko aur platform admin ko dikhte hain.</p></div>
<div class="card"><h3>Listing approvals</h3>${ls.length?ls.map(l=>`<p><b>${esc(l.title)}</b> <span class="badge ${l.status==='Approved'?'green':'amber'}">${esc(l.status)}</span></p>`).join(''):'<p style="color:var(--muted)">No listings yet.</p>'}</div></div>`}

/* ---------- Customer ---------- */
function vCustomerDashboard(){const b=customerBooking();
if(!b){$('#view').innerHTML=head('My Home','Aapki booking, payments aur possession updates ek jagah.')+switchCard()+custEmpty();return}
const next=b.payments.find(p=>p.status!=='Paid');
$('#view').innerHTML=head('My Home','Namaste '+b.customer+' — aapki booking ki saari updates yahan hain.')+switchCard()+
(b.sample?`<div class="card" style="padding:12px 16px"><span class="badge amber">Sample booking</span> <span style="color:var(--muted)">Preview data — asli booking vendor share karega.</span></div>`:'')+
`<div class="quick"><button onclick="go('booking')">My Booking</button><button onclick="go('payments')">Payments</button><button onclick="go('documents')">Documents</button><button onclick="go('possession')">Possession</button><button onclick="go('support')">Contact Vendor</button></div>
<div class="card"><h3>${esc(b.project)}</h3><p style="color:var(--muted)">${esc(b.unit)} · ${esc(b.type)} · ${esc(b.size)} · ${esc(b.location)}</p><p><span class="badge green">${esc(b.status)}</span> <span class="badge teal">Possession ${esc(b.possession)}</span></p></div>
<div class="grid">${kpiCard('rupee','Total Value',money(b.total),'Agreement value')}
${kpiCard('card','Paid So Far',money(b.paid),Math.round(b.paid/b.total*100)+'% paid')}
${kpiCard('bell','Next Payment',next?money(next.amount):'—',next?next.label+' · due '+next.due:'All paid',next?'amber':'')}
${kpiCard('building','Possession',b.possessionPct+'%','Construction progress')}</div>
<div class="grid2"><div class="card"><h3>Upcoming site visit</h3>${DB.visits.length?DB.visits.slice(0,3).map(v=>`<p>◷ <b>${esc(v.property)}</b> · ${v.date} ${esc(v.time||'')}</p>`).join(''):'<p style="color:var(--muted)">Koi visit scheduled nahi hai. Vendor se baat karke schedule karein.</p>'}<button class="btn" onclick="go('visits')">Site Visits</button></div>
<div class="card"><h3>Your vendor</h3><p><b>${esc(b.vendor)}</b></p><p style="color:var(--muted)">Relationship manager: ${esc(b.agent)}</p><button class="btn primary" onclick="go('support')">Support / Contact</button></div></div>`}
function vCustomerBooking(){const b=customerBooking();if(!b){$('#view').innerHTML=head('My Booking','')+custEmpty();return}
$('#view').innerHTML=head('My Booking','Aapki unit aur booking details.')+`<div class="grid2">
<div class="card"><h3>${esc(b.project)}</h3><p><b>Unit:</b> ${esc(b.unit)}</p><p><b>Type:</b> ${esc(b.type)} · ${esc(b.size)}</p><p><b>Location:</b> ${esc(b.location)}</p><p><b>Status:</b> <span class="badge green">${esc(b.status)}</span></p><p><b>Booked on:</b> ${esc(b.bookingDate)}</p></div>
<div class="card"><h3>Booking value</h3><p>Total: <b>${money(b.total)}</b></p><p>Paid: <b>${money(b.paid)}</b></p><p>Balance: <b>${money(b.total-b.paid)}</b></p><button class="btn primary" onclick="go('payments')">Payment schedule dekho</button></div></div>`}
function vCustomerPayments(){const b=customerBooking();if(!b){$('#view').innerHTML=head('Payments','')+custEmpty();return}
$('#view').innerHTML=head('Payments','Payment schedule, due dates aur receipts.')+`<div class="grid">
${kpiCard('rupee','Total Value',money(b.total),'Agreement value')}${kpiCard('card','Paid',money(b.paid),Math.round(b.paid/b.total*100)+'%')}
${kpiCard('bell','Balance',money(b.total-b.paid),'Baki amount','amber')}</div>
<div class="card"><div class="tablewrap"><table><tr><th>Installment</th><th>Amount</th><th>Due date</th><th>Status</th></tr>
${b.payments.map(p=>`<tr><td><b>${esc(p.label)}</b></td><td>${money(p.amount)}</td><td>${esc(p.due)}</td><td><span class="badge ${p.status==='Paid'?'green':'amber'}">${esc(p.status)}</span></td></tr>`).join('')}</table></div>
<p style="color:var(--muted)">Online payment link vendor bhejega — hosted version me payment gateway activation ke baad yahin se pay hoga.</p></div>`}
function vCustomerDocuments(){const b=customerBooking();if(!b){$('#view').innerHTML=head('Documents','')+custEmpty();return}
const q=($('#globalSearch').value||'').toLowerCase();
$('#view').innerHTML=head('Documents','Agreement, allotment letter aur receipts.')+`<div class="card">
${b.documents.filter(d=>!q||d.name.toLowerCase().includes(q)).map(d=>`<p><b>${esc(d.name)}</b> <span class="badge teal">${esc(d.status)}</span> <button class="btn sm" onclick="toast('Document download hosted version me vendor upload ke baad milega')">Download</button></p>`).join('')||'<p style="color:var(--muted)">No document found.</p>'}</div>`}
function vCustomerPossession(){const b=customerBooking();if(!b){$('#view').innerHTML=head('Possession','')+custEmpty();return}
$('#view').innerHTML=head('Possession','Construction progress aur handover checklist.')+`<div class="grid2">
<div class="card"><h3>Progress — ${b.possessionPct}%</h3><div class="bar" style="height:14px"><i style="width:${b.possessionPct}%"></i></div><p style="color:var(--muted)">Expected possession: <b>${esc(b.possession)}</b></p></div>
<div class="card"><h3>Handover checklist</h3>${b.checklist.map(c=>`<p>${c[1]?'✓':'○'} ${esc(c[0])} <span class="badge ${c[1]?'green':'amber'}">${c[1]?'Done':'Pending'}</span></p>`).join('')}</div></div>`}
function vCustomerSupport(){const b=customerBooking();if(!DB.customerSupport)DB.customerSupport=[];
$('#view').innerHTML=head('Support','Vendor se baat karein ya support request bhejein.')+`<div class="grid2">
<div class="card"><h3>Contact vendor</h3><p><b>${esc(b?b.vendor:'Your vendor')}</b></p><p style="color:var(--muted)">Relationship manager: ${esc(b?b.agent:'—')}</p>
<div class="actions"><a class="btn primary" href="tel:9810012345">Call</a><a class="btn" target="_blank" href="https://wa.me/919810012345">WhatsApp</a></div></div>
<div class="card"><h3>New support request</h3><form class="form" onsubmit="saveCustomerSupport(event)"><label class="full">Subject<input name="subject" required placeholder="Payment receipt chahiye…"></label><label class="full">Message<textarea name="msg" rows="3"></textarea></label><div class="full actions"><button class="btn primary">Send request</button></div></form></div></div>
<div class="card"><h3>My requests</h3>${DB.customerSupport.length?DB.customerSupport.map(t=>`<p><b>${esc(t.subject)}</b> <span class="badge teal">${esc(t.status)}</span><br><small style="color:var(--muted)">${esc(t.date)} · ${esc(t.msg||'')}</small></p>`).join(''):'<p style="color:var(--muted)">Abhi koi request nahi bheji.</p>'}</div>`}
function saveCustomerSupport(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
if(!DB.customerSupport)DB.customerSupport=[];DB.customerSupport.unshift({subject:f.subject,msg:f.msg,date:today(),status:'Open'});save();render();toast('Support request vendor ko bhej di gayi')}

/* ---------- profile (Agent/Seller/Customer settings) ---------- */
function vProfile(){const who=role==='Agent'?[ME_AGENT,'Agent · Skyline Realty','Assigned leads, follow-ups, site visits aur dialer queue aapke liye hain. Plans, billing aur dusre agents ka data aapko nahi dikhta.']
:role==='Seller'?[ME_SELLER,'Seller · '+sellerRecord().id,'Aapki listings, enquiries aur KYC status hi aapko dikhta hai.']
:[(customerBooking()||{}).customer||'Customer','Customer portal','Aapki booking, payments, documents aur possession updates hi aapko dikhte hain.'];
$('#view').innerHTML=head('My Profile','Aapka account.')+`<div class="card"><h3>${esc(who[0])}</h3><p style="color:var(--muted)">${esc(who[1])}</p><p style="line-height:1.7;color:var(--muted)">${esc(who[2])}</p>
<p style="color:var(--muted)">Hosted version me har role ka alag real login hoga — preview switcher sirf testing ke liye hai.</p></div>`}

/* ---------- overrides: scope existing screens per role ---------- */
const _vDashboard=vDashboard;
vDashboard=function(){if(role==='Agent')return vAgentDashboard();if(role==='Seller')return vSellerDashboard();if(role==='Customer')return vCustomerDashboard();return _vDashboard()};
const _vLeads=vLeads;
vLeads=function(){if(role!=='Agent')return _vLeads();const q=($('#globalSearch').value||'').toLowerCase();
const L=myLeads().filter(l=>!q||JSON.stringify(l).toLowerCase().includes(q));
$('#view').innerHTML=head('My Leads','Sirf aapko assigned leads. New lead par 2 hours me response nahi to auto-reassign ho jayega.',`<button class="btn" onclick="exportCSV()">Export CSV (my leads)</button><button class="btn primary" onclick="openLeadForm()">+ Add Lead</button>`)+
(L.length?`<div class="card"><div class="tablewrap"><table><tr><th>Lead</th><th>Status</th><th>Budget</th><th>Source</th><th>Agent</th></tr>${L.map(leadRow).join('')}</table></div></div>`:empty('No assigned leads','Load sample data to preview.',`<button class="btn primary" onclick="loadSample()">Load sample data</button>`))};
const _vPipeline=vPipeline;
vPipeline=function(){if(role!=='Agent')return _vPipeline();const L=myLeads();
$('#view').innerHTML=head('My Deals','Sirf aapke assigned leads ki pipeline.')+`<div class="kanban">${STAGES.map(s=>`<div class="col"><h3>${s} · ${L.filter(l=>l.status===s).length}</h3>${L.filter(l=>l.status===s).map(l=>`<div class="deal" onclick="openLead('${l.id}')"><b>${esc(l.name)}</b><p>${money(l.budget)} · ${esc(l.area||'')}</p><p>${timerBadge(l)}</p></div>`).join('')||'<p style="color:var(--muted);font-size:13px">No deals</p>'}</div>`).join('')}</div>`};
const _vProps=vProps;
vProps=function(){if(role!=='Agent')return _vProps();const q=($('#globalSearch').value||'').toLowerCase();
const ps=DB.properties.filter(p=>!q||JSON.stringify(p).toLowerCase().includes(q));
$('#view').innerHTML=head('Properties','Firm ki listings — view only, edit vendor/admin karega.')+
(ps.length?`<div class="grid3">${ps.map(p=>`<div class="card"><span class="badge teal">${esc(p.type||'Flat')}</span> <span class="badge green">${esc(p.status||'Available')}</span><h3 style="margin:12px 0 4px">${esc(p.title)}</h3><p style="color:var(--muted);margin:0">${esc(p.location)} · ${esc(p.bhk||'')} · ${esc(p.size||'')}</p><div class="price" style="font-size:24px;margin-top:12px">${money(p.price)}</div><p>${esc(p.desc||'')}</p></div>`).join('')}</div>`:empty('No properties','Vendor listings yahan dikhengi.'))};
const _vVisits=vVisits;
vVisits=function(){if(role==='Customer'){const b=customerBooking();
$('#view').innerHTML=head('Site Visits','Aapki scheduled visits aur updates.',`<button class="btn primary" onclick="go('support')">Visit schedule karein</button>`)+
(DB.visits.length?`<div class="card">${DB.visits.map(v=>`<p>◷ <b>${esc(v.property)}</b> · ${v.date} ${esc(v.time||'')} <span class="badge ${v.date<today()?'':'green'}">${v.date<today()?'Done':'Upcoming'}</span></p>`).join('')}</div>`:empty('No site visits','Vendor se baat karke visit schedule karein.',`<button class="btn primary" onclick="go('support')">Contact vendor</button>`));return}
if(role!=='Agent')return _vVisits();const vs=myVisits();
$('#view').innerHTML=head('Site Visits','Sirf aapke leads ki visits.',`<button class="btn primary" onclick="openVisitForm()">+ Schedule Visit</button>`)+
(vs.length?`<div class="card"><div class="tablewrap"><table><tr><th>Lead</th><th>Property</th><th>Date</th><th>Status</th></tr>${vs.map(v=>`<tr><td><b>${esc(v.lead)}</b></td><td>${esc(v.property)}</td><td>${v.date} ${esc(v.time||'')}</td><td><span class="badge ${v.date<today()?'':'green'}">${v.date<today()?'Done / past':'Upcoming'}</span></td></tr>`).join('')}</table></div></div>`:empty('No site visits','Schedule a visit from your leads.'))};
const _vTasks=vTasks;
vTasks=function(){if(role!=='Agent')return _vTasks();const T=[...myTasks()].sort((a,b)=>a.due.localeCompare(b.due));
$('#view').innerHTML=head('Follow-ups & Tasks','Sirf aapke follow-ups. Overdue aur today pehle.',`<button class="btn primary" onclick="openTaskForm()">+ Add Task</button>`)+
(T.length?`<div class="card">${T.map(t=>`<p><label><input type="checkbox" style="width:auto" ${t.done?'checked':''} onchange="toggleTask('${t.id}')"> <span style="${t.done?'text-decoration:line-through;color:#98a5a0':''}"><b>${esc(t.title)}</b> ${t.lead?'· '+esc(t.lead):''}</span></label> <span class="badge ${!t.done&&t.due<today()?'red':t.due===today()?'amber':''}">${t.due}</span></p>`).join('')}</div>`:empty('No tasks','Add a follow-up task.'))};
const _vCalls=vCalls;
vCalls=function(){if(role!=='Agent')return _vCalls();const cs=myCalls();
$('#view').innerHTML=head('Calls & Recordings','Sirf aapke leads ki calls/recordings.',`<label class="btn primary">Upload recording<input type="file" accept="audio/*" hidden onchange="uploadRec(this)"></label>`)+
`<div class="card"><h3>How call recording works</h3><p style="color:var(--muted);line-height:1.7">Android: dialer auto-recording sync. iPhone: manual upload. Cloud telephony se automatic recording — hosted version me activation chahiye. Callers ko recording ki jaankari dein.</p></div>`+
(cs.length?`<div class="card"><div class="tablewrap"><table><tr><th>Recording / Call</th><th>Lead</th><th>When</th></tr>${cs.map(c=>`<tr><td>${esc(c.name)}</td><td><span class="badge green">${esc(c.lead)}</span></td><td>${new Date(c.t).toLocaleString('en-IN')}</td></tr>`).join('')}</table></div></div>`:empty('No calls yet','Upload a recording or log a call from your lead.'))};
const _vSettings=vSettings;
vSettings=function(){if(role==='Vendor')return _vSettings();return vProfile()};
const _vModule=vModule;
vModule=function(k){if(role==='Agent'&&k==='leaderboard'){const L=myLeads(),won=L.filter(l=>l.status==='Closed Won');
$('#view').innerHTML=head('My Leaderboard','Sirf aapki performance — dusre agents ka data nahi dikhta.')+`<div class="grid">
${kpiCard('users','My Leads',L.length,'Assigned to you')}${kpiCard('trophy','Closed Won',won.length,money(won.reduce((a,l)=>a+(+l.budget||0),0))+' value')}
${kpiCard('cal','Site Visits',myVisits().length,'Your visits')}${kpiCard('phone','Calls Logged',myCalls().length,'Your recordings')}</div>`;return}
if(role==='Agent'&&k==='dialer'){const q=myLeads().filter(l=>l.status==='New'||myTasks().some(t=>!t.done&&t.lead===l.name));
$('#view').innerHTML=head('Dialer queue','Sirf aapke leads — one-click call next lead.')+`<div class="card"><h3>Call queue (${q.length})</h3>${q.length?q.map(l=>`<p><b>${esc(l.name)}</b> · ${esc(l.phone)} ${timerBadge(l)} <a class="btn sm primary" href="tel:${esc(l.phone)}" onclick="markResponded('${l.id}','Dialer call started')">Call</a></p>`).join(''):'<p style="color:var(--muted)">Queue empty.</p>'}</div>`;return}
return _vModule(k)};
const _openLead=openLead;
openLead=function(id){const l=DB.leads.find(x=>x.id===id);
if(role==='Agent'&&l&&l.agent!==ME_AGENT){toast('Ye lead aapko assigned nahi hai');return}
if(role==='Customer'||role==='Seller'){toast(role+' ko leads available nahi hain');return}
return _openLead(id)};
const _exportCSV=exportCSV;
exportCSV=function(){if(role!=='Agent')return _exportCSV();
const rows=[['Name','Phone','Email','Status','Budget','Area','Source','Agent'],...myLeads().map(l=>[l.name,l.phone,l.email,l.status,l.budget,l.area,l.source,l.agent])];
const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='propcrm-my-leads.csv';a.click();toast('CSV exported — only your assigned leads')};
const _openAdd=openAdd;
openAdd=function(){if(role==='Customer')return go('support');if(role==='Seller')return openSellerListingForm();
if(role==='Agent')return openLeadForm();return _openAdd()};
const _cardAction=cardAction;
cardAction=function(label){const L=label.toLowerCase();
if(role==='Customer'){if(L.includes('payment')||L.includes('paid')||L.includes('balance')||L.includes('total value'))return()=>go('payments');
if(L.includes('possession'))return()=>go('possession');return()=>go('booking')}
if(role==='Seller'){if(L.includes('enquir'))return()=>go('enquiries');if(L.includes('kyc')||L.includes('approval'))return()=>go('approval');return()=>go('listings')}
if(role==='Agent'){if(L.includes('leaderboard'))return()=>go('leaderboard');return _cardAction(label)}
return _cardAction(label)};

/* ---------- chrome per role + render guard ---------- */
function fixChrome(){
 const ph={'Super Admin':'Search CRM leads, vendor firms, plans…','Vendor':'Search leads, properties, phone…',
 'Agent':'Search my leads, properties…','Seller':'Search my listings…','Customer':'Search booking, payments, documents…'};
 $('#globalSearch').placeholder=ph[role]||'Search…';
 $('#brandRole').textContent=role==='Super Admin'?'Super Admin':role+' preview';
 const badge=role==='Super Admin'?platformAlerts().length
  :role==='Agent'?myTasks().filter(t=>!t.done&&t.due<=today()).length
  :role==='Seller'?sellerEnquiries().filter(e=>e.status==='New').length
  :role==='Customer'?(customerBooking()?1:0)
  :DB.tasks.filter(t=>!t.done&&t.due<=today()).length;
 $('#bellBadge').textContent=badge||'';
 const add=$('#addBtn');if(add){add.style.display=role==='Customer'?'none':'';
  add.textContent=role==='Seller'?'+ Listing':role==='Agent'?'+ Lead':'+ Add'}
 document.querySelectorAll('.sidefoot .btn').forEach(b=>b.style.display=(role==='Vendor'||role==='Super Admin')?'':'none');
}
const _render8=render;
render=function(){if(!allowed(page))page='dashboard';_render8();fixChrome()};
render();
