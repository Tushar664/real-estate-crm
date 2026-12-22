/* End-to-end CRM-company workflow:
   Sales website demo/trial request -> CRM Lead (New) -> Contacted ->
   Demo Scheduled -> Demo Done -> Trial Active (14 days) -> Negotiation ->
   Converted -> Vendor firm (Vendor ID + plan + subscription + invoice) ->
   KYC pending -> Verified/Active client -> Renewal due -> Renewed /
   Payment pending / Churned. Reseller lead -> commission on conversion.
   Support ticket -> Super Admin helpdesk -> Resolved (internal notes SA only).
   Vendor workflow stays separate; vendors never see company sales. */
function workflowStrip(){const crm=DB.crmLeads||[];const vs=(DB.platform&&DB.platform.vendors)||[];
const step=(label,count)=>`<button onclick="go('${label==='Active clients'||label==='KYC pending'?'vendors':'leads'}')" style="flex:1;min-width:105px"><b>${count}</b><br><small>${label}</small></button>`;
return `<div class="card" style="padding:14px 16px"><h3 style="margin-top:0">Company workflow</h3><div class="quick" style="margin:0">
${step('CRM leads new',crm.filter(l=>l.status==='New').length)}
${step('Demos',crm.filter(l=>l.status.startsWith('Demo')).length)}
${step('Trials active',crm.filter(l=>l.status==='Trial Active').length+vs.filter(v=>v.status==='Trial').length)}
${step('Negotiation',crm.filter(l=>l.status==='Negotiation').length)}
${step('Converted',crm.filter(l=>l.status==='Converted/Won').length)}
${step('KYC pending',vs.filter(v=>v.status==='Pending KYC').length)}
${step('Active clients',vs.filter(v=>v.status==='Active').length)}
</div><p style="color:var(--muted);margin:10px 0 0;font-size:13px">Demo request → CRM lead → demo → 14-day trial → negotiation → converted → vendor ID + subscription + invoice → KYC verified → active client → renewal.</p></div>`}
/* Enhanced conversion: Vendor ID, KYC pending, invoice, reseller commission */
function convertCrmLead(id){const l=DB.crmLeads.find(x=>x.id===id);if(!l)return;const p=ensurePlatform();
if(!p.invoices||!p.invoices.length)p.invoices=platformInvoices(p);if(!p.commissions)p.commissions=[];
const name=l.firm+(l.city?', '+l.city:'');const mrr=planPrice(l.plan)*(Math.max(+l.teamSize||0,planOf(l.plan).minUsers||1));
const renew=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
let ex=(p.vendors||[]).find(v=>v.name.toLowerCase().startsWith(l.firm.toLowerCase()));
if(ex){ex.plan=l.plan;ex.users=+l.teamSize||ex.users;ex.mrr=mrr;ex.renewal=renew;if(ex.status==='Cancelled')ex.status='Pending KYC'}
else{const num=1001+(p.vendors||[]).length;ex={id:'VND-'+num,name,plan:l.plan,users:+l.teamSize||1,status:'Pending KYC',mrr,joined:today(),renewal:renew,pendingPayment:mrr};p.vendors.unshift(ex)}
if(!ex.id)ex.id='VND-'+(1001+(p.vendors||[]).indexOf(ex));
const inv='INV-'+(2001+p.invoices.length);
p.invoices.unshift({id:inv,firm:ex.name,plan:l.plan,amount:mrr,status:'Pending',date:today(),due:renew});
let commNote='';
if(/referral|reseller/i.test(l.source||'')){const amt=Math.round(mrr*0.2);p.commissions.unshift({reseller:'Referral / reseller partner',firm:ex.name,amount:amt,status:'Pending payout',date:today()});p.resellerSales=(p.resellerSales||0)+amt;commNote=' Reseller commission '+money(amt)+' recorded.'}
l.status='Converted/Won';l.responded=true;l.converted=true;l.vendorId=ex.id;
l.activities.unshift({t:Date.now(),text:'Converted — vendor firm '+ex.id+' created, '+l.plan+' subscription + invoice '+inv+' ('+money(mrr)+'/mo), KYC pending.'+commNote});
save();render();openCrmLead(id);toast('Converted — '+ex.id+' created, KYC pending, invoice '+inv)}
/* Trial stage sets 14-day trial end */
const _setCrmStage=setCrmStage;
setCrmStage=function(id,s){const l=DB.crmLeads.find(x=>x.id===id);if(l&&s==='Trial Active'){const td=getPricing().trialDays||14;l.trialEnds=new Date(Date.now()+td*864e5).toISOString().slice(0,10);l.activities.unshift({t:Date.now(),text:td+'-day free trial started — ends '+l.trialEnds})} _setCrmStage(id,s)};
/* Helpdesk */
function ensureTickets(){const p=ensurePlatform();if(!p.tickets)p.tickets=[
{id:'TKT-101',firm:'Skyline Realty, Gurugram',subject:'WhatsApp templates not sending',status:'Open',priority:'High',internalNote:'Check WhatsApp API activation status. Internal only.'},
{id:'TKT-102',firm:'UrbanNest Properties, Noida',subject:'Need Excel migration help',status:'In progress',priority:'Medium',internalNote:'Migration wizard link shared. Internal only.'},
{id:'TKT-103',firm:'Palm Estates, Pune',subject:'Invoice GST number correction',status:'Resolved',priority:'Low',internalNote:'Corrected and re-issued. Internal only.'}];return p.tickets}
function vSaHelpdesk(){const t=ensureTickets();
$('#view').innerHTML=head('Support helpdesk','Client tickets for Super Admin. Internal notes are visible only to Super Admin, never to clients.',`<button class="btn primary" onclick="openTicketForm()">+ New ticket</button>`)+
`<div class="grid">
<div class="card kpi"><span>Open</span><b>${t.filter(x=>x.status==='Open').length}</b><small>Needs response</small></div>
<div class="card kpi"><span>In progress</span><b>${t.filter(x=>x.status==='In progress').length}</b><small>Being worked on</small></div>
<div class="card kpi"><span>Resolved</span><b>${t.filter(x=>x.status==='Resolved').length}</b><small>Closed tickets</small></div>
<div class="card kpi amber"><span>High priority</span><b>${t.filter(x=>x.priority==='High'&&x.status!=='Resolved').length}</b><small>Open high priority</small></div></div>
<div class="card"><div class="tablewrap"><table><tr><th>Ticket</th><th>Client firm</th><th>Priority</th><th>Status</th><th>Internal note (SA only)</th><th>Action</th></tr>
${t.map((x,i)=>`<tr><td><b>${esc(x.subject)}</b><br><small>${esc(x.id)}</small></td><td>${esc(x.firm)}</td><td>${statusBadge(x.priority)}</td><td>${statusBadge(x.status)}</td><td><small>${esc(x.internalNote||'—')}</small></td>
<td><div class="actions">${x.status!=='Resolved'?`<button class="btn sm primary" onclick="ticketAction(${i},'Resolved')">Resolve</button><button class="btn sm" onclick="ticketAction(${i},'In progress')">In progress</button>`:''}</div></td></tr>`).join('')}
</table></div></div>`}
function ticketAction(i,status){ensureTickets()[i].status=status;save();render();toast('Ticket '+status)}
function openTicketForm(){modal(`<h2>New support ticket</h2><form class="form" onsubmit="saveTicket(event)">${field('Client firm','firm','text','','required')}<label class="full">Subject<input name="subject" required></label>
<label>Priority<select name="priority"><option>Low</option><option>Medium</option><option>High</option></select></label>
<label class="full">Internal note (Super Admin only)<textarea name="internalNote" rows="3"></textarea></label>
<div class="full actions"><button class="btn primary">Create ticket</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`)}
function saveTicket(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const t=ensureTickets();t.unshift({id:'TKT-'+(101+t.length),status:'Open',...f});save();closeModal();render();toast('Ticket created')}
/* Renewal / payment actions used from Plans & billing */
function markVendorPaid(i){const v=ensurePlatform().vendors[i];v.pendingPayment=0;const p=ensurePlatform();(p.invoices||[]).filter(x=>x.firm===v.name).forEach(x=>x.status='Paid');save();render();toast('Payment marked paid')}
function renewVendor(i){const v=ensurePlatform().vendors[i];v.renewal=new Date(Date.now()+30*864e5).toISOString().slice(0,10);v.status='Active';save();render();toast('Subscription renewed')}
function churnVendor(i){const v=ensurePlatform().vendors[i];v.status='Cancelled';ensurePlatform().churnThisMonth=(ensurePlatform().churnThisMonth||0)+1;save();render();toast('Client churned / cancelled')}
