/* Cloudflare Web Analytics (same token as avigyani.com) */
(function(){var s=document.createElement("script");s.type="module";s.src="https://static.cloudflareinsights.com/beacon.min.js";s.setAttribute("data-cf-beacon",JSON.stringify({token:"2b2821f9a88e46babf6dc936bd78f0c9"}));document.head.appendChild(s);})();
/* Accessibility: ensure every select/input has an accessible name */
document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll("select,input,textarea").forEach(function(e){if(!e.getAttribute("aria-label")&&!e.id){e.setAttribute("aria-label",e.name||e.placeholder||"Form field");}else if(!e.getAttribute("aria-label")&&e.id&&!document.querySelector('label[for="'+e.id+'"]')){e.setAttribute("aria-label",e.id.replace(/[-_]/g," "));}});});
/* Resto Guru card gallery + detail view.
   Visuals are generic cuisine illustrations (SVG), NOT photos of the restaurant.
   Real photos would need the restaurant's own permission; GBP/Google photos are not used. */
(function(){
"use strict";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
function ratingHtml(rt,rv,src){
 if(!rt)return "";
 var full=Math.floor(rt+0.5),stars="";
 for(var i=1;i<=5;i++)stars+=i<=full?"\u2605":"\u2606";
 return '<div class="rating" aria-label="Rated '+rt+' out of 5"><span class="stars" aria-hidden="true">'+stars+'</span><span>'+Number(rt).toFixed(1)+'</span>'
  +(rv?'<span class="rcount">('+Number(rv).toLocaleString("en-IN")+' reviews)</span>':"")
  +'<span class="rsrc">'+esc(src||"Google")+' rating</span></div>';
}

/* cuisine -> [label, hue, icon] */
var RULES=[
 [/seafood|fish|coastal|mangalorean|tulu/i,"Seafood",199,"fish"],
 [/pizza|italian/i,"Pizza & Italian",16,"pizza"],
 [/burger/i,"Burgers",32,"burger"],
 [/biryani|mughlai|hyderabadi/i,"Biryani",36,"pot"],
 [/chinese|asian|thai|noodle|momos|tibetan|korean|japanese|sushi/i,"Asian",4,"bowl"],
 [/coffee|cafe|tea/i,"Cafe & Coffee",26,"coffee"],
 [/bakery|cake|dessert|sweet|ice.?cream/i,"Bakery & Desserts",330,"cake"],
 [/south.?indian|dosa|idli|udupi|kerala|malabar/i,"South Indian",96,"dosa"],
 [/north.?indian|punjabi|tandoor|kebab|barbecue|bbq/i,"North Indian",22,"skewer"],
 [/andhra|telugu/i,"Andhra",8,"thali"],
 [/bar|pub|brew/i,"Bar & Kitchen",262,"glass"],
 [/fast.?food|snack|chaat|street/i,"Fast Food",44,"burger"],
 [/veg|jain/i,"Pure Veg",122,"thali"],
 [/continental|american|mexican|european/i,"Continental",210,"cloche"],
 [/arab|lebanese|middle/i,"Arabian",42,"skewer"],
 [/juice|shake/i,"Juices & Shakes",160,"glass"]
];
function theme(cu,type){
 var s=(cu||"")+" "+(type||"");
 for(var i=0;i<RULES.length;i++)if(RULES[i][0].test(s))return{label:RULES[i][1],hue:RULES[i][2],icon:RULES[i][3]};
 if(/cafe/i.test(type||""))return{label:"Cafe",hue:26,icon:"coffee"};
 if(/fast/i.test(type||""))return{label:"Fast Food",hue:44,icon:"burger"};
 return{label:"Restaurant",hue:14,icon:"cloche"};
}
var ICONS={
 cloche:'<path d="M20 78a40 40 0 0 1 80 0Z" fill="#fff"/><rect x="12" y="82" width="96" height="6" rx="3" fill="#fff"/><circle cx="60" cy="34" r="6" fill="#fff"/>',
 pizza:'<path d="M22 30h76L60 98Z" fill="#fff"/><circle cx="48" cy="48" r="7" fill="HUE"/><circle cx="72" cy="48" r="7" fill="HUE"/><circle cx="60" cy="68" r="7" fill="HUE"/>',
 burger:'<path d="M24 52a36 22 0 0 1 72 0Z" fill="#fff"/><rect x="22" y="58" width="76" height="8" rx="4" fill="#fff"/><path d="M24 72h72a36 16 0 0 1-72 0Z" fill="#fff"/>',
 fish:'<path d="M14 60Q44 28 78 60Q44 92 14 60Z" fill="#fff"/><path d="M78 60l26-18v36Z" fill="#fff"/><circle cx="34" cy="54" r="5" fill="HUE"/>',
 coffee:'<path d="M28 44h52v28a18 18 0 0 1-18 18H46a18 18 0 0 1-18-18Z" fill="#fff"/><path d="M80 50h8a12 12 0 0 1 0 24h-10" fill="none" stroke="#fff" stroke-width="7"/><path d="M44 32c0-6 8-6 8-12M62 32c0-6 8-6 8-12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
 cake:'<rect x="26" y="58" width="68" height="34" rx="5" fill="#fff"/><path d="M26 58c8 10 14-4 22 4s14-6 22 0 14-4 24-4v-8H26Z" fill="#fff"/><rect x="56" y="30" width="7" height="20" fill="#fff"/><circle cx="60" cy="24" r="6" fill="#fff"/>',
 bowl:'<path d="M18 56h84a42 34 0 0 1-84 0Z" fill="#fff"/><path d="M34 44c6-10 16-10 26-4M62 40c8-8 18-8 26-2" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M78 16l14 22M92 14l8 24" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
 dosa:'<path d="M60 16 102 92H18Z" fill="#fff"/><circle cx="60" cy="66" r="13" fill="HUE"/><circle cx="60" cy="66" r="6" fill="#fff"/>',
 pot:'<path d="M26 52h68l-6 38a8 8 0 0 1-8 7H40a8 8 0 0 1-8-7Z" fill="#fff"/><ellipse cx="60" cy="50" rx="38" ry="9" fill="#fff"/><circle cx="46" cy="44" r="6" fill="#fff"/><circle cx="62" cy="40" r="7" fill="#fff"/><circle cx="76" cy="45" r="5" fill="#fff"/>',
 skewer:'<path d="M34 96 84 24" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="48" cy="74" r="13" fill="#fff"/><circle cx="62" cy="56" r="13" fill="#fff"/><circle cx="76" cy="38" r="13" fill="#fff"/>',
 thali:'<circle cx="60" cy="60" r="42" fill="#fff"/><circle cx="44" cy="48" r="11" fill="HUE"/><circle cx="76" cy="48" r="11" fill="HUE"/><circle cx="60" cy="76" r="13" fill="HUE"/>',
 glass:'<path d="M38 22h44l-6 70H44Z" fill="#fff"/><path d="M66 22l16-14" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="54" cy="52" r="6" fill="HUE"/><circle cx="68" cy="70" r="5" fill="HUE"/>'
};
function slide(t,variant,label){
 var h=t.hue,icon=ICONS[t.icon].split("HUE").join("hsl("+h+",72%,42%)");
 var bg=["linear-gradient(135deg,hsl("+h+",78%,46%),hsl("+((h+38)%360)+",82%,34%))",
         "linear-gradient(150deg,hsl("+((h+24)%360)+",76%,40%),hsl("+h+",80%,30%))",
         "linear-gradient(120deg,hsl("+h+",70%,34%),hsl("+((h+55)%360)+",78%,44%))"][variant];
 var deco=variant===1
  ?'<circle cx="88%" cy="16%" r="46" fill="#ffffff22"/><circle cx="8%" cy="88%" r="60" fill="#ffffff1a"/>'
  :variant===2?'<circle cx="12%" cy="14%" r="34" fill="#ffffff20"/><circle cx="92%" cy="86%" r="52" fill="#ffffff18"/>'
  :'<circle cx="90%" cy="84%" r="58" fill="#ffffff1c"/><circle cx="6%" cy="12%" r="30" fill="#ffffff16"/>';
 var main=variant===1
  ?'<text x="50%" y="54%" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="700" fill="#fff">'+esc(label)+'</text><text x="50%" y="66%" text-anchor="middle" font-size="11" letter-spacing="3" fill="#ffffffcc">RESTO GURU</text>'
  :'<g transform="translate(70,26) scale(1.0)">'+icon+'</g>';
 return '<div class="slide" style="background:'+bg+'"><svg viewBox="0 0 260 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+deco+main+'</svg></div>';
}
function gallery(cu,type){
 var t=theme(cu,type);
 return '<div class="gal"><div class="track">'+slide(t,0)+slide(t,1,t.label)+slide(t,2)+'</div>'
  +'<button class="gbtn prev" type="button" aria-label="Previous">‹</button><button class="gbtn next" type="button" aria-label="Next">›</button>'
  +'<span class="illus">Cuisine illustration</span><span class="dots"><i class="on"></i><i></i><i></i></span></div>';
}
function wireGallery(gal){
 if(!gal||gal.dataset.wired)return;gal.dataset.wired="1";
 var track=gal.querySelector(".track");
 function go(d){track.scrollBy({left:d*track.clientWidth,behavior:"smooth"})}
 gal.querySelector(".prev").addEventListener("click",function(e){e.stopPropagation();go(-1)});
 gal.querySelector(".next").addEventListener("click",function(e){e.stopPropagation();go(1)});
 var tick=false;
 track.addEventListener("scroll",function(){
  if(tick)return;tick=true;
  requestAnimationFrame(function(){tick=false;
   var i=Math.round(track.scrollLeft/Math.max(1,track.clientWidth));
   gal.querySelectorAll(".dots i").forEach(function(d,j){d.classList.toggle("on",j===i)});});
 },{passive:true});
}
/* ---- real uploaded photos go INSIDE the same slider ---- */
var PHOTO_EP="https://resto-guru-photos.hospitalityabhi01.workers.dev";
function addPhotoSlide(gal,url,label,key){
 if(!gal)return;
 var track=gal.querySelector(".track");if(!track)return;
 var id=key||url;
 if(track.querySelector('[data-photokey="'+CSS.escape(id)+'"]'))return;
 var d=document.createElement("div");d.className="slide photoslide";d.dataset.photokey=id;
 d.innerHTML='<img src="'+esc(url)+'" alt="'+esc(label)+' photo" loading="lazy">'
  +'<span class="photolabel">'+esc(label)+' photo</span>'
  +(key?'<a href="#" class="rg-report">Report</a>':"");
 track.appendChild(d);
 var dots=gal.querySelector(".dots");if(dots)dots.appendChild(document.createElement("i"));
 var rb=d.querySelector(".rg-report");
 if(rb)rb.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();
  fetch(PHOTO_EP+"/report?key="+encodeURIComponent(key),{method:"POST"}).then(function(){rb.textContent="Reported ✓";}).catch(function(){});});
}
function loadWorkerPhotos(gal,slug,once){
 if(!gal||!slug)return;
 var cached=[];try{cached=JSON.parse(localStorage.getItem("rg-photos-"+slug)||"[]");}catch(e){}
 cached.forEach(function(ph){addPhotoSlide(gal,ph.url,ph.who||"Customer",ph.key)});
 /* KV free tier allows only 1,000 list ops/day for the whole account.
    One fetch per slug, then trust local cache: 24h when empty (most
    restaurants have no uploads), 6h when photos exist. A photo the
    visitor just uploaded is added directly, so it shows at once. */
 var ttl=cached.length?6*3600*1000:24*3600*1000,last=0;
 try{last=parseInt(localStorage.getItem("rg-photos-ts-"+slug)||"0",10);}catch(e){}
 if(Date.now()-last<ttl)return;
 fetch(PHOTO_EP+"/list?slug="+encodeURIComponent(slug))
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(function(j){
    try{localStorage.setItem("rg-photos-ts-"+slug,String(Date.now()));}catch(e){}
    (j.photos||[]).forEach(function(ph){
      addPhotoSlide(gal,ph.url,ph.who||"Customer",ph.key);
      try{var k="rg-photos-"+slug;var arr=JSON.parse(localStorage.getItem(k)||"[]");
       if(!arr.some(function(p){return p.key===ph.key})){arr.push(ph);localStorage.setItem(k,JSON.stringify(arr.slice(-20)));}}catch(e){}
    });
  }).catch(function(){});
}

