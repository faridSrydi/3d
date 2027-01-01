// ---------- Simulasi hidroponik ----------
const hidro = new THREE.Group(); hidro.visible = false; scene.add(hidro);
const bahan = (c,o=1) => new THREE.MeshStandardMaterial({color:c, roughness:0.45, transparent:o<1, opacity:o, depthWrite:o===1});
const taruh = (geo,m,x,y,z,induk=hidro) => add(new THREE.Mesh(geo,m), x,y,z, induk);
const tabung = (r,t,m,x,y,z,induk) => taruh(new THREE.CylinderGeometry(r,r,t,20), m,x,y,z,induk);
const aliran = []; // {tetes, kurva, aktif(), laju}
function selangAlir(titik, warna, aktif, laju=0.35, jumlah=14, r=0.45){
  const kurva = new THREE.CatmullRomCurve3(titik.map(vec), false, 'centripetal', 0.1);
  taruh(new THREE.TubeGeometry(kurva,80,r,8), bahan(0xdfeef5,0.35), 0,0,0);
  const tetes = Array.from({length:jumlah}, () => taruh(new THREE.SphereGeometry(r*0.9,8,6), bahan(warna),0,0,0));
  aliran.push({tetes, kurva, aktif, laju, t:0});
}
tandai(null);
taruh(new THREE.BoxGeometry(175,1,95), bahan(0x8d8a7e), 55,-53,12);           // lantai
const hidup = () => nyala;
const pipaZ = [-10,4,18,32], tanaman = [];
pipaZ.forEach(z => {
  const pvc = tabung(3.2,100,bahan(0xf4f6f2,0.4), 80,-18,z); pvc.rotation.z = Math.PI/2; pvc.castShadow = false;
  [30,130].forEach(x => tabung(3.5,1.5,bahan(0xdddfd8), x,-18,z).rotation.z = Math.PI/2);
  [40,120].forEach(x => tabung(0.8,31.5,bahan(0x777f84), x,-36.7,z));         // kaki rak
  [40,60,80,100,120].forEach(x => {
    tabung(2.3,1.4,bahan(0x222622), x,-14.6,z);                                // netpot
    const t = new THREE.Group(); t.position.set(x,-14,z); hidro.add(t);
    const daun = bahan(0x3fa33c);
    for (let n = 0; n < 9; n++) {
      const a = n*2.4, r = n < 5 ? 2.4 : 1.1;
      const d = taruh(new THREE.SphereGeometry(2,10,8), daun, Math.cos(a)*r, n < 5 ? 1.2 : 3, Math.sin(a)*r, t);
      d.scale.set(1,0.3,0.7); d.rotation.set(Math.sin(a)*0.6, -a, 0.5);
    }
    tanaman.push({t, daun, acak:0.85 + Math.random()*0.3});
  });
  selangAlir([[30,-19.5,z],[80,-19.8,z],[130,-20.3,z]], 0x2aa8e8, hidup, 0.12, 22, 0.8);
});
// tandon, pipa naik (pompa sirkulasi) dan pipa balik
const air = bahan(0x2a8fd0,0.6);
taruh(new THREE.BoxGeometry(46,14,34), bahan(0x2f4f66,0.3), 58,-45.5,11).castShadow = false;
taruh(new THREE.BoxGeometry(44,9,32), air, 58,-47.8,11);
const sirkulasi = () => nyala && sim.pompa;
selangAlir([[29,-42,11],[18,-30,4],[11,-24,2.5],[3,-24,2.5],[0,-28,-7],[20,-32,-13],[24,-18,-10],[30,-18,-10]], 0x2aa8e8, sirkulasi, 0.25, 30, 0.8);
selangAlir([[38,-49,11],[33,-48,11],[29,-48,11]], 0x2aa8e8, sirkulasi, 0.8, 5, 1);
tabung(4,9,bahan(0x1f5fa8), 22,-47,11).rotation.z = Math.PI/2;                  // motor
tabung(5,3,bahan(0x2c2f33), 29,-47,11).rotation.z = Math.PI/2;                  // rumah impeller
for (let n = -3; n <= 3; n++) tabung(4.4,0.3,bahan(0x17477d), 22+n,-47,11).rotation.z = Math.PI/2; // sirip
taruh(new THREE.BoxGeometry(14,1.5,9), bahan(0x2c2f33), 24,-51.7,11);
const kipas = new THREE.Group(); kipas.position.set(30.7,-47,11); hidro.add(kipas);
for (let n = 0; n < 3; n++) taruh(new THREE.BoxGeometry(0.3,7,1), bahan(0xffc247), 0,0,0, kipas).rotation.x = n*Math.PI/3;
taruh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,-14,-1],[0,-25,-5],[10,-40,0],[21,-43,11]].map(vec)),40,0.45,8), bahan(0x111111), 0,0,0); // kabel AC
// probe pH dan 2 probe TDS tercelup di tandon
[[-2,-29,0xf57c00],[-8,-26.4,0xf2c218],[-5,-26.4,0x22b455]].forEach(([gx,y,w],i) => {
  const x = 66 + i*5;
  taruh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[gx,y,2.5],[gx+2,-33,6+i],[30,-33,4+i*2],[x,-34,6],[x,-42,6]].map(vec)),60,0.25,8), bahan(w), 0,0,0);
  tabung(0.9,7,bahan(i ? 0xf4f4ef : 0x1597e5), x,-45,6);
});
const rotor = engsel.children.filter(o => /^pompa/.test(o.userData.k) && o.geometry.parameters.radiusTop === 0.75)
  .map(o => ({o, i:+o.userData.k.slice(5)-1, x:o.position.x, y:o.position.y}));
