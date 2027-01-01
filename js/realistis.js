// Lapisan realisme: softbox keylight, noise prosedural (bump + variasi roughness),
// scattering instance, dan refraksi air. Berlaku untuk penampil box dan mode game.
(function(){
const T = THREE;

// ---------- 1. Softbox: peta lingkungan studio (pantulan lembut di semua bahan) ----------
function buatLingkungan(){
  const s = new T.Scene();
  const langit = new T.Mesh(new T.SphereGeometry(50,32,16), new T.ShaderMaterial({side:T.BackSide,
    vertexShader:'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying vec3 p; void main(){ float h=normalize(p).y; vec3 c=h>0.?mix(vec3(.42,.43,.42),vec3(.62,.67,.74),h):mix(vec3(.24,.22,.19),vec3(.09,.085,.075),-h); gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n }'}));
  s.add(langit);
  const panel = (w,h,terang,x,y,z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({color:new T.Color(terang,terang,terang*0.97), side:T.DoubleSide}));
    m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m);
  };
  panel(16,22, 3.8,  14,22,20);   // softbox utama (searah lampu bayangan)
  panel(5,24,  2.0, -24,8,-6);    // strip pengisi
  panel(20,4,  1.6,  0,16,-24);   // rim dari belakang
  const pm = new T.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.02);
  pm.dispose();
  return rt.texture;
}
let lingkungan = buatLingkungan();

// Lampu penampil box: softbox jadi sumber utama, lampu lain diturunkan
renderer.shadowMap.type = T.PCFShadowMap;   // tipe ini mendukung tepi bayangan lembut (radius)
scene.environment = lingkungan;
scene.children.forEach(o => {
  if (o.isHemisphereLight) o.intensity = 0.18;
  if (o.isDirectionalLight && o.castShadow) {
    o.position.set(42, 66, 60); o.intensity = 0.48; o.color.set(0xfff3e2);
    o.shadow.radius = 5; o.shadow.normalBias = 0.05;
  } else if (o.isDirectionalLight) o.intensity = 0.1;
});
const alas = new T.Mesh(new T.PlaneGeometry(400,400), new T.ShadowMaterial({opacity:0.22}));
alas.rotation.x = -Math.PI/2; alas.position.y = -52.7; alas.receiveShadow = true;
scene.add(alas);

// ---------- 2. Noise prosedural 3D: bump mapping + variasi roughness ----------
const NOISE = `
float rlHash(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float rlNoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(rlHash(i),rlHash(i+vec3(1,0,0)),f.x), mix(rlHash(i+vec3(0,1,0)),rlHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(rlHash(i+vec3(0,0,1)),rlHash(i+vec3(1,0,1)),f.x), mix(rlHash(i+vec3(0,1,1)),rlHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float rlFbm(vec3 p){ return rlNoise(p)*0.65 + rlNoise(p*2.7)*0.35; }`;

