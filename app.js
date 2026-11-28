(() => {
  'use strict';
  const questions = window.GEO_QUIZ || [];
  const $ = (id) => document.getElementById(id);
  const screens = {home: $('home-screen'), guide: $('guide-screen'), quiz: $('quiz-screen'), result: $('result-screen')};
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
