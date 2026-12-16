/* Accessibility: labels for form controls */
[["q","Search restaurants"],["type","Filter by type"],["cuisine","Filter by cuisine"],["area","Filter by area"],["sort","Sort restaurants"],["onlyphone","Only restaurants with phone number"],["ratingfilter","Filter by star rating"]].forEach(function(p){var e=document.getElementById(p[0]);if(e)e.setAttribute("aria-label",p[1]);});
let all=[],shown=0,city="",filtered=[];
const $=id=>document.getElementById(id),esc=RG.esc;
function card(r,i){const cu=r.cu.length?r.cu.join(" · "):r.t,loc=r.a?r.a+", "+r.c:r.c;
 return `<article class="card" data-i="${i}" data-slug="${r.s}">${RG.gallery(cu,r.t)}<h2><a href="r/${r.s}.html">${esc(r.n)}</a></h2>${RG.rating(r.rt,r.rv,r.rs)}<div class="cu">${esc(cu)}</div><div class="loc">📍 ${esc(loc)}</div>${r.h?`<div class="hours">🕐 ${esc(r.h)}</div>`:""}<div class="row"><span class="tag">${esc(r.t)}</span>${r.p?`<a class="call" href="tel:${esc(r.p)}">📞 ${esc(r.p)}</a>`:'<span class="nophone">Phone not listed</span>'}<a class="morebtn" href="r/${r.s}.html">More ›</a></div></article>`}
function detail(r){RG.openDetail({name:r.n,cuisine:r.cu.length?r.cu.join(" · "):"",type:r.t,area:r.a?r.a+", "+r.c:r.c,address:r.ad||"",hours:r.h||"",phone:r.p||"",rating:r.rt,reviews:r.rv,rsrc:r.rs})}
function apply(){const q=$("q").value.trim().toLowerCase(),t=$("type").value,cu=$("cuisine").value,ar=$("area").value,op=$("onlyphone").checked,mr=parseFloat(($("ratingfilter")||{}).value||"")||0;
 filtered=all.filter(r=>(!city||r.c===city)&&(!t||r.t===t)&&(!cu||r.cu.includes(cu))&&(!ar||r.a===ar)&&(!op||r.p)&&(!mr||(r.rt||0)>=mr)&&
  (!q||(r.n+" "+r.cu.join(" ")+" "+r.a+" "+r.ad+" "+r.c+" "+r.t).toLowerCase().includes(q)));
 const s=$("sort").value;
 filtered.sort((a,b)=>s==="rating"?((b.rt||0)-(a.rt||0))||((b.rv||0)-(a.rv||0))||a.n.localeCompare(b.n):s==="phone"?(!!b.p-!!a.p)||a.n.localeCompare(b.n):s==="cuisine"?(a.cu[0]||"").localeCompare(b.cu[0]||"")||a.n.localeCompare(b.n):a.n.localeCompare(b.n));
 shown=0;$("results").innerHTML="";more();
 $("status").textContent=filtered.length.toLocaleString("en-IN")+" places found"+(city?" in "+city:" in Bengaluru & Mangaluru");}
function more(){const start=shown,next=filtered.slice(shown,shown+60);
 $("results").insertAdjacentHTML("beforeend",next.map((r,j)=>card(r,start+j)).join(""));
 document.querySelectorAll("#results .card:not([data-w])").forEach(el=>{el.dataset.w="1";
  RG.wireGallery(el.querySelector(".gal"));RG.lazyCardPhotos(el.querySelector(".gal"),el.dataset.slug);
  el.addEventListener("click",e=>{if(e.target.closest(".gal,.call,a"))return;location.href="r/"+filtered[+el.dataset.i].s+".html"});});
 shown+=next.length;$("more").hidden=shown>=filtered.length}
Promise.all(["data/bengaluru.json","data/mangaluru.json"].map(u=>fetch(u).then(r=>r.json())))
 .then(([b,m])=>{all=b.concat(m);apply()}).catch(()=>$("status").textContent="Could not load restaurant data. Please refresh.");
