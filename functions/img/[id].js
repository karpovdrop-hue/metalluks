// GET /img/:id      — полное фото
// GET /img/:id?s=t  — маленькое превью (для сетки)
export async function onRequestGet({request,env,params,waitUntil}){
  if(!/^[a-z0-9]+$/.test(params.id))return new Response('Not found',{status:404});
  const cache=caches.default,hit=await cache.match(request);
  if(hit)return hit;
  const thumb=new URL(request.url).searchParams.get('s')==='t';
  let r=thumb?await env.PHOTOS.getWithMetadata('th:'+params.id,'arrayBuffer'):{value:null};
  if(!r.value)r=await env.PHOTOS.getWithMetadata('img:'+params.id,'arrayBuffer');
  if(!r.value)return new Response('Not found',{status:404});
  const res=new Response(r.value,{headers:{'Content-Type':(r.metadata&&r.metadata.type)||'image/jpeg','Cache-Control':'public, max-age=86400'}});
  const put=cache.put(request,res.clone());
  if(waitUntil)waitUntil(put);
  return res;
}