// [frekuensi bintik per satuan, tinggi bump, variasi roughness, variasi warna]
const PROFIL = {
  cat:    [[5.0, 0.018, 0.22, 0.05], [260, 0.0004, 0.22, 0.06]],   // powder coat / plastik
  logam:  [[3.0, 0.006, 0.35, 0.04], [120, 0.0002, 0.35, 0.05]],
  karet:  [[7.0, 0.030, 0.18, 0.08], [300, 0.0006, 0.18, 0.08]],
  kulit:  [[3.0, 0.004, 0.10, 0.03], [220, 0.00025, 0.16, 0.07]],
  daun:   [[2.2, 0.060, 0.28, 0.20], [60,  0.0025, 0.28, 0.22]],
  tanah:  [[0.6, 0.250, 0.20, 0.25], [14,  0.012,  0.20, 0.30]],
  rata:   [[1.5, 0.000, 0.20, 0.02], [40,  0.000,  0.20, 0.02]]    // yang bergambar (PCB, papan)
};
const sudah = new WeakSet();
function jenis(m){
  if (m.userData.kulit) return 'kulit';
  if (m.map) return 'rata';
  const c = m.color, hsl = {}; c.getHSL(hsl);
  if (m.metalness > 0.3) return 'logam';
  if (hsl.h > 0.2 && hsl.h < 0.42 && hsl.s > 0.35 && hsl.l > 0.2) return 'daun';
  if (m.roughness >= 0.85) return 'karet';
  return 'cat';
}
function perkaya(m, skala, paksa){
  if (!m || !m.isMeshStandardMaterial || sudah.has(m)) return;
  sudah.add(m);
  if (m.transparent && m.opacity < 0.5) return;        // bening: biarkan mulus
  const [frek, bump, vr, vw] = PROFIL[paksa || jenis(m)][skala];
  m.extensions = {derivatives:true};
  m.onBeforeCompile = sh => {
    sh.uniforms.rlP = {value: new T.Vector4(frek, bump, vr, vw)};
    sh.vertexShader = 'varying vec3 rlPos;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
      vec4 rlV = vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        rlV = instanceMatrix * rlV;
      #endif
      rlPos = rlV.xyz * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));`);
    sh.fragmentShader = 'varying vec3 rlPos;\nuniform vec4 rlP;\n' + NOISE + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float rlBesar = rlFbm(rlPos*rlP.x*0.12);
        diffuseColor.rgb *= 1.0 + (rlBesar-0.5)*2.0*rlP.w;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (rlBesar + rlFbm(rlPos*rlP.x*0.45) - 1.0)*rlP.z, 0.06, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 q = rlPos*rlP.x;
          // bump diredam saat bintik lebih kecil dari piksel (mencegah kedip)
          float redam = 1.0 - smoothstep(0.35, 1.2, length(fwidth(q)));
          float h = rlFbm(q)*rlP.y*redam;
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 rlA = cross(sy, normal), rlB = cross(normal, sx);
          float det = dot(sx, rlA);
          vec3 grad = sign(det)*(dFdx(h)*rlA + dFdy(h)*rlB);
          normal = normalize(abs(det)*normal - grad);
        }`);
  };
  m.customProgramCacheKey = () => 'realistis';
  m.needsUpdate = true;
}

