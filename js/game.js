
(function(){
const T=THREE,$=i=>document.getElementById(i),ui=$('game'),hp=matchMedia('(pointer:coarse)').matches;
let sc,cam,orangTani,pintu,lcd,tex,kabut,lampuL,kipas,air=[],tanaman=[],bisa=[],aktif=false,mulai=false,buka=false,sudut=0,yaw=0,pitch=0,orang=3,gaya=0,fase=0,hadap=Math.PI,sfx,aktifLama=false,pasangan=[],lari=false,pos,lalu=0,waktu=0,tl=0,panen=0;
const alat={panel:false,pompa:false,kabut:false,lampu:false,kipas:false},n={ph:7.1,tds:420,suhu:32},joy={x:0,y:0},tombol={};
const M={},m=(c,o)=>M[c+JSON.stringify(o||0)]||(M[c+JSON.stringify(o||0)]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o)));
function pasang(g,mt,x,y,z,p){const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.castShadow=!mt.transparent;o.receiveShadow=true;(p||sc).add(o);return o;}
const kotak=(w,h,d,c,x,y,z,p,o)=>pasang(new T.BoxGeometry(w,h,d),m(c,o),x,y,z,p);
const bola=(r,c,x,y,z,p)=>pasang(new T.SphereGeometry(r,10,8),m(c),x,y,z,p);
function batang(a,b,r,c,p){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=pasang(new T.CylinderGeometry(r,r,d.length(),8),m(c),0,0,0,p);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
const PVC=0xf3f4f0,BAMBU=0xb59a62,plastik={transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false};
function aksi(o,label,fn){o.userData.a={label,fn};bisa.push(o);return o;}
const lengkung=a=>[-2.5*Math.cos(a),1.9+1.5*Math.sin(a)];
let geoDaun,bawa=null,genggam;const slot=[],panenSlot=[];
const JENIS={selada:{nama:'Selada',w:[0x78c341,0x5fae32,0x93d455],l:1.25,p:1,n:11,t:.25},pakcoy:{nama:'Pakcoy',w:[0x2f7d32,0x3b8f3a,0x276b2b],l:1.1,p:1,n:8,t:.2,batang:0xe9f2d8},kangkung:{nama:'Kangkung',w:[0x4f9e2f,0x68b83c,0x3f8a28],l:.4,p:1.5,n:10,t:.1,batang:0x9cc76a},bayam:{nama:'Bayam merah',w:[0x8e2846,0xa8324f,0x6f2a3a],l:.85,p:1,n:9,t:.25}};
function tanamanBaru(j){if(!geoDaun){geoDaun=new T.PlaneGeometry(.11,.15,6,6);const q=geoDaun.attributes.position;for(let i=0;i<q.count;i++){const a=q.getX(i),b=q.getY(i)+.075,w=Math.sin(Math.PI*Math.min(.95,b/.15*.8+.1));q.setXYZ(i,a*w*1.3,b,a*a*9+b*b*2.2+Math.sin(b*140+a*90)*.006);}geoDaun.computeVertexNormals();}
 const d=JENIS[j],g=new T.Group();for(let i=0;i<d.n;i++){const h=new T.Group();h.rotation.order='YXZ';h.rotation.set(d.t+i*.07,i*2.4,0);g.add(h);const tg=d.batang?.07:0;if(tg)pasang(new T.CylinderGeometry(.008,.015,tg,6),m(d.batang),0,tg/2,0,h);const daun=pasang(geoDaun,m(d.w[i%3],{side:T.DoubleSide}),0,tg,0,h);daun.scale.set(d.l*(.7+i*.03),d.p*(.7+i*.03),1);}return g;}
const namaBawa=()=>(bawa.s<1?'bibit ':'')+JENIS[bawa.jenis].nama.toLowerCase();
function pegang(x){bawa=x;if(genggam){sc.remove(genggam);genggam=null;}if(x){genggam=new T.Group();const t=tanamanBaru(x.jenis);t.scale.setScalar(.3+.9*x.s);t.position.y=.06;genggam.add(t);pasang(new T.CylinderGeometry(.11,.08,.11,16),m(0x222622),0,0,0,genggam);
  const tg=genggam.tangan=new T.Group();genggam.add(tg);[-1,1].forEach(a=>{batang([a*.3,-.22,.3],[a*.13,-.02,.02],.035,0x2e7d4f,tg);bola(.045,0xc68a5e,a*.12,0,0,tg);[-.03,0,.03].forEach(z=>batang([a*.12,-.02,z],[a*.05,-.06,z],.012,0xc68a5e,tg));});sc.add(genggam);}const e=$('gBawa');e.hidden=!x;if(x)e.textContent='Membawa '+namaBawa();klikSaklar();}
function buatSlot(x,y,z,panenan){const h=new T.Group();h.position.set(x,y,z);sc.add(h);pasang(new T.CylinderGeometry(.06,.05,.05,14),m(0x222622),0,-.01,0,h);pasang(new T.BoxGeometry(.22,.2,.3),new T.MeshBasicMaterial({visible:false}),0,.08,0,h);
 const S={h,isi:null,panenan};S.taruh=(j,s)=>{const mesh=tanamanBaru(j);mesh.scale.setScalar(.3+.9*s);h.add(mesh);S.isi={jenis:j,s,mesh};};
 aksi(h,()=>bawa?'Letakkan di sini':!S.isi?'Lubang tanam kosong':S.isi.s>=1?'Ambil tanaman':'Belum siap dipindah',()=>{
  if(bawa){if(S.isi)return pesan('Lubang ini sudah terisi');if(panenan&&bawa.s<1)return pesan('Bibit ditanam di pipa hidroponik');S.taruh(bawa.jenis,bawa.s);pegang(null);}
  else if(!S.isi)pesan('Ambil bibit dulu di meja bibit');
  else if(S.isi.s>=1){const x=S.isi;h.remove(x.mesh);S.isi=null;pegang({jenis:x.jenis,s:x.s});}
  else pesan('Tanaman masih tumbuh');});
 h.userData.a.slot=S;(panenan?panenSlot:slot).push(S);return S;}
function papan(teks,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=64;const k=c.getContext('2d');k.fillStyle='#fff';k.fillRect(0,0,256,64);k.fillStyle='#14532d';k.font='bold 32px sans-serif';k.textAlign='center';k.fillText(teks,128,43);pasang(new T.PlaneGeometry(.5,.125),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}),x,y,z);}
function meja(x){[-.55,.55].forEach(a=>[-.3,.3].forEach(b=>batang([x+a,0,1.15+b],[x+a,.74,1.15+b],.025,BAMBU)));kotak(1.25,.05,.72,0x8a6a42,x,.76,1.15);}
function buatMeja(){meja(1.75);meja(-1.75);papan('Meja bibit',1.75,.6,1.52);papan('Hasil panen',-1.75,.6,1.52);
 Object.keys(JENIS).forEach((j,i)=>{const x=1.75+(i%2?.3:-.3),z=1.15+(i>1?.17:-.17),h=new T.Group();h.position.set(x,.8,z);sc.add(h);kotak(.54,.05,.3,0x222622,0,0,0,h);
  for(let a=0;a<8;a++){const t=tanamanBaru(j);t.position.set(-.18+a%4*.12,.03,a>3?.07:-.07);t.scale.setScalar(.42);h.add(t);}
  aksi(h,()=>'Ambil bibit '+JENIS[j].nama,()=>{if(bawa){if(bawa.s<1)return pegang(null);return pesan('Taruh dulu tanaman panen di meja kiri');}pegang({jenis:j,s:.1});});h.userData.a.langsung=true;});
 for(let i=0;i<12;i++)buatSlot(-2.2+i%4*.3,.82,.93+(i/4|0)*.22,true);}
