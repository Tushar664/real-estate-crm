/* PropCRM API layer — single data abstraction.
   UI code never talks to storage directly; it only uses window.Api.
   Today: localStorage adapter (preview/demo, data stays in browser).
   Later: set API_CONFIG.mode='http' and baseUrl to your backend
   (Vercel API routes or cPanel PHP API) — no UI rewrite needed.
   Backend contract: GET {baseUrl}/state -> {leads,crmLeads,properties,visits,tasks,calls,platform,pricing}
                     PUT {baseUrl}/state <- same shape (JSON) */
window.API_CONFIG={mode:'local',baseUrl:'',storageKey:'propcrm_demo_v2'};
window.Api={
  empty:()=>({leads:[],crmLeads:[],properties:[],visits:[],tasks:[],calls:[],platform:null,pricing:null}),
  load(){try{let d=JSON.parse(localStorage.getItem(API_CONFIG.storageKey));if(!d){const old=JSON.parse(localStorage.getItem('propcrm_demo_v1'));if(old)d=old}if(!d)return this.empty();d={...this.empty(),...d};if(!Array.isArray(d.crmLeads))d.crmLeads=[];return d}catch(e){return this.empty()}},
  save(db){if(API_CONFIG.mode==='http'&&API_CONFIG.baseUrl){fetch(API_CONFIG.baseUrl+'/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(db)}).catch(()=>{})}
    localStorage.setItem(API_CONFIG.storageKey,JSON.stringify(db))},
  async loadRemote(){if(API_CONFIG.mode!=='http'||!API_CONFIG.baseUrl)return this.load();
    const r=await fetch(API_CONFIG.baseUrl+'/state');if(!r.ok)throw new Error('API '+r.status);return r.json()}
};
