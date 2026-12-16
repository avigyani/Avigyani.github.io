// Resto Guru photo auto-add Worker (Cloudflare, free tier)
// SETUP (Abhi, once): Cloudflare dashboard -> R2 -> create bucket "resto-guru-photos"
// -> Workers -> Create worker "resto-guru-photos" -> paste this code -> Deploy
// -> Worker Settings -> Bindings -> R2 bucket binding: variable PHOTOS, bucket resto-guru-photos
// -> Settings -> Variables: ADMIN_KEY = a secret only Abhi knows (for delete)
// Upload: POST /upload (form: photo, slug, who) | List: GET /list?slug= | Photo: GET /photo/<key>
// Delete (admin): POST /delete?key=<key> with header x-admin-key
const ORIGIN='https://avigyani.com';
function cors(){return{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,x-admin-key'}}
function json(o,s=200){return new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json',...cors()}})}
export default{async fetch(req,env){
 const u=new URL(req.url);
 if(req.method==='OPTIONS')return new Response(null,{headers:cors()});
 if(!env.PHOTOS)return json({error:'R2 binding PHOTOS missing'},500);
 if(u.pathname==='/upload'&&req.method==='POST'){
   const fd=await req.formData(); const file=fd.get('photo');
   const slug=String(fd.get('slug')||'').replace(/[^a-z0-9-]/gi,'').slice(0,120);
   const who=fd.get('who')==='Owner'?'Owner':'Customer';
   if(!file||!slug)return json({error:'photo and slug required'},400);
   if(!/^image\/(jpeg|png|webp)$/.test(file.type))return json({error:'image only'},400);
   if(file.size>600000)return json({error:'too large, compress first'},413);
   const key=`${slug}/${Date.now()}-${who.toLowerCase()}.jpg`;
   await env.PHOTOS.put(key,file.stream(),{httpMetadata:{contentType:'image/jpeg'},customMetadata:{who,slug}});
   return json({ok:true,url:u.origin+'/photo/'+key,who});
 }
 if(u.pathname==='/list'){
   const slug=(u.searchParams.get('slug')||'').replace(/[^a-z0-9-]/gi,'');
   const listed=await env.PHOTOS.list({prefix:slug+'/',limit:50});
   return json({photos:listed.objects.map(o=>({url:u.origin+'/photo/'+o.key,who:(o.customMetadata||{}).who||'Customer'}))});
 }
 if(u.pathname.startsWith('/photo/')){
   const key=decodeURIComponent(u.pathname.slice(7));
   const obj=await env.PHOTOS.get(key); if(!obj)return new Response('not found',{status:404,headers:cors()});
   return new Response(obj.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=31536000',...cors()}});
 }
 if(u.pathname==='/delete'&&req.method==='POST'){
   if(!env.ADMIN_KEY||req.headers.get('x-admin-key')!==env.ADMIN_KEY)return json({error:'unauthorized'},401);
   await env.PHOTOS.delete(u.searchParams.get('key')||''); return json({ok:true});
 }
 return json({error:'not found'},404);
}};