pipaZ.slice(1).forEach(z => selangAlir([[24,-18,-10],[24,-18,z],[30,-18,z]], 0x2aa8e8, hidup, 0.5, 8));
pipaZ.forEach(z => selangAlir([[130,-20,z],[136,-22,z],[136,-30,11],[75,-39,11]], 0x2aa8e8, hidup, 0.2));
// 3 botol -> pompa di pintu box -> tandon
const botol = [['NUTRISI A',0xd99a00,-24],['NUTRISI B',0x2e9e4f,-12],['pH DOWN',0xd33a3a,0]].map(([nama,warna,x],i) => {
  const z = 22;
  tabung(4,15,bahan(0xffffff,0.3), x,-45,z).castShadow = false; tabung(1.5,3,bahan(warna), x,-36,z);
  const isiB = tabung(3.6,13,bahan(warna,0.85), x,-45.5,z);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,256,64);
  g.fillStyle = '#111'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText(nama,128,44);
  taruh(new THREE.PlaneGeometry(8,2), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}), x,-44,z+4.1);
  const px = [-5.65,-0.05,5.55][i];
  const b = {nama, warna, isiB, sisa:500, mulai:0, sampai:0, suara:[]};
  const jalan = () => nyala && performance.now() >= b.mulai && performance.now() < b.sampai;
  selangAlir([[x,-50,z],[x,-33,z],[px-0.8,-22,12],[px-0.8,-17,7.4],[px-1.1,-9,7.6],[px,-5,7.8],[px+1.1,-9,7.6],
    [px+0.8,-17,7.4],[px+1,-23,13+i*2],[18+i,-28,26],[46+i*7,-32,20],[46+i*7,-43,15]], warna, jalan, 0.4, 24, 0.5);
  return b;
});

