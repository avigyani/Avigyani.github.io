let all=[],shown=0,city="",filtered=[];
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function card(r){const cu=r.cu.length?r.cu.join(" · "):r.t,loc=r.ad||(r.a?r.a+", "+r.c:r.c);
 return `<article class="card"><h3>${esc(r.n)}</h3><div class="cu">${esc(cu)}</div><div class="loc">📍 ${esc(loc)}</div>${r.h?`<div class="hours">🕐 ${esc(r.h)}</div>`:""}<div class="row"><span class="tag">${esc(r.t)}</span>${r.p?`<a class="call" href="tel:${esc(r.p)}">📞 ${esc(r.p)}</a>`:'<span class="nophone">Phone not listed</span>'}</div></article>`}
function apply(){const q=$("q").value.trim().toLowerCase(),t=$("type").value,cu=$("cuisine").value,ar=$("area").value,op=$("onlyphone").checked;
 filtered=all.filter(r=>(!city||r.c===city)&&(!t||r.t===t)&&(!cu||r.cu.includes(cu))&&(!ar||r.a===ar)&&(!op||r.p)&&
  (!q||(r.n+" "+r.cu.join(" ")+" "+r.a+" "+r.ad+" "+r.c+" "+r.t).toLowerCase().includes(q)));
 const s=$("sort").value;
 filtered.sort((a,b)=>s==="phone"?(!!b.p-!!a.p)||a.n.localeCompare(b.n):s==="cuisine"?(a.cu[0]||"").localeCompare(b.cu[0]||"")||a.n.localeCompare(b.n):a.n.localeCompare(b.n));
 shown=0;$("results").innerHTML="";more();
 $("status").textContent=filtered.length.toLocaleString("en-IN")+" places found"+(city?" in "+city:" in Bengaluru & Mangaluru");}
function more(){const next=filtered.slice(shown,shown+60);$("results").insertAdjacentHTML("beforeend",next.map(card).join(""));shown+=next.length;$("more").hidden=shown>=filtered.length}
Promise.all(["data/bengaluru.json","data/mangaluru.json"].map(u=>fetch(u).then(r=>r.json())))
 .then(([b,m])=>{all=b.concat(m);apply()}).catch(()=>$("status").textContent="Could not load restaurant data. Please refresh.");
let deb;$("q").addEventListener("input",()=>{clearTimeout(deb);deb=setTimeout(apply,250)});
$("go").onclick=apply;$("more").onclick=more;
["type","cuisine","area","sort","onlyphone"].forEach(id=>$(id).addEventListener("change",apply));
document.querySelectorAll("#citychips .chip").forEach(ch=>ch.onclick=()=>{document.querySelectorAll("#citychips .chip").forEach(c=>c.classList.remove("on"));ch.classList.add("on");city=ch.dataset.city;apply()});