let teksPesan='',sisaPesan=0;const pesan=s=>{teksPesan=s;sisaPesan=2.5;};
function tekstur(warna,u){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=warna;x.fillRect(0,0,128,128);for(let i=0;i<2200;i++){x.fillStyle=`rgba(${i%2?'255,255,255':'0,0,0'},${Math.random()*.22})`;x.fillRect(Math.random()*128,Math.random()*128,2,2);}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,u);return new T.MeshStandardMaterial({map:t,roughness:.95});}
// mobil yang bisa dikendarai
const mobil=[],daun=[];let naik=null,modeKam=0,hLama=0;
const titikMobil=(m,x=m.g.position.x,z=m.g.position.z,h=m.h)=>[1.1,-1.1].map(d=>[x+Math.sin(h)*d,z+Math.cos(h)*d]);
const namaKam=['Kamera belakang','Kamera kemudi','Kamera atas'];
function mobilDekat(){return mulai&&mobil.find(m=>Math.hypot(m.g.position.x-pos.x,m.g.position.z-pos.z)<3.2);}
function bukaPandangan(a,b){daun.forEach(o=>{let t=0,jauh=99;if(a){const dx=b.x-a.x,dz=b.z-a.z;t=Math.max(0,Math.min(1,((o.position.x-a.x)*dx+(o.position.z-a.z)*dz)/(dx*dx+dz*dz||1)));jauh=Math.hypot(o.position.x-a.x-dx*t,o.position.z-a.z-dz*t);}o.visible=jauh>2;});}
const pedal={gas:0,rem:0,mundur:0,kiri:0,kanan:0};let kabin,sudutSetir=0,modeKendali=0,mesin=null;
function lepasPedal(){for(const k in pedal)pedal[k]=0;joy.x=joy.y=0;['gGas','gRem','gMundur','gPKiri','gPKanan'].forEach(i=>$(i).classList.remove('on'));}
function gantiKendali(){if(!naik)return;modeKendali^=1;lepasPedal();tampil();pesan(modeKendali?'Mode analog: maju, mundur, rem':'Mode tombol: kiri, kanan, maju, mundur');}
function tarik(o,a,b){const d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
// lengan selalu menyambung dari bahu ke tangan di setir
function gerakLengan(o){if(!o)return;o.induk.updateMatrixWorld(true);o.tangan.forEach((t,i)=>{const h=o.induk.worldToLocal(t.getWorldPosition(new T.Vector3())),bahu=o.bahu[i],siku=bahu.clone().lerp(h,.5);siku.y-=.07;siku.x+=(i?1:-1)*.05;tarik(o.atas[i],bahu,siku);tarik(o.bawah[i],siku,h);});}
function dalamMobil(ya){if(naik.motor)ya=false;naik.luar.forEach(o=>o.visible=!ya);naik.supir.visible=!ya;if(ya){kabin.hood.material=naik.cat;naik.g.add(kabin.g);}else naik.g.remove(kabin.g);}
function suaraMobil(){if(!sfx)return;sfx.resume();const t=sfx.currentTime,out=sfx.createGain();out.connect(sfx.destination);
 const lp=sfx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;const g=sfx.createGain();g.gain.value=0;lp.connect(g);g.connect(out);
 const osc=['sawtooth','square'].map((j,i)=>{const o=sfx.createOscillator();o.type=j;o.frequency.value=38*(i+1);o.connect(lp);o.start();return o;});
 // starter: empat engkolan, lalu mesin hidup dan meraung sebentar
 for(let i=0;i<4;i++){const a=t+i*.17;g.gain.setValueAtTime(.11,a);g.gain.setValueAtTime(.015,a+.09);}
 osc.forEach((o,i)=>{o.frequency.setValueAtTime(30*(i+1),t);o.frequency.setValueAtTime(52*(i+1),t+.7);o.frequency.exponentialRampToValueAtTime(105*(i+1),t+.95);o.frequency.exponentialRampToValueAtTime(38*(i+1),t+1.5);});
 g.gain.setValueAtTime(.13,t+.7);g.gain.linearRampToValueAtTime(.06,t+1.5);
 const buf=sfx.createBuffer(1,sfx.sampleRate,sfx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const derau=sfx.createBufferSource();derau.buffer=buf;derau.loop=true;const bp=sfx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2300;bp.Q.value=9;const rem=sfx.createGain();rem.gain.value=0;derau.connect(bp);bp.connect(rem);rem.connect(out);derau.start();
 mesin={out,g,lp,osc,derau,rem,siap:t+1.5};}
function matiMesin(){if(!mesin)return;mesin.osc.forEach(o=>o.stop());mesin.derau.stop();mesin.out.disconnect();mesin=null;}
function bunyiJalan(v,gas,ngerem){if(!mesin)return;const t=sfx.currentTime;mesin.rem.gain.setTargetAtTime(ngerem?.16:0,t,.05);if(t<mesin.siap)return;
 const f=38+Math.abs(v)*8+(gas?8:0);mesin.osc.forEach((o,i)=>o.frequency.setTargetAtTime(f*(i+1),t,.12));mesin.g.gain.setTargetAtTime(gas?.09:.055,t,.1);mesin.lp.frequency.setTargetAtTime(360+Math.abs(v)*55,t,.1);}
function turun(){if(!naik)return;const m=naik,p=m.g.position,c=Math.cos(m.h),n=Math.sin(m.h);dalamMobil(false);m.supir.visible=false;matiMesin();bukaPandangan();m.v=0;naik=null;lepasPedal();
 const titik=[[1.8,0],[-1.8,0],[0,-3],[0,3]].map(([a,b])=>({x:p.x+c*a+n*b,z:p.z-n*a+c*b}));pos=titik.find(t=>!kena(t.x,t.z))||titik[0];hadap=m.h;yaw=m.h+Math.PI;pitch=0;tampil();}
function naikTurun(){if(!mulai||!$('gPov').hidden)return;if(naik)return turun();const m=mobilDekat();if(!m)return;
 tutupInfo();naik=m;kamP=null;aturJongkok(false);tinggi=vy=0;if(m.motor&&modeKam===1)modeKam=0;yaw=hLama=m.h+Math.PI;pitch=0;zoomK=1;dalamMobil(modeKam===1);suaraMobil();tampil();lepasPedal();gerakLengan(m.lengan);pesan('W maju, S mundur, spasi rem, A D belok, C ganti kontrol, V kamera');}
function setirMobil(dt,maju,sam){const m=naik,p=m.g.position,gas=pedal.gas||tombol.KeyW||tombol.ArrowUp,mundur=pedal.mundur||tombol.KeyS||tombol.ArrowDown,rem=pedal.rem||tombol.Space;
 const belok=Math.max(-1,Math.min(1,(tombol.KeyD||tombol.ArrowRight?1:0)-(tombol.KeyA||tombol.ArrowLeft?1:0)+pedal.kanan-pedal.kiri+(modeKendali?joy.x:0)));sudutSetir+=(belok-sudutSetir)*Math.min(1,dt*7);
 let ngerem=false;const injakRem=r=>{ngerem=Math.abs(m.v)>.2;m.v=Math.sign(m.v)*Math.max(0,Math.abs(m.v)-r*dt);};
 if(rem)injakRem(12);
 else if(gas){if(m.v<-.2)injakRem(11);else m.v=Math.min(10,m.v+4.5*dt);}
 else if(mundur){if(m.v>.2)injakRem(11);else m.v=Math.max(-3,m.v-3.5*dt);}
 else m.v*=Math.max(0,1-.8*dt);
 const h=m.h-sudutSetir*dt*1.7*Math.max(-1,Math.min(1,m.v/3)),x=p.x+Math.sin(h)*m.v*dt,z=p.z+Math.cos(h)*m.v*dt;
 const tabrak=titikMobil(m,x,z,h).some(([a,b])=>Math.abs(a)>22.5||b<2.6||b>83||halang.some(([q,r,t,u])=>a>q-.9&&a<r+.9&&b>t-.9&&b<u+.9)||mobil.some(o=>o!==m&&titikMobil(o).some(([c,d])=>Math.hypot(a-c,b-d)<1.8)));
 if(tabrak)m.v*=-.25;else{m.h=h;p.x=x;p.z=z;m.g.rotation.y=h;}
 // roda berputar dan roda depan ikut membelok
 m.ban.forEach(r=>{r.rotation.x+=m.v*dt/.36;r.rotation.y=r.position.z>0?-sudutSetir*.45:0;});
 m.setirLuar.rotation.z=sudutSetir*1.5;m.kepala.rotation.y=-sudutSetir*.5;gerakLengan(m.lengan);
 bunyiJalan(m.v,gas||mundur,ngerem);
 // kamera hanya ikut badan mobil pada pandangan dari kursi kemudi
 if(modeKam===1){yaw+=m.h+Math.PI-hLama;lag+=m.h+Math.PI-hLama;}hLama=m.h+Math.PI;pos={x:p.x,z:p.z};orangTani.visible=false;
 const sn=Math.sin(m.h),cs=Math.cos(m.h);
 if(modeKam===1){cam.position.set(p.x-cs*.35-sn*.08,1.52,p.z+sn*.35-cs*.08);lag*=Math.exp(-3*dt);cam.rotation.set(pitch-.15,yaw-lag,0,'YXZ');kabin.setir.rotation.z=sudutSetir*1.6;gerakLengan(kabin.lengan);kabin.speed(Math.round(Math.abs(m.v)*3.6),m.v<-.1?'R':'D');}
 else if(modeKam===2){cam.position.set(p.x,18,p.z-5);cam.lookAt(p.x,0,p.z+1);}
 else kamIkut(m,p,dt);
 bukaPandangan(modeKam===0&&p,cam.position);}
// kampus UNUSIA di belakang petani, sekitar 75 m dari greenhouse
function kampus(){
 const rata=(w,d,c,x,y,z)=>{const o=pasang(new T.PlaneGeometry(w,d),m(c),x,y,z);o.rotation.x=-Math.PI/2;o.castShadow=false;return o;};
 rata(240,240,0x7d7a5c,0,-.12,50);
 // jalan, trotoar, parkiran, halaman
 rata(5,43,0x4a4d50,0,.02,30.5);[-3.1,3.1].forEach(x=>rata(1.1,43,0xbdb6a8,x,.025,30.5));
 for(let z=11;z<51;z+=3)rata(.16,1.5,0xf2d45c,0,.05,z);
 rata(38,21,0x55585b,0,.02,62.5);rata(46,8,0xc9bfa8,0,.03,77);
 for(let x=-17.5;x<=17.5;x+=3.5)if(Math.abs(x)>3)[55.5,69].forEach(z=>rata(.12,4.6,0xffffff,x,.06,z));
 // mobil di parkiran: profil samping melengkung yang ditebalkan
 const profil=(gambar,lebar,bv)=>{const sh=new T.Shape();gambar(sh);const g=new T.ExtrudeGeometry(sh,{depth:lebar,bevelEnabled:true,bevelSize:bv,bevelThickness:.1,bevelSegments:4,curveSegments:16});g.translate(0,0,-lebar/2);g.rotateY(-Math.PI/2);return g;};
 const gBodi=profil(h=>{h.moveTo(-1.85,.38);h.lineTo(-1.73,.36);h.absarc(-1.25,.36,.48,Math.PI,0,true);h.lineTo(.77,.36);h.absarc(1.25,.36,.48,Math.PI,0,true);h.lineTo(1.84,.38);
  h.quadraticCurveTo(2,.5,1.95,.74);h.quadraticCurveTo(1.88,.92,1.55,.96);h.quadraticCurveTo(1.15,1.03,.85,1.05);h.lineTo(-1.55,1.08);h.quadraticCurveTo(-1.95,1.05,-1.96,.78);h.quadraticCurveTo(-1.98,.45,-1.85,.38);},1.68,.07);
 const gKaca=profil(h=>{h.moveTo(.95,1);h.quadraticCurveTo(.5,1.55,.15,1.63);h.quadraticCurveTo(-.45,1.74,-1.1,1.62);h.quadraticCurveTo(-1.5,1.48,-1.72,1.02);},1.45,.03);
 const gAtap=profil(h=>{h.moveTo(.28,1.6);h.quadraticCurveTo(-.45,1.8,-1.2,1.6);h.quadraticCurveTo(-.45,1.68,.28,1.6);},1.5,.04);
 const gBan=new T.CylinderGeometry(.36,.36,.26,24),gVelg=new T.CylinderGeometry(.21,.21,.28,16),gLampu=new T.SphereGeometry(.14,12,8);
 const mKaca=new T.MeshPhongMaterial({color:0x6f93b0,specular:0xffffff,shininess:90,transparent:true,opacity:.24,depthWrite:false}),mBan=m(0x17181a),mVelg=new T.MeshPhongMaterial({color:0xc9ced4,specular:0xffffff,shininess:60}),
  mDepan=new T.MeshBasicMaterial({color:0xfff3c4}),mBelakang=new T.MeshBasicMaterial({color:0xd1261b});
 [[-15.75,55.5,0xf5f5f5],[-8.75,55.5,0xb3261e],[5.25,55.5,0x2b2d30],[12.25,55.5,0xf5f5f5],[-12.25,69,0x8d99a6],[8.75,69,0x1f4e8c],[15.75,69,0xf5f5f5]].forEach(([x,z,c])=>{
  const cat=new T.MeshPhongMaterial({color:c,specular:0x777777,shininess:70}),gr=new T.Group();gr.position.set(x,0,z);sc.add(gr);
  pasang(gBodi,cat,0,0,0,gr);const kaca=[pasang(gKaca,mKaca,0,0,0,gr),pasang(gAtap,cat,0,0,0,gr),kotak(1.55,.6,.09,c,0,1.32,-.38,gr)];
  const ban=[];[-.86,.86].forEach(a=>[-1.25,1.25].forEach(b=>{const r=new T.Group();r.rotation.order='YXZ';r.position.set(a,.36,b);gr.add(r);ban.push(r);
   [[gBan,mBan],[gVelg,mVelg]].forEach(([g,mt])=>{pasang(g,mt,0,0,0,r).rotation.z=Math.PI/2;});[0,1,2].forEach(i=>{pasang(new T.BoxGeometry(.3,.34,.05),mBan,0,0,0,r).rotation.x=i*Math.PI/3;});pasang(new T.BoxGeometry(.32,.09,.09),mVelg,0,0,0,r);}));
  [-.6,.6].forEach(a=>{pasang(gLampu,mDepan,a,.74,1.99,gr).scale.set(1.4,.8,.5);pasang(gLampu,mBelakang,a,.82,-2.01,gr).scale.set(1.3,.9,.5);});
  [-1,1].forEach(a=>{pasang(gLampu,cat,a*.98,1.12,.72,gr).scale.set(1.1,.8,.7);});
  kotak(.8,.2,.06,0x202225,0,.62,2.02,gr);
  // atap dan kaca ditinggikan supaya petani terlihat jelas
  gr.children.slice(1,3).forEach(o=>{o.scale.y=1.18;o.position.y=-.19;});const tiang=gr.children[3];if(tiang){tiang.scale.y=1.18;tiang.position.y=1.37;}
  const supir=new T.Group();supir.visible=false;gr.add(supir);const baju=0x1f7a43,kulit=0xa86f45;
  pasang(new T.CylinderGeometry(.17,.21,.46,16),m(baju),-.35,1.01,.1,supir);const pundak=pasang(new T.SphereGeometry(.18,16,12),m(baju),-.35,1.23,.1,supir);pundak.scale.set(1.45,.6,.9);
  const kepala=new T.Group();kepala.position.set(-.35,1.45,.15);supir.add(kepala);pasang(new T.SphereGeometry(.17,20,16),m(kulit),0,0,0,kepala);
  [-.06,.06].forEach(x=>{bola(.033,0xffffff,x,.015,.145,kepala);bola(.017,0x1a1a1a,x,.015,.175,kepala);kotak(.07,.016,.02,0x2a1a10,x,.07,.158,kepala);});bola(.028,kulit,0,-.035,.17,kepala);kotak(.08,.018,.015,0x7a3326,0,-.085,.148,kepala);
  pasang(new T.ConeGeometry(.33,.16,28),m(0xf2c94c),0,.19,-.02,kepala);
  const setirLuar=new T.Group();setirLuar.position.set(-.35,1.12,.56);setirLuar.rotation.x=-.3;supir.add(setirLuar);const roda2=new T.Group();setirLuar.add(roda2);pasang(new T.TorusGeometry(.18,.028,10,28),mBan,0,0,0,roda2);pasang(new T.BoxGeometry(.36,.035,.03),mBan,0,0,0,roda2);
  const unit=(a,b,w)=>pasang(new T.CylinderGeometry(a,b,1,10),m(w),0,0,0,supir);
  const lengan={induk:supir,tangan:[-1,1].map(a=>bola(.06,kulit,a*.17,.05,0,roda2)),bahu:[-1,1].map(a=>new T.Vector3(-.35+a*.24,1.22,.1)),atas:[0,1].map(()=>unit(.06,.075,baju)),bawah:[0,1].map(()=>unit(.045,.06,kulit))};
  gerakLengan(lengan);
  mobil.push({g:gr,h:0,v:0,cat,ban,supir,lengan,kepala,setirLuar:roda2,luar:gr.children.filter(o=>o!==supir)});});
 {// kabin untuk pandangan kursi kemudi
 const g=new T.Group(),hitam=0x1b1e22,abu=0x30353b,krem=0xcfc8ba;
 const hood=pasang(profil(h=>{h.moveTo(.92,.9);h.lineTo(.92,1.1);h.quadraticCurveTo(1.6,1.08,2,.86);h.lineTo(1.95,.75);},1.6,.08),m(0xffffff),0,0,0,g);
 pasang(profil(h=>{h.moveTo(.55,.8);h.lineTo(.55,1.12);h.quadraticCurveTo(.68,1.2,.98,1.13);h.lineTo(.98,.8);},1.72,.04),m(abu),0,0,0,g);
 [-1,1].forEach(a=>{batang([a*.89,1.1,.95],[a*.74,1.86,.22],.05,hitam,g);batang([a*.9,1.1,.9],[a*.9,1.1,-.7],.06,abu,g);kotak(.06,.7,1.6,abu,a*.93,.75,.1,g);batang([a*.74,1.86,.22],[a*.74,1.86,-.6],.05,hitam,g);
  kotak(.2,.13,.09,hitam,a*1.04,1.2,.82,g);kotak(.17,.1,.02,0x9fc2d8,a*1.04,1.2,.77,g);});
 batang([-.74,1.86,.22],[.74,1.86,.22],.055,hitam,g);kotak(1.5,.04,.9,krem,0,1.91,-.2,g);
 batang([0,1.86,.3],[0,1.79,.34],.012,hitam,g);kotak(.3,.09,.04,hitam,0,1.75,.35,g);kotak(.27,.07,.01,0x9fc2d8,0,1.75,.325,g);
 [-.72,-.02,.22,.72].forEach(x=>{kotak(.15,.05,.04,hitam,x,1.07,.54,g);kotak(.13,.008,.01,0x9aa0a6,x,1.07,.515,g);});
 const layar=(w,h,x,y,z,lebar,tinggi)=>{const c=document.createElement('canvas');c.width=lebar;c.height=tinggi;const t=new T.CanvasTexture(c),o=pasang(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}),x,y,z,g);o.rotation.y=Math.PI;return [c.getContext('2d'),t];};
 const [k,tk]=layar(.3,.12,-.35,1.235,.535,300,120),[n,tn]=layar(.26,.15,.12,1.16,.53,260,150);
 n.fillStyle='#0f5f32';n.fillRect(0,0,260,150);n.fillStyle='#fff';n.textAlign='center';n.font='700 40px system-ui';n.fillText('UNUSIA',130,70);n.font='20px system-ui';n.fillText('Smart Green House',130,108);tn.needsUpdate=true;
 let lama='';const speed=(v,gigi)=>{if(lama===v+gigi)return;lama=v+gigi;k.fillStyle='#07090c';k.fillRect(0,0,300,120);
  const meter=(cx,isi,angka,satuan,warna)=>{k.lineCap='round';k.lineWidth=8;const a=Math.PI*.75,b=Math.PI*2.25;k.strokeStyle='#2a3138';k.beginPath();k.arc(cx,60,48,a,b);k.stroke();k.strokeStyle=warna;k.beginPath();k.arc(cx,60,48,a,a+(b-a)*Math.max(.02,Math.min(1,isi)));k.stroke();
   k.textAlign='center';k.fillStyle='#fff';k.font='700 34px system-ui';k.fillText(angka,cx,68);k.font='13px system-ui';k.fillStyle='#9fb3c2';k.fillText(satuan,cx,90);};
  meter(78,v/40,v,'km/jam','#38d17a');meter(222,.15+(v%14)/18,gigi,'gigi','#ffb02e');tk.needsUpdate=true;};speed(0,'D');
 const miring=new T.Group();miring.position.set(-.35,1.06,.43);miring.rotation.x=-.3;g.add(miring);const setir=new T.Group();miring.add(setir);
 const kulitSetir=new T.MeshPhongMaterial({color:0x17181b,specular:0x555555,shininess:40});
 pasang(new T.TorusGeometry(.18,.026,16,56),kulitSetir,0,0,0,setir);[0,Math.PI,-Math.PI/2].forEach(a=>batang([0,0,0],[Math.cos(a)*.17,Math.sin(a)*.17,0],.02,abu,setir));
 pasang(new T.CylinderGeometry(.058,.065,.045,28),kulitSetir,0,0,0,setir).rotation.x=Math.PI/2;pasang(new T.TorusGeometry(.03,.006,8,24),m(0x38d17a),0,0,-.026,setir);
 // tangan dengan jari yang melingkari setir
 const kulit=0xa86f45,tangan=[-1,1].map(a=>{const h=new T.Group();h.position.set(a*.17,.062,0);h.rotation.z=a*-.35;setir.add(h);
  pasang(new T.SphereGeometry(.042,16,12),m(kulit),0,-.012,-.028,h).scale.set(.85,1.2,.65);
  [-.033,-.011,.011,.033].forEach(y=>{batang([-a*.012,y,-.045],[a*.036,y,-.012],.0105,kulit,h);batang([a*.036,y,-.012],[a*.018,y,.028],.0095,kulit,h);bola(.0105,kulit,a*.036,y,-.012,h);});
  batang([-a*.015,.025,-.038],[-a*.045,.062,-.015],.012,kulit,h);return h;});
 const unit=(a,b,w)=>pasang(new T.CylinderGeometry(a,b,1,12),m(w),0,0,0,g);
 const lengan={induk:g,tangan,bahu:[-1,1].map(a=>new T.Vector3(-.35+a*.34,.74,-.04)),atas:[0,1].map(()=>unit(.055,.07,0x1f7a43)),bawah:[0,1].map(()=>unit(.028,.048,kulit))};gerakLengan(lengan);
 // hiasan dashboard: lis, ventilasi, tudung speedometer, tuas gigi, jok
 batang([-.85,1.085,.53],[.85,1.085,.53],.008,0x38a866,g);
 [-.72,.42,.72].forEach(x=>{pasang(new T.TorusGeometry(.055,.009,8,28),m(0xaeb4ba),x,1.14,.53,g);[-.02,0,.02].forEach(y=>kotak(.085,.006,.006,0x0b0c0e,x,1.14+y,.53,g));});
 const tudung=pasang(new T.CylinderGeometry(.19,.19,.1,28,1,true,-Math.PI/2,Math.PI),new T.MeshLambertMaterial({color:hitam,side:T.DoubleSide}),-.35,1.21,.57,g);tudung.rotation.x=-Math.PI/2;tudung.scale.z=.55;
 batang([.05,.85,.35],[.05,1.02,.42],.014,0xaeb4ba,g);bola(.04,hitam,.05,1.035,.425,g);
 kotak(.42,.6,.14,0x3b332b,.4,.82,-.45,g);kotak(.22,.16,.1,0x3b332b,.4,1.22,-.45,g);
 kabin={g,hood,setir,speed,lengan};}
// pohon
 const gB=new T.CylinderGeometry(.16,.24,2,7),gD=new T.SphereGeometry(1,9,7),mB=m(0x6b4a2b),mD=[m(0x2f7d3a),m(0x3f9142),m(0x25682f)];
 const pohon=(x,z,i)=>{const s=.85+(i%4)*.12;pasang(gB,mB,x,s,z).scale.setScalar(s);[[0,2.6,1.25],[.5,3.3,.9]].forEach(([a,y,r])=>{const o=pasang(gD,mD[i%3],x+a*s,y*s,z);o.scale.setScalar(r*s);o.castShadow=false;daun.push(o);});halang.push([x-.25,x+.25,z-.25,z+.25]);};
 let n=0;for(let z=13;z<50;z+=4.5)[-5,5,-10,10,-17,17].forEach((x,j)=>{pohon(x+(j>1?(n%3)-1:0),z+(j>1?n%2*1.6:0),n++);});
 for(let z=12;z<=82;z+=5)[-23,23].forEach(x=>pohon(x,z,n++));
 for(let x=-44;x<=44;x+=6)pohon(x,97+(n%3),n++);
 [-36,-30,30,36].forEach(x=>[60,72,84].forEach(z=>pohon(x,z,n++)));
 // gedung: fasad digambar sesuai foto (satuan piksel foto, 1 px = 5 cm)
 const f=document.createElement('canvas');f.width=1754;f.height=640;const g=f.getContext('2d');g.scale(2,2);g.translate(-18,-15);
 const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const lancip=(c,x,y,w,h)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w*.6);g.quadraticCurveTo(x,y+w*.2,x+w/2,y);g.quadraticCurveTo(x+w,y+w*.2,x+w,y+w*.6);g.lineTo(x+w,y+h);g.fill();};
 const jendela=(x,y)=>{R('#fff',x-17,y-13,34,26);R('#33414e',x-15,y-11,30,22);R('#fff',x-6,y-11,2,22);R('#fff',x+4,y-11,2,22);R('#fff',x-15,y-3,30,2);};
 R('#dfe3e8',18,15,877,317);R('#3f7d3a',18,50,877,8);
 [[323,43],[525,43],[136,5],[760,5]].forEach(([x,w])=>R('#7db32b',x,58,w,274));
 [50,109,175,232,291,605,662,720,792,855].forEach(x=>{R('#f4f5f7',x-25,62,50,270);lancip('#b9c0c9',x-23,86,46,56);lancip('#e9ecef',x-18,93,36,48);[121,175,230,297].forEach(y=>jendela(x,y));});
 [346,546].forEach(x=>[122,177,231,300].forEach(y=>jendela(x,y)));
 R('#f4f5f7',366,15,159,317);lancip('#aeb6c0',382,56,124,190);lancip('#dde1e6',391,66,106,180);
 [415,475].forEach(x=>[122,178,232].forEach(y=>jendela(x,y)));
 g.fillStyle='#1f8a78';for(let i=0;i<8;i++){g.save();g.translate(445,94);g.rotate(i*Math.PI/4);g.fillRect(-11,-11,22,22);g.restore();}g.fillStyle='#dff3ee';g.beginPath();g.arc(445,94,8,0,7);g.fill();
 R('#f4f5f7',392,221,106,23);g.fillStyle='#14502f';g.font='700 25px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('UNUSIA',445,233);
 R('#2b2f33',392,259,106,73);[405,430,458,483].forEach(x=>R('#54606a',x-8,275,15,57));
 const S=.05,depan=80,fasad=(x0,y0,x1,y1,z)=>{const c=document.createElement('canvas');c.width=(x1-x0)*2;c.height=(y1-y0)*2;c.getContext('2d').drawImage(f,(x0-18)*2,(y0-15)*2,c.width,c.height,0,0,c.width,c.height);
  const t=new T.CanvasTexture(c);t.anisotropy=8;const o=pasang(new T.PlaneGeometry((x1-x0)*S,(y1-y0)*S),new T.MeshBasicMaterial({map:t}),(445-(x0+x1)/2)*S,(332-(y0+y1)/2)*S,z);o.rotation.y=Math.PI;o.castShadow=false;};
 // dilihat dari depan (menghadap +z) kiri foto berada di x positif
 const blok=(x0,x1,y0,d,z)=>kotak((x1-x0)*S,(332-y0)*S,d,0xd5d9de,(445-(x0+x1)/2)*S,(332-y0)*S/2,z+d/2);
 blok(18,895,50,8,depan);blok(366,525,15,1,depan-.8);
 fasad(18,50,895,332,depan-.06);fasad(366,15,525,332,depan-.86);
 // pilar antar jendela, kanopi dan palem
 [22,80,142,204,262,321,570,633,691,756,824,890].forEach(px=>kotak(.35,13.5,.35,0xf4f5f7,(445-px)*S,6.75,depan-.2));
 kotak(7,.35,3,0xf4f5f7,0,3.7,depan-2.3);[-3.2,3.2].forEach(x=>{kotak(.35,3.6,.35,0xf4f5f7,x,1.8,depan-3.5);halang.push([x-.2,x+.2,depan-3.7,depan-3.3]);});
 [-4.6,4.6].forEach(x=>{batang([x,0,depan-3],[x,3.6,depan-3],.15,0x6b4a2b);for(let i=0;i<7;i++){const a=i*.9;batang([x,3.6,depan-3],[x+Math.cos(a)*1.5,3.3,depan-3+Math.sin(a)*1.5],.09,0x2f7d3a);}halang.push([x-.2,x+.2,depan-3.2,depan-2.8]);});
 halang.push([-22.2,22.2,depan-.9,depan+8]);
}
function bangun(){
 sc=new T.Scene();sc.background=new T.Color(0xdde8ee);sc.fog=new T.Fog(0xdde8ee,35,190);
 sc.add(new T.HemisphereLight(0xffffff,0x6b6455,.45));const s=new T.DirectionalLight(0xfff6e5,.6);s.position.set(4,10,6);s.castShadow=true;s.shadow.mapSize.set(1024,1024);Object.assign(s.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sc.add(s);
 cam=new T.PerspectiveCamera(65,1,.05,260);
 kampus();
 kotak(40,.1,40,0x6f6654,0,-.05,0).material=tekstur('#6f6654',30);kotak(4.9,.02,6.2,0x8d8478,0,.01,-3).material=tekstur('#8d8478',6);kotak(3.2,.03,12,0xbdb6a8,5.6,.015,0);
 // 450 kerikil digambar sebagai 3 InstancedMesh (1 per warna)
 {const geo=new T.SphereGeometry(1,10,8),o=new T.Object3D();[0x9a9286,0x6e675c,0xb3ab9d].forEach(c=>{const k=new T.InstancedMesh(geo,m(c),150);k.receiveShadow=true;for(let i=0;i<150;i++){o.position.set((Math.random()-.5)*1.2,.02,2-Math.random()*8);o.scale.setScalar(.02+Math.random()*.02);o.updateMatrix();k.setMatrixAt(i,o.matrix);}k.frustumCulled=false;sc.add(k);});}
 // rangka terowongan: pipa PVC dan bambu
 [0,-2,-4,-6].forEach(z=>{const c=z===0||z===-6?PVC:BAMBU;[-2.5,2.5].forEach(x=>batang([x,0,z],[x,1.9,z],.035,c));
  for(let i=0;i<10;i++){const a=lengkung(i*Math.PI/10),b=lengkung((i+1)*Math.PI/10);batang([a[0],a[1],z],[b[0],b[1],z],.035,c);}});
 for(let i=0;i<=10;i++){const p=lengkung(i*Math.PI/10);batang([p[0],p[1],0],[p[0],p[1],-6],.025,i%5?BAMBU:PVC);
  if(i<10){const q=lengkung((i+1)*Math.PI/10),o=pasang(new T.PlaneGeometry(Math.hypot(q[0]-p[0],q[1]-p[1]),6),m(0xf4fbff,plastik),(p[0]+q[0])/2,(p[1]+q[1])/2,-3);o.rotation.order='ZXY';o.rotation.set(-Math.PI/2,0,Math.atan2(q[1]-p[1],q[0]-p[0]));}}
 [-2.5,2.5].forEach(x=>{kotak(.01,1.9,6,0xeaf2ee,x,.95,-3,0,plastik);batang([x,.05,0],[x,.05,-6],.03,PVC);});
 const bentuk=new T.Shape();bentuk.moveTo(-2.5,1.9);for(let i=1;i<=20;i++)bentuk.lineTo(...lengkung(i*Math.PI/20));
 [0,-6].forEach(z=>pasang(new T.ShapeGeometry(bentuk),m(0xf4fbff,plastik),0,0,z));kotak(5,1.9,.01,0xeaf2ee,0,.95,-6,0,plastik);
 [-1.55,1.55].forEach(x=>kotak(1.9,1.9,.01,0xdfe8e4,x,.95,0,0,plastik));
 [-.6,.6].forEach(x=>{batang([x,0,0],[x,3.35,0],.035,PVC);});batang([-2.5,1.9,0],[2.5,1.9,0],.035,PVC);batang([-2.5,1.8,.04],[-.6,1.8,.04],.03,BAMBU);batang([.6,1.8,.04],[2.5,1.8,.04],.03,BAMBU);
 // papan nama
 {const c=document.createElement('canvas');c.width=1024;c.height=352;const g=c.getContext('2d');
 const kotakBulat=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
 const lukis=()=>{g.fillStyle='#8a5a2b';g.fillRect(0,0,1024,352);
  const w=g.createLinearGradient(0,20,0,332);w.addColorStop(0,'#17804a');w.addColorStop(1,'#083d22');kotakBulat(22,22,980,308,26);g.fillStyle=w;g.fill();
  g.lineWidth=8;g.strokeStyle='#f2c94c';kotakBulat(40,40,944,272,18);g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.45)';g.shadowOffsetY=6;
  g.fillStyle='#ffd85a';g.font='900 150px Georgia,serif';g.fillText('UNUSIA',512,138,880);
  g.fillStyle='#fff';g.font='700 66px system-ui,Arial,sans-serif';g.fillText('SMART GREEN HOUSE',512,256,880);
  g.shadowColor='transparent';g.fillStyle='#8ee07a';[95,929].forEach((x,i)=>{g.beginPath();g.ellipse(x,138,46,22,i?.7:-.7,0,7);g.fill();});};
 lukis();const t=new T.CanvasTexture(c);t.anisotropy=8;
 [-1,1].forEach(x=>batang([x,3.1,.08],[x,3.6,.08],.045,0x6b4420));
 kotak(3.16,1.1,.08,0x6b4420,0,4.05,.08);
 pasang(new T.PlaneGeometry(3.08,1.06),new T.MeshBasicMaterial({map:t}),0,4.05,.125).castShadow=false;}
 // pintu
 pintu=new T.Group();pintu.position.set(.6,0,.04);sc.add(pintu);
 [[-1.18,0],[-.02,0]].forEach(([x])=>batang([x,.05,0],[x,1.85,0],.028,PVC,pintu));[.05,.95,1.85].forEach(y=>batang([-1.18,y,0],[-.02,y,0],.028,PVC,pintu));
 kotak(1.16,1.8,.01,0xdfe8e4,-.6,.95,0,pintu,plastik);kotak(.05,.14,.06,0x333333,-1.08,.95,.03,pintu);
 aksi(pintu,()=>buka?'Tutup pintu':'Buka pintu',()=>{buka=!buka;suaraPintu(buka);});
 // rak NFT kiri
 [-2.1,-1.75,-1.4,-1.05,-.75].forEach((x,i)=>{const y=.95-i*.02;batang([x,y,-.35],[x,y,-5.6],.075,PVC);let b=0;for(let z=-.6;z>-5.5;z-=.55,b++){const S=buatSlot(x,y+.07,z);if((i+b)%4===0)S.taruh(Object.keys(JENIS)[i%4],(i+b)%8?.55:1);}
  for(let j=0;j<5;j++){const d=bola(.025,0x2aa8e8,x+.08,y-.04,0);d.userData={j};air.push(d);}});
 [-.35,-2,-3.8,-5.6].forEach(z=>{[-2.25,-.68].forEach(x=>batang([x,0,z],[x,.88,z],.03,BAMBU));batang([-2.25,.84,z],[-.68,.84,z],.03,BAMBU);});
 // alat asli dari simulasi (box ESP32 + hidroponik), disalin apa adanya
 const G=new T.Group();G.scale.setScalar(.024);G.rotation.y=-Math.PI/2;G.position.set(1.5,1.27,-4.5);sc.add(G);grupG=G;
 const orangAsli=petani.map(o=>o.p),ikat=(a,b)=>a.children.forEach((c,i)=>{const d=b.children[i];if(orangAsli.includes(c)){d.visible=false;return;}pasangan.push([c,d]);ikat(c,d);});
 const salin=[box,hidro,rangka].map(o=>{const c=o.clone(true);c.visible=true;ikat(o,c);G.add(c);return c;});salinan=salin;
 aksi(salin[0].children[box.children.indexOf(engsel)],()=>'Buka/tutup pintu box',togglePintu);
 salin[0].traverse(o=>{if(o.userData.k==='saklar')aksi(o,()=>nyala?'Matikan alat':'Nyalakan alat',toggleSaklar);});
 const sentuh=(w,h,d,x,y,z,label,fn)=>aksi(pasang(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}),x,y,z,G),label,fn);
 sentuh(16,16,14,25,-46,11,()=>sim.pompa?'Matikan pompa air':'Nyalakan pompa air',pompa);
 botol.forEach((b,i)=>sentuh(10,20,10,[-24,-12,0][i],-44,22,()=>'Dosing '+b.nama,()=>takar(i)));
