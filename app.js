(() => {
  'use strict';
  const questions = window.GEO_QUIZ || [];
  const $ = (id) => document.getElementById(id);
  const screens = {home: $('home-screen'), guide: $('guide-screen'), summary: $('summary-screen'), quiz: $('quiz-screen'), result: $('result-screen')};
  const guideTopics = window.GEO_GUIDE || [];
  const guideQuickKeys = window.GEO_QUICKKEYS || [];
  const guideState = {topic: 'all', query: '', returnScreen: 'home'};
  function openGuide(from) {
    guideState.returnScreen = from;
    showScreen('guide');
    renderGuide();
  }
  function renderGuide() {
    const categoryBox = $('guide-categories');
    const quickBox = $('guide-quickkeys');
    const entryBox = $('guide-entries');
    if (!categoryBox || !quickBox || !entryBox) return;
    categoryBox.innerHTML = [{id:'all',title:'Semua materi'}, ...guideTopics.map(t=>({id:t.id,title:t.title}))].map(t =>
      `<button type="button" class="guide-category ${guideState.topic===t.id?'active':''}" data-topic="${clean(t.id)}">${clean(t.title)}</button>`
    ).join('');
    categoryBox.querySelectorAll('[data-topic]').forEach(btn => btn.addEventListener('click', () => {
      guideState.topic = btn.dataset.topic; renderGuide();
    }));
    if (!quickBox.dataset.ready) {
      quickBox.innerHTML = guideQuickKeys.map((pair,i) =>
        `<button type="button" class="quickkey-chip" data-search="${clean(pair[0])}"><span>${clean(pair[0])}</span><b>${clean(pair[1])} ↗</b></button>`
      ).join('');
      quickBox.querySelectorAll('[data-search]').forEach(btn => btn.addEventListener('click', () => {
        $('guide-search').value = btn.dataset.search;
        guideState.query = btn.dataset.search.toLowerCase();
        guideState.topic = 'all'; renderGuide(); $('guide-search').focus();
      }));
      quickBox.dataset.ready = '1';
    }
    const query = guideState.query.trim().toLowerCase();
    const matched = [];
    guideTopics.forEach(topic => {
      if (guideState.topic !== 'all' && guideState.topic !== topic.id) return;
      topic.entries.forEach((entry,index) => {
        const haystack = [topic.title,topic.subtitle,entry.cue,entry.answer,entry.detail,entry.trap].join(' ').toLowerCase();
        if (!query || haystack.includes(query)) matched.push({topic,entry,index});
      });
    });
    $('guide-result-count').textContent = `${matched.length} ringkasan ditemukan`;
    $('guide-empty').classList.toggle('hidden', matched.length !== 0);
    entryBox.innerHTML = matched.map(({topic,entry,index}) =>
      `<article class="guide-entry">
        <div class="guide-entry-top"><span class="guide-entry-topic">${clean(topic.title)}</span><span class="guide-entry-number">KONSEP ${String(index+1).padStart(2,'0')}</span></div>
        <div class="guide-cue"><b>Jika soal menyebut:</b> ${clean(entry.cue)}</div>
        <div class="guide-answer">${clean(entry.answer)}</div>
        <div class="guide-detail">${clean(entry.detail)}</div>
        <div class="guide-trap"><b>Jangan tertukar:</b> ${clean(entry.trap)}</div>
      </article>`
    ).join('');
  }
  const summaryTopics = window.GEO_SUMMARY || [];
  const summaryState = {topic:'all', query:'', returnScreen:'home'};
  function openSummary(from) {
    summaryState.returnScreen = from;
    showScreen('summary');
    renderSummary();
  }
  function hexPolygon(cx,cy,r) {
    return Array.from({length:6},(_,i)=>{const a=(Math.PI/3*i)-Math.PI/6;return `${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`;}).join(' ');
  }
  function kCell(cx,cy,r,fill,label) {
    return `<polygon points="${hexPolygon(cx,cy,r)}" fill="${fill}" stroke="#fff" stroke-width="2"/><text x="${cx}" y="${cy+3}" fill="#355b46" text-anchor="middle" font-size="9" font-weight="700">${label}</text>`;
  }
  function renderKVisual() {
    const settings=[
      {k:3,label:'Prinsip pasar',part:'⅓',formula:'1 + 6 × ⅓ = 3',color:'#d7e8d8',why:'Pusat-pusat kecil di sudut hexagon berada di pertemuan 3 wilayah pasar tingkat atas. Karena dibagi ke 3 pusat, tiap pusat hanya menghitung ⅓ dari tiap wilayah tetangga.'},
      {k:4,label:'Prinsip transportasi',part:'½',formula:'1 + 6 × ½ = 4',color:'#dce7f2',why:'Pusat-pusat kecil di tengah sisi hexagon berada di batas 2 wilayah pelayanan. Karena dibagi ke 2 pusat, tiap pusat menghitung ½ dari tiap wilayah tetangga.'},
      {k:7,label:'Prinsip administrasi',part:'1',formula:'1 + 6 × 1 = 7',color:'#efe2ca',why:'Wilayah pusat kecil seluruhnya berada di dalam satu wilayah administrasi yang lebih tinggi. Tidak dibagi dengan pusat lain, sehingga dihitung utuh: 1.'}
    ];
    return `<div class="summary-visual-grid three">${settings.map(s=>{
      const cx=94,cy=68,r=24,off=[[0,-42],[37,-21],[37,21],[0,42],[-37,21],[-37,-21]];
      const cells=off.map(([dx,dy])=>kCell(cx+dx,cy+dy,r,s.color,s.part)).join('');
      return `<div class="summary-visual-card"><h4>K = ${s.k} · ${s.label}</h4><svg viewBox="0 0 188 145" role="img" aria-label="Tessellasi K ${s.k}, pusat 1 dan enam wilayah tetangga dengan kontribusi ${s.part}">${cells}${kCell(cx,cy,r,'#245b4a','1')}<text x="94" y="139" class="summary-k-label" text-anchor="middle">1 pusat + 6 tetangga</text></svg><div class="summary-k-formula">${s.formula}</div><div class="summary-k-note">${s.why}</div></div>`;
    }).join('')}</div>
    <div class="summary-note"><b>Mengapa pecahannya berbeda?</b> Pecahan menunjukkan seberapa besar bagian dari tiap pusat pelayanan kecil di sekitar yang masuk ke wilayah layanan pusat besar. Di titik sudut, satu pusat kecil dipakai bersama oleh 3 wilayah besar, jadi ⅓. Di tengah sisi, dipakai bersama oleh 2 wilayah besar, jadi ½. Pada prinsip administrasi, satu pusat kecil masuk sepenuhnya ke satu wilayah besar, jadi 1. Angka 1 pada rumus pertama selalu mewakili wilayah pusat itu sendiri.</div>`;
  }
  function renderRegionVisual() {
    return `<div class="summary-visual-grid two">
      <div class="summary-visual-card"><h4>Wilayah formal · keseragaman</h4><svg viewBox="0 0 270 160" role="img" aria-label="Area wilayah homogen dengan warna seragam"><path d="M27 30 L82 12 L141 26 L192 17 L238 48 L223 119 L163 144 L101 127 L47 142 L16 83Z" fill="#d5e7d8" stroke="#6d9c79" stroke-width="2"/><path d="M47 49 L91 31 L145 43 L188 36 L216 60 L197 108 L156 126 L102 109 L57 124 L32 82Z" fill="#acd0b4" stroke="#fff" stroke-width="2"/><text x="132" y="79" text-anchor="middle" font-size="13" fill="#285941" font-weight="700">CIRI SAMA</text><text x="132" y="96" text-anchor="middle" font-size="9" fill="#536d5a">homogen / seragam</text></svg><p>Contoh: wilayah dengan iklim atau jenis tanah yang relatif sama.</p></div>
      <div class="summary-visual-card"><h4>Wilayah fungsional · keterhubungan</h4><svg viewBox="0 0 270 160" role="img" aria-label="Satu pusat terhubung dengan lima permukiman sekitarnya"><g stroke="#8ba997" stroke-width="2.5" fill="none"><path d="M135 80 L48 34 M135 80 L222 34 M135 80 L42 125 M135 80 L224 125 M135 80 L135 19"/></g><g fill="#d8e7dc" stroke="#6d947a"><circle cx="48" cy="34" r="19"/><circle cx="222" cy="34" r="19"/><circle cx="42" cy="125" r="19"/><circle cx="224" cy="125" r="19"/><circle cx="135" cy="19" r="15"/></g><circle cx="135" cy="80" r="29" fill="#245b4a"/><text x="135" y="84" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">PUSAT</text><g fill="#315b48" font-size="8" text-anchor="middle"><text x="48" y="37">A</text><text x="222" y="37">B</text><text x="42" y="128">C</text><text x="224" y="128">D</text><text x="135" y="22">E</text></g></svg><p>Contoh: kota dan hinterland yang saling bertukar barang, jasa, dan pekerja.</p></div>
    </div>`;
  }
  function renderIPMVisual() {
    const blocks=[{x:10,title:'KESEHATAN',sub:'Umur harapan hidup',c:'#e4f0e5',tc:'#285b3d',icon:'♥'},{x:220,title:'PENDIDIKAN',sub:'HLS + RLS',c:'#e8edf5',tc:'#405c83',icon:'▤'},{x:430,title:'STANDAR HIDUP',sub:'Pengeluaran riil/kapita',c:'#f3eadb',tc:'#8a6838',icon:'↗'}];
    return `<svg viewBox="0 0 640 190" role="img" aria-label="Tiga dimensi IPM: kesehatan, pendidikan, standar hidup layak"><g font-family="Arial,sans-serif">${blocks.map(b=>`<rect x="${b.x}" y="12" width="190" height="106" rx="13" fill="${b.c}" stroke="#d7e2d7"/><text x="${b.x+95}" y="43" text-anchor="middle" fill="${b.tc}" font-size="19" font-weight="700">${b.icon}</text><text x="${b.x+95}" y="70" text-anchor="middle" fill="#24483b" font-size="12" font-weight="700">${b.title}</text><text x="${b.x+95}" y="91" text-anchor="middle" fill="#66776a" font-size="10">${b.sub}</text>`).join('')}<path d="M105 119 V145 H320 M315 119 V145 M525 119 V145 H320 V154" fill="none" stroke="#9bb39e" stroke-width="2"/><rect x="250" y="154" width="140" height="28" rx="14" fill="#245b4a"/><text x="320" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">IPM</text></g></svg>`;
  }
  function renderIndustryVisual() {
    return `<div class="summary-visual-grid two">
      <div class="summary-visual-card"><h4>Revolusi Industri 4.0</h4><div class="industry-hub"><span>AI</span><span>IoT</span><span>Big Data</span><span>Robotika</span><b>Produksi & layanan cerdas</b></div><p>Teknologi menghubungkan mesin, data, dan proses kerja agar lebih terintegrasi serta efisien.</p></div>
      <div class="summary-visual-card"><h4>Society 5.0</h4><div class="industry-hub society"><span>Manusia</span><span>AI</span><span>IoT</span><span>Kebutuhan sosial</span><b>Teknologi untuk kualitas hidup</b></div><p>Teknologi diarahkan untuk membantu mengatasi persoalan sosial dan kebutuhan manusia.</p></div>
    </div>`;
  }
  function svgSector(cx,cy,r,a1,a2,fill) {
    const p=(rad,a)=>[cx+rad*Math.cos(a),cy+rad*Math.sin(a)];
    const [x1,y1]=p(r,a1),[x2,y2]=p(r,a2);
    return `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${fill}" stroke="#fff" stroke-width="2"/>`;
  }
  function renderUrbanVisual() {
    const colors=['#d6e5d8','#e6d8bd','#dbe6ef','#e8d3cf','#e4e0ee','#d9e9e3'];
    let sector=Array.from({length:6},(_,i)=>svgSector(110,105,81,(-Math.PI/2)+(i*Math.PI/3),(-Math.PI/2)+((i+1)*Math.PI/3),colors[i])).join('');
    const ring=`<circle cx="110" cy="105" r="82" fill="none" stroke="#9eafa1" stroke-width="1"/><circle cx="110" cy="105" r="61" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="110" cy="105" r="40" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="110" cy="105" r="17" fill="#245b4a"/><text x="110" y="108" fill="#fff" font-size="8" text-anchor="middle" font-weight="700">CBD</text>`;
    const burgess=`<svg viewBox="0 0 230 220" role="img" aria-label="Model konsentris Burgess"><circle cx="110" cy="108" r="91" fill="#e9f0e8" stroke="#92ae97"/><circle cx="110" cy="108" r="73" fill="#dce9dd" stroke="#a6bca9"/><circle cx="110" cy="108" r="55" fill="#c8ddce" stroke="#9cb9a2"/><circle cx="110" cy="108" r="37" fill="#eddfc4" stroke="#c6a36a"/><circle cx="110" cy="108" r="18" fill="#245b4a"/><g font-size="10" fill="#294e3b" text-anchor="middle" font-weight="700"><text x="110" y="105" fill="#fff">1</text><text x="110" y="80">2</text><text x="110" y="61">3</text><text x="110" y="42">4</text><text x="110" y="25">5</text></g></svg>`;
    const hoyt=`<svg viewBox="0 0 230 220" role="img" aria-label="Model sektor Hoyt">${sector}${ring}<path d="M18 178 L204 40" stroke="#c88d3c" stroke-width="4" stroke-dasharray="6 4" opacity=".9"/><text x="115" y="205" text-anchor="middle" font-size="9" fill="#80633a">koridor transportasi</text></svg>`;
    const multi=`<svg viewBox="0 0 230 220" role="img" aria-label="Model inti berganda Harris dan Ullman"><rect x="8" y="10" width="214" height="190" rx="15" fill="#f4f7f3" stroke="#d9e3d9"/><path d="M22 108 C62 61 93 153 130 94 S184 62 215 100" fill="none" stroke="#c3d4c6" stroke-width="5"/><path d="M96 20 C125 64 120 133 176 190" fill="none" stroke="#decda9" stroke-width="4"/><circle cx="65" cy="91" r="24" fill="#245b4a"/><text x="65" y="94" fill="#fff" text-anchor="middle" font-size="8" font-weight="700">CBD</text><circle cx="171" cy="52" r="20" fill="#e5c696"/><text x="171" y="55" fill="#604b2a" text-anchor="middle" font-size="8" font-weight="700">Industri</text><circle cx="174" cy="148" r="18" fill="#c5d8e8"/><text x="174" y="151" fill="#34536c" text-anchor="middle" font-size="8" font-weight="700">Kampus</text><circle cx="49" cy="158" r="17" fill="#decde2"/><text x="49" y="161" fill="#65466a" text-anchor="middle" font-size="8" font-weight="700">Niaga</text></svg>`;
    return `<div class="summary-visual-grid three">
      <div class="summary-visual-card"><h4>Burgess · Konsentris</h4>${burgess}<ul class="summary-legend"><li><b>1</b> CBD / pusat kegiatan</li><li><b>2</b> Zona peralihan</li><li><b>3</b> Permukiman pekerja</li><li><b>4</b> Permukiman lebih baik</li><li><b>5</b> Zona komuter/penglaju</li></ul></div>
      <div class="summary-visual-card"><h4>Hoyt · Sektor</h4>${hoyt}<ul class="summary-legend"><li>Fungsi kota berbentuk irisan/sektor.</li><li>Perkembangan memanjang mengikuti koridor transportasi.</li></ul></div>
      <div class="summary-visual-card"><h4>Harris-Ullman · Inti berganda</h4>${multi}<ul class="summary-legend"><li>CBD menjadi salah satu inti.</li><li>Industri, kampus, bandara, niaga dapat menjadi inti lain.</li></ul></div>
    </div><div class="summary-note"><b>Petunjuk cepat:</b> lingkaran = Burgess; irisan/sektor = Hoyt; banyak pusat = Harris-Ullman. Zona pada model Burgess merupakan penggambaran teori yang disederhanakan.</div>`;
  }
  function renderRemoteVisual() {
    return `<div class="summary-visual-card"><h4>Alur penginderaan jauh</h4><svg viewBox="0 0 760 220" role="img" aria-label="Sumber energi, atmosfer, objek bumi, sensor dan wahana, pengolahan hingga informasi"><defs><marker id="rs-arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" stroke="#789984" fill="none"/></marker></defs>
      <g font-family="Arial,sans-serif"><circle cx="55" cy="73" r="25" fill="#f1dba8" stroke="#d5b96f"/><g stroke="#d5b96f" stroke-width="2"><path d="M55 34 V22 M55 124 V112 M16 73 H5 M105 73 H94"/></g><text x="55" y="137" text-anchor="middle" font-size="10" fill="#795f31" font-weight="700">Sumber energi</text><text x="55" y="151" text-anchor="middle" font-size="9" fill="#7b8b80">Matahari / aktif</text>
      <path d="M85 73 H130" stroke="#789984" stroke-width="2" marker-end="url(#rs-arr)"/>
      <rect x="137" y="42" width="110" height="62" rx="10" fill="#e8edf5" stroke="#c9d4e4"/><text x="192" y="68" text-anchor="middle" fill="#405c83" font-size="11" font-weight="700">Atmosfer</text><text x="192" y="84" text-anchor="middle" fill="#62758a" font-size="9">hamburan/serapan</text>
      <path d="M250 73 H291" stroke="#789984" stroke-width="2" marker-end="url(#rs-arr)"/>
      <rect x="298" y="42" width="110" height="62" rx="10" fill="#eaf2e8" stroke="#c9dcc9"/><text x="353" y="68" text-anchor="middle" fill="#315a42" font-size="11" font-weight="700">Objek bumi</text><text x="353" y="84" text-anchor="middle" fill="#647b68" font-size="9">memantulkan energi</text>
      <path d="M411 73 H453" stroke="#789984" stroke-width="2" marker-end="url(#rs-arr)"/>
      <rect x="460" y="30" width="112" height="86" rx="10" fill="#dcebe5" stroke="#bad2c7"/><text x="516" y="55" text-anchor="middle" fill="#285941" font-size="11" font-weight="700">Sensor</text><text x="516" y="73" text-anchor="middle" fill="#53685b" font-size="9">merekam energi</text><path d="M492 94 L516 81 L540 94" fill="none" stroke="#668d78" stroke-width="2"/><text x="516" y="132" text-anchor="middle" fill="#7b8d82" font-size="9">dibawa wahana</text>
      <path d="M575 73 H615" stroke="#789984" stroke-width="2" marker-end="url(#rs-arr)"/>
      <rect x="622" y="42" width="126" height="62" rx="10" fill="#f5eddf" stroke="#e3d3b6"/><text x="685" y="68" text-anchor="middle" fill="#84643a" font-size="11" font-weight="700">Informasi</text><text x="685" y="84" text-anchor="middle" fill="#786a52" font-size="9">olah dan interpretasi</text>
      <rect x="112" y="169" width="180" height="38" rx="9" fill="#f3f7f3" stroke="#d8e2d7"/><text x="202" y="185" text-anchor="middle" font-size="10" font-weight="700" fill="#315a42">Wahana / platform</text><text x="202" y="198" text-anchor="middle" font-size="9" fill="#64756a">satelit · pesawat · drone</text>
      <rect x="302" y="169" width="180" height="38" rx="9" fill="#f3f7f3" stroke="#d8e2d7"/><text x="392" y="185" text-anchor="middle" font-size="10" font-weight="700" fill="#315a42">Pengolahan citra</text><text x="392" y="198" text-anchor="middle" font-size="9" fill="#64756a">koreksi · komposit · klasifikasi</text>
      <rect x="492" y="169" width="180" height="38" rx="9" fill="#f3f7f3" stroke="#d8e2d7"/><text x="582" y="185" text-anchor="middle" font-size="10" font-weight="700" fill="#315a42">Hasil interpretasi</text><text x="582" y="198" text-anchor="middle" font-size="9" fill="#64756a">tutupan lahan · perubahan</text></g></svg><div class="summary-visual-caption"><b>Wahana</b> = platform pembawa alat, misalnya satelit, pesawat, drone. <b>Sensor</b> = alat perekam, misalnya kamera optik, sensor multispektral, radar, atau LiDAR.</div></div>
      <div class="summary-visual-card"><h4>Alur kerja Sistem Informasi Geografis (SIG)</h4><svg viewBox="0 0 760 210" role="img" aria-label="Alur SIG: input, penyimpanan dan pengelolaan, analisis, output"><defs><marker id="sig-arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" stroke="#789984" fill="none"/></marker></defs><g font-family="Arial,sans-serif">
      <rect x="8" y="30" width="166" height="120" rx="12" fill="#edf4ed" stroke="#cadbcd"/><text x="91" y="54" text-anchor="middle" fill="#285941" font-size="13" font-weight="700">1. INPUT</text><text x="91" y="82" text-anchor="middle" fill="#53685b" font-size="10">Peta / citra</text><text x="91" y="99" text-anchor="middle" fill="#53685b" font-size="10">GPS / survei</text><text x="91" y="116" text-anchor="middle" fill="#53685b" font-size="10">Tabel atribut</text><text x="91" y="136" text-anchor="middle" fill="#7f9184" font-size="8">spasial + nonspasial</text>
      <path d="M177 90 H198" stroke="#789984" stroke-width="2" marker-end="url(#sig-arr)"/>
      <rect x="206" y="30" width="166" height="120" rx="12" fill="#e8edf5" stroke="#cbd5e4"/><text x="289" y="54" text-anchor="middle" fill="#405c83" font-size="13" font-weight="700">2. KELOLA</text><text x="289" y="84" text-anchor="middle" fill="#536477" font-size="10">Geodatabase</text><text x="289" y="101" text-anchor="middle" fill="#536477" font-size="10">Penyimpanan</text><text x="289" y="118" text-anchor="middle" fill="#536477" font-size="10">Editing / validasi</text>
      <path d="M375 90 H396" stroke="#789984" stroke-width="2" marker-end="url(#sig-arr)"/>
      <rect x="404" y="30" width="166" height="120" rx="12" fill="#f5eddf" stroke="#e1d2b5"/><text x="487" y="54" text-anchor="middle" fill="#8a6838" font-size="13" font-weight="700">3. ANALISIS</text><text x="487" y="84" text-anchor="middle" fill="#6f604d" font-size="10">Overlay / buffer</text><text x="487" y="101" text-anchor="middle" fill="#6f604d" font-size="10">Network analysis</text><text x="487" y="118" text-anchor="middle" fill="#6f604d" font-size="10">Pola / kesesuaian</text>
      <path d="M573 90 H594" stroke="#789984" stroke-width="2" marker-end="url(#sig-arr)"/>
      <rect x="602" y="30" width="150" height="120" rx="12" fill="#e8f1ee" stroke="#c7d9d2"/><text x="677" y="54" text-anchor="middle" fill="#285941" font-size="13" font-weight="700">4. OUTPUT</text><text x="677" y="84" text-anchor="middle" fill="#53685b" font-size="10">Peta tematik</text><text x="677" y="101" text-anchor="middle" fill="#53685b" font-size="10">Tabel / grafik</text><text x="677" y="118" text-anchor="middle" fill="#53685b" font-size="10">Informasi keputusan</text>
      <rect x="94" y="169" width="572" height="29" rx="14" fill="#24483b"/><text x="380" y="188" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">Pendukung: hardware · software · data · brainware · metode</text></g></svg><div class="summary-visual-caption">Data masukan dapat berupa data spasial (lokasi/geometri) dan atribut (keterangan objek). SIG mengolahnya untuk menjawab pertanyaan keruangan.</div></div>
      <div class="summary-visual-card"><h4>Mengenali kenampakan citra satelit · ilustrasi skematis</h4><div class="summary-visual-grid two">
        <div><div class="satellite-mini-title">Warna alami (true colour)</div><svg viewBox="0 0 320 180" role="img" aria-label="Ilustrasi citra satelit warna alami"><rect width="320" height="180" fill="#77996d"/><path d="M0 0 H320 V45 L252 54 L208 34 L154 59 L96 39 L0 54Z" fill="#47754a"/><path d="M-10 139 C44 116 64 158 116 132 S207 97 231 127 S286 145 332 101" fill="none" stroke="#173f64" stroke-width="19"/><path d="M-10 139 C44 116 64 158 116 132 S207 97 231 127 S286 145 332 101" fill="none" stroke="#6797b2" stroke-width="5"/><g fill="#a6b68b" stroke="#e2d9aa" stroke-width="2"><rect x="12" y="72" width="42" height="25"/><rect x="60" y="72" width="38" height="25"/><rect x="12" y="102" width="42" height="24"/><rect x="60" y="102" width="38" height="24"/></g><g fill="#aeb3b0" stroke="#7e8c86"><rect x="132" y="12" width="30" height="18"/><rect x="168" y="12" width="37" height="22"/><rect x="128" y="37" width="35" height="18"/><rect x="170" y="40" width="30" height="18"/><rect x="244" y="76" width="31" height="18"/><rect x="279" y="79" width="27" height="17"/></g><g fill="#46714a"><circle cx="25" cy="20" r="13"/><circle cx="58" cy="24" r="14"/><circle cx="92" cy="18" r="12"/><circle cx="284" cy="150" r="15"/></g></svg><div class="summary-visual-caption">Vegetasi tampak hijau, air sering gelap/biru, area terbangun abu-abu. Penampilan bergantung sensor, musim, dan pemrosesan.</div></div>
        <div><div class="satellite-mini-title">Inframerah warna semu (false colour)</div><svg viewBox="0 0 320 180" role="img" aria-label="Ilustrasi citra satelit inframerah warna semu"><rect width="320" height="180" fill="#b9a9c2"/><path d="M0 0 H320 V45 L252 54 L208 34 L154 59 L96 39 L0 54Z" fill="#e34e50"/><path d="M-10 139 C44 116 64 158 116 132 S207 97 231 127 S286 145 332 101" fill="none" stroke="#101f4d" stroke-width="19"/><path d="M-10 139 C44 116 64 158 116 132 S207 97 231 127 S286 145 332 101" fill="none" stroke="#384f7a" stroke-width="5"/><g fill="#e46d66" stroke="#f1a49a" stroke-width="2"><rect x="12" y="72" width="42" height="25"/><rect x="60" y="72" width="38" height="25"/><rect x="12" y="102" width="42" height="24"/><rect x="60" y="102" width="38" height="24"/></g><g fill="#d6d9df" stroke="#85909d"><rect x="132" y="12" width="30" height="18"/><rect x="168" y="12" width="37" height="22"/><rect x="128" y="37" width="35" height="18"/><rect x="170" y="40" width="30" height="18"/><rect x="244" y="76" width="31" height="18"/><rect x="279" y="79" width="27" height="17"/></g><g fill="#df4b4d"><circle cx="25" cy="20" r="13"/><circle cx="58" cy="24" r="14"/><circle cx="92" cy="18" r="12"/><circle cx="284" cy="150" r="15"/></g></svg><div class="summary-visual-caption">Pada komposit inframerah dekat yang umum, vegetasi sehat sering tampak merah. Ini warna semu, bukan warna asli vegetasi.</div></div>
      </div>
      <div class="summary-real-image"><h4>Contoh citra satelit nyata · Landsat 7, Florida</h4><a href="https://science.nasa.gov/earth/earth-observatory/machaba-balu-preserve-florida-6641/" target="_blank" rel="noopener noreferrer"><img src="https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/6000/6641/timucuan_l7_1999296.jpg?crop=faces%2Cfocalpoint&amp;fit=clip&amp;h=705&amp;w=540" alt="Perbandingan citra warna alami dan warna semu dari kawasan Machaba Balu Preserve, Florida, oleh NASA" loading="lazy"></a><p>Panel atas menunjukkan true colour, sedangkan panel bawah adalah false colour. Pada komposit NASA ini, vegetasi tampak hijau terang dan air tampak gelap. <a href="https://science.nasa.gov/earth/earth-observatory/machaba-balu-preserve-florida-6641/" target="_blank" rel="noopener noreferrer">Lihat keterangan gambar NASA</a>.</p></div>
      <div class="summary-note"><b>Cara membaca citra:</b> sawah sering tampak sebagai petak geometris dan berulang; permukiman padat bertekstur kasar dengan pola jalan/bangunan; hutan memiliki tekstur tajuk tidak beraturan; sungai memanjang dan berkelok; bandara punya landasan panjang lurus plus apron dan terminal. Jangan menebak objek hanya dari warna. Pada komposit Landsat 8/9, true colour umum memakai band 4-3-2; color infrared 5-4-3 sering menampilkan vegetasi sehat berwarna merah. Kombinasi band lain dapat menghasilkan warna berbeda.</div></div>`;
  }
  function renderIndonesiaVisual() {
    return `<div class="summary-visual-card"><h4>Posisi silang Indonesia · skema, bukan peta skala</h4><svg viewBox="0 0 650 250" role="img" aria-label="Indonesia berada di antara Benua Asia dan Australia, Samudra Hindia dan Pasifik"><rect x="6" y="6" width="638" height="238" rx="15" fill="#eef4f1" stroke="#d8e4dc"/><rect x="18" y="55" width="132" height="160" rx="13" fill="#dce8ef"/><text x="84" y="132" fill="#315b7a" text-anchor="middle" font-size="12" font-weight="700">SAMUDRA</text><text x="84" y="149" fill="#315b7a" text-anchor="middle" font-size="12" font-weight="700">HINDIA</text><rect x="500" y="55" width="132" height="160" rx="13" fill="#dce8ef"/><text x="566" y="132" fill="#315b7a" text-anchor="middle" font-size="12" font-weight="700">SAMUDRA</text><text x="566" y="149" fill="#315b7a" text-anchor="middle" font-size="12" font-weight="700">PASIFIK</text><rect x="165" y="54" width="320" height="43" rx="12" fill="#dce8d8"/><text x="325" y="81" text-anchor="middle" fill="#315b48" font-size="12" font-weight="700">BENUA ASIA (UTARA)</text><rect x="165" y="173" width="320" height="42" rx="12" fill="#e6dfc9"/><text x="325" y="199" text-anchor="middle" fill="#79633c" font-size="12" font-weight="700">BENUA AUSTRALIA (SELATAN)</text><g fill="#2f7159"><path d="M215 126 l30 -7 19 8 -11 8 -25 -2z"/><path d="M268 122 l24 -5 14 6 -19 8 -20 -2z"/><path d="M311 129 l32 -7 19 9 -20 8 -27 -2z"/><path d="M365 132 l26 -4 15 9 -21 7 -23 -4z"/></g><text x="325" y="157" text-anchor="middle" fill="#24483b" font-size="14" font-weight="700">INDONESIA</text><text x="325" y="168" text-anchor="middle" fill="#61766a" font-size="9">posisi silang dua benua dan dua samudra</text></svg></div>`;
  }
  function renderTradeVisual() {
    const steps=[{x:8,y:130,w:145,h:60,n:'1 · FTA',d:'Tarif internal turun',c:'#eaf2e8',tc:'#285941'},{x:171,y:100,w:145,h:90,n:'2 · Customs Union',d:'+ tarif eksternal bersama',c:'#e6edf4',tc:'#405d83'},{x:334,y:70,w:145,h:120,n:'3 · Pasar Bersama',d:'+ mobilitas faktor produksi',c:'#f4eddf',tc:'#8a6838'},{x:497,y:40,w:145,h:150,n:'4 · Uni Ekonomi',d:'+ koordinasi kebijakan',c:'#dcebe4',tc:'#285941'}];
    return `<div class="summary-visual-card"><h4>Tahapan integrasi ekonomi · semakin dalam ke kanan</h4><svg viewBox="0 0 650 220" role="img" aria-label="FTA, customs union, common market, economic union"><g font-family="Arial,sans-serif">${steps.map(s=>`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="10" fill="${s.c}" stroke="#d8e2d8"/><text x="${s.x+s.w/2}" y="${s.y+25}" text-anchor="middle" font-size="11" font-weight="700" fill="${s.tc}">${s.n}</text><text x="${s.x+s.w/2}" y="${s.y+46}" text-anchor="middle" font-size="9" fill="#64756a">${s.d}</text>`).join('')}<path d="M153 171 H166 M316 150 H329 M479 130 H492" stroke="#789984" stroke-width="2"/><text x="10" y="17" font-size="9" fill="#7b8d82">LINGKUP INTEGRASI MAKIN LUAS →</text></g></svg><p>FTA mengurangi hambatan internal; customs union menambah tarif eksternal bersama; pasar bersama membuka mobilitas faktor produksi; uni ekonomi menambah koordinasi kebijakan ekonomi.</p></div>
      <div class="world-map-module">
        <div class="world-map-heading"><div><h4>Peta Dunia · Negara Maju dan Berkembang</h4><p>Klik negara untuk melihat kelompok ekonomi, GDP, GDP per kapita, populasi, dan usia harapan hidup.</p></div><span class="world-map-badge">PETA INTERAKTIF</span></div>
        <div class="world-map-controls">
          <label class="world-control-label" for="world-map-layer">Warna peta berdasarkan</label>
          <select id="world-map-layer" class="world-map-select">
            <option value="imf">Klasifikasi IMF: Negara Maju / Negara Berkembang</option>
            <option value="wb">Kelompok pendapatan Bank Dunia</option>
          </select>
          <label class="world-control-label" for="world-country-search">Cari negara</label>
          <input id="world-country-search" class="world-map-search" type="search" list="world-country-options" placeholder="Misalnya: Jerman, Indonesia, Jepang..." autocomplete="off">
          <datalist id="world-country-options"></datalist>
        </div>
        <div class="world-map-layout">
          <div class="world-map-stage">
            <div class="world-map-toolbar" aria-label="Kontrol zoom peta">
              <button id="world-zoom-in" class="world-map-zoom-button" type="button" aria-label="Perbesar peta" title="Perbesar">+</button>
              <button id="world-zoom-out" class="world-map-zoom-button" type="button" aria-label="Perkecil peta" title="Perkecil">−</button>
              <button id="world-zoom-reset" class="world-map-reset-button" type="button" title="Tampilkan seluruh dunia">Seluruh dunia</button>
              <span id="world-zoom-level" class="world-map-zoom-level">100%</span>
            </div>
            <div id="world-map-loading" class="world-map-loading">Memuat batas negara dunia...</div>
            <svg id="world-map-svg" class="world-map-svg" viewBox="0 0 1000 500" role="img" aria-label="Peta dunia interaktif. Gunakan tombol zoom, roda mouse, atau gerakan pinch untuk memperbesar."></svg>
            <div id="world-map-status" class="world-map-status">Gunakan tombol +/−, scroll, atau pinch di layar sentuh untuk memperbesar peta.</div>
          </div>
          <aside id="world-country-panel" class="world-country-panel">
            <div class="world-country-empty"><span class="world-country-globe">◎</span><b>Pilih sebuah negara</b><p>Pilih langsung pada peta atau gunakan kolom pencarian.</p></div>
          </aside>
        </div>
        <div id="world-map-legend" class="world-map-legend"></div>
        <div class="world-map-notes">
          <p><b>Cara membaca:</b> kelompok IMF membedakan advanced economies dan emerging market and developing economies. Kelompok pendapatan World Bank membagi negara menjadi high, upper-middle, lower-middle, dan low income. Keduanya bukan klasifikasi yang sama.</p>
          <p><b>Catatan indikator:</b> GDP dan GDP per kapita menggunakan US$ harga berlaku (current US$), bukan PPP. Setiap indikator menampilkan tahun terbaru yang tersedia, sehingga tahunnya dapat berbeda antarindikator dan antarnegara. GDP per kapita adalah rata-rata output per penduduk, bukan ukuran pemerataan atau pendapatan median.</p>
          <p class="world-map-attribution">Batas negara: Natural Earth, GeoJSON Atlas (CC0), skala global 1:50m. Peta ini menunjukkan batas negara pada tingkat nasional, bukan batas provinsi/state. Statistik: World Bank, World Development Indicators. Klasifikasi advanced/emerging: IMF World Economic Outlook, daftar kelompok negara April 2026. Batas wilayah mengikuti dataset peta dan tidak dimaksudkan untuk menyatakan posisi atas sengketa batas.</p>
          <div class="world-map-source-links"><a href="https://data.worldbank.org/" target="_blank" rel="noopener noreferrer">World Bank Open Data</a><a href="https://www.imf.org/-/media/files/publications/weo/2026/april/english/statsappendix.pdf" target="_blank" rel="noopener noreferrer">IMF WEO, April 2026, Table B</a><a href="https://github.com/BenPortner/geojson-atlas" target="_blank" rel="noopener noreferrer">Natural Earth GeoJSON (CC0)</a></div>
        </div>
      </div>`;
  }
  const WORLD_GEOJSON_URL = 'https://raw.githubusercontent.com/BenPortner/geojson-atlas/main/geojson/natural_earth/world/50m/ne_50m_admin_0_countries.geojson';
  const WORLD_BANK_API = 'https://api.worldbank.org/v2';
  const WORLD_INDICATORS = {
    gdp: 'NY.GDP.MKTP.CD',
    gdpPerCapita: 'NY.GDP.PCAP.CD',
    population: 'SP.POP.TOTL',
    life: 'SP.DYN.LE00.IN'
  };
  const IMF_ADVANCED = new Set('AND AUS AUT BEL BGR CAN HRV CYP CZE DNK EST FIN FRA DEU GRC HKG ISL IRL ISR ITA JPN KOR LVA LIE LTU LUX MAC MLT NLD NZL NOR PRT PRI SMR SGP SVK SVN ESP SWE CHE TWN GBR USA'.split(' '));
  const IMF_NOT_MONITORED = new Set(['CUB','PRK']);
  const WB_CODE_ALIASES = {KOS:'XKX',KSV:'XKX'};
  const worldMapState = {
    geojson:null, geoPromise:null, data:null, dataPromise:null,
    selectedIso:'IDN', layer:'imf', features:[], dataError:false,
    view:{scale:1,x:0,y:0}, activePointers:new Map(), gesture:null, ignoreClickUntil:0
  };
  function worldFetchJson(url) {
    return fetch(url).then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    });
  }
  function wbRows(payload) {
    return Array.isArray(payload) && Array.isArray(payload[1]) ? payload[1] : [];
  }
  function loadWorldBankStatistics() {
    if (worldMapState.dataPromise) return worldMapState.dataPromise;
    worldMapState.dataPromise = Promise.all([
      worldFetchJson(WORLD_BANK_API + '/country?format=json&per_page=400'),
      worldFetchJson(WORLD_BANK_API + '/country/all/indicator/' + WORLD_INDICATORS.gdp + '?format=json&mrnev=1&per_page=1000'),
      worldFetchJson(WORLD_BANK_API + '/country/all/indicator/' + WORLD_INDICATORS.gdpPerCapita + '?format=json&mrnev=1&per_page=1000'),
      worldFetchJson(WORLD_BANK_API + '/country/all/indicator/' + WORLD_INDICATORS.population + '?format=json&mrnev=1&per_page=1000'),
      worldFetchJson(WORLD_BANK_API + '/country/all/indicator/' + WORLD_INDICATORS.life + '?format=json&mrnev=1&per_page=1000')
    ]).then(function(responses) {
      const metadata = wbRows(responses[0]).filter(function(c) {
        return c && c.id && c.region && c.region.id !== 'NA';
      });
      const countries = {};
      metadata.forEach(function(c) { countries[c.id] = c; });
      const metrics = {};
      const metricNames = ['gdp','gdpPerCapita','population','life'];
      metricNames.forEach(function(name,i) {
        wbRows(responses[i+1]).forEach(function(row) {
          const code = row && row.countryiso3code;
          if (!code || row.value === null || row.value === undefined) return;
          if (!metrics[code]) metrics[code] = {};
          metrics[code][name] = {value:Number(row.value),year:String(row.date || '')};
        });
      });
      worldMapState.data = {countries:countries,metrics:metrics};
      worldMapState.dataError = false;
      return worldMapState.data;
    }).catch(function(error) {
      worldMapState.dataError = true;
      worldMapState.data = {countries:{},metrics:{}};
      throw error;
    });
    return worldMapState.dataPromise;
  }
  function mapFeatureIso(feature) {
    const p = feature.properties || {};
    const adm=String(p.ADM0_A3 || '');
    const eh=String(p.ISO_A3_EH || '');
    const code=adm && adm !== '-99' ? adm : (eh && eh !== '-99' ? eh : p.ISO_A3);
    return String(code || '').toUpperCase();
  }
  const COUNTRY_NAME_ID_OVERRIDES = {
    CI:'Pantai Gading', CZ:'Ceko', NL:'Belanda', GB:'Inggris', US:'Amerika Serikat',
    KR:'Korea Selatan', KP:'Korea Utara', CD:'Republik Demokratik Kongo', CG:'Republik Kongo',
    AE:'Uni Emirat Arab', RU:'Rusia', TR:'Turki', BO:'Bolivia', BN:'Brunei Darussalam',
    LA:'Laos', MM:'Myanmar', MK:'Makedonia Utara', MD:'Moldova', LK:'Sri Lanka',
    TL:'Timor-Leste', CV:'Cabo Verde', VA:'Vatikan', VN:'Vietnam', JP:'Jepang',
    DE:'Jerman', FR:'Prancis', ES:'Spanyol', IT:'Italia', GR:'Yunani', HU:'Hungaria',
    PL:'Polandia', SE:'Swedia', NO:'Norwegia', FI:'Finlandia', DK:'Denmark',
    CH:'Swiss', AT:'Austria', BE:'Belgia', PT:'Portugal', IE:'Irlandia', IS:'Islandia',
    EG:'Mesir', MA:'Maroko', DZ:'Aljazair', TN:'Tunisia', NG:'Nigeria', ET:'Etiopia',
    ZA:'Afrika Selatan', KE:'Kenya', NZ:'Selandia Baru', AU:'Australia', CN:'Tiongkok',
    IN:'India', PK:'Pakistan', BD:'Bangladesh', NP:'Nepal', SA:'Arab Saudi', QA:'Qatar',
    SG:'Singapura', MY:'Malaysia', PH:'Filipina', KH:'Kamboja', MX:'Meksiko', BR:'Brasil',
    AR:'Argentina', CL:'Cile', CO:'Kolombia', PE:'Peru', EC:'Ekuador', IR:'Iran',
    SY:'Suriah', TZ:'Tanzania'
  };
  const COUNTRY_REGION_ID = {
    EAS:'Asia Timur dan Pasifik', ECS:'Eropa dan Asia Tengah',
    LCN:'Amerika Latin dan Karibia', MEA:'Timur Tengah dan Afrika Utara',
    NAC:'Amerika Utara', SAS:'Asia Selatan', SSF:'Afrika Sub-Sahara'
  };
  const COUNTRY_INCOME_ID = {
    HIC:'Pendapatan tinggi', UMC:'Pendapatan menengah atas',
    LMC:'Pendapatan menengah bawah', LIC:'Pendapatan rendah'
  };
  const COUNTRY_NAME_DISPLAY = (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function')
    ? new Intl.DisplayNames(['id'], {type:'region'}) : null;
  function mapFeatureName(feature) {
    const p=feature.properties || {};
    return p.ADMIN || p.NAME_EN || p.NAME || 'Wilayah tidak diketahui';
  }
  function mapFeatureNameId(feature) {
    const p=feature.properties || {};
    const iso2=String((p.ISO_A2 && p.ISO_A2!=='-99' ? p.ISO_A2 : (p.ISO_A2_EH || ''))).toUpperCase();
    if (COUNTRY_NAME_ID_OVERRIDES[iso2]) return COUNTRY_NAME_ID_OVERRIDES[iso2];
    if (iso2==='CN-TW' || p.ADM0_A3==='TWN' || p.ISO_A3==='TWN') return 'Taiwan';
    // Intl.DisplayNames expects a two-letter region code here. Some map features
    // use composite identifiers such as CN-TW, which otherwise throw RangeError.
    if (COUNTRY_NAME_DISPLAY && /^[A-Z]{2}$/.test(iso2)) {
      try {
        const localized=COUNTRY_NAME_DISPLAY.of(iso2);
        if (localized && localized!==iso2) return localized;
      } catch (_error) {
        // Fall back to the dataset's English name for an unknown region code.
      }
    }
    return mapFeatureName(feature);
  }
  function worldBankRegionId(meta, feature) {
    const id=meta && meta.region ? meta.region.id : '';
    return COUNTRY_REGION_ID[id] || (feature.properties && feature.properties.CONTINENT) || 'Tidak tersedia';
  }
  function mapProjection(point) {
    const lon=Math.max(-180,Math.min(180,Number(point[0])));
    const lat=Math.max(-89.5,Math.min(89.5,Number(point[1])));
    return [((lon+180)/360)*1000,((90-lat)/180)*500];
  }
  function mapRingPath(ring) {
    if (!Array.isArray(ring) || !ring.length) return '';
    let d='';
    ring.forEach(function(point,i) {
      const xy=mapProjection(point);
      d+=(i===0?'M':'L')+xy[0].toFixed(1)+','+xy[1].toFixed(1);
    });
    return d+'Z';
  }
  function mapGeometryPath(geometry) {
    if (!geometry) return '';
    let polygons=[];
    if (geometry.type==='Polygon') polygons=[geometry.coordinates];
    else if (geometry.type==='MultiPolygon') polygons=geometry.coordinates;
    else return '';
    return polygons.map(function(poly) {
      return poly.map(mapRingPath).join('');
    }).join('');
  }
  function getWorldBankCode(iso) {
    return WB_CODE_ALIASES[iso] || iso;
  }
  function worldIncomeClass(iso) {
    const meta=worldMapState.data && worldMapState.data.countries[getWorldBankCode(iso)];
    const code=meta && meta.incomeLevel ? meta.incomeLevel.id : '';
    if (code==='HIC') return 'wb-high';
    if (code==='UMC') return 'wb-upper';
    if (code==='LMC') return 'wb-lower';
    if (code==='LIC') return 'wb-low';
    return 'unclassified';
  }
  function worldMapClass(iso) {
    if (worldMapState.layer==='imf') {
      if (IMF_ADVANCED.has(iso)) return 'imf-advanced';
      if (IMF_NOT_MONITORED.has(iso)) return 'unclassified';
      return 'imf-emerging';
    }
    return worldIncomeClass(iso);
  }
  function worldMapLegend() {
    const box=$('world-map-legend');
    if (!box) return;
    const items=worldMapState.layer==='imf'
      ? [['imf-advanced','Negara maju (IMF)'],['imf-emerging','Negara berkembang dan emerging (IMF)'],['unclassified','Tidak diklasifikasikan']]
      : [['wb-high','Pendapatan tinggi'],['wb-upper','Pendapatan menengah atas'],['wb-lower','Pendapatan menengah bawah'],['wb-low','Pendapatan rendah'],['unclassified','Data tidak tersedia']];
    box.innerHTML=items.map(function(item) {
      return '<span class="world-legend-item"><i class="world-swatch '+item[0]+'"></i>'+item[1]+'</span>';
    }).join('');
  }
  function clampWorldMapView() {
    const v=worldMapState.view;
    v.scale=Math.max(1,Math.min(18,v.scale));
    v.x=Math.max(1000*(1-v.scale),Math.min(0,v.x));
    v.y=Math.max(500*(1-v.scale),Math.min(0,v.y));
  }
  function updateWorldMapZoomLabel() {
    const label=$('world-zoom-level');
    if (label) label.textContent=Math.round(worldMapState.view.scale*100)+'%';
  }
  function applyWorldMapTransform() {
    const group=$('world-country-layer');
    if (!group) return;
    clampWorldMapView();
    const v=worldMapState.view;
    group.setAttribute('transform','translate('+v.x.toFixed(2)+' '+v.y.toFixed(2)+') scale('+v.scale.toFixed(4)+')');
    updateWorldMapZoomLabel();
  }
  function worldMapLocalPoint(event,svg) {
    const rect=svg.getBoundingClientRect();
    return {
      x:Math.max(0,Math.min(1000,(event.clientX-rect.left)/Math.max(1,rect.width)*1000)),
      y:Math.max(0,Math.min(500,(event.clientY-rect.top)/Math.max(1,rect.height)*500))
    };
  }
  function zoomWorldMapAt(factor,x,y) {
    const v=worldMapState.view;
    const next=Math.max(1,Math.min(18,v.scale*factor));
    const px=Number.isFinite(x)?x:500, py=Number.isFinite(y)?y:250;
    const anchorX=(px-v.x)/v.scale, anchorY=(py-v.y)/v.scale;
    v.scale=next;
    v.x=px-anchorX*next;
    v.y=py-anchorY*next;
    applyWorldMapTransform();
  }
  function resetWorldMapZoom() {
    worldMapState.view={scale:1,x:0,y:0};
    applyWorldMapTransform();
  }
  function zoomWorldMapToFeature(feature) {
    if (!feature || !feature.geometry) return;
    let minLon=180,maxLon=-180,minLat=90,maxLat=-90;
    function visit(value) {
      if (!Array.isArray(value)) return;
      if (value.length>=2 && typeof value[0]==='number' && typeof value[1]==='number') {
        minLon=Math.min(minLon,value[0]); maxLon=Math.max(maxLon,value[0]);
        minLat=Math.min(minLat,value[1]); maxLat=Math.max(maxLat,value[1]);
        return;
      }
      value.forEach(visit);
    }
    visit(feature.geometry.coordinates);
    if (minLon>maxLon || minLat>maxLat) return;
    const left=((minLon+180)/360)*1000, right=((maxLon+180)/360)*1000;
    const top=((90-Math.max(-89.5,maxLat))/180)*500, bottom=((90-Math.min(89.5,minLat))/180)*500;
    const width=Math.max(2,right-left), height=Math.max(2,bottom-top);
    const scale=Math.max(2,Math.min(18,860/width,390/height));
    worldMapState.view={scale:scale,x:500-((left+right)/2)*scale,y:250-((top+bottom)/2)*scale};
    applyWorldMapTransform();
  }
  function bindWorldMapInteractions(svg) {
    if (!svg || svg.dataset.zoomBound) return;
    svg.addEventListener('wheel',function(event) {
      event.preventDefault();
      const point=worldMapLocalPoint(event,svg);
      zoomWorldMapAt(event.deltaY<0?1.18:1/1.18,point.x,point.y);
    },{passive:false});
    svg.addEventListener('pointerdown',function(event) {
      if (event.pointerType==='mouse' && event.button!==0) return;
      const point=worldMapLocalPoint(event,svg);
      const hit=event.target && event.target.closest ? event.target.closest('path[data-iso]') : null;
      worldMapState.activePointers.set(event.pointerId,{clientX:event.clientX,clientY:event.clientY,point:point,iso:hit?hit.dataset.iso:null,element:hit});
      if (worldMapState.activePointers.size>=2) {
        // Capture only for a two-finger gesture. A normal tap keeps its native
        // target so the browser click can still identify the exact country.
        if (svg.setPointerCapture) {
          worldMapState.activePointers.forEach(function(_record,pointerId) {
            try { svg.setPointerCapture(pointerId); } catch(_error) {}
          });
        }
        const pair=Array.from(worldMapState.activePointers.values()).slice(0,2);
        const centerX=(pair[0].point.x+pair[1].point.x)/2;
        const centerY=(pair[0].point.y+pair[1].point.y)/2;
        const dx=pair[1].clientX-pair[0].clientX, dy=pair[1].clientY-pair[0].clientY;
        worldMapState.gesture={
          mode:'pinch',distance:Math.max(1,Math.hypot(dx,dy)),scale:worldMapState.view.scale,
          anchorX:(centerX-worldMapState.view.x)/worldMapState.view.scale,
          anchorY:(centerY-worldMapState.view.y)/worldMapState.view.scale,
          moved:false
        };
      } else {
        worldMapState.gesture={
          mode:'pan',pointerId:event.pointerId,startX:point.x,startY:point.y,
          startClientX:event.clientX,startClientY:event.clientY,
          originX:worldMapState.view.x,originY:worldMapState.view.y,moved:false
        };
      }
    });
    svg.addEventListener('pointermove',function(event) {
      const record=worldMapState.activePointers.get(event.pointerId);
      if (!record) return;
      record.clientX=event.clientX; record.clientY=event.clientY; record.point=worldMapLocalPoint(event,svg);
      const gesture=worldMapState.gesture;
      if (!gesture) return;
      if (worldMapState.activePointers.size>=2 && gesture.mode==='pinch') {
        const pair=Array.from(worldMapState.activePointers.values()).slice(0,2);
        const centerX=(pair[0].point.x+pair[1].point.x)/2;
        const centerY=(pair[0].point.y+pair[1].point.y)/2;
        const dx=pair[1].clientX-pair[0].clientX, dy=pair[1].clientY-pair[0].clientY;
        const distance=Math.max(1,Math.hypot(dx,dy));
        const next=Math.max(1,Math.min(18,gesture.scale*distance/gesture.distance));
        worldMapState.view.scale=next;
        worldMapState.view.x=centerX-gesture.anchorX*next;
        worldMapState.view.y=centerY-gesture.anchorY*next;
        gesture.moved=true;
        applyWorldMapTransform();
      } else if (worldMapState.activePointers.size===1 && gesture.mode==='pan' && worldMapState.view.scale>1.01) {
        const clientDx=event.clientX-gesture.startClientX;
        const clientDy=event.clientY-gesture.startClientY;
        // Small hand jitter during a tap should not turn a country click into a pan.
        if (!gesture.moved && Math.hypot(clientDx,clientDy)<7) return;
        gesture.moved=true;
        if (!gesture.captured && svg.setPointerCapture) {
          try { svg.setPointerCapture(event.pointerId); gesture.captured=true; } catch(_error) {}
        }
        const dx=record.point.x-gesture.startX, dy=record.point.y-gesture.startY;
        worldMapState.view.x=gesture.originX+dx;
        worldMapState.view.y=gesture.originY+dy;
        applyWorldMapTransform();
      }
    });
    function finishPointer(event,allowTap) {
      const gesture=worldMapState.gesture;
      const pointer=worldMapState.activePointers.get(event.pointerId);
      const isSingleTap=!!(allowTap && pointer && gesture && gesture.mode==='pan' &&
        !gesture.moved && worldMapState.activePointers.size===1);
      if (isSingleTap && pointer.iso) {
        selectWorldCountry(pointer.iso);
        // Clear the browser's rectangular focus annotation after a pointer selection.
        if (pointer.element && typeof pointer.element.blur==='function') pointer.element.blur();
        // The native click may be retargeted to the SVG because pointer capture is active.
        // Selection is already handled here, so suppress that follow-up click.
        worldMapState.ignoreClickUntil=Date.now()+350;
      } else if (gesture && gesture.moved) {
        worldMapState.ignoreClickUntil=Date.now()+280;
      }
      worldMapState.activePointers.delete(event.pointerId);
      if (worldMapState.activePointers.size===1) {
        const entry=Array.from(worldMapState.activePointers.entries())[0];
        const point=entry[1].point;
        worldMapState.gesture={
          mode:'pan',pointerId:entry[0],startX:point.x,startY:point.y,
          startClientX:entry[1].clientX,startClientY:entry[1].clientY,
          originX:worldMapState.view.x,originY:worldMapState.view.y,moved:!!(gesture&&gesture.moved)
        };
      } else if (worldMapState.activePointers.size===0) {
        worldMapState.gesture=null;
      }
    }
    svg.addEventListener('pointerup',function(event){finishPointer(event,true);});
    svg.addEventListener('pointercancel',function(event){finishPointer(event,false);});
    svg.addEventListener('click',function(event) {
      if (Date.now()<worldMapState.ignoreClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const target=event.target.closest('path[data-iso]');
      if (target) selectWorldCountry(target.dataset.iso);
    });
    const plus=$('world-zoom-in'), minus=$('world-zoom-out'), reset=$('world-zoom-reset');
    if (plus) plus.addEventListener('click',function(){zoomWorldMapAt(1.5,500,250);});
    if (minus) minus.addEventListener('click',function(){zoomWorldMapAt(1/1.5,500,250);});
    if (reset) reset.addEventListener('click',resetWorldMapZoom);
    svg.dataset.zoomBound='1';
  }
  function drawWorldMap() {
    const svg=$('world-map-svg');
    if (!svg || !worldMapState.geojson) return;
    const features=(worldMapState.geojson.features || []).filter(function(f) {
      return f && f.geometry && mapFeatureName(f)!=='Antarctica';
    });
    worldMapState.features=features;
    const paths=features.map(function(feature) {
      const iso=mapFeatureIso(feature), nameEn=mapFeatureName(feature), nameId=mapFeatureNameId(feature), d=mapGeometryPath(feature.geometry);
      if (!d) return '';
      return '<path class="world-country '+worldMapClass(iso)+'" data-iso="'+clean(iso)+'" data-name="'+clean(nameId)+'" data-name-en="'+clean(nameEn)+'" d="'+d+'" fill-rule="evenodd" role="button" aria-label="Pilih '+clean(nameId)+'" style="outline:none"><title>'+clean(nameId)+'</title></path>';
    }).join('');
    svg.innerHTML='<rect x="0" y="0" width="1000" height="500" class="world-ocean"/><g id="world-country-layer" class="world-country-layer">'+paths+'</g>';
    if (!svg.dataset.keyboardBound) {
      svg.addEventListener('keydown',function(event) {
        const target=event.target.closest('path[data-iso]');
        if (target && (event.key==='Enter' || event.key===' ')) {
          event.preventDefault(); selectWorldCountry(target.dataset.iso);
        }
      });
      svg.dataset.keyboardBound='1';
    }
    bindWorldMapInteractions(svg);
    applyWorldMapTransform();
    const loading=$('world-map-loading');
    if (loading) loading.classList.add('hidden');
    const status=$('world-map-status');
    if (status) status.textContent=worldMapState.data ? 'Klik salah satu batas negara untuk membuka profil dan indikatornya.' : 'Batas negara siap. Sedang memuat statistik World Bank...';
    worldMapLegend();
    const options=$('world-country-options');
    if (options) options.innerHTML=features.map(function(feature) {
      const nameId=mapFeatureNameId(feature), nameEn=mapFeatureName(feature);
      return '<option value="'+clean(nameId)+'"></option><option value="'+clean(nameEn)+'"></option>';
    }).join('');
    updateWorldMapColours();
    if (!worldMapState.selectedIso && features.some(function(f){return mapFeatureIso(f)==='IDN';})) {
      worldMapState.selectedIso='IDN';
    }
    if (worldMapState.selectedIso) renderWorldCountryPanel(worldMapState.selectedIso);
  }
  function updateWorldMapColours() {
    const svg=$('world-map-svg');
    if (!svg) return;
    svg.querySelectorAll('path[data-iso]').forEach(function(path) {
      const iso=path.dataset.iso;
      const base='world-country '+worldMapClass(iso);
      path.setAttribute('class',base+(iso===worldMapState.selectedIso?' selected':''));
    });
  }
  function selectWorldCountry(iso) {
    worldMapState.selectedIso=iso;
    updateWorldMapColours();
    renderWorldCountryPanel(iso);
  }
  function formatWorldNumber(value,kind) {
    if (value===null || value===undefined || !Number.isFinite(Number(value))) return 'Belum tersedia';
    const n=Number(value);
    if (kind==='money-total') return 'US$ '+new Intl.NumberFormat('id-ID',{notation:'compact',maximumFractionDigits:2}).format(n);
    if (kind==='money-pc') return 'US$ '+new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(n);
    if (kind==='population') return new Intl.NumberFormat('id-ID',{notation:'compact',maximumFractionDigits:2}).format(n)+' jiwa';
    if (kind==='life') return new Intl.NumberFormat('id-ID',{maximumFractionDigits:1}).format(n)+' tahun';
    return String(value);
  }
  function worldMetricCard(label,metric,kind) {
    if (!metric) return '<div class="world-metric-card"><span>'+label+'</span><b>Belum tersedia</b><small>Tidak ada observasi terbaru pada sumber.</small></div>';
    return '<div class="world-metric-card"><span>'+label+'</span><b>'+formatWorldNumber(metric.value,kind)+'</b><small>Tahun data: '+clean(metric.year)+'</small></div>';
  }
  function renderWorldCountryPanel(iso) {
    const panel=$('world-country-panel');
    if (!panel) return;
    const feature=worldMapState.features.find(function(f){return mapFeatureIso(f)===iso;});
    if (!feature) return;
    const name=mapFeatureNameId(feature);
    const wbCode=getWorldBankCode(iso);
    const meta=worldMapState.data && worldMapState.data.countries[wbCode];
    const metrics=worldMapState.data && worldMapState.data.metrics[wbCode] || {};
    const imf=IMF_ADVANCED.has(iso) ? 'Negara maju (IMF)' : (IMF_NOT_MONITORED.has(iso) ? 'Tidak masuk klasifikasi IMF' : 'Negara berkembang dan emerging (IMF)');
    const income=meta && meta.incomeLevel && meta.incomeLevel.id ? (COUNTRY_INCOME_ID[meta.incomeLevel.id] || meta.incomeLevel.value || 'Tidak tersedia') : 'Data klasifikasi pendapatan belum tersedia';
    const region=worldBankRegionId(meta,feature);
    const dataLoading=!worldMapState.data && !worldMapState.dataError;
    const warning=worldMapState.dataError ? 'Data World Bank belum berhasil dimuat. Periksa koneksi internet, lalu muat ulang halaman.' : (dataLoading ? 'Sedang mengambil indikator terbaru dari World Bank...' : '');
    panel.innerHTML='<div class="world-panel-kicker">PROFIL NEGARA</div><h5>'+clean(name)+'</h5><div class="world-panel-meta"><span>'+clean(iso)+'</span><span>'+clean(region)+'</span></div><div class="world-classification-row"><div><small>Klasifikasi IMF</small><b>'+clean(imf)+'</b></div><div><small>Kelompok pendapatan World Bank</small><b>'+clean(income)+'</b></div></div>'+(warning?'<div class="world-data-warning">'+clean(warning)+'</div>':'')+'<div class="world-metric-grid">'+worldMetricCard('PDB total',metrics.gdp,'money-total')+worldMetricCard('PDB per kapita',metrics.gdpPerCapita,'money-pc')+worldMetricCard('Jumlah penduduk',metrics.population,'population')+worldMetricCard('Usia harapan hidup',metrics.life,'life')+'</div><div class="world-panel-note">PDB dan PDB per kapita dinyatakan dalam US$ harga berlaku. Angka per kapita adalah rata-rata ekonomi per penduduk, bukan median pendapatan atau ukuran pemerataan.</div>';
  }
  function initWorldMap() {
    const svg=$('world-map-svg');
    if (!svg) return;
    const layer=$('world-map-layer');
    if (layer) {
      layer.value=worldMapState.layer;
      layer.addEventListener('change',function() {
        worldMapState.layer=layer.value;
        worldMapLegend(); updateWorldMapColours();
      });
    }
    const search=$('world-country-search');
    if (search) {
      search.addEventListener('keydown',function(event) {
        if (event.key!=='Enter') return;
        event.preventDefault();
        const query=search.value.trim().toLocaleLowerCase();
        const found=worldMapState.features.find(function(f) {
          const nameEn=mapFeatureName(f).toLocaleLowerCase();
          const nameId=mapFeatureNameId(f).toLocaleLowerCase();
          const iso=mapFeatureIso(f).toLocaleLowerCase();
          return nameEn===query || nameId===query || iso===query || nameEn.indexOf(query)===0 || nameEn.indexOf(query)>=0 || nameId.indexOf(query)===0 || nameId.indexOf(query)>=0;
        });
        if (found) {
          selectWorldCountry(mapFeatureIso(found));
          zoomWorldMapToFeature(found);
        } else {
          const status=$('world-map-status');
          if (status) status.textContent='Negara tidak ditemukan. Coba nama Indonesia, nama internasional, atau kode ISO tiga huruf.';
        }
      });
    }
    if (!worldMapState.geoPromise) {
      worldMapState.geoPromise=worldFetchJson(WORLD_GEOJSON_URL).then(function(data) {
        worldMapState.geojson=data; drawWorldMap(); return data;
      }).catch(function(error) {
        const status=$('world-map-status');
        if (status) status.textContent='Peta tidak dapat dimuat: '+error.message+'. Muat ulang halaman setelah koneksi tersedia.';
        const loading=$('world-map-loading');
        if (loading) loading.classList.add('hidden');
        throw error;
      });
    } else if (worldMapState.geojson) drawWorldMap();
    if (!worldMapState.dataPromise) {
      loadWorldBankStatistics().then(function() {
        drawWorldMap();
      }).catch(function() {
        const status=$('world-map-status');
        if (status) status.textContent='Batas negara tersedia, tetapi data statistik World Bank belum dapat diambil.';
        if (worldMapState.selectedIso) renderWorldCountryPanel(worldMapState.selectedIso);
      });
    } else if (worldMapState.data) {
      drawWorldMap();
    } else if (worldMapState.selectedIso) {
      renderWorldCountryPanel(worldMapState.selectedIso);
    }
  }
  function summaryVisual(type) {
    const views={region:renderRegionVisual,christaller:renderKVisual,ipm:renderIPMVisual,industry:renderIndustryVisual,urban:renderUrbanVisual,'remote-sig':renderRemoteVisual,indonesia:renderIndonesiaVisual,trade:renderTradeVisual};
    return (views[type]||(()=>'<div class="summary-note">Visual belum tersedia.</div>'))();
  }
  function renderSummary() {
    const catBox=$('summary-categories'), sectionBox=$('summary-sections');
    if(!catBox||!sectionBox)return;
    const cats=[{id:'all',title:'Semua Materi'},...summaryTopics.map((t,i)=>({id:t.id,title:`${i+1}. ${t.title.replace(/^[0-9]+\\. /,'')}`}))];
    catBox.innerHTML=cats.map(c=>`<button type="button" class="summary-category ${summaryState.topic===c.id?'active':''}" data-summary-topic="${clean(c.id)}">${clean(c.title)}</button>`).join('');
    catBox.querySelectorAll('[data-summary-topic]').forEach(b=>b.addEventListener('click',()=>{summaryState.topic=b.dataset.summaryTopic;renderSummary();}));
    const q=summaryState.query.trim().toLowerCase();
    const matched=summaryTopics.filter(t=>{
      if(summaryState.topic!=='all'&&summaryState.topic!==t.id)return false;
      const text=[t.title,t.subtitle,t.summary,t.takeaway,t.caution,...t.points.flat()].join(' ').toLowerCase();
      return !q||text.includes(q);
    });
    $('summary-count').textContent=`${matched.length} topik ditampilkan`;
    $('summary-empty').classList.toggle('hidden',matched.length!==0);
    sectionBox.innerHTML=matched.map((t)=>{
      const originalIndex=summaryTopics.indexOf(t)+1;
      return `<article class="summary-topic">
        <div class="summary-topic-header"><div><h2>${clean(t.title)}</h2><div class="summary-topic-subtitle">${clean(t.subtitle)}</div></div><span class="summary-topic-index">${String(originalIndex).padStart(2,'0')}</span></div>
        <p class="summary-intro">${clean(t.summary)}</p>
        <div class="summary-points">${t.points.map(([name,desc])=>`<div class="summary-point"><b>${clean(name)}</b><span>${clean(desc)}</span></div>`).join('')}</div>
        <div class="summary-visual-section"><h3>${clean(t.visualTitle)}</h3><p>${clean(t.visualDesc)}</p><div class="summary-visual-frame">${summaryVisual(t.visual)}</div></div>
        <div class="summary-takeaway"><b>INTI YANG PERLU DIINGAT</b>${clean(t.takeaway)}</div>
        <div class="summary-caution"><b>Perhatikan:</b> ${clean(t.caution)}</div>
      </article>`;
    }).join('');
    if (matched.some(function(t){return t.id==='global-market';})) initWorldMap();
  }
  const state = {index: 0, answers: Array(questions.length).fill(null), submitted: Array(questions.length).fill(false), name: ''};
  const storageKey = 'geoready-xii-progress-v1';
  const clean = (value) => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const keyArray = (arr) => [...arr].sort().join('');
  const isCorrect = (q, selected) => keyArray(selected || []) === keyArray(q.correct);
  const isDone = (i) => state.submitted[i];
  const selectedFor = (i) => state.answers[i] || [];
  const answeredCount = () => state.submitted.filter(Boolean).length;
  const chapterShort = (name) => name.replace(/^Bab [0-9]+\. /, '').replace('Peta, Penginderaan Jauh, dan Sistem Informasi Geografis','Peta, Penginderaan Jauh & SIG').replace('Kerja Sama Antarnegara, Ketahanan Wilayah, dan Pasar Bebas','Kerja Sama Antarnegara & Pasar Bebas');
  function showScreen(screen) { Object.entries(screens).forEach(([key, node]) => node.classList.toggle('hidden', key !== screen)); window.scrollTo({top:0, behavior:'smooth'}); }
  function saveProgress() {
    try { localStorage.setItem(storageKey, JSON.stringify({answers:state.answers, submitted:state.submitted, index:state.index, name:state.name})); } catch (_) { /* Storage is optional; the quiz still works without it. */ }
  }
  function clearProgress() { try { localStorage.removeItem(storageKey); } catch (_) {} }
  function loadProgress() {
    try {
      const raw = localStorage.getItem(storageKey); if (!raw) return false;
      const data = JSON.parse(raw);
      if (!Array.isArray(data.answers) || data.answers.length !== questions.length || !Array.isArray(data.submitted) || data.submitted.length !== questions.length) return false;
      state.answers = data.answers.map(a => Array.isArray(a) ? a : null);
      state.submitted = data.submitted.map(Boolean);
      state.index = Math.max(0, Math.min(questions.length - 1, Number(data.index) || 0));
      state.name = typeof data.name === 'string' ? data.name.slice(0,50) : '';
      return true;
    } catch (_) { return false; }
  }
  function renderProgress() {
    const done = answeredCount();
    $('progress-text').textContent = `Soal ${state.index + 1} dari ${questions.length}`;
    $('answered-text').textContent = `${done} terjawab`;
    $('nav-count').textContent = `${done}/${questions.length}`;
    $('progress-fill').style.width = `${(done / questions.length) * 100}%`;
    $('question-grid').innerHTML = questions.map((q, i) => `<button class="question-number-btn ${i===state.index?'current':''} ${isDone(i)?'done':''}" data-index="${i}" aria-label="Soal ${i+1}${isDone(i)?', sudah dijawab':''}" aria-current="${i===state.index?'step':'false'}">${i+1}</button>`).join('');
    $('question-grid').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => goTo(Number(btn.dataset.index))));
  }
  function optionMarkup(q, opt, chosen) {
    const done = isDone(state.index);
    let cls = 'option';
    if (chosen.includes(opt.key) && !done) cls += ' selected';
    let status = '';
    let explanation = '';
    if (done) {
      const correctOption = q.correct.includes(opt.key);
      const wasChosen = chosen.includes(opt.key);
      if (correctOption && wasChosen) { cls += ' correct'; status = '<span class="option-status">✓ Pilihan benar</span>'; }
      else if (correctOption && !wasChosen) { cls += ' missed'; status = '<span class="option-status">Belum dipilih</span>'; }
      else if (!correctOption && wasChosen) { cls += ' incorrect'; status = '<span class="option-status">× Pilihan kurang tepat</span>'; }
      else { cls += ' neutral-after'; status = '<span class="option-status">Bukan kunci</span>'; }
      explanation = `<div class="option-explanation"><b>${correctOption?'Mengapa benar':'Mengapa bukan jawaban yang tepat'}:</b> ${clean(opt.explanation)}</div>`;
    }
    const role = q.type === 'complex' ? 'checkbox' : 'radio';
    return `<button type="button" class="${cls}" data-key="${opt.key}" role="${role}" aria-checked="${chosen.includes(opt.key)}" ${done?'disabled':''}><span class="option-key">${opt.key}</span><span class="option-content"><span class="option-main"><span class="option-text">${clean(opt.text)}</span>${status}</span>${explanation}</span></button>`;
  }
  function renderQuestion() {
    const q = questions[state.index]; const chosen = selectedFor(state.index);
    $('question-chapter').textContent = chapterShort(q.chapter);
    $('question-type').textContent = q.type === 'complex' ? 'Pilihan ganda kompleks' : 'Pilihan ganda';
    $('question-number').textContent = `PERTANYAAN ${String(q.id).padStart(2,'0')}`;
    $('question-text').textContent = q.question;
    $('instruction').textContent = q.type === 'complex' ? 'Pilih semua opsi yang benar. Jawaban benar dapat lebih dari satu.' : 'Pilih satu jawaban yang paling tepat.';
    $('options-list').innerHTML = q.options.map(opt => optionMarkup(q,opt,chosen)).join('');
    $('options-list').querySelectorAll('.option:not(:disabled)').forEach(btn => btn.addEventListener('click', () => toggleOption(btn.dataset.key)));
    const done = isDone(state.index);
    $('answer-feedback').classList.toggle('hidden', !done);
    if (done) {
      const good = isCorrect(q, chosen);
      $('answer-feedback').className = `answer-feedback ${good?'':'bad'}`;
      $('answer-feedback').innerHTML = `<div class="feedback-title">${good?'Jawaban tepat! Bagus.':'Belum tepat. Pelajari kembali pembahasannya.'}</div><div class="feedback-copy">${clean(q.explanation)}<br><b>Kunci jawaban: ${q.correct.join(', ')}</b></div>`;
    }
    $('check-btn').classList.toggle('hidden', done);
    $('next-btn').textContent = state.index === questions.length-1 ? (done?'Lihat hasil →':'Selesaikan →') : 'Berikutnya →';
    $('prev-btn').disabled = state.index === 0;
    $('check-btn').disabled = chosen.length === 0;
    renderProgress();
  }
  function toggleOption(key) {
    const q = questions[state.index]; const old = selectedFor(state.index);
    if (q.type === 'single') state.answers[state.index] = old.includes(key) ? [] : [key];
    else state.answers[state.index] = old.includes(key) ? old.filter(k => k !== key) : [...old, key].sort();
    saveProgress(); renderQuestion();
  }
  function submitAnswer() {
    if (!selectedFor(state.index).length || isDone(state.index)) return;
    state.submitted[state.index] = true; saveProgress(); renderQuestion();
  }
  function goTo(index) { state.index = Math.max(0, Math.min(questions.length-1,index)); saveProgress(); renderQuestion(); }
  function finishQuiz() {
    const unanswered = state.submitted.filter(v => !v).length;
    if (unanswered && !window.confirm(`Masih ada ${unanswered} soal yang belum diperiksa. Akhiri latihan sekarang? Soal tersebut dihitung belum dijawab.`)) return;
    showResults();
  }
  function showResults() {
    const correct = questions.reduce((sum,q,i) => sum + (isDone(i) && isCorrect(q,selectedFor(i)) ? 1 : 0), 0);
    const done = answeredCount(); const blank = questions.length - done; const wrongCount = done - correct;
    $('score-value').textContent = correct;
    $('correct-count').textContent = correct;
    $('wrong-count').textContent = wrongCount;
    $('empty-count').textContent = blank;
    $('percent-value').textContent = `${Math.round((correct/questions.length)*100)}%`;
    $('result-greeting').textContent = state.name ? `Terima kasih, ${state.name}. Berikut ringkasan hasil pengerjaanmu.` : 'Berikut ringkasan hasil pengerjaanmu.';
    showScreen('result');
  }
  function startQuiz(resume) {
    if (!resume) { state.answers = Array(questions.length).fill(null); state.submitted = Array(questions.length).fill(false); state.index = 0; state.name = $('student-name').value.trim().slice(0,50); clearProgress(); }
    else { state.name = $('student-name').value.trim().slice(0,50) || state.name; }
    saveProgress(); showScreen('quiz'); renderQuestion();
  }
  function reviewQuestion() {
    const firstWrong = questions.findIndex((q,i) => !isDone(i) || !isCorrect(q, selectedFor(i)));
    state.index = firstWrong >= 0 ? firstWrong : 0;
    showScreen('quiz'); renderQuestion();
  }
  function restart() {
    if (!window.confirm('Mulai ulang dari awal? Jawaban dan nilai latihan saat ini akan dihapus dari perangkat ini.')) return;
    clearProgress(); state.answers = Array(questions.length).fill(null); state.submitted = Array(questions.length).fill(false); state.index = 0; state.name = '';
    $('student-name').value = ''; showScreen('home');
  }
  $('summary-btn').addEventListener('click', () => openSummary('home'));
  $('top-summary-btn').addEventListener('click', () => {
    if (!screens.summary.classList.contains('hidden')) {
      showScreen(summaryState.returnScreen);
      if (summaryState.returnScreen === 'quiz') renderQuestion();
    } else openSummary(screens.quiz.classList.contains('hidden') ? 'home' : 'quiz');
  });
  $('quiz-summary-btn').addEventListener('click', () => openSummary('quiz'));
  $('summary-back-btn').addEventListener('click', () => {
    showScreen(summaryState.returnScreen);
    if (summaryState.returnScreen === 'quiz') renderQuestion();
  });
  $('summary-practice-btn').addEventListener('click', () => {
    if (summaryState.returnScreen === 'quiz') { showScreen('quiz'); renderQuestion(); }
    else { showScreen('home'); $('student-name').focus(); }
  });
  $('summary-search').addEventListener('input', (event) => {
    summaryState.query=event.target.value.toLowerCase(); renderSummary();
  });
  $('guide-btn').addEventListener('click', () => openGuide('home'));
  $('top-guide-btn').addEventListener('click', () => {
    if (!screens.guide.classList.contains('hidden')) {
      showScreen(guideState.returnScreen);
      if (guideState.returnScreen === 'quiz') renderQuestion();
    } else {
      openGuide(screens.quiz.classList.contains('hidden') ? 'home' : 'quiz');
    }
  });
  $('quiz-guide-btn').addEventListener('click', () => openGuide('quiz'));
  $('guide-back-btn').addEventListener('click', () => {
    showScreen(guideState.returnScreen);
    if (guideState.returnScreen === 'quiz') renderQuestion();
  });
  $('guide-practice-btn').addEventListener('click', () => {
    if (guideState.returnScreen === 'quiz') {
      showScreen('quiz'); renderQuestion();
    } else {
      showScreen('home');
      $('student-name').focus();
    }
  });
  $('guide-search').addEventListener('input', (event) => {
    guideState.query = event.target.value.toLowerCase();
    renderGuide();
  });
  $('start-btn').addEventListener('click', () => startQuiz(false));
  $('check-btn').addEventListener('click', submitAnswer);
  $('prev-btn').addEventListener('click', () => goTo(state.index-1));
  $('next-btn').addEventListener('click', () => state.index === questions.length-1 ? finishQuiz() : goTo(state.index+1));
  $('finish-btn').addEventListener('click', finishQuiz);
  $('review-btn').addEventListener('click', reviewQuestion);
  $('restart-btn').addEventListener('click', restart);
  // Ask whether to continue a locally saved attempt; no data is transmitted.
  if (loadProgress()) {
    $('student-name').value = state.name;
    const resume = document.createElement('button');
    resume.className = 'btn btn-outline btn-wide'; resume.style.marginTop = '9px'; resume.textContent = 'Lanjutkan latihan sebelumnya';
    resume.addEventListener('click', () => startQuiz(true));
    $('start-btn').after(resume);
    $('start-btn').textContent = 'Mulai dari awal →';
  }
  if (!questions.length) { $('start-btn').disabled = true; $('start-btn').textContent = 'Soal belum tersedia'; }
})();
