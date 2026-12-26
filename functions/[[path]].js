export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.pathname === '/') return context.next();
  let path = url.pathname;
  if (path.startsWith('/game/')) path = '/' + path.slice(6);
  else if (path === '/game') path = '/';
  const upstream = 'https://luanti.dustlabs.io' + path + url.search;
  const res = await fetch(upstream, { cf: { cacheEverything: true, cacheTtl: 86400 } });
  const headers = new Headers(res.headers);
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  headers.delete('content-length');
  headers.delete('content-encoding');
  const type = headers.get('content-type') || '';
  if (type.includes('text/html')) {
    context.waitUntil(fetch('https://luanti-city-production.up.railway.app/').catch(() => {}));
    let text = await res.text();
    text = text.replaceAll('src="/', 'src="/game/').replaceAll("src='/", "src='/game/").replaceAll('href="/', 'href="/game/').replaceAll("href='/", "href='/game/");
    text = text.replace('wss://${host}:7777/', 'wss://${host}/').replace('https://${host}:7777/', 'https://${host}/');
    // Cap render resolution on weak phones (Redmi 12C froze on a black
    // screen at native devicePixelRatio after joining the game).
    text = text.replace(/<head[^>]*>/, '$&<script>try{Object.defineProperty(window,"devicePixelRatio",{get:function(){return 1}})}catch(e){}</script>');
    headers.set('cache-control', 'no-store');
    return new Response(text, { status: res.status, headers });
  }
  headers.set('cache-control', 'public, max-age=86400');
  return new Response(res.body, { status: res.status, headers });
}