// lingkungan: rumah, pohon pisang, toren, tanaman pot
 [-1,-5.5].forEach(z=>{kotak(2.5,3,4,0xf1f0ec,-5.9,1.5,z);const r=pasang(new T.ConeGeometry(2.7,1.2,4),m(0x555b62),-5.9,3.6,z);r.rotation.y=Math.PI/4;kotak(.05,1.9,.9,0x2b3a42,-4.63,.95,z);});
 for(let i=0;i<9;i++){const x=-3.3-(i%2)*.4,z=2-i*.7;kotak(.3,.3,.3,0x25272a,x,.15,z);bola(.3,0x3c8a3a,x,.55,z).scale.y=.8;}
 [[4.3,-3],[-2,-9],[2.5,-9.5],[6.5,-7]].forEach(([x,z])=>{batang([x,0,z],[x,2.4,z],.11,0x7a8f46);for(let i=0;i<7;i++){const d=bola(.5,0x55a043,x+Math.cos(i*.9)*.65,2.5+i%3*.2,z+Math.sin(i*.9)*.65);d.scale.set(1.3,.12,.5);d.rotation.y=-i*.9;}});
 pasang(new T.CylinderGeometry(.5,.5,1,18),m(0x1c1e20),5,3,-8);batang([5,0,-8],[5,2.5,-8],.08,0x888888);kotak(14,1.6,.2,0x7d8285,1,.8,-11);
 buatOrang();buatMeja();}
function buatOrang(){const o=orangTani=new T.Group();sc.add(o);const sendi=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
 const tulang=(p,r1,r2,l,c)=>{pasang(new T.CylinderGeometry(r1,r2,l,14),m(c),0,-l/2,0,p);bola(r1,c,0,0,0,p);bola(r2,c,0,-l,0,p);};
 const KULIT=0xc68a5e,KAIN=0x2e7d4f,CELANA=0x2f4052;o.pinggul=sendi(o,0,.88,0);
 o.kaki=[-.1,.1].map(x=>{const paha=sendi(o.pinggul,x,0,0);tulang(paha,.085,.065,.42,CELANA);const lutut=sendi(paha,0,-.42,0);tulang(lutut,.065,.05,.4,CELANA);kotak(.11,.08,.24,0x222222,0,-.42,.05,lutut);return{paha,lutut};});
 const badan=o.badan=sendi(o.pinggul,0,0,0);pasang(new T.CylinderGeometry(.19,.14,.52,18),m(KAIN),0,.27,0,badan).scale.z=.7;bola(.19,KAIN,0,.52,0,badan).scale.set(1,.5,.7);
 o.lengan=[-.24,.24].map(x=>{const bahu=sendi(badan,x,.5,0);tulang(bahu,.065,.045,.28,KAIN);const siku=sendi(bahu,0,-.28,0);tulang(siku,.045,.032,.26,KULIT);bola(.045,KULIT,0,-.3,0,siku);return{bahu,siku};});
 const k=o.kepala=sendi(badan,0,.72,0);bola(.14,KULIT,0,0,0,k);bola(.028,KULIT,0,-.015,.14,k);
 o.mata=[-.05,.05].map(x=>{const e=sendi(k,x,.025,.122);bola(.028,0xffffff,0,0,0,e);bola(.014,0x1a1008,0,0,.023,e);kotak(.06,.012,.02,0x2a1a10,x,.072,.128,k);return e;});
 kotak(.07,.014,.01,0x8a3b32,0,-.065,.125,k);pasang(new T.ConeGeometry(.3,.15,24),m(0xd9b45a),0,.17,0,k);}
function suaraLangkah(kerikil,cepat){if(!sfx)return;if(!desis){desis=sfx.createBuffer(1,sfx.sampleRate*.16,sfx.sampleRate);const d=desis.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.min(1,i/d.length*7)*Math.pow(1-i/d.length,3);}
 const src=sfx.createBufferSource(),f=sfx.createBiquadFilter(),v=sfx.createGain();src.buffer=desis;src.playbackRate.value=(cepat?1.35:.85)+Math.random()*(cepat?.2:.3);f.type='lowpass';f.frequency.value=cepat?(kerikil?1500:950):(kerikil?750:380);v.gain.value=cepat?.24:.14;
 // lari: tambah dentum rendah hentakan kaki
 if(cepat){const t=sfx.currentTime,o=sfx.createOscillator(),g=sfx.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(48,t+.09);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.22,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(sfx.destination);o.start(t);o.stop(t+.13);}src.connect(f);f.connect(v);v.connect(sfx.destination);src.start();}
function suaraMulai(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=sfx||(sfx=new A());c.resume();const t=c.currentTime,out=c.createDynamicsCompressor();out.connect(c.destination);
 const nada=(f,mulaiPada,lama,jenis,vol,akhir)=>{const o=c.createOscillator(),g=c.createGain(),w=t+mulaiPada;o.type=jenis;o.frequency.setValueAtTime(f,w);if(akhir)o.frequency.exponentialRampToValueAtTime(akhir,w+lama);g.gain.setValueAtTime(.001,w);g.gain.exponentialRampToValueAtTime(vol,w+.02);g.gain.exponentialRampToValueAtTime(.001,w+lama);o.connect(g);g.connect(out);o.start(w);o.stop(w+lama+.05);};
 nada(55,0,.9,'sawtooth',.18,440);[0,.3,.6,.9,1.05].forEach(w=>nada(150,w,.25,'sine',.6,40));
 [293.7,349.2,440,587.3,523.3,440,587.3,698.5].forEach((f,i)=>nada(f,.9+i*.14,.22,'square',.07));
 [73.4,146.8,220,293.7,370,440].forEach(f=>{nada(f,2.05,1.8,'sawtooth',.06);nada(f*1.006,2.05,1.8,'triangle',.08);});}
