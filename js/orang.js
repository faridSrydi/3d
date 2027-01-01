// Tubuh dan wajah manusia berproporsi alami (satuan meter, menghadap +z).
// `buat(geometri, warna, induk, x, y, z, opsi)` disediakan pemanggil, jadi bahan dan ganti karakter tetap jalan.
window.Orang = (function(){
const T = THREE;
const KULIT = 0xc68a5e, HALUS = {roughness:0.62, userData:{kulit:1}};
const g = (x, s) => Math.exp(-(x*x)/(s*s));
const halus = (a, b, v) => { const t = Math.min(1, Math.max(0, (v-a)/(b-a))); return t*t*(3-2*t); };

// bentuk tengkorak + wajah dari arah pada bola satuan: rahang, dagu, rongga mata, alis, hidung
function bentuk(x, y, z){
  let px = x*0.088, py = y*0.118, pz = z*0.100;
  if (y < 0) {
    px *= 1 - 0.30*y*y;                               // rahang menyempit ke dagu
    if (z < 0) pz *= 1 - 0.50*y*y, px *= 1 - 0.15*y*y; // tengkuk
  }
  if (z > 0) {
    const ax = Math.abs(x);
    pz -= 0.016*g(ax-0.36, 0.17)*g(y-0.08, 0.13);     // rongga mata
    pz += 0.005*g(y-0.27, 0.09)*g(ax-0.28, 0.35);     // tulang alis
    pz += 0.004*g(ax-0.55, 0.2)*g(y+0.12, 0.18);      // tulang pipi
    const batang = halus(-0.30, -0.19, y)*(1 - halus(0.02, 0.22, y));
    pz += (0.010 + 0.014*halus(0.15, -0.2, y))*batang*g(x, 0.11);  // hidung
    pz += 0.007*g(ax-0.12, 0.07)*g(y+0.21, 0.07);     // cuping hidung
    pz += 0.008*g(y+0.80, 0.14)*g(x, 0.25);           // dagu
  }
  return new T.Vector3(px, py, pz);
}
const depan = (x, y) => bentuk(x, y, Math.sqrt(Math.max(0, 1 - x*x - y*y)));
function geoBentuk(fn){
  const geo = new T.SphereGeometry(1, 64, 48), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = fn(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}
let geoKepala, geoRambut;
const bola = r => new T.SphereGeometry(r, 16, 12);
const lonjong = (buat, warna, induk, x,y,z, sx,sy,sz, opsi) => { const o = buat(bola(1), warna, induk, x,y,z, opsi); o.scale.set(sx,sy,sz); return o; };
const pipa = (titik, r) => new T.TubeGeometry(new T.CatmullRomCurve3(titik), 16, r, 6);

// kepala lengkap; mengembalikan dua grup mata (untuk kedip)
function kepala(buat, k, opsi = {}){
  const kulit = opsi.kulit || KULIT, rambut = opsi.rambut || 0x17100c;
  geoKepala = geoKepala || geoBentuk(bentuk);
  geoRambut = geoRambut || geoBentuk((x,y,z) => {
    const batas = z > 0.35 ? 0.62 - 0.25*halus(0.45, 0.8, Math.abs(x)) : z > -0.25 ? 0.18 : -0.42;  // garis rambut
    const ada = halus(batas-0.06, batas+0.08, y);
    const helai = 0.018*Math.sin(x*47 + z*13)*Math.sin(y*31 + x*9);
    return bentuk(x,y,z).multiplyScalar(0.94 + ada*(0.125 + helai));
  });
  buat(geoKepala, kulit, k, 0,0,0, HALUS);
  buat(geoRambut, rambut, k, 0,0,-0.001, {roughness:0.75}).userData.rambut = true;
  const mata = [-1,1].map(s => {
    const e = new T.Group(), p = depan(s*0.36, 0.08); e.position.set(p.x, p.y, p.z); k.add(e);
    lonjong(buat, 0xe9e4dc, e, 0,0,-0.004, 0.0145,0.0085,0.008, {roughness:0.25});
    lonjong(buat, 0x3a2214, e, -s*0.0008,0,0.0030, 0.0062,0.0064,0.0022, {roughness:0.15});
    lonjong(buat, 0x050303, e, -s*0.0008,0,0.0047, 0.0028,0.0028,0.0012, {roughness:0.1});
    lonjong(buat, 0xffffff, e, -s*0.003,0.002,0.0058, 0.0009,0.0009,0.0005, {emissive:0x999999});
    const V = (x,y,z) => new T.Vector3(x,y,z);
    buat(pipa([V(-0.0155,0.0005,-0.001), V(0,0.0078,0.0055), V(0.0155,0.0005,-0.001)], 0.0021), kulit, e, 0,0,0, HALUS);   // kelopak atas
    buat(pipa([V(-0.0148,0.0006,0.0005), V(0,0.0062,0.0062), V(0.0148,0.0006,0.0005)], 0.0007), 0x1c110b, e, 0,0,0);     // bulu mata
    buat(pipa([V(-0.014,-0.001,-0.001), V(0,-0.0074,0.0042), V(0.014,-0.001,-0.001)], 0.0015), kulit, e, 0,0,0, HALUS);  // kelopak bawah
    const alis = [0.14,0.28,0.42,0.54].map((a,i) => { const q = depan(s*a, [0.25,0.29,0.29,0.24][i]); q.z += 0.0015; return q; });
    buat(pipa(alis, 0.0026), rambut, k, 0,0,0);
    // telinga
    const t = new T.Group(); t.position.set(s*0.087, -0.002, -0.008); t.rotation.y = -s*0.25; k.add(t);
    lonjong(buat, kulit, t, 0,0,0, 0.007,0.026,0.016, HALUS);
    const lipat = buat(new T.TorusGeometry(0.0155, 0.0042, 8, 20, Math.PI*1.5), kulit, t, s*0.004,0.003,0, HALUS);
    lipat.rotation.y = Math.PI/2; lipat.rotation.z = s > 0 ? -0.6 : 0.6; lipat.scale.y = 1.4;
    const lubang = depan(s*0.09, -0.27);
    lonjong(buat, 0x4a2418, k, lubang.x, lubang.y, lubang.z, 0.0035,0.0022,0.003);
    return e;
  });
  // bibir
  const bibir = (yt, tengah, r, warna) => buat(pipa([-0.27,-0.13,0,0.13,0.27].map((x,i) => {
    const q = depan(x, -0.46 + yt*[0,1,tengah,1,0][i]); q.z += 0.0008; return q; }), r), warna, k, 0,0,0, {roughness:0.4});
  bibir(0.038, 0.7, 0.0032, 0x9c5647);
  bibir(-0.055, 1.25, 0.0040, 0xa9604f);
  if (opsi.kumis) bibir(0.095, 0.85, 0.0045, rambut);
  return mata;
}

// batang tubuh meruncing mengikuti profil otot: [[jarijari, y], ...] dari bawah ke atas
function otot(buat, profil, warna, induk, opsi, gepeng = 1){
  const o = buat(new T.LatheGeometry(profil.map(([r,y]) => new T.Vector2(r,y)), 28), warna, induk, 0,0,0, opsi);
  o.scale.z = gepeng;
  return o;
}
function tangan(buat, induk, s, y, kulit){
  lonjong(buat, kulit, induk, 0, y-0.035, 0, 0.018, 0.044, 0.034, HALUS);           // telapak
  [-0.022,-0.007,0.008,0.022].forEach((z,i) => {                                    // empat jari
    const p = [0.046,0.058,0.062,0.052][3-i];
    const j = buat(new T.CylinderGeometry(0.0068,0.0056,p,8), kulit, induk, -s*0.004, y-0.068-p/2, z, HALUS);
    j.rotation.z = -s*0.12;
    lonjong(buat, kulit, induk, -s*0.004 - s*0.06*p, y-0.068-p, z, 0.0057,0.0057,0.0057, HALUS);
  });
  const ib = buat(new T.CylinderGeometry(0.009,0.0068,0.058,8), kulit, induk, -s*0.006, y-0.046, 0.038, HALUS); // ibu jari
  ib.rotation.x = -0.55;
  lonjong(buat, kulit, induk, -s*0.006, y-0.07, 0.053, 0.007,0.007,0.007, HALUS);
}
// bahu: s = -1 kiri / +1 kanan; siku: sendi lengan bawah (posisi y -0.28)
function lengan(buat, bahu, siku, s, baju, kulit = KULIT){
  lonjong(buat, baju, bahu, -s*0.016,-0.034,0, 0.052,0.052,0.052);
  otot(buat, [[0.033,-0.28],[0.039,-0.23],[0.047,-0.13],[0.052,-0.06],[0.049,-0.035]], baju, bahu);
  buat(new T.TorusGeometry(0.039,0.006,8,24), baju, bahu, 0,-0.235,0).rotation.x = Math.PI/2;   // ujung lengan baju
  lonjong(buat, kulit, siku, 0,0,0, 0.033,0.035,0.033, HALUS);
  otot(buat, [[0.022,-0.27],[0.025,-0.22],[0.039,-0.08],[0.036,-0.02],[0.032,0]], kulit, siku, HALUS, 0.9);
  tangan(buat, siku, s, -0.262, kulit);
}
function kaki(buat, paha, lutut, celana){
  otot(buat, [[0.054,-0.42],[0.061,-0.32],[0.078,-0.14],[0.086,-0.04],[0.06,0.04]], celana, paha);
  lonjong(buat, celana, lutut, 0,0,0.002, 0.055,0.06,0.056);
  otot(buat, [[0.044,-0.35],[0.042,-0.3],[0.056,-0.15],[0.058,-0.07],[0.052,0]], celana, lutut);
  buat(new T.CylinderGeometry(0.047,0.05,0.09,16), 0x2b2622, lutut, 0,-0.375,0);          // leher sepatu bot
  lonjong(buat, 0x2b2622, lutut, 0,-0.425,0.045, 0.058,0.042,0.115);
  lonjong(buat, 0x171412, lutut, 0,-0.448,0.045, 0.061,0.013,0.12);                       // sol
}
// badan kemeja + leher; garis dada y 0.2..0.46 lurus supaya logo menempel rapi
const PROFIL = [[0.001,0],[0.132,0.005],[0.130,0.09],[0.150,0.2],[0.180,0.46],[0.188,0.50],[0.178,0.535],[0.140,0.562],[0.085,0.580],[0.052,0.592]];
function badan(buat, induk, baju, kulit = KULIT){
  otot(buat, PROFIL, baju, induk, {}, 0.68);
  otot(buat, [[0.058,0.55],[0.051,0.6],[0.051,0.66],[0.055,0.69]], kulit, induk, HALUS);
  [-1,1].forEach(s => lonjong(buat, baju, induk, s*0.125,0.515,-0.004, 0.115,0.043,0.082).rotation.z = -s*0.36);  // lereng bahu
  const kerah = buat(new T.TorusGeometry(0.06,0.011,8,28), baju, induk, 0,0.583,0.002);
  kerah.rotation.x = Math.PI/2 + 0.18;
  [0.5,0.455].forEach(y => lonjong(buat, 0xe8e4d8, induk, 0,y,0.125, 0.007,0.007,0.004));
  const sabuk = buat(new T.CylinderGeometry(0.135,0.135,0.045,28), 0x241a12, induk, 0,0.022,0);
  sabuk.scale.z = 0.7;
}
const panggul = (buat, induk, celana) => lonjong(buat, celana, induk, 0,-0.002,0, 0.131,0.075,0.086);
const caping = (buat, k, warna) => buat(new T.ConeGeometry(0.25,0.13,40), warna, k, 0,0.137,-0.005);
// kerudung mengikuti bentuk kepala, bukaan wajah oval, menjuntai menutup bahu
function jilbab(buat, k, warna){
  const opsi = {side:T.DoubleSide, roughness:0.85};
  const geo = geoBentuk((x,y,z) => bentuk(x,y,z).multiplyScalar(1.15)), n = new T.SphereGeometry(1,64,48).attributes.position;
  const wajah = i => n.getZ(i) > 0.25 && (n.getX(i)/0.76)**2 + ((n.getY(i)+0.10)/0.76)**2 < 1;
  const idx = geo.index.array, sisa = [];
  for (let i = 0; i < idx.length; i += 3) if (!(wajah(idx[i]) && wajah(idx[i+1]) && wajah(idx[i+2]))) sisa.push(idx[i], idx[i+1], idx[i+2]);
  geo.setIndex(sisa);
  const a = buat(geo, warna, k, 0,0,0, opsi);
  const b = buat(new T.LatheGeometry([[0.215,-0.262],[0.245,-0.222],[0.19,-0.185],[0.125,-0.14],[0.088,-0.105]].map(([r,y]) => new T.Vector2(r,y)), 40), warna, k, 0,0,0, opsi);
  b.scale.z = 0.66;
  // lipatan tepi di sekeliling wajah (sekaligus merapikan potongan mesh)
  const tepi = Array.from({length:40}, (_,i) => {
    const t = i/40*Math.PI*2, x = 0.77*Math.cos(t), y = -0.10 + 0.77*Math.sin(t);
    return bentuk(x, y, Math.sqrt(Math.max(0.06, 1-x*x-y*y))).multiplyScalar(1.13);
  });
  const c = buat(new T.TubeGeometry(new T.CatmullRomCurve3(tepi, true), 80, 0.0085, 8, true), warna, k, 0,0,0, opsi);
  [a,b,c].forEach(o => o.userData.jilbab = true);
}
return {jilbab, kepala, badan, panggul, lengan, kaki, caping, KULIT};
})();
