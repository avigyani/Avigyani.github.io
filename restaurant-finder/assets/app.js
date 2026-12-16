/* Accessibility: labels for form controls */
[["q","Search restaurants"],["type","Filter by type"],["cuisine","Filter by cuisine"],["area","Filter by area"],["sort","Sort restaurants"],["onlyphone","Only restaurants with phone number"]].forEach(function(p){var e=document.getElementById(p[0]);if(e)e.setAttribute("aria-label",p[1]);});
let all=[],shown=0,city="",filtered=[];
const $=id=>document.getElementById(id),esc=RG.esc;
function card(r,i){const cu=r.cu.length?r.cu.join(" · "):r.t,loc=r.a?r.a+", "+r.c:r.c;
 return `<article class="card" data-i="${i}">${RG.gallery(cu,r.t)}<h2><a href="r/${r.s}.html">${esc(r.n)}</a></h2><div class="cu">${esc(cu)}</div><div class="loc">📍 ${esc(loc)}</div>${r.h?`<div class="hours">🕐 ${esc(r.h)}</div>`:""}<div class="row"><span class="tag">${esc(r.t)}</span>${r.p?`<a class="call" href="tel:${esc(r.p)}">📞 ${esc(r.p)}</a>`:'<span class="nophone">Phone not listed</span>'}<a class="morebtn" href="r/${r.s}.html">More ›</a></div></article>`}
function detail(r){RG.openDetail({name:r.n,cuisine:r.cu.length?r.cu.join(" · "):"",type:r.t,area:r.a?r.a+", "+r.c:r.c,address:r.ad||"",hours:r.h||"",phone:r.p||""})}
function apply(){const q=$("q").value.trim().toLowerCase(),t=$("type").value,cu=$("cuisine").value,ar=$("area").value,op=$("onlyphone").checked;
 filtered=all.filter(r=>(!city||r.c===city)&&(!t||r.t===t)&&(!cu||r.cu.includes(cu))&&(!ar||r.a===ar)&&(!op||r.p)&&
  (!q||(r.n+" "+r.cu.join(" ")+" "+r.a+" "+r.ad+" "+r.c+" "+r.t).toLowerCase().includes(q)));
 const s=$("sort").value;
 filtered.sort((a,b)=>s==="phone"?(!!b.p-!!a.p)||a.n.localeCompare(b.n):s==="cuisine"?(a.cu[0]||"").localeCompare(b.cu[0]||"")||a.n.localeCompare(b.n):a.n.localeCompare(b.n));
 shown=0;$("results").innerHTML="";more();
 $("status").textContent=filtered.length.toLocaleString("en-IN")+" places found"+(city?" in "+city:" in Bengaluru & Mangaluru");}
function more(){const start=shown,next=filtered.slice(shown,shown+60);
 $("results").insertAdjacentHTML("beforeend",next.map((r,j)=>card(r,start+j)).join(""));
 document.querySelectorAll("#results .card:not([data-w])").forEach(el=>{el.dataset.w="1";
  RG.wireGallery(el.querySelector(".gal"));
  el.addEventListener("click",e=>{if(e.target.closest(".gal,.call,a"))return;location.href="r/"+filtered[+el.dataset.i].s+".html"});});
 shown+=next.length;$("more").hidden=shown>=filtered.length}
Promise.all(["data/bengaluru.json","data/mangaluru.json"].map(u=>fetch(u).then(r=>r.json())))
 .then(([b,m])=>{all=b.concat(m);apply()}).catch(()=>$("status").textContent="Could not load restaurant data. Please refresh.");
let deb;$("q").addEventListener("input",()=>{clearTimeout(deb);deb=setTimeout(apply,250)});
$("go").onclick=apply;$("more").onclick=more;
["type","cuisine","area","sort","onlyphone"].forEach(id=>$(id).addEventListener("change",apply));
document.querySelectorAll("#citychips .chip").forEach(ch=>ch.onclick=()=>{document.querySelectorAll("#citychips .chip").forEach(c=>c.classList.remove("on"));ch.classList.add("on");city=ch.dataset.city;apply()});