const pompa=()=>{sim.pompa=!sim.pompa;klikSaklar();pesan('Pompa air '+(sim.pompa?'menyala':'mati'));};
const takar=i=>{if(!nyala)return pesan('Nyalakan alat dulu (saklar box atau tombol O)');dosis(i);pesan('Dosing '+botol[i].nama);};
const halang=[[-2.4,-1.1,.78,1.52],[1.1,2.4,.78,1.52],[-2.4,-.66,-5.65,-.3],[.64,2.3,-4.95,-.95],[-2.55,-2.45,-6,0],[2.45,2.55,-6,0],[-2.5,2.5,-6.1,-5.95],[-2.5,-.6,-.05,.05],[.6,2.5,-.05,.05],[-9,-4.6,-8,1.5]];
const kena=(x,z)=>(sudut<1.6?halang.concat([[-.6,.6,-.04,.1]]):halang).some(([a,b,c,d])=>x>a-.22&&x<b+.22&&z>c-.22&&z<d+.22)||mobil.some(m=>titikMobil(m).some(([a,b])=>Math.hypot(x-a,z-b)<1.05));
const ray=new T.Raycaster();let sasaran=null;
function cari(){const mata=new T.Vector3(pos.x,1.6,pos.z),arah=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));ray.set(mata,arah);ray.far=2.8;
 const h=ray.intersectObjects(bisa,true)[0];let o=h&&h.object;while(o&&!o.userData.a)o=o.parent;return o?o.userData.a:null;}
let zoomOn=false,zoomK=1,cubit=null,langkah=0,desis,fokus=null,akhir=null,zf=0,salinan,grupG;
const pakai=()=>{if(mulai)ketukBenda(innerWidth/2,innerHeight/2);};
function loop(t){if(!aktif)return;requestAnimationFrame(loop);const dt=Math.max(0,Math.min(.05,(t-lalu)/1000||0));lalu=t;waktu+=dt;sisaPesan-=dt;
 let maju=(tombol.KeyW||tombol.ArrowUp?1:0)-(tombol.KeyS||tombol.ArrowDown?1:0)-joy.y,sam=(tombol.KeyD||tombol.ArrowRight?1:0)-(tombol.KeyA||tombol.ArrowLeft?1:0)+joy.x;
 const pj=Math.max(1,Math.hypot(maju,sam)),v=(lari||tombol.ShiftLeft||tombol.ShiftRight?6:3.2)*set.jalan*dt/pj,jalan=mulai&&!naik&&(maju||sam);
 if(jalan&&fokus)tutupInfo();
 if(jalan){const dx=(-Math.sin(yaw)*maju+Math.cos(yaw)*sam)*v,dz=(-Math.cos(yaw)*maju-Math.sin(yaw)*sam)*v;if(!kena(pos.x+dx,pos.z))pos.x=Math.max(pos.z>9?-24:-8,Math.min(pos.z>9?24:8,pos.x+dx));if(!kena(pos.x,pos.z+dz))pos.z=Math.max(Math.abs(pos.x)>8?9.05:-10,Math.min(84,pos.z+dz));}
 sudut=Math.max(0,Math.min(2.4,sudut+(buka?2.5:-2.5)*dt));pintu.rotation.y=sudut;
 const o=orangTani,k=Math.min(1,dt*8);gaya+=((jalan?(lari||tombol.ShiftLeft||tombol.ShiftRight?1.35:1)*Math.min(1,v*pj/dt/3.2):0)-gaya)*k;fase+=dt*(lari||tombol.ShiftLeft||tombol.ShiftRight?14:9.5)*Math.min(1,gaya);
 if(jalan){const tuju=yaw+Math.atan2(sam,-maju);hadap+=Math.atan2(Math.sin(tuju-hadap),Math.cos(tuju-hadap))*k;}
 o.visible=!mulai||orang===3;aman(()=>gerakBadan(dt));o.position.set(mulai?pos.x:.25,tinggi,mulai?pos.z:1.6);o.rotation.y=mulai?hadap:-.25;
 o.pinggul.position.y=.88+Math.abs(Math.cos(fase))*.05*gaya+Math.sin(waktu*2)*.004;
 o.kaki.forEach((l,i)=>{const f=fase+i*Math.PI;l.paha.rotation.x=-Math.sin(f)*.6*gaya;l.lutut.rotation.x=Math.max(0,Math.cos(f))*1.1*gaya;});
 o.lengan.forEach((l,i)=>{const f=fase+i*Math.PI;l.bahu.rotation.set(Math.sin(f)*.55*gaya,0,i?.07:-.07);l.siku.rotation.x=-.15-(.5-.5*Math.sin(f))*.6*gaya;});
 if(bawa)o.lengan.forEach((l,i)=>{l.bahu.rotation.set(-.5,0,i?-.22:.22);l.siku.rotation.x=-1.1;});
 o.badan.rotation.set(.09*gaya,Math.sin(fase)*.09*gaya,0);aman(()=>pose(o));o.kepala.rotation.y=-Math.sin(fase)*.07*gaya+Math.sin(waktu*.7)*.15*(1-gaya);
 o.mata.forEach(e=>e.scale.y=waktu%3.5<.12?.1:1);
 cam.aspect=innerWidth/innerHeight;cam.fov=((cam.aspect<.8?80:65)+set.fov-65)/zoomK;cam.updateProjectionMatrix();cam.rotation.set(pitch,yaw,0,'YXZ');
 if(!mulai){cam.position.set(0,1.75,cam.aspect<.8?7:4.8);cam.rotation.set(0,0,0);}
 else{cam.position.set(pos.x,1.6+tinggi-.6*jk+(jalan&&orang===1?Math.abs(Math.cos(fase))*.035:0),pos.z);if(orang===3){cam.translateZ(2.2);cam.position.y=Math.max(.4,cam.position.y+.25);}}
 if(naik)setirMobil(dt,maju,sam);
 $('gMobil').hidden=!mulai||!(naik||mobilDekat());$('gMobil').textContent=naik?'Turun (F)':(mobilDekat()||{}).motor?'Naik motor (F)':'Naik mobil (F)';
 sim.suhu=28+Math.sin(sim.t/20);aturKabel();animasiLampu();animasiLcd(dt);animasiPzem(dt);animasiHidro(dt);
 pasangan.forEach(([a,b])=>{b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.scale.copy(a.scale);b.visible=a.visible;if(a.isMesh){b.geometry=a.geometry;b.material=a.material;}});
 const sehat=nyala&&sim.pompa&&sim.ph>=sim.phMin&&sim.ph<=sim.phMax&&sim.tds>=sim.tdsMin&&sim.tds<=sim.tdsMax;
 slot.forEach(S=>{const x=S.isi;if(x){x.s=Math.min(1,x.s+dt*(sehat?.015:.004));x.mesh.scale.setScalar(.3+.9*x.s);}});
 const tip=sisaPesan>0?teksPesan:'';$('gTip').hidden=!tip;$('gTip').textContent=tip;
  proses=Math.min(1,Math.max(0,proses+(btnPintu.getAttribute('aria-pressed')==='true'?dt:-dt)/1.3));const kunci=Math.min(1,proses/.25),u=Math.max(0,(proses-.25)/.75);
 inti.rotation.z=lidah.rotation.z=-kunci*Math.PI/2;engsel.rotation.y=u*u*(3-2*u)*2.1;
 zf+=((zoomOn?1:0)-zf)*Math.min(1,dt*6);if(zf>.002&&akhir){cam.position.lerp(akhir.pos,zf);cam.quaternion.slerp(akhir.q,zf);if(zf>.3)orangTani.visible=false;}
 if(genggam){genggam.visible=mulai&&!zoomOn&&!naik;genggam.tangan.visible=orang===1;if(orang===3){o.updateMatrixWorld();genggam.position.copy(o.localToWorld(new T.Vector3(0,1.13,.42)));genggam.rotation.set(0,o.rotation.y,0);}else{cam.updateMatrixWorld();genggam.position.copy(cam.localToWorld(new T.Vector3(0,-.34,-.65)));genggam.rotation.set(0,yaw,0);}}
 const injak=Math.floor(fase/Math.PI);if(injak!==langkah){langkah=injak;if(mulai&&!naik&&gaya>.3)suaraLangkah(pos.z<0&&pos.z>-6&&Math.abs(pos.x)<2.5,lari||tombol.ShiftLeft||tombol.ShiftRight);}
 aman(()=>hemat(dt));if(window.tiapFrame)aman(()=>window.tiapFrame(dt));renderer.render(sc,cam);}
const elPenuh=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function penuh(){const d=document.documentElement,minta=d.requestFullscreen||d.webkitRequestFullscreen;
 if(!minta)return pesan('Browser ini tidak mendukung layar penuh, putar HP secara manual');
 try{await minta.call(d);}catch(e){return pesan('Layar penuh diblokir, buka file langsung di browser');}
 try{await screen.orientation.lock('landscape');}catch(e){pesan('Putar HP ke posisi mendatar');}}
function tutupPenuh(){try{screen.orientation.unlock();}catch(e){}if(elPenuh())(document.exitFullscreen||document.webkitExitFullscreen).call(document);}
['fullscreenchange','webkitfullscreenchange'].forEach(t=>document.addEventListener(t,()=>{$('gPenuh').classList.toggle('on',!!elPenuh());setTimeout(resize,200);}));
function tampil(){['gStat','gBidik','gHp'].forEach(i=>$(i).hidden=!mulai);$('gKeys').hidden=hp;['gJoy','gAksi','gLari'].forEach(i=>$(i).hidden=!hp||!mulai);$('gKam').hidden=!mulai;['gAksi','gLari','gHp','gBidik'].forEach(i=>{if(naik)$(i).hidden=true;});if(!mulai)$('gMobil').hidden=true;$('gGas').hidden=$('gMundur').hidden=$('gKendali').hidden=!naik;$('gPKiri').hidden=$('gPKanan').hidden=!naik||!!modeKendali;$('gRem').hidden=!naik||!modeKendali;if(naik)$('gJoy').hidden=!modeKendali;$('game').classList.toggle('analog',!!naik&&!!modeKendali);$('game').classList.toggle('naik',!!naik);$('gGas').textContent=modeKendali?'MAJU':'▲';$('gMundur').textContent=modeKendali?'MUNDUR':'▼';$('gKendali').textContent=modeKendali?'Kontrol: Analog':'Kontrol: Tombol';if(naik)$('gKeys').hidden=true;$('gKam').style.bottom=naik?'200px':'';$('gMobil').style.bottom=naik?'auto':'';$('gMobil').style.top=naik?'12px':'';$('gMulai').hidden=mulai;['gLompat','gJongkok'].forEach(i=>{if($(i))$(i).hidden=!mulai||!!naik;});['gKlakson','gLampuM'].forEach(i=>{if($(i))$(i).hidden=!naik;});}
function masuk(){if(detail)$('dalam').click();tutupKartu();aktifLama=sim.aktif;sim.aktif=true;if(!sc){bangun();pos={x:0,z:3.2};siapkanTambahan();}aktif=window.gameAktif=true;mulai=false;ui.hidden=false;document.body.classList.add('main-game');tampil();lalu=performance.now();requestAnimationFrame(loop);}
function keluar(){turun();tutupHp();zoomK=1;cubit=null;tutupInfo();zf=0;tutupPenuh();sim.aktif=aktifLama;hentikanDosis();if(sfx)sfx.suspend();aktif=window.gameAktif=false;ui.hidden=true;document.body.classList.remove('main-game');for(const k in tombol)tombol[k]=false;joy.x=joy.y=0;if(document.pointerLockElement)document.exitPointerLock();resize();}
function kamera(){if(!naik)return orang=orang===1?3:1;modeKam=(modeKam+1)%3;if(naik.motor&&modeKam===1)modeKam=2;kamP=null;dalamMobil(modeKam===1);pitch=0;yaw=naik.h+Math.PI;pesan(namaKam[modeKam]);}

// ---- fitur tambahan: lompat, jongkok, kamera, klakson, lampu, motor ----
const aman=f=>{try{f();}catch(e){tampilError(e.message);}};
const tampilError=t=>{let d=$("gErr");if(!d){d=document.createElement("div");d.id="gErr";d.style.cssText="position:fixed;left:8px;right:8px;top:40%;background:#b3261e;color:#fff;padding:8px;font-size:12px;z-index:9999;pointer-events:none";document.body.appendChild(d);}d.textContent="Error: "+t;};
addEventListener("error",e=>tampilError(e.message+" ("+e.lineno+")"));
let tinggi=0,vy=0,jk=0,jongkok=false,kamP=null,kamL=null,kejar=false,yawK=0,sorot,lampuOn=false,bingkai=0,lambat=16;
const nadaLoncat=(a,b,lama,vol)=>{if(!sfx)return;sfx.resume();const t=sfx.currentTime,o=sfx.createOscillator(),g=sfx.createGain();o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+lama);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+lama);o.connect(g);g.connect(sfx.destination);o.start(t);o.stop(t+lama);};
const lompat=()=>{if(mulai&&!naik&&!tinggi&&!jongkok){vy=4.2;nadaLoncat(230,620,.2,.22);}};
const aturJongkok=v=>{jongkok=v;$('gJongkok').classList.toggle('on',v);};
function gerakBadan(dt){
 if(vy||tinggi){vy-=12*dt;tinggi+=vy*dt;if(tinggi<=0){tinggi=0;vy=0;nadaLoncat(130,45,.14,.35);}}
 jk+=((jongkok?1:0)-jk)*Math.min(1,dt*10);
}
function pose(o){o.pinggul.position.y-=.33*jk;o.kaki.forEach(l=>{l.paha.rotation.x-=1.1*jk+(tinggi?.4:0);l.lutut.rotation.x+=1.9*jk+(tinggi?.7:0);});o.badan.rotation.x+=.35*jk;}
// kamera mengorbit kendaraan dengan pegas: tidak pernah melompat atau menembus kendaraan
let geserK=0,sdt=0,vs=0;
function kamIkut(m,p,dt){
 if(!kamP){kamP=true;sdt=m.h+Math.PI;vs=0;geserK=0;yawK=yaw;kamL=new T.Vector3(p.x,.8,p.z);}
 geserK+=Math.atan2(Math.sin(yaw-yawK),Math.cos(yaw-yawK));yawK=yaw;
 const beda=m.h+Math.PI-sdt,w=set.belok;
 vs+=(w*w*Math.atan2(Math.sin(beda),Math.cos(beda))-2*w*vs)*dt;sdt+=vs*dt;
 kamL.lerp(new T.Vector3(p.x,.8,p.z),1-Math.exp(-7*dt));
 cam.position.set(kamL.x+Math.sin(sdt+geserK)*set.jarak,Math.max(2.2,4.6-pitch*3),kamL.z+Math.cos(sdt+geserK)*set.jarak);cam.lookAt(kamL);
}
let klaksonSampai=0;
function klakson(){if(!naik||!sfx)return;sfx.resume();const t=sfx.currentTime;if(t<klaksonSampai)return;
 // motor: "tin tin" pendek; mobil: satu nada panjang
 const jeda=naik.motor?[[0,.09],[.17,.11]]:[[0,.5]],nada=naik.motor?[1150,1450]:[410,515];klaksonSampai=t+(naik.motor?.45:.52);
 const lp=sfx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=naik.motor?6000:2200;lp.connect(sfx.destination);
 jeda.forEach(([mulaiT,lama])=>nada.forEach(f=>{const o=sfx.createOscillator(),g=sfx.createGain(),w=t+mulaiT;o.type=naik.motor?'square':'sawtooth';o.frequency.value=f;g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(.11,w+.015);g.gain.setValueAtTime(.11,w+lama-.03);g.gain.linearRampToValueAtTime(0,w+lama);o.connect(g);g.connect(lp);o.start(w);o.stop(w+lama+.02);}));}
function lampu_(){if(!naik)return;naik.nyala=!naik.nyala;
 if(!naik.sinar){naik.sinar=new T.Group();(naik.motor?[0]:[-.6,.6]).forEach(x=>pasang(new T.SphereGeometry(.17,10,8),new T.MeshBasicMaterial({color:0xfffbe0}),x,naik.motor?.95:.74,naik.motor?.85:2.03,naik.sinar));naik.g.add(naik.sinar);}
 naik.sinar.visible=naik.nyala;klikSaklar();pesan('Lampu '+(naik.nyala?'menyala':'mati'));}
