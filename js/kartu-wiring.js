// ---------- Kartu komponen dan tampilan wiring ----------
const INFO = {};
const isi = (id, nama, ket, kabelnya=[], sudut=[0,1.5708]) => INFO[id] = {nama, ket, kabelnya, sudut};
const kiri = [1.1,1.45], kanan = [-1.1,1.45];
[['25','Nutrisi A'],['26','Nutrisi B'],['33','pH Down']].forEach(([gpio,nm], i) => {
  const n = i+1;
  isi('pompa'+n, 'Pompa '+nm, 'Pompa dosing 6 V.', ['(+) ke OUT+ MOSFET #'+n, '(-) ke OUT- MOSFET #'+n, 'Dioda flyback: garis (katoda) di sisi (+)']);
  isi('mosfet'+n, 'MOSFET D4184 #'+n, 'Kanal '+nm+', aktif HIGH.', ['PWM ke GPIO'+gpio+' ESP32 #1', 'GND sinyal ke GND ESP32 #1', 'VIN+ / VIN- dari adaptor 6 V', 'OUT+ / OUT- ke pompa']);
});
[['lampuM','merah','13','pH Down','D3'],['lampuK','kuning','19','Nutrisi A','D2'],['lampuH','hijau','23','Nutrisi B','D1']].forEach(([id,w,gpio,nm,d]) =>
  isi(id, 'Pilot lamp '+w, 'Indikator '+nm+', 12 V DC.', ['(+) ke +12 V adaptor', '(-) ke Drain IRLZ44N ('+d+')', 'GPIO'+gpio+' lewat 220 Ω ke Gate, 1 kΩ ke GND', 'Source ke GND bersama']));
