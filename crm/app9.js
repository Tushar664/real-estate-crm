/* Image upload + galleries — Properties, Projects, Seller listings.
   Browser-side auto-compress: resize max 1920px, WebP/JPG q0.85 via canvas
   (EXIF/location metadata stripped). Stored via api.js data layer
   (localStorage demo — hosted version uploads to server storage). */
let formImages=[],formCover=0,imgTarget=null;
const fmtKB=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
function uploadBoxHTML(label){return `<div class="full"><b style="display:block;margin-bottom:6px">${label}</b>
<label class="uploadbox" ondragover="event.preventDefault();this.classList.add('drag')" ondragleave="this.classList.remove('drag')"
 ondrop="event.preventDefault();this.classList.remove('drag');handleImageFiles(event.dataTransfer.files)">
<span class="upicon">${ic('home')}</span><b>+ Add Images</b>
<span>Tap karke photos chunein ya yahan drag &amp; drop karein — multiple images ek saath</span>
<small>Recommended: Cover 1920×1080 · Gallery 1600×1200 · Floor plan 2000px wide · Logo 512×512 PNG<br>
Auto-compress hoga (max 1920px, WebP/JPG quality 85, photo location/EXIF hat jayega) — HD quality bani rahegi.</small>
<input type="file" accept="image/*" multiple hidden onchange="handleImageFiles(this.files);this.value=''"></label>
<div id="imgPreview" class="thumbs"></div></div>`}
function renderImgPreview(){const el=$('#imgPreview');if(!el)return;
 el.innerHTML=formImages.map((im,i)=>`<div class="thumb ${i===formCover?'cover':''}">
 <img src="${im.src}" alt="${esc(im.name||'Property image')}">
 <div class="thumbmeta">${i===formCover?'<span class="badge green">Cover</span> ':''}${im.w}×${im.h}<br>${fmtKB(im.before)} → ${fmtKB(im.after)}${im.small?' <span class="badge amber">Chhoti image — HD ke liye 1600px+ behtar</span>':''}</div>
 <div class="thumbactions">
 <button type="button" class="btn sm" onclick="setCover(${i})">Cover</button>
 <button type="button" class="btn sm" onclick="moveImg(${i},-1)" aria-label="Move left">←</button>
 <button type="button" class="btn sm" onclick="moveImg(${i},1)" aria-label="Move right">→</button>
 <button type="button" class="btn sm danger" onclick="delImg(${i})">Delete</button></div></div>`).join('')}
function setCover(i){formCover=i;renderImgPreview()}
function delImg(i){formImages.splice(i,1);if(formCover>=formImages.length)formCover=0;renderImgPreview()}
function moveImg(i,d){const j=i+d;if(j<0||j>=formImages.length)return;
 [formImages[i],formImages[j]]=[formImages[j],formImages[i]];
 if(formCover===i)formCover=j;else if(formCover===j)formCover=i;renderImgPreview()}
async function compressImage(file){const url=URL.createObjectURL(file);
 const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
 const scale=Math.min(1,1920/Math.max(img.naturalWidth,img.naturalHeight));
 const w=Math.round(img.naturalWidth*scale),h=Math.round(img.naturalHeight*scale);
 const c=document.createElement('canvas');c.width=w;c.height=h;
 c.getContext('2d').drawImage(img,0,0,w,h);URL.revokeObjectURL(url);
 let src=c.toDataURL('image/webp',0.85);
 if(!src.startsWith('data:image/webp'))src=c.toDataURL('image/jpeg',0.85);
 const after=Math.round(src.length*0.75);
 return {src,name:file.name,w,h,before:file.size,after,small:img.naturalWidth<1600}}
async function handleImageFiles(files){const list=[...files].filter(f=>f.type.startsWith('image/'));
 if(!list.length){toast('Sirf image files chunein');return}
 toast(list.length+' image(s) compress ho rahi hain…');
 for(const f of list){try{formImages.push(await compressImage(f))}catch(e){toast('Ek image load nahi hui: '+f.name)}}
 renderImgPreview();
 if(imgTarget)applyTargetImages()}
function applyTargetImages(){/* direct upload from card (project/listing/property detail) */
 const t=imgTarget;imgTarget=null;if(!t)return;
 const arr=formImages.map(im=>({src:im.src,name:im.name,w:im.w,h:im.h}));
 if(t.kind==='project'){ensureProjects()[t.i].images=arr}
 else if(t.kind==='listing'){ensurePlatform().listings[t.i].images=arr}
 else if(t.kind==='property'){const p=DB.properties.find(x=>x.id===t.id);if(p)p.images=arr}
 try{save()}catch(e){toast('Browser storage full — kam/chhoti images try karein (hosted version me server storage hoga)');return}
 formImages=[];formCover=0;render();toast(arr.length+' image(s) save ho gayi')}
function directUpload(kind,i){formImages=[];formCover=0;imgTarget={kind,i};
 const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.multiple=true;
 inp.onchange=()=>handleImageFiles(inp.files);inp.click()}