function buatMotor(x,z,warna){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.order='YXZ';sc.add(g);
 const cat=m(warna),HITAM=0x17181a,KROM=0xc9ced4,KULIT=0xc68a5e,BAJU=0x2e7d4f,CELANA=0x2f4052;
 const ban=[-.65,.65].map(b=>{const r=new T.Group();r.rotation.order='YXZ';r.position.set(0,.33,b);g.add(r);pasang(new T.TorusGeometry(.25,.085,10,24),m(HITAM),0,0,0,r).rotation.y=Math.PI/2;kotak(.04,.44,.05,KROM,0,0,0,r);kotak(.04,.05,.44,KROM,0,0,0,r);return r;});
 kotak(.3,.26,.5,warna,0,.66,.12,g);kotak(.26,.16,.5,warna,0,.66,-.42,g);kotak(.28,.1,.66,HITAM,0,.8,-.3,g);kotak(.24,.22,.4,0x555b62,0,.42,0,g);
 [-.65,.65].forEach(b=>kotak(.18,.05,.42,warna,0,.72,b,g));kotak(.26,.22,.16,warna,0,.98,.56,g);bola(.07,0xfff3c4,0,.98,.66,g);
 batang([-.09,.33,.65],[-.09,1.05,.45],.03,KROM,g);batang([.09,.33,.65],[.09,1.05,.45],.03,KROM,g);batang([.14,.35,0],[.14,.33,-.8],.05,KROM,g);
 const setir=new T.Group();setir.position.set(0,1.1,.43);g.add(setir);batang([-.34,0,0],[.34,0,0],.025,KROM,setir);[-.3,.3].forEach(a=>batang([a-.06,0,0],[a+.06,0,0],.04,HITAM,setir));
 const luar=g.children.slice(),supir=new T.Group();supir.visible=false;g.add(supir);
 batang([0,.9,-.3],[0,1.36,-.14],.15,BAJU,supir);bola(.15,BAJU,0,.9,-.3,supir).scale.set(1.1,.8,.9);bola(.17,BAJU,0,1.34,-.15,supir).scale.set(1.3,.7,.85);batang([0,1.4,-.13],[0,1.52,-.1],.055,KULIT,supir);
 [-1,1].forEach(a=>{const paha=[a*.11,.9,-.3],lutut=[a*.2,.86,.14],kaki=[a*.21,.42,.24],bahu=[a*.22,1.34,-.14],siku=[a*.32,1.13,.09],tangan=[a*.3,1.11,.42];
  batang(paha,lutut,.08,CELANA,supir);bola(.08,CELANA,...lutut,supir);batang(lutut,kaki,.06,CELANA,supir);kotak(.11,.08,.23,0x222222,a*.21,.4,.29,supir);
  bola(.075,BAJU,...bahu,supir);batang(bahu,siku,.055,BAJU,supir);bola(.048,BAJU,...siku,supir);batang(siku,tangan,.038,KULIT,supir);bola(.05,KULIT,...tangan,supir);});
 const kepala=new T.Group();kepala.position.set(0,1.63,-.08);supir.add(kepala);bola(.14,KULIT,0,0,0,kepala);bola(.028,KULIT,0,-.015,.14,kepala);
 [-.05,.05].forEach(a=>{bola(.028,0xffffff,a,.025,.122,kepala);bola(.014,0x1a1008,a,.025,.146,kepala);kotak(.06,.012,.02,0x2a1a10,a,.072,.128,kepala);});
 kotak(.07,.014,.01,0x8a3b32,0,-.065,.125,kepala);pasang(new T.ConeGeometry(.3,.15,24),m(0xd9b45a),0,.17,0,kepala);
 mobil.push({g,h:0,v:0,cat,ban,supir,lengan:null,kepala,setirLuar:new T.Group(),stang:setir,luar,motor:true});
}
// motor bebek sporty hitam-biru (tanpa logo dan tulisan merek)
function buatBebek(x,z,h){
 buatMotor(x,z,0x15171a);const v=mobil[mobil.length-1],g=v.g;v.luar.forEach(o=>g.remove(o));v.h=h;g.rotation.y=h;
 const HITAM=0x141518,BIRU=0x1546b8,PERAK=0xd5d9de,KROM=0xbfc5cb,EMAS=0xb8892e;
 const bidang=(titik,lebar,warna,x=0,p=g)=>{const s=new T.Shape();titik.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const q=new T.ExtrudeGeometry(s,{depth:lebar,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2});q.translate(0,0,-lebar/2);q.rotateY(-Math.PI/2);return pasang(q,m(warna,{roughness:.35,metalness:.3}),x,0,0,p);};
 const piring=(r,t,c,x,p)=>{pasang(new T.CylinderGeometry(r,r,t,24),m(c,{metalness:.6,roughness:.35}),x,0,0,p).rotation.z=Math.PI/2;};
 v.ban=[-.65,.68].map((b,i)=>{const w=new T.Group();w.rotation.order='YXZ';w.position.set(0,.33,b);g.add(w);
  pasang(new T.TorusGeometry(.27,.058,12,32),m(HITAM),0,0,0,w).rotation.y=Math.PI/2;pasang(new T.TorusGeometry(.215,.018,8,32),m(0x2b2e33),0,0,0,w).rotation.y=Math.PI/2;
  for(let k=0;k<5;k++){const j=new T.Group();j.rotation.x=k*Math.PI*.4;w.add(j);kotak(.035,.21,.04,0x2b2e33,0,.11,0,j);}
  piring(.05,.14,HITAM,0,w);piring(i?.13:.09,.012,KROM,-.075,w);return w;});
 // spakbor, garpu, kaliper
 bidang([[.34,.55],[.46,.72],[.72,.76],[.98,.6],[.93,.57],[.7,.68],[.48,.64]],.15,HITAM);
 [-.085,.085].forEach(a=>batang([a,.33,.68],[a,.95,.5],.028,HITAM,g));kotak(.05,.09,.07,EMAS,-.11,.33,.55,g);
 // tameng depan dan kepala lampu
 bidang([[.16,.36],[.3,.4],[.55,.82],[.56,1.04],[.42,1],[.26,.68]],.34,HITAM);
 bidang([[.3,.6],[.45,.68],[.55,.95],[.44,.9]],.02,BIRU,-.19);bidang([[.3,.6],[.45,.68],[.55,.95],[.44,.9]],.02,BIRU,.19);
 bidang([[.4,.98],[.66,.98],[.62,1.1],[.48,1.17],[.38,1.1]],.27,HITAM);bidang([[.55,1.0],[.685,1.0],[.66,1.06],[.56,1.05]],.22,PERAK);
 bidang([[.44,1.16],[.56,1.11],[.47,1.27]],.18,0x39424d);
 // badan belakang, jok, behel
 bidang([[.2,.36],[.28,.52],[.02,.74],[-.55,.78],[-1.02,.93],[-.95,.78],[-.5,.6],[-.14,.42]],.26,HITAM);
 [-.145,.145].forEach(a=>{bidang([[.2,.45],[.02,.7],[-.5,.74],[-.82,.84],[-.45,.65],[-.08,.52]],.012,BIRU,a);bidang([[.06,.52],[-.05,.68],[-.3,.69],[-.2,.57]],.016,PERAK,a*1.05);});
 bidang([[.12,.75],[.02,.83],[-.28,.82],[-.7,.89],[-.9,.93],[-.84,.83],[-.5,.77]],.24,0x0c0d0f);
 [-.1,.1].forEach(a=>batang([a,.9,-.82],[a,.96,-1.05],.02,HITAM,g));batang([-.1,.96,-1.05],[.1,.96,-1.05],.02,HITAM,g);kotak(.14,.07,.04,0xc0231a,0,.87,-1.02,g);
 bidang([[-.82,.68],[-.98,.66],[-1.08,.5],[-1.0,.5],[-.94,.6],[-.8,.64]],.13,HITAM);
 // mesin, lengan ayun, sokbreker, knalpot di sisi kanan
 kotak(.24,.22,.34,0x26292e,0,.38,.03,g);piring(.11,.3,0x1c1e22,0,g);g.children[g.children.length-1].position.set(0,.34,-.07);
 [-.1,.1].forEach(a=>{batang([a,.36,-.1],[a,.33,-.65],.03,HITAM,g);batang([a*1.3,.4,-.6],[a*1.3,.76,-.46],.022,KROM,g);for(let k=0;k<6;k++)kotak(.065,.016,.065,HITAM,a*1.3,.46+k*.045,-.577+k*.018,g);});
 batang([-.12,.3,.15],[-.19,.25,-.25],.03,KROM,g);batang([-.19,.25,-.25],[-.2,.45,-.95],.065,KROM,g);batang([-.2,.3,-.45],[-.2,.42,-.82],.072,HITAM,g);
 const setir=new T.Group();setir.position.set(0,1.11,.43);g.add(setir);batang([-.33,0,0],[.33,0,0],.022,HITAM,setir);
 [-1,1].forEach(a=>{batang([a*.24,0,0],[a*.36,0,0],.035,0x222222,setir);batang([a*.2,0,.01],[a*.34,.22,.04],.012,HITAM,setir);bola(.055,HITAM,a*.35,.24,.04,setir).scale.set(1.3,.75,.45);});
 v.stang=setir;v.luar=g.children.filter(o=>o!==v.supir);
}
function siapkanTambahan(){
 buatBebek(-3.2,4.2,Math.PI/2);buatKeranjang(mobil[mobil.length-1]);setTimeout(()=>{pakaiKarakter();pasangSeragam();},0);
 buatMotor(2,13,0x1f4e8c);
 sorot=new T.SpotLight(0xfff3c4,0,28,.5,.5);sc.add(sorot,sorot.target);
}
// dipanggil tiap frame: sorot lampu, hemat bayangan, resolusi otomatis, sembunyikan alat saat jauh
function hemat(dt){
 waktuHari(dt);mobil.forEach(o=>{if(o.stang)o.stang.rotation.y=o===naik?-sudutSetir*.4:0;});
 const dekat=Math.hypot(pos.x,pos.z+3)<16;salinan[0].visible=salinan[1].visible=dekat;
 if(naik){const p=naik.g.position,sn=Math.sin(naik.h),cs=Math.cos(naik.h);sorot.position.set(p.x+sn*2,1,p.z+cs*2);sorot.target.position.set(p.x+sn*10,0,p.z+cs*10);naik.g.rotation.z=naik.motor?sudutSetir*naik.v*.03:0;}
 sorot.intensity=naik&&naik.nyala?3:0;
}
[['gLompat','Lompat','right:22px;bottom:200px',lompat],['gJongkok','Jongkok','right:114px;bottom:150px',()=>aturJongkok(!jongkok)],['gKlakson','Klakson (B)','left:10px;top:64px',klakson],['gLampuM','Lampu (L)','left:10px;top:112px',lampu_]].forEach(([id,teks,css,fn])=>{const e=document.createElement('button');e.id=id;e.type='button';e.textContent=teks;e.style.cssText=css;e.hidden=true;e.onpointerdown=ev=>{ev.preventDefault();fn();};ui.appendChild(e);});
addEventListener('keydown',e=>{if(!aktif||e.repeat)return;if(e.code==='Space')lompat();if(e.code==='KeyC'&&!naik)aturJongkok(!jongkok);if(e.code==='KeyB')klakson();if(e.code==='KeyL')lampu_();});
// ---- waktu nyata: pagi, siang, sore, malam ----
const jamChip=document.createElement('div');jamChip.id='gJam';jamChip.className='p';ui.appendChild(jamChip);
let lampuHari,matahari,lampuGH,cekJam=0,jamGame=6;
const teksJam=()=>String(jamGame|0).padStart(2,'0')+':'+String(jamGame%1*60|0).padStart(2,'0');
// [jam, warna langit, cahaya sekitar, matahari, warna matahari, lampu greenhouse]
const HARI=[[0,0x101a33,.14,.12,0x8fa8e0,1.2],[4.5,0x101a33,.14,.12,0x8fa8e0,1.2],[6.5,0xf6dcc0,.39,.5,0xffd9a0,0],[10,0xdde8ee,.45,.6,0xfff6e5,0],[14.5,0xdde8ee,.45,.6,0xfff6e5,0],[17,0xeeb07c,.34,.45,0xffa860,0],[19.5,0x101a33,.14,.12,0x8fa8e0,1.2],[24,0x101a33,.14,.12,0x8fa8e0,1.2]];
let warnaB;
function waktuHari(dt){
 jamGame=(jamGame+dt*set.waktu/60)%24;
 if(!lampuGH){sc.children.forEach(o=>{if(o.isHemisphereLight)lampuHari=o;if(o.isDirectionalLight)matahari=o;});lampuGH=new T.PointLight(0xffe6b0,0,12);lampuGH.position.set(0,2.8,-3);sc.add(lampuGH);warnaB=new T.Color();}
 const i=HARI.findIndex(k=>k[0]>jamGame),a=HARI[i-1],b=HARI[i];let t=(jamGame-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);
 const L=(x,y)=>x+(y-x)*t;
 sc.background.set(a[1]).lerp(warnaB.set(b[1]),t);sc.fog.color.copy(sc.background);
 lampuHari.intensity=L(a[2],b[2]);matahari.intensity=L(a[3],b[3]);matahari.castShadow=!!set.bayang;matahari.color.set(a[4]).lerp(warnaB.set(b[4]),t);lampuGH.intensity=L(a[5],b[5]);
 const j=jamGame,teks=teksJam()+' '+(j>=5&&j<10?'Pagi':j>=10&&j<15?'Siang':j>=15&&j<18?'Sore':'Malam');
 if(jamChip.textContent!==teks)jamChip.textContent=teks;
}
// ---- layar utama HP ----
const home=document.createElement('div');home.id='gHome';
const APP=[['Green House','🌱','#1f9a55'],['Cuaca','🌤️','#2a8fd0'],['Jam','🕒','#30353b'],['Kalender','📅','#c0392b'],['Sensor','📊','#8e5ac8'],['Pompa','💧','#1479a8'],['Catatan','📝','#c98a12'],['Info','ℹ️','#5d676d']];
function hpHome(){
 $('gLayar').appendChild(home);home.hidden=false;const d=new Date();
 home.innerHTML='<b>'+teksJam()+'</b><small>'+d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'})+'</small><div class="kisi">'+APP.map(([n,i,w],k)=>'<button type="button" data-app="'+k+'"><i style="background:'+w+'">'+i+'</i><span>'+n+'</span></button>').join('')+'</div>';
 home.querySelectorAll('[data-app]').forEach(t=>t.onclick=()=>bukaApp(+t.dataset.app));
}
function bukaApp(k){
 if(k===0){home.hidden=true;return;}
 const d=new Date(),n=APP[k][0];
 const isi={Cuaca:'Di greenhouse<br>Suhu '+sim.suhu.toFixed(1)+' °C',Jam:teksJam(),Kalender:d.toLocaleDateString('id-ID',{dateStyle:'full'}),Sensor:'pH '+sim.ph.toFixed(2)+'<br>TDS '+Math.round(sim.tds)+' ppm',Pompa:'Pompa air '+(sim.pompa?'menyala':'mati'),Catatan:'Cek pH dan TDS tiap pagi.<br>Isi ulang botol nutrisi bila habis.',Info:'UNUSIA Smart Green House<br>Simulasi'}[n];
 home.innerHTML='<b>'+n+'</b><p>'+isi+'</p><button type="button" class="balik">Beranda</button>';
 home.querySelector('.balik').onclick=hpHome;
}
[['gLompat','Lompat','M12 15V4M7 9l5-5 5 5M5 20h14'],['gJongkok','Jongkok','M12 4v11M7 10l5 5 5-5M5 20h14']].forEach(([id,n,d])=>{const e=$(id);e.title=n;e.setAttribute('aria-label',n);e.style.display='';e.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';});
// ---- pengaturan ----
const AWAL={karakter:0,peka:1,jalan:1,jarak:7,belok:2.2,fov:65,waktu:4,bayang:1,nama:'Andre Wijaya'},set={...AWAL};
try{Object.assign(set,JSON.parse(localStorage.getItem('gh-set')||'{}'));}catch(e){}
const simpanSet=()=>{try{localStorage.setItem('gh-set',JSON.stringify(set));}catch(e){}};
// [nama, baju, celana, kulit, penutup kepala, jilbab]
const KARAKTER=[['Petani',0x2e7d4f,0x2f4052,0xc68a5e,0xd9b45a,0],['Petani putri',0x8e3b6b,0x3b2f52,0xd9a579,0xd9b45a,0x6d2f55],['Mahasiswa',0x1546b8,0x23262b,0xc68a5e,0x1546b8,0],['Mahasiswi',0x14855a,0x1f2a3a,0xe0b08a,0x14855a,0xf1ede4]];
function pakaiKarakter(){
 const k=KARAKTER[set.karakter]||KARAKTER[0],ganti={0x2e7d4f:k[1],0x2f4052:k[2],0xc68a5e:k[3],0xd9b45a:k[4]};
 [orangTani,...mobil.filter(o=>o.motor).map(o=>o.supir)].forEach(a=>{
  a.traverse(o=>{if(!o.isMesh||o.userData.jilbab)return;if(o.userData.asal===undefined)o.userData.asal=o.material.color.getHex();const w=ganti[o.userData.asal];if(w!==undefined)o.material=m(w);if(o.geometry.type==='ConeGeometry')o.visible=!k[5];});
  const kepala=a===orangTani?a.kepala:mobil.find(o=>o.supir===a).kepala;
  if(kepala.jilbab){kepala.remove(kepala.jilbab);kepala.jilbab=null;}
  if(k[5]){const j=kepala.jilbab=new T.Group();kepala.add(j);
   const tudung=pasang(new T.SphereGeometry(.165,20,14,Math.PI*.8,Math.PI*1.4),m(k[5],{side:T.DoubleSide}),0,.005,0,j),atas=pasang(new T.SphereGeometry(.166,20,8,0,Math.PI*2,0,Math.PI*.3),m(k[5]),0,.005,0,j),bawah=pasang(new T.CylinderGeometry(.1,.2,.2,18,1,true),m(k[5],{side:T.DoubleSide}),0,-.19,-.01,j);
   [tudung,atas,bawah].forEach(o=>o.userData.jilbab=true);}
 });
}
const GIGI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM19 12l2-1-2-4-2 1-2-1V5h-6v2L7 8 5 7l-2 4 2 1-2 1 2 4 2-1 2 1v2h6v-2l2-1 2 1 2-4z"/></svg>';
const gSet=document.createElement('button');gSet.id='gSet';gSet.type='button';gSet.className='ik2';gSet.title='Pengaturan';gSet.setAttribute('aria-label','Pengaturan');gSet.innerHTML=GIGI;ui.appendChild(gSet);
const panel=document.createElement('div');panel.id='gPanel';panel.hidden=true;ui.appendChild(panel);
const GESER=[['peka','Sensitivitas kamera',.3,2.5,.1],['jalan','Kecepatan jalan',.5,2,.1],['jarak','Jarak kamera kendaraan',5,12,.5],['belok','Kecepatan putar kamera kendaraan',1,4,.2],['fov','Lebar pandangan',50,85,1],['waktu','Kecepatan waktu (0 = berhenti)',0,20,1]];
function isiPanel(){
 panel.innerHTML='<div class="kepala"><b>Pengaturan</b><button type="button" data-x>Tutup</button></div><label>Name tag<input type="text" data-n maxlength="20"></label><p>Karakter</p><div class="pilihan">'+KARAKTER.map((k,i)=>'<button type="button" data-k="'+i+'" class="'+(i===set.karakter?'on':'')+'">'+k[0]+'</button>').join('')+'</div>'+GESER.map(([k,n,a,b,s])=>'<label>'+n+' <output>'+set[k]+'</output><input type="range" data-s="'+k+'" min="'+a+'" max="'+b+'" step="'+s+'" value="'+set[k]+'"></label>').join('')+'<label class="cek"><input type="checkbox" data-b '+(set.bayang?'checked':'')+'> Bayangan (matikan kalau lag)</label><button type="button" data-r>Kembalikan ke awal</button>';panel.querySelector('[data-n]').value=set.nama;
}
gSet.onclick=()=>{gSet.blur();panel.hidden=!panel.hidden;if(!panel.hidden){joy.x=joy.y=0;isiPanel();}};
panel.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.hasAttribute('data-x'))panel.hidden=true;else{if(t.dataset.k)set.karakter=+t.dataset.k;if(t.hasAttribute('data-r'))Object.assign(set,AWAL);simpanSet();pakaiKarakter();tulisNama();isiPanel();}};
['keydown','keyup'].forEach(n=>panel.addEventListener(n,e=>e.stopPropagation()));
panel.oninput=e=>{const i=e.target;if(i.hasAttribute('data-n')){set.nama=i.value;tulisNama();}else if(i.dataset.s){set[i.dataset.s]=+i.value;i.previousElementSibling.textContent=i.value;}else set.bayang=i.checked?1:0;simpanSet();};
['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','wheel'].forEach(n=>panel.addEventListener(n,e=>e.stopPropagation(),{passive:true}));
// ---- keranjang di motor bebek ----
function buatKeranjang(v){
 const h=new T.Group(),W=0x8a6a42,isi=[];v.keranjang={h,isi};h.position.set(0,.93,-1.08);v.g.add(h);v.luar.push(h);
 kotak(.46,.03,.36,W,0,0,0,h);
 [-.22,0,.22].forEach(x=>[-.17,.17].forEach(z=>batang([x,0,z],[x,.2,z],.012,W,h)));[-.22,.22].forEach(x=>batang([x,0,0],[x,.2,0],.012,W,h));
 [.1,.2].forEach(y=>{[-.17,.17].forEach(z=>batang([-.22,y,z],[.22,y,z],.014,W,h));[-.22,.22].forEach(x=>batang([x,y,-.17],[x,y,.17],.014,W,h));});
 pasang(new T.BoxGeometry(.56,.42,.46),new T.MeshBasicMaterial({visible:false}),0,.16,0,h);
 aksi(h,()=>bawa?'Taruh di keranjang':isi.length?'Ambil dari keranjang':'Keranjang kosong',()=>{
  if(bawa){if(isi.length>=4)return pesan('Keranjang penuh');const n=isi.length,t=tanamanBaru(bawa.jenis);t.scale.setScalar(.55);t.position.set(n%2?.1:-.1,.08,n>1?.08:-.08);h.add(t);isi.push({jenis:bawa.jenis,s:bawa.s,t});pegang(null);pesan('Isi keranjang '+isi.length+' dari 4');}
  else if(isi.length){const x=isi.pop();h.remove(x.t);pegang({jenis:x.jenis,s:x.s});}
  else pesan('Keranjang masih kosong');});
 h.userData.a.langsung=true;
}
// ---- logo di baju dan name tag ----
let texNama,kanvasNama;
function tulisNama(){if(!kanvasNama)return;const k=kanvasNama.getContext('2d'),n=(set.nama||'').trim();k.fillStyle='#fff';k.fillRect(0,0,320,80);k.strokeStyle='#14532d';k.lineWidth=6;k.strokeRect(3,3,314,74);k.fillStyle='#10231a';k.textAlign='center';k.textBaseline='middle';k.font='700 38px system-ui,sans-serif';k.fillText(n,160,42,296);texNama.needsUpdate=true;}
function pasangSeragam(){
 const logo=new T.TextureLoader().load(window.LOGO_UNUSIA);logo.anisotropy=8;
 kanvasNama=document.createElement('canvas');kanvasNama.width=320;kanvasNama.height=80;texNama=new T.CanvasTexture(kanvasNama);texNama.anisotropy=8;tulisNama();
 const bahanL=new T.MeshStandardMaterial({map:logo,transparent:true,depthWrite:false,roughness:.8}),bahanN=new T.MeshStandardMaterial({map:texNama,roughness:.6});
 // tempelan melengkung mengikuti dada (arah 0) atau punggung (arah PI)
 const rad=y=>.14+.05*(y-.01)/.52+.004;
 const tempel=(y,h,lebar,mt,arah)=>{pasang(new T.CylinderGeometry(rad(y+h/2),rad(y-h/2),h,16,1,true,arah-lebar/2,lebar),mt,0,y,0,orangTani.badan).scale.z=.71;};
 tempel(.36,.12,.72,bahanL,.52);tempel(.36,.037,.86,bahanN,-.55); 
 // +x = dada kiri pemakai
 tempel(.33,.24,1.5,bahanL,Math.PI);
 // petani yang sedang naik motor
 mobil.filter(o=>o.motor).forEach(o=>{const d=new T.Group();d.position.set(0,1.13,-.22);d.rotation.x=.33;o.supir.add(d);
  pasang(new T.PlaneGeometry(.19,.19),bahanL,0,0,-.158,d).rotation.y=Math.PI;pasang(new T.PlaneGeometry(.1,.1),bahanL,.07,.04,.158,d);pasang(new T.PlaneGeometry(.12,.033),bahanN,-.07,.04,.158,d);});
}
const b=document.createElement('button');b.type='button';b.className='ikon';b.title='Game';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10a5 5 0 0 1 4 8c-1.500 2-3.500 0-5-2H8c-1.500 2-3.500 4-5 2a5 5 0 0 1 4-8zM8 9.500v3M6.500 11h3M16 11h.010"/></svg><span>Game</span>';
$('menu').before(b);b.onclick=()=>{b.blur();masuk();};
[['gGas','gas'],['gRem','rem'],['gMundur','mundur'],['gPKiri','kiri'],['gPKanan','kanan']].forEach(([id,k])=>{const b=$(id),atur=v=>{pedal[k]=v;b.classList.toggle('on',!!v);};b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);atur(1);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>atur(0);});
$('gKendali').onclick=e=>{e.currentTarget.blur();gantiKendali();};
$('gMobil').onclick=e=>{e.currentTarget.blur();naikTurun();};
$('gMulai').onclick=e=>{e.target.blur();turun();mulai=true;yaw=pitch=0;hadap=Math.PI;suaraMulai();if(hp)penuh();pos={x:0,z:3.2};tampil();};
$('gKeluar').onclick=keluar;$('gPenuh').onclick=()=>elPenuh()?tutupPenuh():penuh();$('gAksi').onclick=pakai;$('gKam').onclick=kamera;$('gLari').onclick=()=>{lari=!lari;$('gLari').classList.toggle('on',lari);};
addEventListener('keydown',e=>{if(!aktif)return;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();tombol[e.code]=true;if(e.repeat)return;
 if(!$('gPov').hidden){if(e.code==='Escape'||e.code==='KeyH')tutupHp();tombol[e.code]=false;return;}
 if(e.code==='Escape')return keluar();if(e.code==='Enter'&&!mulai)return $('gMulai').click();if(!mulai)return;
 if(e.code==='KeyH')return bukaHp();if(e.code==='KeyC'&&!e.repeat)gantiKendali();if(e.code==='KeyF'&&!e.repeat)naikTurun();if(e.code==='KeyE'&&!naik)pakai();if(e.code==='KeyV')kamera();if(e.code==='KeyO')toggleSaklar();if(e.code==='KeyP')pompa();const d=['Digit1','Digit2','Digit3'].indexOf(e.code);if(d>=0)takar(d);});