/* card slider: load uploaded photos only when card scrolls into view */
var cardPhotoIO=("IntersectionObserver" in window)?new IntersectionObserver(function(es){
 es.forEach(function(e){if(e.isIntersecting){cardPhotoIO.unobserve(e.target);
  loadWorkerPhotos(e.target,e.target.dataset.photoslug,true);}});
},{rootMargin:"200px"}):null;
function lazyCardPhotos(gal,slug){
 if(!gal||!slug||gal.dataset.photoload)return;gal.dataset.photoload="1";gal.dataset.photoslug=slug;
 if(cardPhotoIO)cardPhotoIO.observe(gal);else loadWorkerPhotos(gal,slug,true);
}

/* ---- detail modal ---- */
var modal=null;
function ensureModal(){
 if(modal)return modal;
 modal=document.createElement("div");modal.className="rg-modal";modal.hidden=true;
 modal.innerHTML='<div class="rg-back"></div><div class="rg-sheet" role="dialog" aria-modal="true">'
  +'<button class="rg-x" type="button" aria-label="Close">✕</button><div class="rg-body"></div></div>';
 document.body.appendChild(modal);
 modal.querySelector(".rg-back").addEventListener("click",close);
 modal.querySelector(".rg-x").addEventListener("click",close);
 document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
 return modal;
}
function close(){if(modal){modal.hidden=true;document.body.style.overflow=""}}
function openDetail(d){
 ensureModal();
 var rows="";
 if(d.cuisine)rows+='<div class="drow"><span>Cuisine</span><b>'+esc(d.cuisine)+'</b></div>';
 if(d.type)rows+='<div class="drow"><span>Type</span><b>'+esc(d.type)+'</b></div>';
 if(d.area)rows+='<div class="drow"><span>Area</span><b>'+esc(d.area)+'</b></div>';
 if(d.address)rows+='<div class="drow"><span>Address</span><b>'+esc(d.address)+'</b></div>';
 if(d.hours)rows+='<div class="drow"><span>Opening hours</span><b>'+esc(d.hours)+'</b></div>';
 modal.querySelector(".rg-body").innerHTML=gallery(d.cuisine,d.type)
  +'<div class="rg-info"><h2>'+esc(d.name)+'</h2>'+ratingHtml(d.rating,d.reviews,d.rsrc)+rows
  +(d.phone?'<a class="call big" href="tel:'+esc(d.phone)+'">📞 Call '+esc(d.phone)+'</a>'
            :'<p class="nophone">Phone number not listed yet. Is this your restaurant? List it free on Resto Guru.</p>')
  +'<button class="addphoto" type="button">📷 Missing your photo? Add here</button>'
  +'<form class="photoform" hidden action="https://formsubmit.co/hospitalityabhi01@gmail.com" method="POST" enctype="multipart/form-data">'
  +'<input type="hidden" name="_subject" value="Resto Guru photo submission">'
  +'<input type="hidden" name="_captcha" value="false">'
  +'<input type="hidden" name="_next" value="https://avigyani.com/restaurant-finder/?photo=thanks">'
  +'<input type="hidden" name="Restaurant" value="'+esc(d.name)+'">'
  +'<label>Photo<input name="attachment" type="file" accept="image/*" required></label>'
  +'<div><label style="display:inline-block;margin-right:16px"><input type="radio" name="Who" value="Customer" checked> Customer</label><label style="display:inline-block"><input type="radio" name="Who" value="Owner"> Owner</label></div>'
  +'<button class="btn" type="submit">Upload photo</button></form>'
  +'<p class="rg-note">Photos shown are generic cuisine illustrations, not photos of this restaurant.</p></div>';
 modal.hidden=false;document.body.style.overflow="hidden";
 wireGallery(modal.querySelector(".gal"));
 var ap=modal.querySelector(".addphoto"),pf=modal.querySelector(".photoform");
 if(ap&&pf)ap.addEventListener("click",function(){pf.hidden=!pf.hidden;ap.textContent=pf.hidden?"📷 Missing your photo? Add here":"✕ Close photo form"});
 // real photos inside modal slider + auto-upload from modal form
 resolveSlug(d,function(slug){
  if(!slug)return;
  loadWorkerPhotos(modal.querySelector(".gal"),slug);
  if(pf)pf.addEventListener("submit",function(ev){
   ev.preventDefault();
   var file=pf.querySelector('input[type=file]');if(!file||!file.files[0])return;
   var whoVal=(pf.querySelector('input[name=Who]:checked')||{}).value||"Customer";
   var img=new Image();var url=URL.createObjectURL(file.files[0]);
   img.onload=function(){
    var scale=Math.min(1,1200/Math.max(img.width,img.height));
    var c=document.createElement("canvas");c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    c.toBlob(function(blob){
     var fd=new FormData();fd.append("photo",blob,"photo.jpg");fd.append("slug",slug);fd.append("who",whoVal);
     fetch(PHOTO_EP+"/upload",{method:"POST",body:fd}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(j){
       try{var k="rg-photos-"+slug;var arr=JSON.parse(localStorage.getItem(k)||"[]");arr.push({url:j.url,who:whoVal,key:j.key});localStorage.setItem(k,JSON.stringify(arr.slice(-20)));}catch(e){}
       addPhotoSlide(modal.querySelector(".gal"),j.url,whoVal,j.key);
       var track=modal.querySelector(".gal .track");if(track)track.scrollTo({left:track.scrollWidth,behavior:"smooth"});
       pf.reset();pf.hidden=true;if(ap)ap.textContent="📷 Missing your photo? Add here";
      }).catch(function(){pf.submit();});
    },"image/jpeg",0.8);
   };
   img.src=url;
  });
 });
 modal.querySelector(".rg-sheet").scrollTop=0;
}