isi('esp1','ESP32 #1','Air, flow, dosing, dan lampu.', ['34 pH, 35 TDS 1, 32 TDS 2', '27 AM2301, 14 flow', '21 SDA, 22 SCL LCD', '18 buzzer', '25 / 26 / 33 pompa A / B / pH Down', '13 / 19 / 23 lampu merah / kuning / hijau']);
isi('esp2','ESP32 #2','Monitor listrik.', ['16 (RX2) dari TX PZEM', '17 (TX2) ke RX PZEM', '21 SDA, 22 SCL LCD', '18 buzzer', '3V3 dan GND ke PZEM']);
isi('pzem','PZEM-004T V4.0','Pengukur listrik.', ['5V PZEM ke 3V3, GND ke GND', 'TX ke GPIO16, RX ke GPIO17', 'Terminal L dan N: dari keluaran saklar (paralel dengan stopkontak)', 'Terminal 3 dan 4: CT'], );
isi('hct','CT (cincin arus)','Sensor arus PZEM.', ['Hanya kabel fasa L yang lewat cincin', 'Dua kabel ke terminal CT PZEM']);
isi('tds1','Modul TDS #1','TDS Meter V1.0 dan probe.', ['VCC ke 3,3 V, GND ke GND', 'OUT ke GPIO35'], kiri);
isi('tds2','Modul TDS #2','TDS Meter V1.0 dan probe.', ['VCC ke 3,3 V, GND ke GND', 'OUT ke GPIO32'], kiri);
isi('ph','Modul pH PH-4502C','Dengan probe BNC.', ['V+ ke 5 V (VIN), G ke GND', 'PO ke GPIO34 (maks. 3,3 V)', 'DO dan TO tidak disambung'], kiri);
isi('am2301','AM2301 / DHT21','Suhu dan kelembapan udara.', ['Merah ke 3,3 V, hitam ke GND', 'Kuning (DATA) ke GPIO27', 'Pull-up 4,7k-10k ke 3,3 V bila belum ada'], kiri);
isi('flow','Flow sensor YF-S201','Pengukur aliran air.', ['Merah ke 5 V, hitam ke GND', 'Kuning (PULSE) ke GPIO14', 'Pull-up 4,7k-10k ke 3,3 V, bukan 5 V']);
isi('driver','Driver pilot lamp','3 IRLZ44N, low-side switch.', ['Gate: GPIO13 / 19 / 23 lewat 220 Ω', '1 kΩ pull-down ke GND', 'Drain ke (-) lampu', 'Source dan adaptor 12 V (-) ke GND ESP32 #1'], kanan);
isi('adaptor6','Adaptor 6 V','Daya pompa dosing, minimal 2 A.', ['+6 V / -6 V ke VIN+ / VIN- 3 MOSFET', '(-) digabung dengan GND ESP32 #1']);
isi('adaptor12','Adaptor 12 V','Daya pilot lamp.', ['+12 V ke (+) 3 pilot lamp', '(-) digabung dengan GND ESP32 #1']);
isi('adaptorPi','Adaptor Raspberry Pi','Dicolok ke stopkontak.', ['USB-C ke Raspberry Pi 5']);
isi('pi','Raspberry Pi 5','Komputer pusat.', ['USB ke ESP32 #1 dan ESP32 #2', 'Daya dari adaptor USB-C']);
isi('soket','Stopkontak 4 lubang','Sumber AC untuk adaptor.', ['L dari saklar, sesudah lewat cincin CT', 'N dari saklar', 'Arde langsung dari kabel colokan']);
isi('pcb','PCB bolong 15 × 9 cm','Dudukan ESP32 dan PZEM.');
isi('lcd','LCD I2C ESP32 #1','LCD 16x2 di pintu.', ['VCC ke 5 V, GND ke GND', 'SDA ke GPIO21, SCL ke GPIO22']);
isi('lcd2','LCD I2C ESP32 #2','LCD 16x2 monitor listrik.', ['VCC ke 5 V, GND ke GND', 'SDA ke GPIO21, SCL ke GPIO22'], kanan);
isi('saklar','Saklar ON/OFF','Saklar rocker 2 kutub (4 pin), min. 10 A 250 V. Memutus L dan N.', ['Pin masuk 1: L (coklat) dari kabel colokan', 'Pin masuk 2: N (biru) dari kabel colokan', 'Pin keluar 1: L, lewat cincin CT, lalu ke PZEM dan stopkontak', 'Pin keluar 2: N ke PZEM dan stopkontak', 'Arde (kuning-hijau) langsung ke stopkontak, tidak lewat saklar'], kanan);
[1,2].forEach(n => isi('buzzer'+n, 'Buzzer ESP32 #'+n, 'Buzzer pasif dengan transistor NPN.', ['(+) ke 5 V', '(-) ke Collector NPN', 'GPIO18 lewat 1 kΩ ke Base', 'Emitter ke GND'], kanan));