const coverSrc=o=>(o&&o.images&&o.images.length)?(o.images[o.cover||0]||o.images[0]).src:'';
function galleryHTML(o,title){const imgs=(o&&o.images)||[];
 if(!imgs.length)return `<div class="gallery-empty">${ic('home')}<span>Abhi photos nahi hain</span></div>`;
 return `<img class="coverimg" src="${coverSrc(o)}" alt="${esc(title||'Property')}" onclick="openGallery(this.dataset.title,this.dataset.imgs)" data-title="${esc(title||'')}" data-imgs="${esc(JSON.stringify(imgs.map(i=>i.src)))}">
 <div class="thumbs mini">${imgs.map(im=>`<img src="${im.src}" alt="">`).join('')}</div>`}
function openGallery(title,json){let imgs=[];try{imgs=JSON.parse(json)}catch(e){}
 if(!imgs.length)return;let cur=0;
 modal(`<h2>${esc(title||'Gallery')}</h2><img id="galMain" class="galmain" src="${imgs[0]}" alt="">
 <div class="thumbs mini">${imgs.map((s,i)=>`<img src="${s}" onclick="document.querySelector('#galMain').src=this.src" alt="Photo ${i+1}">`).join('')}</div>
 <div class="actions" style="margin-top:12px"><button class="btn" onclick="closeModal()">Close</button></div>`)}

/* ---- Property add/edit with images (Vendor; Agent view-only) ---- */
openPropForm=function(id){const p=id?DB.properties.find(x=>x.id===id):null;
 formImages=p&&p.images?p.images.map(im=>({src:im.src,name:im.name||'',w:im.w||0,h:im.h||0,before:im.after||0,after:im.after||Math.round((im.src||'').length*0.75),small:false})):[];
 formCover=p?(p.cover||0):0;imgTarget=null;
 modal(`<h2>${p?'Edit':'Add'} Property</h2><form class="form" onsubmit="saveProp(event,'${p?p.id:''}')">
 ${field('Title','title','text',p?p.title:'','required')}${field('Location','location','text',p?p.location:'','required')}
 ${field('Price (₹)','price','number',p?p.price:'','required')}${field('BHK','bhk','text',p?p.bhk:'3 BHK')}
 ${field('Size','size','text',p?p.size:'1450 sq.ft')}
 <label>Type<select name="type">${['Flat','Villa','Plot','Commercial','Project'].map(t=>`<option ${p&&p.type===t?'selected':''}>${t}</option>`).join('')}</select></label>
 ${uploadBoxHTML('Property Images — photos yahan add karein')}
 <label class="full">Description<textarea name="desc" rows="3">${esc(p?p.desc||'':'')}</textarea></label>
 <div class="full actions"><button class="btn primary">Save Property</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`);
 renderImgPreview()};
saveProp=function(e,id){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
 const images=formImages.map(im=>({src:im.src,name:im.name,w:im.w,h:im.h,after:im.after}));
 if(id){const p=DB.properties.find(x=>x.id===id);Object.assign(p,f,{images,cover:formCover})}
 else DB.properties.unshift({id:uid(),status:'Available',...f,images,cover:formCover});
 try{save()}catch(err){toast('Browser storage full — kam images rakhein (hosted version me server storage hoga)');return}
 formImages=[];closeModal();go('properties');toast('Property saved'+(images.length?' · '+images.length+' image(s) ke saath':''))};
const _vProps9=vProps;
vProps=function(){if(role==='Agent')return _vProps9(); /* agent view-only already scoped in app8 */
 const q=($('#globalSearch').value||'').toLowerCase();
 const ps=DB.properties.filter(p=>!q||JSON.stringify({...p,images:undefined}).toLowerCase().includes(q));
 $('#view').innerHTML=head('Properties & Projects','Listings with price in ₹ lakh/crore. Har property me photos add kar sakte hain.',`<button class="btn primary" onclick="openPropForm()">+ Add Property</button>`)+
 (ps.length?`<div class="grid3">${ps.map(p=>`<div class="card">${galleryHTML(p,p.title)}
 <span class="badge teal">${esc(p.type||'Flat')}</span> <span class="badge green">${esc(p.status||'Available')}</span>
 <h3 style="margin:12px 0 4px">${esc(p.title)}</h3><p style="color:var(--muted);margin:0">${esc(p.location)} · ${esc(p.bhk||'')} · ${esc(p.size||'')}</p>
 <div class="price" style="font-size:24px;margin-top:12px">${money(p.price)}</div><p>${esc(p.desc||'')}</p>
 <div class="actions"><button class="btn sm primary" onclick="openPropForm('${p.id}')">${p.images&&p.images.length?'Edit / Images':'＋ Add Images'}</button></div></div>`).join('')}</div>`
 :empty('No properties yet','Add your first property with photos, or load sample data.',`<button class="btn primary" onclick="openPropForm()">+ Add Property with Images</button> <button class="btn" onclick="loadSample()">Load sample data</button>`))};