// ---------- Penyangga box (tampil di semua mode) ----------
const rangka = new THREE.Group(); scene.add(rangka);
const besi = bahan(0x5d676d), pasang = (w,h,d,x,y,z) => taruh(new THREE.BoxGeometry(w,h,d), besi, x,y,z, rangka);
[-10,10].forEach(x => {
  pasang(2,62,2, x,-21.5,-7.2);                 // tiang di belakang box
  pasang(5,1.2,20, x,-52,-2);                   // kaki
});
[-12,6,-34].forEach(y => pasang(22,2,1.2, 0,y,-6.8));
pasang(24,1,11, 0,-18,-1);                      // dudukan bawah box
pasang(1,1,9.5, 9,-24,-2.5); pasang(1,11,1, 9,-29,-6.8); // lengan penahan flow sensor
// ---------- Petani ----------
function buatPetani(baju){
  const p = new THREE.Group(); hidro.add(p);
  // ukuran dari orang.js dalam meter, dibesarkan ke satuan cm adegan ini
  const sendi = (induk,x,y,z) => { const g = new THREE.Group(); g.position.set(x,y,z); induk.add(g); return g; };
  const S = 41, simpan = new Map();
  const B = (geo, c, induk, x,y,z, o) => {
    let m = simpan.get(c); if (!m) { m = bahan(c); if (o) m.setValues(o); simpan.set(c, m); }
    return taruh(geo, m, x,y,z, induk);
  };
  const skala = induk => { const g = sendi(induk,0,0,0); g.scale.setScalar(S); return g; };
  const CELANA = 0x2f4052;
  const kaki = [-4,4].map(x => { const g = sendi(p,x,36,0), paha = skala(g); Orang.kaki(B, paha, sendi(paha,0,-0.42,0), CELANA); return g; });
  Orang.panggul(B, skala(sendi(p,0,36,0)), CELANA);
  const badan = sendi(p,0,36,0), dada = skala(badan);
  Orang.badan(B, dada, baju);
  const k = sendi(dada,0,0.74,0); Orang.kepala(B, k); Orang.caping(B, k, 0xd9b45a);
  const tangan = [-1,1].map(s => { const g = sendi(badan,s*9,21,0), bahu = skala(g), siku = sendi(bahu,0,-0.28,0); siku.rotation.x = -0.12; Orang.lengan(B, bahu, siku, s, baju); return g; });
  const bibit = sendi(tangan[1],0,-25,2);                                         // bibit di tangan
  tabung(2,2.5,bahan(0x222622), 0,0,0,bibit); taruh(new THREE.SphereGeometry(2.4,10,8), bahan(0x58b84a), 0,2.5,0,bibit).scale.y = 0.6;
  return {p, kaki, badan, tangan, bibit};
}
// tugas: ['jalan', x, z] atau ['tanam'|'cek', detik, indeks tanaman]
const petani = [
  {...buatPetani(0x2e7d4f), x:135, z:48, tugas:[['jalan',120,48],['tanam',4,19],['jalan',80,48],['tanam',4,17],['jalan',40,48],['tanam',4,15],['jalan',135,48],['cek',3]]},
];
petani.forEach(o => Object.assign(o, {n:0, waktu:0}));
let adaPetani = true;
function animasiTani(dt){
  if (!adaPetani) return;
  petani.forEach(o => {
    const [jenis, a, b] = o.tugas[o.n];
    let ayun = 0, bungkuk = 0, lengan = 0, arah, selesai = false;
    o.waktu += dt;
    if (jenis === 'jalan') {
      const dx = a-o.x, dz = b-o.z, jarakSisa = Math.hypot(dx,dz), langkah = Math.min(jarakSisa, 14*dt);
      if (jarakSisa > 0.2) { o.x += dx/jarakSisa*langkah; o.z += dz/jarakSisa*langkah; arah = Math.atan2(dx,dz); }
      else selesai = true;
      ayun = Math.sin(o.waktu*5)*0.5;
    } else {
      arah = o.z > 0 ? Math.PI : 0;                                             // menghadap pipa
      const f = Math.sin(Math.PI*Math.min(1, o.waktu/a));
      bungkuk = f*(jenis === 'tanam' ? 0.75 : 0.35); lengan = -f*(jenis === 'tanam' ? 1.3 : 0.5);
      if (jenis === 'tanam' && o.waktu > a/2 && !o.ditanam) { tanaman[b].t.scale.setScalar(0.35); o.ditanam = true; }
      selesai = o.waktu >= a;
    }
    o.p.position.set(o.x, -52.5 + (jenis === 'jalan' ? Math.abs(ayun) : 0), o.z);
    if (arah !== undefined) o.p.rotation.y += Math.atan2(Math.sin(arah-o.p.rotation.y), Math.cos(arah-o.p.rotation.y))*Math.min(1, dt*8);
    o.kaki[0].rotation.x = ayun; o.kaki[1].rotation.x = -ayun;
    o.badan.rotation.x = bungkuk;
    o.tangan[0].rotation.x = jenis === 'jalan' ? -ayun*0.8 : lengan*0.6;
    o.tangan[1].rotation.x = jenis === 'jalan' ? ayun*0.8 : lengan;
    o.bibit.visible = o.tugas.slice(o.n).some(t => t[0] === 'tanam') && !o.ditanam;
    if (selesai) { o.n = (o.n+1) % o.tugas.length; o.waktu = 0; o.ditanam = false; }
  });
}
const sim = {aktif:false, durasi:4, phMin:5.5, phMax:6.5, tdsMin:560, tdsMax:840, status:'', pompa:true, watt:0, ph:7.1, tds:420, otomatis:false, t:0};
const ui = document.getElementById('dasbor');
const sensor = [['ph','pH air'],['tds','TDS ppm'],['suhu','Suhu °C'],['rh','Lembap %'],['flow','Aliran L/m'],['watt','Daya W']];
ui.querySelectorAll('.isi').forEach(el => el.innerHTML = `
  <p class="status" data-k="status"></p>
  <div class="tab"><button data-t="home">Beranda</button><button data-t="ctrl">Kontrol</button><button data-t="set">Target</button><button data-t="log">Riwayat</button></div>
  <div data-h="home">
    <div class="grid">${sensor.map(([k,n]) => `<div class="nilai" data-n="${k}"><small>${n}</small><b data-k="${k}">-</b></div>`).join('')}</div>
    ${[['ph','Grafik pH'],['tds','Grafik TDS']].map(([k,n]) => `<div class="nilai grafik"><small>${n}</small><svg viewBox="0 0 100 30" preserveAspectRatio="none"><polyline data-g="${k}"/></svg></div>`).join('')}
    <p data-k="komponen"></p>
  </div>
  <div data-h="ctrl">
    ${['Nutrisi A','Nutrisi B','pH Down'].map((n,i) => `<div class="baris"><span>${n}<small data-k="b${i}"></small><meter max="500" data-m="${i}"></meter></span><button data-d="${i}">Pompa</button></div>`).join('')}
    <label>Lama dosing <output data-k="durasi"></output><input type="range" min="1" max="10" data-s="durasi"></label>
    <div class="aksi"><button data-a="pompa"></button><button data-a="otomatis"></button></div>
    <div class="aksi"><button data-a="tes">Tes buzzer dan lampu</button><button data-a="stop" class="bahaya">Stop dosing</button></div>
    <div class="aksi"><button data-a="isi">Isi ulang botol</button><button data-a="reset">Reset air</button></div>
  </div>
  <div data-h="set">
    ${[['phMin','pH minimum',4,8,.1],['phMax','pH maksimum',4,8,.1],['tdsMin','TDS minimum',200,1200,20],['tdsMax','TDS maksimum',200,1500,20]].map(([k,n,a,b,st]) => `<label>${n} <output data-k="${k}"></output><input type="range" min="${a}" max="${b}" step="${st}" data-s="${k}"></label>`).join('')}
  </div>
  <div data-h="log"><ol></ol><div class="aksi"><button data-a="csv">Unduh data CSV</button></div></div>`);
