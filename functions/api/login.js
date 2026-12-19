// POST /api/login — проверка пароля владельца
async function sha(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
async function authed(request,env){
  const pw=env.ADMIN_PASSWORD;
  if(!pw)return false;
  const got=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
  const a=await sha(got),b=await sha(pw);
  let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];
  return d===0;
}
export async function onRequestPost({request,env}){
  if(!env.ADMIN_PASSWORD)return new Response(JSON.stringify({error:'ADMIN_PASSWORD не задан в Cloudflare'}),{status:500,headers:{'Content-Type':'application/json'}});
  const ok=await authed(request,env);
  return new Response(JSON.stringify({ok}),{status:ok?200:401,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
}