const hantu = new THREE.MeshBasicMaterial({color:0x8a9490, transparent:true, opacity:0.05, depthWrite:false});
const kartu = document.getElementById('kartu'), panah = document.getElementById('panah');
const tombolLihat = document.getElementById('lihat'), daftar = kartu.querySelector('ul');
let waktuBuka = 0, dipilih = null, wiringAktif = null, meshPilih = [], ukuranTampil = true;
function semuaMesh(f){ box.traverse(o => { if (o.isMesh) f(o); }); }
function redupkan(id){
  const tampil = new Set([id]);
  if (id) semuaMesh(o => { if (o.userData.w && o.userData.w.includes(id)) o.userData.w.forEach(x => tampil.add(x)); });
  semuaMesh(o => {
    const terang = !id || o.userData.k === id || tampil.has(o.userData.k) || (o.userData.w && o.userData.w.includes(id));
    if (!terang && !o.userData.asli) { o.userData.asli = o.material; o.material = hantu; }
    else if (terang && o.userData.asli) { o.material = o.userData.asli; delete o.userData.asli; }
  });
}
function tampilPintuKabel(v){ engsel.visible = v; [...kabel, ...kabelLampu, ...kabelLcd].forEach(k => k.grup.visible = v); }
function tutupWiring(){
  if (!wiringAktif) return;
  wiringAktif = null; redupkan(null);
  tampilPintuKabel(!detail); dim.visible = ukuranTampil;
  daftar.hidden = true; tombolLihat.textContent = 'Lihat wiring';
  fokusTarget = detail ? {pos:new THREE.Vector3(0,1,-2), d:75} : {pos:new THREE.Vector3(0,-8,2), d:142};
}
function bukaKartu(id){
  tutupWiring();
  dipilih = id;
  const d = INFO[id];
  kartu.querySelector('h2').textContent = d.nama;
  kartu.querySelector('p').textContent = d.ket;
  daftar.innerHTML = d.kabelnya.map(t => '<li>'+t+'</li>').join('');
  daftar.hidden = true;
  tombolLihat.textContent = d.kabelnya.length ? 'Lihat wiring' : 'Wiring belum digambar';
  tombolLihat.disabled = !d.kabelnya.length;
  meshPilih = []; semuaMesh(o => { if (o.userData.k === id) { o.geometry.computeBoundingBox(); meshPilih.push(o); } });
  kartu.hidden = false; kartu.style.visibility = 'hidden'; panah.removeAttribute('hidden');
  waktuBuka = performance.now();
}
function tutupKartu(){
  tutupWiring(); dipilih = null; kartu.hidden = true; panah.setAttribute('hidden','');
}
document.getElementById('tutupKartu').onclick = tutupKartu;
document.getElementById('inspeksi').onclick = function(){
  inspeksi = !inspeksi;
  namai(this, inspeksi ? 'Inspeksi: nyala' : 'Inspeksi: mati');
  this.setAttribute('aria-pressed', inspeksi);
  if (!inspeksi) tutupKartu();
};
tombolLihat.onclick = () => {
  if (wiringAktif) return tutupWiring();
  wiringAktif = dipilih; ukuranTampil = dim.visible; dim.visible = false;
  tampilPintuKabel(true); redupkan(dipilih);
  daftar.hidden = false; tombolLihat.textContent = 'Tutup wiring';
  const kotak = new THREE.Box3();
  box.updateMatrixWorld(true);
  semuaMesh(o => { if (o.userData.k === dipilih || (o.userData.w && o.userData.w.includes(dipilih))) kotak.expandByObject(o); });
  const s = kotak.getSize(new THREE.Vector3()), [t,p] = INFO[dipilih].sudut;
  fokusTarget = {pos:kotak.getCenter(new THREE.Vector3()), d:Math.max(30, Math.max(s.x,s.y,s.z)*2.2)};
  tujuan = {t: theta + Math.atan2(Math.sin(t-theta), Math.cos(t-theta)), p};
  setPutar(false);
};
function gambarPanah(){
  if (!dipilih) return;
  const kotak = new THREE.Box3(), b = new THREE.Box3();
  meshPilih.forEach(o => kotak.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)));
  const v = kotak.getCenter(new THREE.Vector3()).project(camera);
  const x = (v.x+1)/2*innerWidth, y = (1-v.y)/2*innerHeight, r = kartu.getBoundingClientRect();
  const garis = panah.querySelector('line');
  const x1 = Math.min(r.right, Math.max(r.left, x)), y1 = Math.min(r.bottom, Math.max(r.top, y));
  // garis tumbuh dari komponen (0,35 detik), sesudah sampai baru card muncul
  const maju = Math.min(1, (performance.now() - waktuBuka)/350);
  garis.setAttribute('x1', x); garis.setAttribute('y1', y);
  garis.setAttribute('x2', x + (x1-x)*maju); garis.setAttribute('y2', y + (y1-y)*maju);
  if (maju === 1) kartu.style.visibility = '';
}

function tandaiAktif(id, v){
  const b = document.getElementById(id);
  if (b.getAttribute('aria-pressed') !== String(v)) b.setAttribute('aria-pressed', v);
}
