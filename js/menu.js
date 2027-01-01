
(function(){
  const ikon = d => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const b = document.createElement('button');
  b.id = 'panahMenu'; b.type = 'button';
  b.innerHTML = ikon('M6 9l6 6 6-6');
  const atur = tutup => {
    document.body.classList.toggle('tutup', tutup);
    b.setAttribute('aria-expanded', !tutup);
    b.setAttribute('aria-label', tutup ? 'Tampilkan tombol' : 'Sembunyikan tombol');
  };
  b.onclick = () => { atur(!document.body.classList.contains('tutup')); resize(); };
  // mode hidro di HP: menu otomatis tersembunyi, keluar hidro: muncul lagi
  document.getElementById('hidro').addEventListener('click', () => {
    if (innerWidth <= 900) { atur(sim.aktif); resize(); }
  });
  document.querySelector('nav').appendChild(b);
  atur(false);

  const menu = {
    home:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
    ctrl:'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4',
    set:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 12h.01',
    log:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3 2'
  };
  document.querySelectorAll('#dasbor .hp [data-t]').forEach(t =>
    t.innerHTML = ikon(menu[t.dataset.t]) + '<span>' + t.textContent + '</span>');
  const sensorIkon = {
    ph:'M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.4 2h11.2a1.5 1.5 0 0 0 1.4-2L14 9V3M8 15h8',
    tds:'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM10 15h4',
    suhu:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z',
    rh:'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
    flow:'M3 9q3-3 6 0t6 0t6 0M3 16q3-3 6 0t6 0t6 0',
    watt:'M13 2L5 14h6l-1 8 8-12h-6z'
  };
  document.querySelectorAll('#dasbor .hp .nilai[data-n]').forEach(n =>
    n.insertAdjacentHTML('afterbegin', ikon(sensorIkon[n.dataset.n])));
})();
