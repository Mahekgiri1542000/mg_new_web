/* Tells the page if this device draws 3D with a graphics card. It runs in the background, because the first check can take half a second. */
let ok = false;
try {
  const q = { failIfMajorPerformanceCaveat: true }, c = new OffscreenCanvas(1, 1), g = c.getContext("webgl2", q) || c.getContext("webgl", q), x = g && g.getExtension("WEBGL_debug_renderer_info");
  ok = !!g && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)));
} catch { ok = null; }
postMessage(ok);
