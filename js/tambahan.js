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
function setor(){
 if(Math.hypot(pos.x-WX,pos.z-WZ)>7)return pesan('Dekati warung dulu');
 let n=0;
 mobil.forEach(v=>{const k=v.keranjang;if(!k||Math.hypot(v.g.position.x-WX,v.g.position.z-WZ)>10)return;
  for(let i=k.isi.length-1;i>=0;i--)if(k.isi[i].s>=1){k.h.remove(k.isi[i].t);k.isi.splice(i,1);n++;}});
 if(bawa&&bawa.s>=1){pegang(null);n++;}
 if(!n)return pesan('Pak Pur: belum ada tanaman panen. Bawa di keranjang motor, ya.');
 uang+=n*HARGA;tulisSimpan('gh-uang',uang);pesan('Pak Pur terima '+n+' tanaman, dibayar Rp'+(n*HARGA).toLocaleString('id-ID'));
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
 const a=orangTani.visible;orangTani.visible=false;renderer.render(sc,kamFoto);orangTani.visible=a;
 c.getContext('2d').drawImage(renderer.domElement,0,0,c.width,c.height);
}
const tbl=(t,w)=>'<button type="button" class="balik" data-j="'+t+'" style="margin:0;background:'+(w||'#1d8a4a')+'">'+t+'</button>';
function layarHp(isi,aksiTombol){home.innerHTML=isi;home.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>aksiTombol(b.dataset.j,b));}
function appKamera(){
 layarHp('<b style="font-size:1.3em">Kamera</b><canvas id="gVf" width="360" height="480" style="width:100%;min-height:0;flex:1;object-fit:contain;touch-action:none;margin:6px 0"></canvas><small>Geser gambar untuk mengarahkan</small><div style="display:flex;gap:6px;margin-top:6px">'+tbl('Potret')+tbl('Galeri','#2a6f97')+tbl('Beranda','#555')+'</div>',j=>{
  if(j==='Galeri')return appGaleri();if(j==='Beranda')return hpHome();
  const c=document.createElement('canvas');c.width=360;c.height=480;jepret(c);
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

window.tiapFrame=dt=>{
 if(!warung){buatWarung();buatAsap();}
 gerakAsap(dt);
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