let deb;$("q").addEventListener("input",()=>{clearTimeout(deb);deb=setTimeout(apply,250)});
$("go").onclick=apply;$("more").onclick=more;
["type","cuisine","area","sort","onlyphone","ratingfilter"].forEach(id=>$(id).addEventListener("change",apply));
document.querySelectorAll("#citychips .chip").forEach(ch=>ch.onclick=()=>{document.querySelectorAll("#citychips .chip").forEach(c=>c.classList.remove("on"));ch.classList.add("on");city=ch.dataset.city;apply()});

/* ---- Autocomplete: restaurants, areas, cuisines ---- */
(function(){
 const q=$("q"); if(!q)return;
 const box=document.createElement("div"); box.className="suggest"; box.hidden=true; box.setAttribute("role","listbox");
 q.parentElement.appendChild(box);
 let items=[],active=-1;
 function hide(){box.hidden=true;active=-1}
 function pick(it){
   hide();
   if(it.kind==="Restaurant"){location.href="r/"+it.slug+".html";return}
   if(it.kind==="Area"){const sel=$("area"); if(sel){sel.value=it.value; if(sel.value!==it.value){const o=document.createElement("option");o.value=it.value;o.textContent=it.value;sel.appendChild(o);sel.value=it.value}} q.value=""; apply();}
   else if(it.kind==="Cuisine"){const sel=$("cuisine"); if(sel)sel.value=it.value; q.value=""; apply();}
   const res=$("results"); if(res)res.scrollIntoView({behavior:"smooth"});
 }
 function render(list){
   items=list; active=-1;
   if(!list.length){hide();return}
   box.innerHTML=list.map((it,i)=>`<button type="button" role="option" data-i="${i}"><span>${esc(it.label)}${it.sub?` <span class="skind">${esc(it.sub)}</span>`:""}</span><span>${it.rt?`<span class="srate">★ ${Number(it.rt).toFixed(1)}</span> `:""}<span class="skind">${it.kind}</span></span></button>`).join("");
   box.hidden=false;
   box.querySelectorAll("button").forEach(b=>b.addEventListener("mousedown",e=>{e.preventDefault();pick(items[+b.dataset.i])}));
 }
 function suggest(){
   const v=q.value.trim().toLowerCase();
   if(v.length<2||!all.length){hide();return}
   const areas=new Map(),cuis=new Set(),rests=[];
   for(const r of all){
     if(r.a&&r.a.toLowerCase().includes(v)&&!areas.has(r.a))areas.set(r.a,{label:r.a,sub:r.c,kind:"Area",value:r.a,pre:r.a.toLowerCase().startsWith(v)?0:1});
     for(const c of r.cu)if(c.toLowerCase().includes(v))cuis.add(c);
     if(r.n.toLowerCase().includes(v))rests.push({label:r.n,sub:r.a+", "+r.c,kind:"Restaurant",slug:r.s,rt:r.rt,pre:r.n.toLowerCase().startsWith(v)?0:1,rv:r.rv||0});
   }
   const list=[...areas.values()].sort((a,b)=>a.pre-b.pre||a.label.localeCompare(b.label)).slice(0,4)
     .concat([...cuis].sort().slice(0,2).map(c=>({label:c,kind:"Cuisine",value:c})))
     .concat(rests.sort((a,b)=>a.pre-b.pre||(b.rt||0)-(a.rt||0)||b.rv-a.rv||a.label.length-b.label.length).slice(0,6));
   render(list.slice(0,10));
 }
 q.addEventListener("input",suggest);
 q.addEventListener("focus",suggest);
 q.addEventListener("blur",()=>setTimeout(hide,150));
 q.addEventListener("keydown",e=>{
   if(box.hidden)return;
   const btns=box.querySelectorAll("button");
   if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();active=(active+(e.key==="ArrowDown"?1:-1)+btns.length)%btns.length;btns.forEach((b,i)=>b.classList.toggle("on",i===active));}
   else if(e.key==="Enter"&&active>=0){e.preventDefault();pick(items[active]);}
   else if(e.key==="Escape")hide();
 });
})();
