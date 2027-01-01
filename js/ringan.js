// Gambar ulang hanya kalau ada yang berubah; bayangan dihitung ulang hanya kalau benda/lampunya berubah.
// Kualitas gambar sama persis, beban GPU turun drastis saat tampilan diam.
(function(){
  const asli = renderer.render.bind(renderer);
  let h = 0, b = 0, lamaH = null, lamaB = null;
  const f = v => (v * 4096) | 0;
  const g = v => { h = (Math.imul(h, 31) + f(v)) | 0; };
  const s = v => { b = (Math.imul(b, 31) + f(v)) | 0; };
  const warna = c => { g(c.r); g(c.g); g(c.b); };
  const bahan = m => {
    g(m.id); g(m.version); g(m.opacity); g(m.visible ? 1 : 0); g(m.depthTest ? 1 : 0);
    if (m.color) warna(m.color);
    if (m.emissive) g(m.emissiveIntensity);
    if (m.uniforms && m.uniforms.uTime) g(m.uniforms.uTime.value);
    if (m.map) { g(m.map.id); g(m.map.version); }
  };
  function periksa(o){
    if (!o.visible) { g(o.id); return; }
    const e = o.matrixWorld.elements;
    g(o.id); g(o.renderOrder);
    for (let i = 0; i < 15; i++) g(e[i]);
    if (o.isLight) { g(o.intensity); warna(o.color); if (o.castShadow) { s(o.id); s(e[12]); s(e[13]); s(e[14]); } }
    if (o.geometry) {
      const p = o.geometry.attributes.position, versi = p ? p.version : 0;
      g(o.geometry.id); g(versi);
      if (o.castShadow && !o.isLight) { s(o.geometry.id); s(versi); for (let i = 0; i < 15; i++) s(e[i]); }
    }
    const m = o.material;
    if (m) Array.isArray(m) ? m.forEach(bahan) : bahan(m);
    const a = o.children;
    for (let i = 0; i < a.length; i++) periksa(a[i]);
  }
  const ulang = () => { lamaH = lamaB = null; };
  renderer.shadowMap.autoUpdate = false;
  renderer.render = function(sc, cam){
    if (window.sebelumPeriksa) window.sebelumPeriksa(sc);
    sc.updateMatrixWorld();
    if (!cam.parent) cam.updateMatrixWorld();
    h = sc.id; b = sc.id;
    g(cam.id);
    cam.matrixWorld.elements.forEach(g);
    cam.projectionMatrix.elements.forEach(g);
    if (sc.background && sc.background.isColor) warna(sc.background);
    periksa(sc);
    if (h === lamaH && !cam.userData.selalu) return;
    if (b !== lamaB) renderer.shadowMap.needsUpdate = true;
    lamaH = h; lamaB = b;
    if (window.sebelumGambar) window.sebelumGambar(sc, cam, asli);
    asli(sc, cam);
  };
  // ukuran canvas berubah atau konteks WebGL pulih: wajib gambar ulang
  ['setSize', 'setPixelRatio'].forEach(n => {
    const fn = renderer[n].bind(renderer);
    renderer[n] = (...a) => { fn(...a); ulang(); };
  });
  renderer.domElement.addEventListener('webglcontextrestored', ulang);
})();