const riwayat = [], log = [];
function catat(teks){ log.unshift(new Date().toLocaleTimeString('id-ID') + '  ' + teks); log.length = Math.min(log.length, 30); segarkan(); }
function tulis(k,v){ ui.querySelectorAll(`[data-k="${k}"]`).forEach(el => el.textContent = v); }
function segarkan(){
  ['durasi','phMin','phMax','tdsMin','tdsMax'].forEach(k => {
    tulis(k, k === 'durasi' ? sim[k] + ' dtk' : sim[k]);
    ui.querySelectorAll(`[data-s="${k}"]`).forEach(el => { if (+el.value !== sim[k]) el.value = sim[k]; });
  });
  botol.forEach((b,i) => { tulis('b'+i, b.sisa + ' mL'); ui.querySelectorAll(`[data-m="${i}"]`).forEach(m => m.value = b.sisa); });
  ui.querySelectorAll('[data-a="pompa"]').forEach(b => { b.textContent = 'Pompa air: ' + (sim.pompa ? 'nyala' : 'mati'); });
  ui.querySelectorAll('[data-a="otomatis"]').forEach(b => { b.textContent = 'Otomatis: ' + (sim.otomatis ? 'nyala' : 'mati'); });
  ui.querySelectorAll('ol').forEach(o => o.innerHTML = log.map(t => `<li>${t}</li>`).join(''));
}
function tampilDasbor(v, buka){
  if (buka && innerWidth <= 900) ui.querySelectorAll('section').forEach(x => x.classList.remove('buka'));
  ui.querySelector('.'+v).classList.toggle('buka', buka);
  ui.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', ui.querySelector('.'+b.dataset.v).classList.contains('buka')));
  resize();
}
function tab(sec, t){
  sec.querySelectorAll('[data-h]').forEach(x => x.hidden = x.dataset.h !== t);
  sec.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x.dataset.t === t));
}
ui.querySelectorAll('section').forEach(x => {
  tab(x, 'home');
  ['l','r','b','rb'].forEach(u => { const g = document.createElement('b'); g.className = 'ubah '+u; g.dataset.u = u; x.appendChild(g); });
});
// nada peringatan tiap botol: A naik, B tiga nada naik, pH Down turun
const nadaDosis = [[880,1320], [988,1245,1568], [1320,880,587]];
function dosis(i, tunda=0){
  const b = botol[i];
  if (!nyala || b.sisa <= 0 || performance.now() < b.sampai) return;
  const jeda = tunda + nadaDosis[i].length*0.16 + 0.15;   // buzzer selesai, baru motor
  b.mulai = performance.now() + jeda*1000;
  b.sampai = b.mulai + sim.durasi*1000;
  b.sisa = Math.max(0, b.sisa - sim.durasi*2.5);
  b.suara = [];
  if (siapAudio()) {
    const t = audio.currentTime;
    const bunyi = (jenis, frek, mulai, lama, keras) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = jenis; o.frequency.value = frek; g.gain.value = keras;
      o.connect(g); g.connect(audio.destination); o.start(mulai); o.stop(mulai + lama);
      b.suara.push(o);
      return o;
    };
    nadaDosis[i].forEach((f,n) => bunyi('square', f, t + tunda + n*0.16, 0.12, 0.07));
    // dengung motor: nada rendah yang naik saat mulai berputar, plus getaran roller
    const motor = bunyi('sawtooth', 45, t + jeda, sim.durasi, 0.05);
    motor.frequency.setValueAtTime(45, t + jeda);
    motor.frequency.linearRampToValueAtTime(95, t + jeda + 0.3);
    bunyi('triangle', 190, t + jeda, sim.durasi, 0.03);
  }
  catat('Dosing ' + b.nama + ' ' + sim.durasi + ' detik');
}
ui.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.v) tampilDasbor(d.v, !ui.querySelector('.'+d.v).classList.contains('buka'));
  else if (d.x) tampilDasbor(d.x, false);
  else if (d.t) tab(b.closest('section'), d.t);
  else if (d.d) dosis(+d.d);
  else if (d.a === 'pompa') { sim.pompa = !sim.pompa; catat('Pompa air ' + (sim.pompa ? 'nyala' : 'mati')); }
  else if (d.a === 'otomatis') { sim.otomatis = !sim.otomatis; catat('Mode otomatis ' + (sim.otomatis ? 'nyala' : 'mati')); }
  else if (d.a === 'tes' && nyala) { bunyikanNokia(); mulaiLampu = performance.now()+50; catat('Tes buzzer dan lampu'); }
  else if (d.a === 'stop') { sim.otomatis = false; hentikanDosis(); catat('Semua dosing dihentikan'); }
  else if (d.a === 'isi') { botol.forEach(x => x.sisa = 500); catat('Botol diisi ulang'); }
  else if (d.a === 'reset') { sim.ph = 7.1; sim.tds = 420; riwayat.length = 0; catat('Air direset'); }
  else if (d.a === 'csv') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['waktu,ph,tds,daya_w\n' + riwayat.map(r => [r.w,r.ph.toFixed(2),Math.round(r.tds),r.watt].join(',')).join('\n')], {type:'text/csv'}));
    a.download = 'simulasi-greenhouse.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});
