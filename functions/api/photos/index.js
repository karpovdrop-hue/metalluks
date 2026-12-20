// GET  /api/photos  — список фото (публично, для сайта)
// POST /api/photos  — добавить фото (только владелец, по паролю)
const MAX_BYTES=5*1024*1024;
const MAX_PHOTOS=1000;
const TYPES=['image/jpeg','image/png','image/webp'];
const json=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json',...h}});
async function sha(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
async function authed(request,env){
  const pw=env.ADMIN_PASSWORD;
  if(!pw)return false;
  const got=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
  const a=await sha(got),b=await sha(pw);
  let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];
  return d===0;
}
export async function onRequestGet({env}){
  const list=(await env.PHOTOS.get('index','json'))||[];
  return json(list,200,{'Cache-Control':'public, max-age=30'});
}
export async function onRequestPost({request,env}){
  if(!await authed(request,env))return json({error:'Неверный пароль'},401);
  let fd;try{fd=await request.formData()}catch(e){return json({error:'Неверный запрос'},400)}
  const file=fd.get('file');
  if(!file||typeof file==='string')return json({error:'Нет файла'},400);
  if(!TYPES.includes(file.type))return json({error:'Только JPG, PNG или WebP'},400);
  if(file.size>MAX_BYTES)return json({error:'Файл больше 5 МБ'},413);
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const photo={id,kind:fd.get('kind')==='catalog'?'catalog':'gallery',price:String(fd.get('price')||'').trim().slice(0,30),title:String(fd.get('title')||'').trim().slice(0,80),cat:String(fd.get('cat')||'').trim().slice(0,40),desc:String(fd.get('desc')||'').trim().slice(0,300)};
  const list=(await env.PHOTOS.get('index','json'))||[];
  if(list.length>=MAX_PHOTOS)return json({error:'Достигнут лимит фото'},400);
  await env.PHOTOS.put('img:'+id,await file.arrayBuffer(),{metadata:{type:file.type}});
  const th=fd.get('thumb');
  if(th&&typeof th!=='string'&&TYPES.includes(th.type)&&th.size<=1024*1024)await env.PHOTOS.put('th:'+id,await th.arrayBuffer(),{metadata:{type:th.type}});
  list.push(photo);
  await env.PHOTOS.put('index',JSON.stringify(list));
  return json(photo,201);
}