/* ---- resolve a static card to its own restaurant page ---- */
var dataPromise=null;
function loadData(){
 if(!dataPromise){
  dataPromise=Promise.all(["data/bengaluru.json","data/mangaluru.json"].map(function(u){
   return fetch(u).then(function(r){return r.json()});}))
   .then(function(parts){return parts[0].concat(parts[1])})
   .catch(function(){return []});
 }
 return dataPromise;
}
function resolveSlug(d,cb){
 loadData().then(function(all){
  var best=null,bestScore=0;
  for(var i=0;i<all.length;i++){
   var r=all[i];if(r.n!==d.name)continue;
   var sc=0;
   if(d.phone&&r.p===d.phone)sc+=8;
   if(d.address&&r.ad===d.address)sc+=8;
   if(d.address===(r.a+", "+r.c))sc+=4;
   if(d.cuisine&&d.cuisine===(r.cu.length?r.cu.join(" \u00b7 "):r.t))sc+=2;
   if(d.type===r.t)sc+=1;
   if(d.hours&&r.h===d.hours)sc+=2;
   if(sc>bestScore){bestScore=sc;best=r}
  }
  cb(best&&best.s?best.s:null,best);
 });
}
/* ---- enhance static landing-page cards ---- */
function enhanceStatic(){
 document.querySelectorAll(".card:not([data-rg])").forEach(function(card){
  card.dataset.rg="1";
  var name=(card.querySelector("h3")||{}).textContent||"";
  var cu=(card.querySelector(".cu")||{}).textContent||"";
  var loc=((card.querySelector(".loc")||{}).textContent||"").replace(/^📍\s*/,"");
  var hours=((card.querySelector(".hours")||{}).textContent||"").replace(/^🕐\s*/,"");
  var tag=(card.querySelector(".tag")||{}).textContent||"";
  var call=card.querySelector(".call");
  var phone=call?call.getAttribute("href").replace(/^tel:/,""):"";
  card.insertAdjacentHTML("afterbegin",gallery(cu,tag));
  var d={name:name.trim(),cuisine:cu.trim(),type:tag.trim(),area:"",address:loc.trim(),hours:hours.trim(),phone:phone};
  var rowEl=card.querySelector(".row");
  if(rowEl)rowEl.insertAdjacentHTML("beforeend",'<a class="morebtn" href="#">More ›</a>');
  var moreLink=card.querySelector("a.morebtn");
  resolveSlug(d,function(slug,rec){
   if(slug){
    moreLink.href="r/"+slug+".html";
    var h3=card.querySelector("h3")||card.querySelector("h2");
    if(h3&&!h3.querySelector("a"))h3.innerHTML='<a href="r/'+slug+'.html">'+h3.innerHTML+'</a>';
    if(rec&&rec.rt&&h3&&!card.querySelector(".rating"))h3.insertAdjacentHTML("afterend",ratingHtml(rec.rt,rec.rv,rec.rs));
    lazyCardPhotos(card.querySelector(".gal"),slug);
    card.addEventListener("click",function(e){
     if(e.target.closest(".gal,.call,a"))return;location.href="r/"+slug+".html";});
   }else{
    moreLink.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();openDetail(d)});
    card.addEventListener("click",function(e){
     if(e.target.closest(".gal,.call,.morebtn"))return;openDetail(d);});
   }
  });
  wireGallery(card.querySelector(".gal"));
 });
}
document.addEventListener("DOMContentLoaded",function(){
 var nav=document.querySelector("header.top nav");
 if(nav&&!nav.querySelector(".homebtn")){
  var inR=location.pathname.indexOf("/restaurant-finder/r/")>-1;
  var a=document.createElement("a");a.className="homebtn";a.href=inR?"../":"./";a.textContent="\u2302 Home";a.setAttribute("aria-label","Resto Guru home");
  nav.insertBefore(a,nav.firstChild);
 }
 var logo=document.querySelector("header.top .logo");
 if(logo){logo.setAttribute("aria-label","Resto Guru home");logo.title="Home";}
});
document.addEventListener("DOMContentLoaded",function(){if(location.pathname.indexOf("/r/")>-1){var h=document.querySelector("h1");var nm=h?h.textContent:"";var p=document.createElement("p");p.className="rg-note";p.innerHTML='🚫 Closed or wrong info? <a href="mailto:hospitalityabhi01@gmail.com?subject='+encodeURIComponent("Resto Guru report: "+nm)+"&body="+encodeURIComponent("Restaurant: "+nm+" ("+location.href+")\nIssue (closed / wrong phone / wrong address): ")+'">Report closed / wrong info</a> — we will check and remove or fix it.';var info=document.querySelector(".rg-info");if(info)info.appendChild(p);}});