addEventListener('keyup',e=>tombol[e.code]=false);addEventListener('blur',()=>{for(const k in tombol)tombol[k]=false;});
const lihat=(dx,dy,s)=>{s*=set.peka*(naik?.45:1);yaw-=dx*s;pitch=Math.max(-1.2,Math.min(1.2,pitch-dy*s));};
let geser=null;
const data=(nama,ket,label,fn,daftar)=>({nama,ket,label,fn,daftar});
function kenali(o,p){let a=null,k=null,diBox=false,diHidro=false;for(let q=o;q;q=q.parent){if(!a&&q.userData.a)a=q.userData.a;if(!k&&INFO[q.userData.k])k=q.userData.k;if(salinan&&q===salinan[0])diBox=true;if(salinan&&q===salinan[1])diHidro=true;}
 if(diBox){const terbuka=btnPintu.getAttribute('aria-pressed')==='true',buk=()=>btnPintu.getAttribute('aria-pressed')==='true'?'Tutup pintu box':'Buka pintu box';
  if(k==='saklar')return{...data(INFO[k].nama,INFO[k].ket,()=>nyala?'Matikan alat':'Nyalakan alat',toggleSaklar),k};
  if(k&&terbuka)return{...data(INFO[k].nama,INFO[k].ket,buk,togglePintu,INFO[k].kabelnya),k};
  return{...data('Panel box ESP32',terbuka?'Ketuk komponen di dalamnya untuk melihat detail.':'Berisi 2 ESP32, PZEM, Raspberry Pi, dan driver.',buk,togglePintu),box:true};}
 const l=grupG.worldToLocal(p.clone());
 if(a&&diHidro===false&&o.material&&o.material.visible===false){if(l.y<-38&&l.x<35&&l.z<16)return data('Pompa sirkulasi','Mengalirkan larutan dari tandon ke pipa NFT.',a.label,a.fn);return data(a.label().replace('Dosing ','Botol '),'Larutan dipompa ke tandon lewat pompa dosing.',a.label,a.fn);}
 if(diHidro){if(l.y>-15)return data('Tanaman hidroponik','Tumbuh di netpot pada pipa NFT. pH '+sim.ph.toFixed(2)+', TDS '+Math.round(sim.tds)+' ppm.');
  if(l.y>-21)return data('Pipa NFT','Lapisan tipis larutan nutrisi mengalir melewati akar.');
  if(l.y<-38&&l.x>62&&l.x<80&&l.z<10)return data('Probe pH dan TDS','Sensor tercelup: pH '+sim.ph.toFixed(2)+', TDS '+Math.round(sim.tds)+' ppm.');
  if(l.y<-38&&l.x>34)return data('Tandon nutrisi','Menampung larutan untuk disirkulasikan.');return data('Selang larutan','Jalur air antara tandon, pompa, dan pipa.');}
 const{x,y,z}=p;
 if(a&&a.label().match(/selada|Selada|bibit/))return data('Selada','Sayuran daun di rak NFT kiri.',a.label,a.fn);
 if(x<-4.3)return data('Rumah','Bangunan rumah di samping greenhouse.');
 if(x>4.3&&x<5.7&&z<-7&&z>-9)return data('Toren air','Cadangan air untuk mengisi tandon.');
 if([[4.3,-3],[-2,-9],[2.5,-9.5],[6.5,-7]].some(([u,v])=>Math.hypot(x-u,z-v)<1.3)&&y>.1)return data('Pohon pisang','Tanaman peneduh di sekitar greenhouse.');
 if(x<-2.9&&y>.05)return data('Tanaman pot','Tanaman hias di tepi teras.');
 if(y<.06)return null;
 if(x<-.6&&x>-2.4&&z<0)return data('Rak pipa NFT','Pipa tanam miring dengan rangka bambu.');
 if(Math.abs(x)<2.7&&z<.1&&z>-6.1)return data('Rangka greenhouse','Pipa PVC dan bambu berbentuk terowongan, ditutup plastik UV dan jaring.');return null;}
function tutupInfo(){fokus=null;zoomOn=false;$('gInfo').hidden=true;}
function aksiSemua(){const b=btnPintu.getAttribute('aria-pressed')==='true';return[
 [b?'Tutup pintu box':'Buka pintu box',b,togglePintu],[nyala?'Matikan alat':'Nyalakan alat',nyala,toggleSaklar],
 [sim.pompa?'Matikan pompa air':'Nyalakan pompa air',sim.pompa,pompa],
 ...botol.map((x,i)=>['Dosing '+x.nama,false,()=>takar(i)]),
 [sim.otomatis?'Matikan otomatis':'Mode otomatis',sim.otomatis,()=>{sim.otomatis=!sim.otomatis;if(!sim.otomatis)hentikanDosis();}],
 ['Buka HP',false,bukaHp]];}
function isiInfo(){const f=fokus,I=$('gInfo');$('gZoom').textContent=zoomOn?'Kembali':'Zoom';I.hidden=false;I.querySelector('b').textContent=f.nama;$('gKet').innerHTML=f.ket+(f.daftar&&f.daftar.length?'<ul>'+f.daftar.map(t=>'<li>'+t+'</li>').join('')+'</ul>':'');const semua=!!(f.box||f.k||(f.fn&&/pompa|Dosing/i.test(f.label())));$('gSemua').hidden=!semua;$('gAct').hidden=semua||!f.fn;if(semua)$('gSemua').innerHTML=aksiSemua().map(([t,on],i)=>`<button data-i="${i}" class="${on?'on':''}">${t}</button>`).join('');if(f.fn)$('gAct').textContent=f.label();}
function ketukBenda(x,y){sc.updateMatrixWorld();ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);ray.far=14;
 const h=ray.intersectObjects(sc.children,true).find(h=>{const mt=h.object.material;if(!h.object.isMesh||(mt.transparent&&mt.opacity<.4&&!h.object.parent.userData.a))return false;for(let o=h.object;o;o=o.parent)if(!o.visible||o===orangTani)return false;return true;});
 if(!h)return tutupInfo();
 let o=h.object;for(let q=o;q;q=q.parent)if(q===pintu){suaraPintu(!buka);buka=!buka;return tutupInfo();}
 let A=null;for(let q=o;q&&!A;q=q.parent)A=q.userData.a;
 const S=A&&A.slot,dekat=Math.hypot(h.point.x-pos.x,h.point.z-pos.z)<4.5;
 if(A&&(A.langsung||(S&&(bawa||!S.isi)))){tutupInfo();return dekat?A.fn():pesan('Dekati dulu');}
 const f=S?data(JENIS[S.isi.jenis].nama,S.isi.s>=1?'Sudah jadi. Bisa dipindah ke meja hasil panen.':'Tumbuh '+Math.round(S.isi.s*100)+'%. Nyalakan alat dan pompa agar cepat tumbuh.',A.label,()=>{A.fn();if(bawa)tutupInfo();}):kenali(o,h.point);if(!f)return tutupInfo();
 if(!fokus&&Math.hypot(h.point.x-pos.x,h.point.z-pos.z)>7)return pesan('Dekati dulu');
 const kotakB=new T.Box3();if(f.k)salinan[0].traverse(q=>{if(q.isMesh&&q.userData.k===f.k)kotakB.expandByObject(q);});else if(f.box)kotakB.setFromObject(salinan[0]);
 f.hitung=()=>{ const pusat=kotakB.isEmpty()?h.point.clone():kotakB.getCenter(new T.Vector3()),uk=kotakB.isEmpty()?.55:kotakB.getSize(new T.Vector3()).length();
 const diBox=f.k||f.box,arah=diBox?new T.Vector3(-1,.12,0):new T.Vector3(pos.x,1.6,pos.z).sub(pusat);
 const jarak=Math.min(1.8,Math.max(.35,uk*(cam.aspect<.8?2.4:1.5))),posisi=arah.normalize().multiplyScalar(jarak).add(pusat);
 const kc=new T.PerspectiveCamera();kc.position.copy(posisi);kc.lookAt(pusat.x,pusat.y+jarak*.12,pusat.z);akhir={pos:posisi,q:kc.quaternion.clone()};};
 zoomOn=false;fokus=f;isiInfo();}
