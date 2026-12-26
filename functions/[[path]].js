export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.pathname === '/') return context.next();
  let path = url.pathname;
  if (path.startsWith('/game/')) path = '/' + path.slice(6);
  else if (path === '/game') path = '/';
  const upstream = 'https://luanti.dustlabs.io' + path;
  const res = await fetch(upstream, {headers:{'accept-encoding':'identity'}});
  const headers = new Headers(res.headers);
  headers.set('Cross-Origin-Opener-Policy','same-origin');
  headers.set('Cross-Origin-Embedder-Policy','require-corp');
  headers.set('Cross-Origin-Resource-Policy','same-origin');
  headers.delete('content-length');
  headers.delete('content-encoding');
  const type = headers.get('content-type') || '';
  if (type.includes('text/html')) {
    let text = await res.text();
    text = text.replaceAll('src="/','src="/game/').replaceAll("src='/","src='/game/").replaceAll('href="/','href="/game/');
    return new Response(text,{status:res.status,headers});
  }
  return new Response(res.body,{status:res.status,headers});
}
