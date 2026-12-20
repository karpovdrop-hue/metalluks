// PATCH  /api/photos/:id — изменить подпись
// DELETE /api/photos/:id — удалить фото
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
async function sha(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
async function authed(request,env){
  const pw=env.ADMIN_PASSWORD;
  if(!pw)return false;
  const got=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
  const a=await sha(got),b=await sha(pw);
  let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];
  return d===0;
}
export async function onRequestPatch({request,env,params}){
  if(!await authed(request,env))return json({error:'Неверный пароль'},401);
  let body;try{body=await request.json()}catch(e){return json({error:'Неверный запрос'},400)}
  const list=(await env.PHOTOS.get('index','json'))||[];
  const p=list.find(x=>x.id===params.id);
  if(!p)return json({error:'Не найдено'},404);
  p.title=String(body.title||'').trim().slice(0,80);
  p.cat=String(body.cat||'').trim().slice(0,40);
  p.desc=String(body.desc||'').trim().slice(0,300);
  if(body.price!==undefined)p.price=String(body.price||'').trim().slice(0,30);
  await env.PHOTOS.put('index',JSON.stringify(list));
  return json(p);
}
export async function onRequestDelete({request,env,params}){
  if(!await authed(request,env))return json({error:'Неверный пароль'},401);
  const list=(await env.PHOTOS.get('index','json'))||[];
  await env.PHOTOS.put('index',JSON.stringify(list.filter(x=>x.id!==params.id)));
  await env.PHOTOS.delete('img:'+params.id);
  await env.PHOTOS.delete('th:'+params.id);
  return json({ok:true});
}