$('gSemua').onclick=e=>{const t=e.target.closest('[data-i]');if(!t||!fokus)return;aksiSemua()[t.dataset.i][2]();if(fokus)isiInfo();};$('gTutup').onclick=tutupInfo;$('gZoom').onclick=()=>{if(!fokus)return;zoomOn=!zoomOn;if(zoomOn){zoomK=1;fokus.hitung();}isiInfo();};$('gAct').onclick=()=>{if(!fokus)return;fokus.fn();if(!fokus)return;if(fokus.box)fokus.ket='Ketuk komponen di dalamnya untuk melihat detail.';isiInfo();};
ui.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.target!==ui||!mulai||geser||e.button)return;geser={id:e.pointerId,x:e.clientX,y:e.clientY,gerak:0};ui.setPointerCapture(e.pointerId);});
addEventListener('pointermove',e=>{if(!aktif)return;if(geser&&e.pointerId===geser.id){const dx=e.clientX-geser.x,dy=e.clientY-geser.y;geser.gerak+=Math.hypot(dx,dy);lihat(dx,dy,.005);geser.x=e.clientX;geser.y=e.clientY;}
 else if(e.pointerType==='mouse'&&mulai&&e.target===ui){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);ray.far=12;ui.style.cursor=ray.intersectObjects(bisa,true).length?'pointer':'grab';}});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(!geser||e.pointerId!==geser.id)return;if(t==='pointerup'&&geser.gerak<8)ketukBenda(e.clientX,e.clientY);geser=null;}));
ui.addEventListener('wheel',e=>{if(e.target!==ui)return;e.preventDefault();zoomK=Math.max(.7,Math.min(3,zoomK*(e.deltaY>0?.9:1.1)));},{passive:false});
const J=$('gJoy'),K=J.firstChild;let jid=null;
const gerakJoy=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const l=Math.max(1,Math.hypot(x,y));joy.x=x/l;joy.y=y/l;K.style.transform=`translate(${joy.x*35}px,${joy.y*35}px)`;};
J.onpointerdown=e=>{if(e.pointerType==='touch')return;jid=e.pointerId;J.setPointerCapture(jid);gerakJoy(e);};J.onpointermove=e=>{if(e.pointerId===jid)gerakJoy(e);};
let pandang=null;
const tombolSentuh={gKendali:gantiKendali,gMobil:naikTurun,gHp:()=>bukaHp(),gAksi:pakai,gKam:kamera,gLari:()=>{lari=!lari;$('gLari').classList.toggle('on',lari);}};
ui.addEventListener('touchstart',e=>{for(const t of e.changedTouches){const el=t.target;if(el===J){e.preventDefault();jid=t.identifier;gerakJoy(t);}else if(el.closest&&tombolSentuh[(el.closest('button')||{}).id]){e.preventDefault();tombolSentuh[el.closest('button').id]();}else if(el===ui&&mulai){e.preventDefault();if(!pandang)pandang={id:t.identifier,x:t.clientX,y:t.clientY,g:0};else if(!cubit){cubit={id:t.identifier,x:t.clientX,y:t.clientY,g:99};pandang.g=99;}}}},{passive:false});
ui.addEventListener('touchmove',e=>{if(e.target.closest('#gInfo'))return;e.preventDefault();for(const t of e.changedTouches){if(t.identifier===jid)gerakJoy(t);else if(cubit&&pandang&&(t.identifier===cubit.id||t.identifier===pandang.id)){const a=t.identifier===cubit.id?cubit:pandang,lama=Math.hypot(cubit.x-pandang.x,cubit.y-pandang.y);a.x=t.clientX;a.y=t.clientY;if(lama>10)zoomK=Math.max(.7,Math.min(3,zoomK*Math.hypot(cubit.x-pandang.x,cubit.y-pandang.y)/lama));}else if(pandang&&t.identifier===pandang.id){const dx=t.clientX-pandang.x,dy=t.clientY-pandang.y;pandang.g+=Math.hypot(dx,dy);if(!zoomOn)lihat(dx,dy,.006/zoomK);pandang.x=t.clientX;pandang.y=t.clientY;}}},{passive:false});
['touchend','touchcancel'].forEach(n=>ui.addEventListener(n,e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;joy.x=joy.y=0;K.style.transform='';}if(cubit&&t.identifier===cubit.id)cubit=null;else if(cubit&&pandang&&t.identifier===pandang.id){pandang=cubit;cubit=null;continue;}if(pandang&&t.identifier===pandang.id){if(n==='touchend'&&pandang.g<12)ketukBenda(t.clientX,t.clientY);pandang=null;}}}));
J.onpointerup=J.onpointercancel=()=>{jid=null;joy.x=joy.y=0;K.style.transform='';};

// HP petani (POV): layarnya memakai dashboard mode hidro yang asli
const pov=$('gPov'),kanan=$('gKanan'),das=$('dasbor'),secHp=das.querySelector('.hp'),tandaDas=document.createComment('dasbor');
let jamHp,orangLama=3,dasLama;
const tSaklar=document.createElement('button');tSaklar.type='button';tSaklar.className='saklar';tSaklar.onclick=()=>{toggleSaklar();segarHp();};
function taruhJari(x,y){const s=kanan.getBoundingClientRect().width/180||.8;kanan.style.transform=`translate(${x-42*s}px,${y-24*s}px)`;}
function istirahat(){const r=$('gLayar').getBoundingClientRect();taruhJari(Math.min(innerWidth-70,r.right+25),r.top+r.height*.72);}
function segarHp(){tSaklar.textContent=nyala?'Saklar alat: nyala':'Saklar alat: mati';}
function bukaHp(){if(naik||!mulai||!pov.hidden)return;tutupInfo();for(const k in tombol)tombol[k]=false;joy.x=joy.y=0;if(document.pointerLockElement)document.exitPointerLock();
 if(!nyala)toggleSaklar(true);orangLama=orang;orang=1;dasLama={hidden:das.hidden,buka:secHp.classList.contains('buka')};
 das.before(tandaDas);$('gLayar').appendChild(das);das.hidden=false;secHp.removeAttribute('style');secHp.classList.add('buka');secHp.querySelector('[data-k="status"]').after(tSaklar);
 segarkan();segarHp();$('game').style.touchAction='auto';pov.hidden=false;hpHome();jamHp=setInterval(segarHp,300);setTimeout(istirahat,320);}
function tutupHp(){if(pov.hidden)return;pov.hidden=true;clearInterval(jamHp);tSaklar.remove();secHp.classList.toggle('buka',dasLama.buka);das.hidden=dasLama.hidden;tandaDas.replaceWith(das);$('game').style.touchAction='';orang=orangLama;}
['pointerdown','pointermove','pointerup','pointercancel','mousedown','touchstart','touchmove','touchend','wheel','click'].forEach(n=>pov.addEventListener(n,e=>{e.stopPropagation();
 if(n==='pointerdown'){const t=e.target.closest('#gLayar button,#gLayar input');if(t){const r=t.getBoundingClientRect();taruhJari(t.type==='range'?e.clientX:r.left+r.width/2,r.top+r.height/2);t.classList.add('tekan');setTimeout(()=>{t.classList.remove('tekan');if(!pov.hidden)istirahat();},450);}}
 if(n==='click'){if(e.target.closest('[data-hp="x"]'))tutupHp();else if(e.target.closest('[data-x="hp"]'))hpHome();}},{passive:true}));
$('gHp').onclick=e=>{e.currentTarget.blur();bukaHp();};
addEventListener('resize',()=>{if(!pov.hidden)istirahat();});
;(function(){
// ---- tambahan: asap knalpot, jam HP, kamera + galeri, warung Pak Pur ----
window.teksJamGame=()=>aktif?teksJam():null;
const baca=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}};
const tulisSimpan=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};

// ---- asap knalpot ----
const asap=[];let jedaAsap=0;
function buatAsap(){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),g=k.createRadialGradient(32,32,2,32,32,30);
 g.addColorStop(0,'rgba(190,190,190,.9)');g.addColorStop(1,'rgba(190,190,190,0)');k.fillStyle=g;k.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);
 for(let i=0;i<36;i++){const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.visible=false;s.umur=9;sc.add(s);asap.push(s);}}
function gerakAsap(dt){
 jedaAsap-=dt;
 if(naik&&naik.motor&&jedaAsap<=0){jedaAsap=Math.abs(naik.v)>.5?.05:.14;const s=asap.find(a=>!a.visible);
  if(s){naik.g.updateMatrixWorld();
   // bebek: knalpot kanan bawah; motor lain: pipa samping
   s.position.copy(naik.g.localToWorld(naik.keranjang?new T.Vector3(-.2,.45,-1):new T.Vector3(.14,.33,-.86)));
   s.arah=new T.Vector3(-Math.sin(naik.h)*.7+(Math.random()-.5)*.25,.35,-Math.cos(naik.h)*.7+(Math.random()-.5)*.25);s.umur=0;s.visible=true;}}
 asap.forEach(s=>{if(!s.visible)return;s.umur+=dt;if(s.umur>1.2){s.visible=false;return;}
  s.position.addScaledVector(s.arah,dt);s.scale.setScalar(.14+s.umur*.6);s.material.opacity=.75*(1-s.umur/1.2);});
}

// ---- warung Pak Pur ----
const WX=13,WZ=75.6,HARGA=5000;let uang=baca('gh-uang',0),warung=null;
const chipUang=document.createElement('div');chipUang.className='p';chipUang.style.cssText='left:50%;top:10px;transform:translateX(-50%);font-weight:700';ui.appendChild(chipUang);
const tombolSetor=document.createElement('button');tombolSetor.type='button';tombolSetor.textContent='Setor ke Pak Pur';
tombolSetor.style.cssText='left:50%;top:64%;transform:translateX(-50%);background:#12733c;color:#fff;padding:10px 16px;z-index:3';tombolSetor.hidden=true;ui.appendChild(tombolSetor);
let adegan=null;
function nadaAlat(f,mulaiT,lama,jenis,vol){const t=sfx.currentTime+mulaiT,o=sfx.createOscillator(),g=sfx.createGain();o.type=jenis;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+lama);o.connect(g);g.connect(sfx.destination);o.start(t);o.stop(t+lama);}
function bunyiUang(){if(!sfx)return;sfx.resume();[0,.06,.12].forEach((w,i)=>nadaAlat(2100+i*350,w,.07,'square',.06));nadaAlat(1319,.2,.5,'sine',.3);nadaAlat(1976,.3,.8,'sine',.3);nadaAlat(2637,.3,.6,'triangle',.1);}
const gaya_=document.createElement('style');gaya_.textContent='#game.adegan>*:not(.film){visibility:hidden!important}#game .film{position:absolute;z-index:20}#game .balon{transform:translate(-50%,-100%);width:max-content;max-width:min(240px,70vw);background:#fff;color:#111;padding:8px 12px;border-radius:14px;font-size:14px;line-height:1.35;box-shadow:0 4px 14px #0006}#game .balon:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#fff}';document.head.appendChild(gaya_);
function setor(){
 if(adegan)return;
 if(Math.hypot(pos.x-WX,pos.z-WZ)>7)return pesan('Dekati warung dulu');
 const barang=[];let asal=null;
 mobil.forEach(v=>{const k=v.keranjang;if(!k||Math.hypot(v.g.position.x-WX,v.g.position.z-WZ)>10)return;
  k.isi.forEach(x=>{if(x.s>=1){barang.push({k,x});asal=v;}});});
 const diTangan=bawa&&bawa.s>=1?bawa.jenis:null,n=barang.length+(diTangan!==null?1:0);
 if(!n)return pesan('Pak Pur: belum ada tanaman panen. Bawa di keranjang motor, ya.');
 if(naik)turun();aturJongkok(false);tutupInfo();for(const i in tombol)tombol[i]=false;lepasPedal();
 let dari={x:pos.x,z:pos.z};
 if(asal){const p=asal.g.position;dari={x:p.x-Math.sin(asal.h)*1.1+Math.cos(asal.h)*.7,z:p.z-Math.cos(asal.h)*1.1-Math.sin(asal.h)*.7};}
 const ke={x:WX-.25,z:WZ-2},el=(kelas,css)=>{const e=document.createElement('div');e.className='film '+kelas;e.style.cssText=css;ui.appendChild(e);return e;};
 const tirai=el('','inset:0');['pointerdown','touchstart','touchmove','click','wheel'].forEach(t=>tirai.addEventListener(t,e=>{e.stopPropagation();if(e.cancelable&&t!=='click')e.preventDefault();}));
 const lewati=el('p','right:14px;bottom:20px;cursor:pointer;font-weight:700');lewati.textContent='Lewati';
 const uangLembar=kotak(.3,.012,.16,0x2f7fd1,0,0,0);uangLembar.visible=false;
 const peti=new T.Group();sc.add(peti);peti.visible=false;kotak(.5,.14,.34,0x8a6a42,0,0,0,peti);
 const jenis=barang.map(b=>b.x.jenis).concat(diTangan!==null?[diTangan]:[]);
 jenis.slice(0,4).forEach((j,i)=>{const t=tanamanBaru(j);t.scale.setScalar(.55);t.position.set(i%2?.11:-.11,.08,i>1?.07:-.07);peti.add(t);});
 const rp=v=>'Rp'+v.toLocaleString('id-ID'),jalan=Math.max(1,Math.min(4,Math.hypot(ke.x-dari.x,ke.z-dari.z)/2.2));
 adegan={t:0,n,barang,diTangan,dari,ke,jalan,diambil:false,dibayar:false,balon:el('balon',''),tirai,lewati,uangLembar,peti,
  dialog:[[0,'Pak Pur, saya mau setor panen. Ada '+n+' tanaman.'],[1,'Wah, segar-segar! '+rp(4000)+' satunya, ya?'],[0,'Tambahin dikit, Pak. '+rp(HARGA)+', baru dipetik ini.'],[1,'Ya sudah, cocok. Totalnya '+rp(n*HARGA)+'.'],[1,'Ini uangnya. Besok setor lagi, ya!'],[0,'Siap, makasih Pak Pur!']]};
 lewati.onclick=selesaiAdegan;ui.classList.add('adegan');
}
function ambilBarang(a){if(a.diambil)return;a.diambil=true;a.barang.forEach(({k,x})=>{const i=k.isi.indexOf(x);if(i>=0){k.h.remove(x.t);k.isi.splice(i,1);}});if(a.diTangan!==null)pegang(null);}
function bayar(a){if(a.dibayar)return;a.dibayar=true;uang+=a.n*HARGA;tulisSimpan('gh-uang',uang);bunyiUang();}
function selesaiAdegan(){const a=adegan;if(!a)return;ambilBarang(a);bayar(a);
 [a.balon,a.tirai,a.lewati].forEach(e=>e.remove());sc.remove(a.peti);sc.remove(a.uangLembar);ui.classList.remove('adegan');
 pos={x:a.ke.x,z:a.ke.z};yaw=Math.PI;pitch=0;hadap=0;adegan=null;pesan('Dapat '+'Rp'+(a.n*HARGA).toLocaleString('id-ID')+' dari Pak Pur');}