document.addEventListener("DOMContentLoaded",function(){
 var form=document.getElementById("photoForm"); if(!form)return;
 var slug=(location.pathname.split("/").pop()||"").replace(".html","");
 // Cloudflare KV photo worker (auto-add). Falls back to email if worker is down.
 var EP="https://resto-guru-photos.hospitalityabhi01.workers.dev";
 // minimal form: photo + Customer/Owner tick only
 form.querySelectorAll("label").forEach(function(l){var tx=l.textContent;if(/Your name|Your phone|Restaurant name|confirm I own/.test(tx))l.remove();});
 form.querySelectorAll("input").forEach(function(i){i.required=false;});
 var file=form.querySelector('input[type=file]'); if(file)file.required=true;
 var note=form.querySelector(".rg-note"); if(note)note.textContent="Photo compress ಆಗಿ upload ಆಗುತ್ತದೆ, page ನಲ್ಲಿ ತಕ್ಷಣ ಕಾಣುತ್ತದೆ.";
 var who=document.createElement("div");
 who.innerHTML='<label style="display:inline-block;margin-right:16px"><input type="radio" name="Who" value="Customer" checked> Customer</label><label style="display:inline-block"><input type="radio" name="Who" value="Owner"> Owner</label><p class="rg-note" id="upStatus"></p>';
 form.insertBefore(who,form.querySelector("button[type=submit]"));
 var btn=form.querySelector("button[type=submit]"); if(btn)btn.textContent="Upload photo";
 function status(s){var el=document.getElementById("upStatus");if(el)el.textContent=s;}
 function showPhoto(url,label,key){
   cachePhoto(url,label,key);
   var gal=document.querySelector("#gal .gal");
   addPhotoSlide(gal,url,label,key);
   // jump slider to the new photo slide
   if(gal){var track=gal.querySelector(".track");if(track)setTimeout(function(){track.scrollTo({left:track.scrollWidth,behavior:"smooth"})},50);}
 }
 function cachePhoto(url,label,key){
   try{var k="rg-photos-"+slug;var arr=JSON.parse(localStorage.getItem(k)||"[]");
   if(!arr.some(function(p){return p.key===key||p.url===url})){arr.push({url:url,who:label,key:key});localStorage.setItem(k,JSON.stringify(arr.slice(-20)));}}catch(e){}
 }
 // uploaded photos load INSIDE the slider (local cache first, KV list with retries)
 loadWorkerPhotos(document.querySelector("#gal .gal"),slug);
 form.addEventListener("submit",function(ev){
   ev.preventDefault();
   if(!file||!file.files[0])return;
   var whoVal=(form.querySelector('input[name=Who]:checked')||{}).value||"Customer";
   status("Compress ಮಾಡ್ತಿದೆ…");
   var img=new Image(); var url=URL.createObjectURL(file.files[0]);
   img.onload=function(){
     var scale=Math.min(1,1200/Math.max(img.width,img.height));
     var c=document.createElement("canvas"); c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale);
     c.getContext("2d").drawImage(img,0,0,c.width,c.height);
     c.toBlob(function(blob){
       status("Upload ಆಗ್ತಿದೆ… "+Math.round(blob.size/1024)+" KB");
       var fd=new FormData(); fd.append("photo",blob,"photo.jpg"); fd.append("slug",slug); fd.append("who",whoVal);
       fetch(EP+"/upload",{method:"POST",body:fd}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
         status("✅ Photo add ಆಯ್ತು!"); showPhoto(j.url,whoVal,j.key); form.reset();
       }).catch(function(){
         status("Auto-upload ಇನ್ನೂ live ಇಲ್ಲ — email ಮೂಲಕ ಕಳಿಸ್ತಿದೆ…");
         // fallback: attach compressed blob to email form
         var dt=new DataTransfer(); dt.items.add(new File([blob],"photo.jpg",{type:"image/jpeg"})); file.files=dt.files;
         var h=document.createElement("input");h.type="hidden";h.name="Who";h.value=whoVal;form.appendChild(h);
         form.submit();
       });
     },"image/jpeg",0.8);
   };
   img.src=url;
 });
});

window.RG={rating:ratingHtml,gallery:gallery,wireGallery:wireGallery,openDetail:openDetail,enhanceStatic:enhanceStatic,esc:esc,lazyCardPhotos:lazyCardPhotos,loadWorkerPhotos:loadWorkerPhotos};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",enhanceStatic);
else enhanceStatic();
})();