/* ---- Projects gallery (Vendor) ---- */
function ensureProjects(){if(!DB.projects)DB.projects=(DB.platform&&DB.platform.sample)?[
 {id:'PRJ-1',title:'Skyline Heights',location:'Sector 62, Noida',units:'Tower A/B · 240 units',status:'Selling',images:[]},
 {id:'PRJ-2',title:'Palm Estates',location:'Golf Course Road, Gurugram',units:'Villas · 48 units',status:'Selling',images:[]}]:[];
 return DB.projects}
const _vModule9=vModule;
vModule=function(k){if(k==='projects'&&role==='Vendor'){const ps=ensureProjects();
 $('#view').innerHTML=head('Projects','Project images, floor plans aur gallery. Cover 1920×1080, floor plan 2000px wide recommended.')+
 (ps.length?`<div class="grid3">${ps.map((p,i)=>`<div class="card">${galleryHTML(p,p.title)}
 <span class="badge teal">${esc(p.status)}</span><h3 style="margin:12px 0 4px">${esc(p.title)}</h3>
 <p style="color:var(--muted);margin:0">${esc(p.location)} · ${esc(p.units)}</p>
 <div class="actions" style="margin-top:12px"><label class="btn sm primary uploadbtn">＋ Add Images
 <input type="file" accept="image/*" multiple hidden onchange="formImages=[];formCover=0;imgTarget={kind:'project',i:${i}};handleImageFiles(this.files)"></label></div>
 <small style="color:var(--muted)">Exterior, interior, amenities, floor plan — multiple photos ek saath, auto-compress ke saath.</small></div>`).join('')}</div>`
 :empty('No projects yet','Load sample data to preview projects with image gallery.',`<button class="btn primary" onclick="loadSample()">Load sample data</button>`));return}
 return _vModule9(k)};

/* ---- Seller listing form + cards with images ---- */
openSellerListingForm=function(){formImages=[];formCover=0;imgTarget=null;
 modal(`<h2>Add Listing</h2><form class="form" onsubmit="saveSellerListing(event)">
 ${field('Title','title','text','','required')}${field('City','city','text','Noida','required')}${field('Price (₹)','price','number','','required')}
 ${uploadBoxHTML('Listing Images — property ki photos add karein')}
 <div class="full actions"><button class="btn primary">Submit for approval</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`);
 renderImgPreview()};
saveSellerListing=function(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const p=ensurePlatform();
 const images=formImages.map(im=>({src:im.src,name:im.name,w:im.w,h:im.h,after:im.after}));
 p.listings.unshift({id:'LST-'+(501+p.listings.length),title:f.title,seller:ME_SELLER,city:f.city,price:+f.price||0,status:'Pending approval',images,cover:formCover});
 try{save()}catch(err){toast('Browser storage full — kam images rakhein');return}
 formImages=[];closeModal();go('listings');toast('Listing approval ke liye bhej di gayi'+(images.length?' · '+images.length+' photo(s) ke saath':''))};
vSellerListings=function(){const q=($('#globalSearch').value||'').toLowerCase();
 const ls=sellerListings().filter(l=>!q||JSON.stringify({...l,images:undefined}).toLowerCase().includes(q));
 const all=ensurePlatform().listings;
 $('#view').innerHTML=head('My Listings','Aapki apni listings hi dikhti hain. Photos ke saath listing zyada enquiries laati hai.',`<button class="btn primary" onclick="openSellerListingForm()">+ Add Listing</button>`)+
 (ls.length?`<div class="grid3">${ls.map(l=>{const i=all.indexOf(l);return `<div class="card">${galleryHTML(l,l.title)}
 <span class="badge ${l.status==='Approved'?'green':'amber'}">${esc(l.status)}</span>
 <h3 style="margin:12px 0 4px">${esc(l.title)}</h3><p style="color:var(--muted);margin:0">${esc(l.city)} · ${esc(l.id)}</p>
 <div class="price" style="font-size:24px;margin-top:12px">${money(l.price)}</div>
 <div class="actions" style="margin-top:10px"><label class="btn sm primary uploadbtn">${l.images&&l.images.length?'Change Images':'＋ Add Images'}
 <input type="file" accept="image/*" multiple hidden onchange="formImages=[];formCover=0;imgTarget={kind:'listing',i:${i}};handleImageFiles(this.files)"></label></div></div>`}).join('')}</div>`
 :empty('No listings found','Add a listing with photos or load sample data.',`<button class="btn primary" onclick="openSellerListingForm()">+ Add Listing with Images</button> <button class="btn" onclick="loadSample()">Load sample data</button>`))};

/* ---- Customer: view-only gallery of booked property ---- */
const _vCustomerBooking=vCustomerBooking;
vCustomerBooking=function(){_vCustomerBooking();const b=customerBooking();if(!b)return;
 const prop=(DB.properties||[])[0];
 const gal=prop&&prop.images&&prop.images.length?galleryHTML(prop,b.project)
 :`<div class="gallery-empty">${ic('home')}<span>Property photos vendor jald share karega</span></div>`;
 $('#view').insertAdjacentHTML('beforeend',`<div class="card"><h3>Property photos</h3>${gal}
 <p style="color:var(--muted)">Photos par tap karke bada dekhein.</p></div>`)};
render();