// ---------- 3. Scattering instance ----------
let benih = 7;
const acak = () => (benih = (benih*16807) % 2147483647) / 2147483647;   // tetap sama tiap dibuka
function geoKerikil(){
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + 0.28*Math.sin(v.x*4.1+v.y*2.3)*Math.sin(v.z*3.7-v.x*1.9);
    p.setXYZ(i, v.x*n, v.y*n*0.6, v.z*n);
  }
  g.computeVertexNormals();
  return g;
}
function geoRumput(){
  const pos = [];
  for (let i = 0; i < 7; i++) {
    const a = i*2.4, r = 0.25*(i%3), x = Math.cos(a)*r, z = Math.sin(a)*r;
    const lx = Math.cos(a+1.6)*0.09, lz = Math.sin(a+1.6)*0.09, t = 0.7 + (i%4)*0.12;
    pos.push(x-lx,0,z-lz, x+lx,0,z+lz, x+Math.cos(a)*0.4,t,z+Math.sin(a)*0.4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
function sebar(induk, geo, warna, jumlah, tempat, ukuran, opsi){
  const m = new T.MeshStandardMaterial(Object.assign({color:0xffffff, roughness:0.92, metalness:0}, opsi));
  const k = new T.InstancedMesh(geo, m, jumlah), o = new T.Object3D(), c = new T.Color();
  for (let i = 0; i < jumlah; i++) {
    const [x,y,z] = tempat(), s = ukuran*(0.5 + acak()*acak()*1.5);
    o.position.set(x,y,z); o.scale.set(s, s*(0.7+acak()*0.6), s*(0.7+acak()*0.6));
    o.rotation.set((acak()-0.5)*0.3, acak()*6.283, (acak()-0.5)*0.3);
    o.updateMatrix(); k.setMatrixAt(i, o.matrix);
    k.setColorAt(i, c.set(warna[(acak()*warna.length)|0]));
  }
  k.receiveShadow = true; k.frustumCulled = false;
  induk.add(k);
  return k;
}
const BATU = [0x9a9286,0x6e675c,0xb3ab9d,0x837a6b], RUMPUT = [0x4e7a2b,0x668f34,0x7f9a3f,0x3f6b27], KERING = [0x8a6a34,0xa9843f,0x6f5a2e];

// lantai mode hidroponik (1 satuan = 1 cm)
const serak = new T.Group(); serak.visible = false; scene.add(serak);
const diLantai = () => [-31 + acak()*172, -52.4, -34 + acak()*92];
sebar(serak, geoKerikil(), BATU, 420, diLantai, 0.55);
sebar(serak, geoKerikil(), KERING, 60, diLantai, 0.7);

// halaman mode game (1 satuan = 1 m), di luar lantai greenhouse dan jalan setapak
function diHalaman(){
  for (;;) {
    const x = (acak()-0.5)*30, z = -17 + acak()*25;
    if (Math.abs(x) < 2.75 && z > -6.4 && z < 2.4) continue;
    if (x > 3.8 && x < 7.4 && z > -9.5) continue;
    return [x, 0.002, z];
  }
}
function hiasGame(sc){
  benih = 99;
  sebar(sc, geoRumput(), RUMPUT, 3800, diHalaman, 0.15, {side:T.DoubleSide});
  sebar(sc, geoKerikil(), BATU, 700, diHalaman, 0.028);
  sebar(sc, geoKerikil(), KERING, 350, () => { const p = diHalaman(); p[1] = 0.006; return p; }, 0.03)
    .geometry.scale(1, 0.2, 0.6);   // daun gugur
}

// ---------- 4. Air dengan refraksi ----------
const rtAir = new T.WebGLRenderTarget(4, 4);
const ukur = new T.Vector2();
const bahanAir = new T.ShaderMaterial({
  uniforms:{uScene:{value:rtAir.texture}, uRes:{value:new T.Vector2(1,1)}, uTime:{value:0}, uLatar:{value:new T.Color()}},
  vertexShader:`
    varying vec3 vP, vN, vW;
    void main(){
      vP = position; vN = normalize(mat3(modelMatrix)*normal);
      vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz;
      gl_Position = projectionMatrix*viewMatrix*w;
    }`,
  fragmentShader: NOISE + `
    uniform sampler2D uScene; uniform vec2 uRes; uniform float uTime; uniform vec3 uLatar;
    varying vec3 vP, vN, vW;
    float ombak(vec3 p){ return rlNoise(p*0.22+vec3(uTime*0.6,0.0,uTime*0.35)) + 0.5*rlNoise(p*0.55-vec3(uTime*0.5,uTime*0.2,0.0)); }
    void main(){
      float h = ombak(vP), e = 0.4;
      vec3 d = vec3(ombak(vP+vec3(e,0,0))-h, ombak(vP+vec3(0,e,0))-h, ombak(vP+vec3(0,0,e))-h)/e;
      vec3 n = normalize(vN - (d - vN*dot(d,vN))*2.2);
      vec3 mata = normalize(cameraPosition - vW);
      vec2 geser = (viewMatrix*vec4(n - vN + refract(-mata, n, 0.752) + mata, 0.0)).xy*0.045;
      vec2 uv = gl_FragCoord.xy/uRes;
      vec4 b = texture2D(uScene, clamp(uv+geser, 0.001, 0.999));
      vec3 dasar = mix(uLatar, b.rgb, b.a);
      vec3 isi = dasar*vec3(0.55,0.86,0.96) + vec3(0.01,0.08,0.13);
      float f = 0.02 + 0.98*pow(1.0 - max(dot(mata,n),0.0), 5.0);
      vec3 pantul = reflect(-mata, n);
      float kilau = pow(max(dot(pantul, normalize(vec3(0.42,0.66,0.6))),0.0), 90.0);
      vec3 langit = mix(vec3(0.35,0.4,0.42), vec3(0.75,0.83,0.92), clamp(pantul.y,0.0,1.0));
      gl_FragColor = vec4(mix(isi, langit, f) + kilau*0.8, 1.0);
    }`
});
// ganti bahan air di tandon hidroponik (mode game ikut memakai bahan yang sama)
let airSiap = false;
const daftarAir = new WeakMap();
function pasangAir(){
  if (airSiap || typeof air === 'undefined' || !air.isMaterial) return;
  airSiap = true;
  hidro.children.forEach(o => { if (o.material === air) { o.material = bahanAir; o.castShadow = o.receiveShadow = false; } });
}
function cariAir(sc){
  let d = daftarAir.get(sc);
  if (!d || (!d.length && performance.now() - d.waktu > 1000)) {
    d = []; sc.traverse(o => { if (o.material === bahanAir) d.push(o); });
    d.waktu = performance.now(); daftarAir.set(sc, d);
  }
  return d;
}
const tampak = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

// ---------- Kait ke renderer (dipanggil dari ringan.js) ----------
const pindaian = new WeakMap();
let game = null;
window.sebelumPeriksa = function(sc){
  pasangAir();
  const utama = sc === scene;
  if (utama) serak.visible = typeof hidro !== 'undefined' && hidro.visible, alas.visible = !serak.visible;
  else if (!game) {
    game = sc; sc.environment = lingkungan; hiasGame(sc);
    sc.children.forEach(o => { if (o.isDirectionalLight) o.shadow.radius = 3, o.shadow.normalBias = 0.02; });
  }
  const skala = utama ? 0 : 1, kini = performance.now();
  if (kini - (pindaian.get(sc) || -1e9) > 700) {
    pindaian.set(sc, kini);
    sc.traverse(o => {
      if (!o.isMesh) return;
      const s = o.geometry.parameters;
      // bidang besar dan rendah = lantai/tanah
      const lantai = s && s.width && (utama ? s.width > 150 : s.width >= 3 && s.height <= 0.15);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => perkaya(m, skala, lantai ? 'tanah' : null));
    });
  }
  // mode game: kekuatan softbox mengikuti terang siang/malam
  if (!utama) {
    let terang = 1;
    sc.children.forEach(o => { if (o.isHemisphereLight) terang = Math.min(1, o.intensity/0.45); });
    if (sc.userData.terang !== terang) sc.userData.terang = terang;
    sc.traverse(o => { const m = o.material; if (m && m.isMeshStandardMaterial) m.envMapIntensity = terang*0.7; });
  } else if (true) {
    sc.traverse(o => { const m = o.material; if (m && m.isMeshStandardMaterial) m.envMapIntensity = 0.75; });
  }
  if (cariAir(sc).some(tampak)) bahanAir.uniforms.uTime.value = Math.floor(kini/50)*0.05 % 600;   // 20 fps
};
// sebelum menggambar: rekam adegan tanpa air sebagai sumber refraksi
window.sebelumGambar = function(sc, cam, gambar){
  const d = cariAir(sc).filter(tampak);
  if (!d.length) return;
  renderer.getDrawingBufferSize(ukur);
  if (rtAir.width !== ukur.x || rtAir.height !== ukur.y) rtAir.setSize(ukur.x, ukur.y);
  bahanAir.uniforms.uRes.value.copy(ukur);
  bahanAir.uniforms.uLatar.value.setStyle(getComputedStyle(document.body).backgroundColor);
  d.forEach(o => o.visible = false);
  renderer.setRenderTarget(rtAir); renderer.clear(); gambar(sc, cam); renderer.setRenderTarget(null);
  d.forEach(o => o.visible = true);
};
renderer.domElement.addEventListener('webglcontextrestored', () => {
  lingkungan = buatLingkungan(); scene.environment = lingkungan; if (game) game.environment = lingkungan;
});
})();
