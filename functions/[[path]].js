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
    headers.set('cache-control', 'no-store');
    return new Response(text, { status: res.status, headers });
  }
  if (path.endsWith('/launcher.js')) {
    // Restore the previously tuned low-graphics settings. The old client
    // origin had these saved; this new origin starts from heavy defaults
    // that freeze a Redmi 12C on a black screen after joining.
    let text = await res.text();
    const low = 'for(const [k,v] of [["video_driver","ogles2"],["viewing_range","40"],["enable_shaders","false"],["enable_dynamic_shadows","false"],["fsaa","0"],["mip_map","false"],["anisotropic_filter","false"],["bilinear_filter","false"],["trilinear_filter","false"],["enable_waving_water","false"],["enable_waving_leaves","false"],["enable_waving_plants","false"],["smooth_lighting","false"],["enable_3d_clouds","false"],["fps_max","30"],["enable_sound","false"]]) this.overrideConf(k,v);';
    text = text.replaceAll('this.overrideConf("language", lang);', 'this.overrideConf("language", lang);' + low);
    text = text.replaceAll('this.setConf("language", lang);', 'this.setConf("language", lang);' + low);
    headers.set('cache-control', 'no-store');
    return new Response(text, { status: res.status, headers });
  }
  headers.set('cache-control', 'public, max-age=86400');
  return new Response(res.body, { status: res.status, headers });
}