addEventListener('keydown',e=>{if(adegan){e.preventDefault();e.stopImmediatePropagation();}},true);
function gerakAdegan(dt){
 const a=adegan;if(!a)return;if(!aktif)return;a.t+=dt;
 const o=orangTani,t=a.t,mulaiJalan=1.4,tiba=mulaiJalan+a.jalan,LAMA=2.3,bicara=Math.floor((t-tiba)/LAMA);
 if(t>=tiba+LAMA*a.dialog.length)return selesaiAdegan();
 if(t>.9){ambilBarang(a);a.peti.visible=true;}
 const u=Math.max(0,Math.min(1,(t-mulaiJalan)/a.jalan)),x=a.dari.x+(a.ke.x-a.dari.x)*u,z=a.dari.z+(a.ke.z-a.dari.z)*u,melangkah=u>0&&u<1;
 pos={x,z};o.visible=true;o.position.set(x,0,z);o.rotation.y=melangkah?Math.atan2(a.ke.x-a.dari.x,a.ke.z-a.dari.z):0;
 if(genggam)genggam.visible=false;
 o.kaki.forEach((l,i)=>{const f=melangkah?Math.sin(t*9+i*Math.PI):0;l.paha.rotation.x=f*.55;l.lutut.rotation.x=Math.max(0,-f)*.8;});
 o.badan.rotation.set(t<mulaiJalan?Math.sin(Math.PI*t/mulaiJalan)*.55:0,0,0);o.kepala.rotation.y=0;
 const pegangPeti=bicara<3;
 o.lengan.forEach((l,i)=>{l.bahu.rotation.set(pegangPeti?-.6:0,0,i?-.12:.12);l.siku.rotation.x=pegangPeti?-1.1:-.1;});
 o.updateMatrixWorld(true);
 if(pegangPeti){a.peti.position.copy(o.localToWorld(new T.Vector3(0,1.02,.42)));a.peti.rotation.y=o.rotation.y;}
 else{a.peti.position.set(WX-.25,1.06,WZ-.95);a.peti.rotation.y=0;}
 // Pak Pur menyerahkan uang
 const bayarT=t-tiba-LAMA*4;
 if(bayarT>0){const v=Math.min(1,bayarT/1.3);a.uangLembar.visible=v<1||bayarT<1.8;
  a.uangLembar.position.set(WX-.25,1.25+Math.sin(Math.PI*v)*.3,WZ-.45-v*1.2);
  if(v>=1){bayar(a);o.lengan[1].bahu.rotation.x=-1;o.lengan[1].siku.rotation.x=-.5;o.updateMatrixWorld(true);}}
 // kamera adegan
 if(t<tiba){cam.position.set(x-3,2.3,z-3.6);cam.lookAt(x,1,z);}
 else{cam.position.set(WX-2.3,1.9,WZ-4.3);cam.lookAt(WX-.2,1.35,WZ-1);}
 cam.updateMatrixWorld(true);
 const d=a.dialog[bicara];a.balon.hidden=!d;
 if(d){const p=new T.Vector3(d[0]?WX-.25:x,d[0]?2.15:1.95,d[0]?WZ-.15:z).project(cam);
  const teks=(d[0]?'Pak Pur: ':'Petani: ')+d[1];if(a.balon.textContent!==teks)a.balon.textContent=teks;
  const lebar=a.balon.offsetWidth/2+8;
  a.balon.style.left=Math.max(lebar,Math.min(innerWidth-lebar,(p.x+1)/2*innerWidth))+'px';
  a.balon.style.top=Math.max(a.balon.offsetHeight+10,(1-p.y)/2*innerHeight-(d[0]?0:10))+'px';}
}
tombolSetor.onclick=e=>{e.currentTarget.blur();setor();};
tombolSetor.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault();setor();},{passive:false});
function tulisan(baris,w,h,x,y,z,warna,latar){const c=document.createElement('canvas');c.width=w*200;c.height=h*200;const k=c.getContext('2d');
 k.fillStyle=latar;k.fillRect(0,0,c.width,c.height);k.fillStyle=warna;k.textAlign='center';k.textBaseline='middle';
 baris.forEach((t,i)=>{k.font='700 '+Math.min(c.height/baris.length*.7,c.width/t.length*1.7)+'px system-ui';k.fillText(t,c.width/2,c.height*(i+.5)/baris.length);});
 pasang(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}),x,y,z,warung).rotation.y=Math.PI;}
function buatWarung(){
 const w=warung=new T.Group();w.position.set(WX,0,WZ);sc.add(w);
 const K=(a,b,c,d,x,y,z)=>kotak(a,b,c,d,x,y,z,w),B=(r,c,x,y,z)=>bola(r,c,x,y,z,w);
 // bagian depan warung menghadap -z
 K(5,2.6,.12,0xd9b98a,0,1.3,1.3);[-2.45,2.45].forEach(x=>[-1.1,1.2].forEach(z=>K(.12,2.6,.12,0x7a5230,x,1.3,z)));
 K(5.5,.12,3.2,0x9c3b2c,0,2.7,0);K(4.6,.9,.6,0x8a6a42,0,.45,-.9);K(4.8,.08,.75,0x6b4a2b,0,.94,-.9);
 tulisan(['WARUNG PAK PUR','Sembako, sayur, ikan, minuman'],4.2,.7,0,2.35,-1.63,'#fff','#14532d');
 // sembako: karung beras dan telur
 [-2,-1.55].forEach(x=>{K(.4,.45,.3,0xf1ead8,x,1.2,-.9);K(.3,.1,.31,0xc0392b,x,1.22,-.9);});
 // sayuran
 [0x2f8f3a,0xd63a2f,0xe8861e,0x6b3fa0].forEach((c,i)=>{const x=-1+i*.32;K(.3,.1,.45,0xb08850,x,1.03,-.9);for(let j=0;j<6;j++)B(.065,c,x-.07+j%2*.14,1.12,-1.05+(j/2|0)*.14);});
 // ikan di nampan es
 K(.9,.08,.55,0xdceaf2,.75,1.02,-.9);for(let i=0;i<4;i++){const z=-1.1+i*.13;B(.07,0x8fa6b8,.72,1.1,z).scale.set(3,.8,.8);const e=pasang(new T.ConeGeometry(.06,.12,4),m(0x6f8799),1.01,1.1,z,w);e.rotation.z=Math.PI/2;B(.014,0x111111,.56,1.12,z-.05);}
 // minuman di rak
 [1.3,1.75].forEach(y=>{K(1.5,.05,.3,0x6b4a2b,1.5,y,1.1);for(let i=0;i<8;i++){const c=[0x2a8fd0,0xe8861e,0x2f8f3a,0xc0392b][i%4];batang([.85+i*.18,y,1.1],[.85+i*.18,y+.24,1.1],.055,c,w);B(.03,0xffffff,.85+i*.18,y+.27,1.1);}});
 // Pak Pur: berkumis dan memakai name tag
 const kulit=0xb97a50;K(.55,.75,.32,0x2c5f8a,-.25,1.25,-.15);K(.42,.9,.26,0x333333,-.25,.45,-.15);
 [-.58,.08].forEach(x=>{batang([x,1.55,-.15],[x,1.0,-.45],.07,0x2c5f8a,w);B(.07,kulit,x,.99,-.48);});
 B(.21,kulit,-.25,1.86,-.15);B(.2,0x1c1c1c,-.25,1.95,-.11).scale.set(1.05,.65,1.05);
 [-.32,-.18].forEach(x=>B(.025,0x111111,x,1.89,-.345));B(.035,kulit,-.25,1.84,-.36);
 [-1,1].forEach(a=>{const k=K(.11,.04,.035,0x141008,-.25+a*.055,1.79,-.355);k.rotation.z=a*-.25;});
 tulisan(['Pak Pur'],.3,.11,-.12,1.45,-.32,'#111','#fff');
 const meja=K(4.8,.9,.9,0,0,1.2,-.9);meja.material=new T.MeshBasicMaterial({visible:false});
 aksi(meja,()=>'Setor tanaman',setor);meja.userData.a.langsung=true;
 halang.push([WX-2.6,WX+2.6,WZ-1.3,WZ+1.45]);
}

// ---- kamera dan galeri di HP ----
let kamFoto=null,hitung=0,galeri=baca('gh-galeri',[]);
function jepret(c){
 if(!kamFoto)kamFoto=new T.PerspectiveCamera(65,.75,.05,260);
 kamFoto.position.set(pos.x,1.6,pos.z);kamFoto.rotation.set(pitch,yaw,0,'YXZ');
 const a=orangTani.visible;orangTani.visible=false;kamFoto.userData.selalu=true;renderer.render(sc,kamFoto);orangTani.visible=a;
 c.getContext('2d').drawImage(renderer.domElement,0,0,c.width,c.height);
}
const tbl=(t,w)=>'<button type="button" class="balik" data-j="'+t+'" style="margin:0;background:'+(w||'#1d8a4a')+'">'+t+'</button>';
function layarHp(isi,aksiTombol){home.innerHTML=isi;home.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>aksiTombol(b.dataset.j,b));}
function bunyiJepret(){if(!sfx)return;sfx.resume();const t=sfx.currentTime,buf=sfx.createBuffer(1,sfx.sampleRate*.05,sfx.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 [[0,3500],[.09,2200]].forEach(([w,f])=>{const o=sfx.createBufferSource(),bp=sfx.createBiquadFilter(),g=sfx.createGain();o.buffer=buf;bp.type='bandpass';bp.frequency.value=f;g.gain.value=1.1;o.connect(bp);bp.connect(g);g.connect(sfx.destination);o.start(t+w);});}
function appKamera(){
 layarHp('<b style="font-size:1.3em">Kamera</b><canvas id="gVf" width="360" height="480" style="width:100%;min-height:0;flex:1;object-fit:contain;touch-action:none;margin:6px 0"></canvas><small>Geser gambar untuk mengarahkan</small><div style="display:flex;gap:6px;margin-top:6px">'+tbl('Potret')+tbl('Galeri','#2a6f97')+tbl('Beranda','#555')+'</div>',j=>{
  if(j==='Galeri')return appGaleri();if(j==='Beranda')return hpHome();
  const c=document.createElement('canvas');c.width=360;c.height=480;jepret(c);bunyiJepret();
  galeri.unshift(c.toDataURL('image/jpeg',.75));galeri.length=Math.min(galeri.length,24);
  pesan(tulisSimpan('gh-galeri',galeri)?'Foto tersimpan di Galeri':'Memori penuh, foto hanya disimpan sementara');
  const v=$('gVf');v.style.opacity=.2;setTimeout(()=>v.style.opacity=1,120);});
 const v=$('gVf');let p=null;
 v.onpointerdown=e=>{p=[e.clientX,e.clientY];v.setPointerCapture(e.pointerId);};
 v.onpointermove=e=>{if(!p)return;lihat(e.clientX-p[0],e.clientY-p[1],.006);p=[e.clientX,e.clientY];};
 v.onpointerup=v.onpointercancel=()=>p=null;
}
function appGaleri(){
 layarHp('<b style="font-size:1.3em">Galeri</b>'+(galeri.length?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;width:100%;overflow-y:auto;min-height:0;margin:8px 0;touch-action:pan-y">'+galeri.map((s,i)=>'<img src="'+s+'" data-j="'+i+'" alt="Foto '+(i+1)+'" style="width:100%;cursor:pointer">').join('')+'</div>':'<p>Belum ada foto</p>')+'<div style="display:flex;gap:6px;margin-top:auto">'+tbl('Kamera')+tbl('Beranda','#555')+'</div>',j=>{
  if(j==='Kamera')return appKamera();if(j==='Beranda')return hpHome();lihatFoto(+j);});
}
function lihatFoto(i){
 layarHp('<img src="'+galeri[i]+'" alt="Foto" style="width:100%;min-height:0;flex:1;object-fit:contain;margin-bottom:8px"><div style="display:flex;gap:6px">'+tbl('Hapus','#c62828')+tbl('Kembali','#555')+'</div>',j=>{
  if(j==='Hapus'){galeri.splice(i,1);tulisSimpan('gh-galeri',galeri);}appGaleri();});
}
APP.push(['Kamera','📷','#444a52'],['Galeri','🖼️','#d35a8c']);
const bukaLama=bukaApp;
bukaApp=k=>{const n=APP[k][0];if(n==='Kamera')return appKamera();if(n==='Galeri')return appGaleri();bukaLama(k);};

// ---- simpan progres: lanjutkan atau mulai baru ----
const KUNCI='gh-simpan';let awal=null,cekSimpan=0,yakin=0;
function ambilKeadaan(){
 let p={x:pos.x,z:pos.z};
 if(naik){const q=naik.g.position;p={x:q.x+Math.cos(naik.h)*1.8,z:q.z-Math.sin(naik.h)*1.8};}
 const isi=S=>S.isi?{j:S.isi.jenis,s:S.isi.s}:null;
 return{pos:p,yaw,hadap,jam:jamGame,uang,bawa:bawa?{j:bawa.jenis,s:bawa.s}:null,slot:slot.map(isi),panen:panenSlot.map(isi),
  motor:mobil.map(v=>({x:v.g.position.x,z:v.g.position.z,h:v.h,isi:v.keranjang?v.keranjang.isi.map(x=>({j:x.jenis,s:x.s})):null}))};
}
function pasangKeadaan(d){
 const isiSlot=(daftar,data)=>daftar.forEach((S,i)=>{if(S.isi){S.h.remove(S.isi.mesh);S.isi=null;}const x=data&&data[i];if(x&&JENIS[x.j])S.taruh(x.j,x.s);});
 isiSlot(slot,d.slot);isiSlot(panenSlot,d.panen);
 pegang(d.bawa&&JENIS[d.bawa.j]?{jenis:d.bawa.j,s:d.bawa.s}:null);
 mobil.forEach((v,i)=>{const m=d.motor&&d.motor[i];if(!m)return;v.g.position.x=m.x;v.g.position.z=m.z;v.h=m.h;v.g.rotation.y=m.h;v.v=0;
  const k=v.keranjang;if(!k)return;k.isi.forEach(x=>k.h.remove(x.t));k.isi.length=0;
  (m.isi||[]).forEach((x,n)=>{if(!JENIS[x.j])return;const t=tanamanBaru(x.j);t.scale.setScalar(.55);t.position.set(n%2?.1:-.1,.08,n>1?.08:-.08);k.h.add(t);k.isi.push({jenis:x.j,s:x.s,t});});});
 pos={x:d.pos.x,z:d.pos.z};yaw=d.yaw;hadap=d.hadap;pitch=0;jamGame=d.jam;uang=d.uang;tulisSimpan('gh-uang',uang);
}
const adaSimpan=()=>!!baca(KUNCI,null);
const simpanGame=()=>{if(mulai&&!adegan)tulisSimpan(KUNCI,ambilKeadaan());};
addEventListener('pagehide',()=>{if(aktif)simpanGame();});
$('gKeluar').addEventListener('click',simpanGame,true);
const gLanjut=document.createElement('button');gLanjut.id='gLanjut';gLanjut.type='button';gLanjut.textContent='Lanjutkan game';gLanjut.hidden=true;ui.appendChild(gLanjut);
const mulaiLama=$('gMulai').onclick;
gLanjut.onclick=e=>{const d=baca(KUNCI,null);mulaiLama(e);if(d)pasangKeadaan(d);};
$('gMulai').onclick=e=>{
 if(adaSimpan()&&Date.now()-yakin>4000){yakin=Date.now();return;}
 yakin=0;try{localStorage.removeItem(KUNCI);}catch(x){}
 pasangKeadaan(awal);mulaiLama(e);
};
function urusSimpan(dt){
 if(!awal){awal=ambilKeadaan();awal.uang=0;awal.pos={x:0,z:3.2};}
 if(Date.now()-cekSimpan>2000){cekSimpan=Date.now();simpanGame();}
 const ada=!mulai&&adaSimpan(),teks=!ada?'Mulai game':Date.now()-yakin<4000?'Tekan lagi, progres lama dihapus':'Mulai game baru';
 gLanjut.hidden=!ada;if($('gMulai').textContent!==teks)$('gMulai').textContent=teks;
}

window.tiapFrame=dt=>{
 if(!warung){buatWarung();buatAsap();}
 urusSimpan(dt);gerakAsap(dt);gerakAdegan(dt);
 chipUang.hidden=!mulai;chipUang.textContent='Rp'+uang.toLocaleString('id-ID');
 tombolSetor.hidden=!mulai||!$('gPov').hidden||Math.hypot(pos.x-WX,pos.z-WZ)>7;
 if($('gPov').hidden)return;
 // jam HP mengikuti jam game
 const j=teksJam(),set_=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t;};
 set_(secHp.querySelector('[data-k="jam"]'),j);
 if(home.querySelector('.kisi'))set_(home.querySelector('b'),j);
 else if(home.querySelector('b')?.textContent==='Jam')set_(home.querySelector('p'),j);
 const v=$('gVf');if(v&&!home.hidden&&++hitung%3===0)jepret(v);
};
})();
})();