ui.addEventListener('input', e => {
  const k = e.target.dataset.s; if (!k) return;
  sim[k] = +e.target.value;
  if (k === 'phMin') sim.phMax = Math.max(sim.phMax, sim.phMin);
  if (k === 'phMax') sim.phMin = Math.min(sim.phMin, sim.phMax);
  if (k === 'tdsMin') sim.tdsMax = Math.max(sim.tdsMax, sim.tdsMin);
  if (k === 'tdsMax') sim.tdsMin = Math.min(sim.tdsMin, sim.tdsMax);
  segarkan();
});
function hentikanDosis(){ botol.forEach(b => { b.sampai = 0; (b.suara || []).forEach(o => o.stop()); b.suara = []; }); }
// desktop: geser jendela. HP: tarik bottom sheet ke bawah untuk menutup
let seret = null;
ui.addEventListener('pointerdown', e => {
  const u = e.target.dataset.u;
  if (!u && !e.target.classList.contains('pegang')) return;
  const el = e.target.closest('section'), r = el.getBoundingClientRect();
  seret = {el, u, r, x:e.clientX, y:e.clientY, dx:e.clientX-r.left, dy:e.clientY-r.top};
  el.style.transition = 'none';
  Object.assign(el.style, {width:r.width+'px', height:r.height+'px', maxHeight:'none', left:r.left+'px', top:r.top+'px', right:'auto', bottom:'auto', margin:'0'});
  e.target.setPointerCapture(e.pointerId);
});
ui.addEventListener('pointermove', e => {
  if (!seret) return;
  const {el, u, r, x, y} = seret;
  if (u) {                                  // tarik tepi: horizontal, vertikal, atau keduanya
    const batas = (v,a,b) => Math.max(a, Math.min(b, v));
    if (u.includes('r')) el.style.width = batas(r.width + e.clientX - x, 170, innerWidth - r.left) + 'px';
    if (u === 'l') { const w = batas(r.width - (e.clientX - x), 170, r.right); el.style.width = w+'px'; el.style.left = (r.right - w)+'px'; }
    if (u.includes('b')) el.style.height = batas(r.height + e.clientY - y, 220, innerHeight - r.top) + 'px';
    return;
  }
  seret.el.style.left = Math.min(innerWidth-60, Math.max(60-seret.el.offsetWidth, e.clientX-seret.dx)) + 'px';
  seret.el.style.top = Math.min(innerHeight-40, Math.max(0, e.clientY-seret.dy)) + 'px';
});
['pointerup','pointercancel'].forEach(n => ui.addEventListener(n, () => {
  if (seret) seret.el.style.transition = '';
  seret = null;
}));
addEventListener('resize', () => ui.querySelectorAll('section').forEach(x => x.removeAttribute('style')));
let detikUi = 0, adaDosis = false;
const hijauSehat = new THREE.Color(0x3fa33c), kuningSakit = new THREE.Color(0xa9a93a);
function animasiHidro(dt){
  if (!sim.aktif) return;
  sim.t += dt; detikUi += dt;
  animasiTani(dt);
  const kini = performance.now(), jalan = botol.map(b => nyala && kini >= b.mulai && kini < b.sampai);
  aliran.forEach(a => {
    const on = a.aktif(); if (on) a.t = (a.t + dt*a.laju) % 1;
    a.tetes.forEach((m,i) => { m.visible = on; if (on) m.position.copy(a.kurva.getPointAt((a.t + i/a.tetes.length) % 1)); });
  });
  botol.forEach(b => { const f = Math.max(0.02, b.sisa/500); b.isiB.scale.y = f; b.isiB.position.y = -52 + 6.5*f; });
  if (sirkulasi()) kipas.rotation.x += dt*14;
  rotor.forEach(r => {
    if (!jalan[r.i]) return;
    const cx = [-14.95,-9.35,-3.75][r.i], x = r.o.position.x-cx, y = r.o.position.y+7, a = dt*5;
    r.o.position.x = cx + x*Math.cos(a) - y*Math.sin(a); r.o.position.y = -7 + x*Math.sin(a) + y*Math.cos(a);
  });
  sim.watt = nyala ? 12 + (sim.pompa ? 38 : 0) + jalan.filter(Boolean).length*4 : 0;
  // lampu: kuning = A, hijau = B, merah = pH Down
  if (mulaiLampu === null && (adaDosis || jalan.some(Boolean))) [1,2,0].forEach((l,i) => setLampu(l, jalan[i]));
  adaDosis = jalan.some(Boolean);
  // model sederhana (dipercepat): dosis mengubah larutan, tanaman menyerap pelan
  if (jalan[0]) { sim.tds += 22*dt; sim.ph -= 0.02*dt; }
  if (jalan[1]) { sim.tds += 22*dt; sim.ph -= 0.02*dt; }
  if (jalan[2]) sim.ph -= 0.14*dt;
  sim.tds = Math.max(100, sim.tds - 0.8*dt); sim.ph = Math.min(8, Math.max(4, sim.ph + 0.006*dt));
  const sehat = sirkulasi() && sim.ph >= sim.phMin && sim.ph <= sim.phMax && sim.tds >= sim.tdsMin && sim.tds <= sim.tdsMax;
  if (sim.otomatis && !adaDosis) {
    if (sim.tds < sim.tdsMin + 40) { dosis(0); dosis(1, 0.55); } else if (sim.ph > sim.phMax - 0.1) dosis(2);
  }
  tanaman.forEach(p => {
    const s = p.t.scale.x, target = (sehat ? 1.35 : 0.8)*p.acak;
    p.t.scale.setScalar(s + (target - s)*dt*0.08);
    p.daun.color.lerp(sehat ? hijauSehat : kuningSakit, dt*0.4);
  });
  if (detikUi < 0.5) return;
  detikUi = 0;
  const data = {w:new Date().toLocaleTimeString('id-ID'), ph:sim.ph, tds:sim.tds, watt:sim.watt};
  riwayat.push(data); if (riwayat.length > 600) riwayat.shift();
  const nilai = {ph:sim.ph.toFixed(2), tds:Math.round(sim.tds), suhu:(28 + Math.sin(sim.t/20)).toFixed(1), rh:Math.round(72 + 3*Math.sin(sim.t/31)),
    flow:sirkulasi() ? (2.4 + Math.random()*0.15).toFixed(2) : '0.00', watt:sim.watt};
  tulis('jam', (window.teksJamGame && window.teksJamGame()) || new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}));
  Object.entries(nilai).forEach(([k,v]) => tulis(k,v));
  [['ph', sim.ph >= sim.phMin && sim.ph <= sim.phMax, 4, 8], ['tds', sim.tds >= sim.tdsMin && sim.tds <= sim.tdsMax, 100, 1500]].forEach(([k,ok,a,b]) => {
    ui.querySelectorAll(`[data-n="${k}"]`).forEach(el => el.classList.toggle('awas', !ok));
    const titik = riwayat.slice(-60).map((r,i) => `${i*100/59},${(29 - 28*Math.min(1, Math.max(0, (r[k]-a)/(b-a)))).toFixed(1)}`).join(' ');
    ui.querySelectorAll(`[data-g="${k}"]`).forEach(el => el.setAttribute('points', titik));
  });
  const status = !nyala ? 'Alat mati' : !sim.pompa ? 'Pompa air mati, akar bisa kering' : sehat ? 'Larutan ideal, tanaman tumbuh' : sim.tds < sim.tdsMin ? 'Nutrisi kurang' : sim.tds > sim.tdsMax ? 'Nutrisi berlebih, tambah air' : sim.ph > sim.phMax ? 'pH terlalu tinggi' : 'pH terlalu rendah';
  tulis('status', status);
  if (status !== sim.status) { sim.status = status; catat(status); }
  tulis('komponen', !nyala ? 'Semua komponen mati' : 'ESP32 #1, ESP32 #2, Raspberry Pi, pH, TDS, AM2301, flow, PZEM, CT, LCD aktif. Pompa dosing: ' + (botol.filter((b,i) => jalan[i]).map(b => b.nama).join(', ') || 'siaga') + '.');
  segarkan();
}
Object.assign(sun.shadow.camera, {left:-150, right:150, top:100, bottom:-100, far:300}); sun.shadow.camera.updateProjectionMatrix();
document.getElementById('tani').onclick = function(){
  adaPetani = !adaPetani;
  petani.forEach(o => o.p.visible = adaPetani);
  this.setAttribute('aria-pressed', adaPetani);
};
let ukuranSebelum = true;
document.getElementById('hidro').onclick = function(){
  sim.aktif = !sim.aktif;
  if (detail) document.getElementById('dalam').click();
  tutupKartu();
  this.setAttribute('aria-pressed', sim.aktif);
  document.getElementById('tani').hidden = !sim.aktif;
  hidro.visible = sim.aktif; ui.hidden = !sim.aktif; document.body.classList.toggle('simulasi', sim.aktif);
  if (sim.aktif) { ukuranSebelum = dim.visible; dim.visible = false; if (buka) togglePintu(); if (!nyala) toggleSaklar(); }
  else { dim.visible = ukuranSebelum; hentikanDosis(); [0,1,2].forEach(i => setLampu(i,false)); }
  ui.querySelectorAll('section').forEach(x => x.classList.remove('buka'));
  if (sim.aktif) { ui.offsetWidth; tampilDasbor('hp', true); if (innerWidth > 900) tampilDasbor('web', true); segarkan(); }
  setPutar(false);
  tujuan = {t: theta + Math.atan2(Math.sin(0.25-theta), Math.cos(0.25-theta)), p: sim.aktif ? 1.15 : 1.4};
  fokusTarget = sim.aktif ? {pos:new THREE.Vector3(55,-24,10), d:innerWidth/innerHeight < 0.8 ? 420 : 260} : {pos:new THREE.Vector3(0,-8,2), d:142};
  resize();
};
const clock = new THREE.Clock();
(function animate(){
  requestAnimationFrame(animate);
  if (window.gameAktif) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const k = 1 - Math.exp(-8*dt);
  if (auto && !pointers.size) theta += dt*0.5;
  if (tujuan) {
    theta += (tujuan.t - theta)*k;
    phi += (tujuan.p - phi)*k;
    if (Math.abs(tujuan.t-theta) + Math.abs(tujuan.p-phi) < 0.002) tujuan = null;
  }
  // 0..0.25: kunci berputar, 0.25..1: pintu berayun
  proses = Math.min(1, Math.max(0, proses + (buka ? dt : -dt)/1.3));
  const putarKunci = Math.min(1, proses/0.25);
  const ayun = Math.max(0, (proses-0.25)/0.75);
  inti.rotation.z = lidah.rotation.z = -putarKunci*Math.PI/2;
  engsel.rotation.y = ayun*ayun*(3-2*ayun)*2.1;

  aturKabel();
  animasiLampu();
  animasiLcd(dt);
  animasiPzem(dt);
  if (fokusTarget) {
    target.lerp(fokusTarget.pos, k);
    jarak += (fokusTarget.d - jarak)*k;
    if (Math.abs(fokusTarget.d - jarak) < 0.05) fokusTarget = null;
  }
  camera.position.set(
    target.x + jarak*Math.sin(phi)*Math.sin(theta),
    target.y + jarak*Math.cos(phi),
    target.z + jarak*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(target);
  renderer.render(scene, camera);
  gambarPanah();
  animasiHidro(dt);
  tandaiAktif('ukuran', dim.visible);
  tandaiAktif('putar', auto);
})();
