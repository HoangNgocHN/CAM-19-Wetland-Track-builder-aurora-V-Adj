/**
 * GAME.JS - Track Builder
 * =========================
 * Kéo thả "thanh ray" vào đúng slot trên đường ray.
 * Drag-drop (desktop) + click-to-place (mobile).
 * Đúng hết → xe lửa chạy qua! Sai 3 lần → retry.
 *
 * Phụ thuộc: data.js
 */

// ══════════════════════════════════
//  STATE
// ══════════════════════════════════
let queue = [];
let completed = 0;
let totalAnswered = 0;
let mistakes = 0;
let mistakeMap = {};
let roundMistakes = 0;
const MAX_ROUND_MISTAKES = 3;
let filledSlots = [];
let selectedPiece = null;

// Sound
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function playCorrect() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const g = audioCtx.createGain(); g.gain.value = 0.4; g.connect(audioCtx.destination);
  [523, 659, 784].forEach((f, i) => {
    const o = audioCtx.createOscillator(); const gn = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    gn.gain.setValueAtTime(0.5, now + i*0.1); gn.gain.exponentialRampToValueAtTime(0.01, now + i*0.1 + 0.3);
    o.connect(gn); gn.connect(g); o.start(now + i*0.1); o.stop(now + i*0.1 + 0.35);
  });
}
function playWrong() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(180, now); o.frequency.linearRampToValueAtTime(100, now + 0.3);
  g.gain.setValueAtTime(0.45, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
  o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.4);
}
function playTrain() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const g = audioCtx.createGain(); g.gain.value = 0.35; g.connect(audioCtx.destination);
  [392, 523, 659, 784, 1047].forEach((f, i) => {
    const o = audioCtx.createOscillator(); const gn = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    gn.gain.setValueAtTime(0.45, now + i*0.12); gn.gain.exponentialRampToValueAtTime(0.01, now + i*0.12 + 0.3);
    o.connect(gn); gn.connect(g); o.start(now + i*0.12); o.stop(now + i*0.12 + 0.35);
  });
}

// ══════════════════════════════════
//  UTILITY
// ══════════════════════════════════
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ══════════════════════════════════
//  GAME FLOW
// ══════════════════════════════════
function startGame() {
  queue = [];
  for (let i = 0; i < QUESTIONS.length; i++) queue.push(i);
  completed = 0; totalAnswered = 0; mistakes = 0; mistakeMap = {};

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';

  updateProgress();
  showRound();
}

function updateProgress() {
  document.getElementById('progress-val').textContent = `${completed} / ${QUESTIONS.length}`;
  document.getElementById('mistakes-lbl').textContent = `Mistakes: ${mistakes}`;
  document.getElementById('progress-fill').style.width = `${(completed / QUESTIONS.length) * 100}%`;
}

// ══════════════════════════════════
//  ROUND
// ══════════════════════════════════
function showRound() {
  roundMistakes = 0;
  selectedPiece = null;
  updateProgress();

  const qIdx = queue[0];
  const q = QUESTIONS[qIdx];
  filledSlots = new Array(q.answer.length).fill(null);

  renderSlots(q);
  renderPieces(q);

  // Hide train
  const train = document.getElementById('train-anim');
  train.className = 'train-anim';
  train.style.left = '-60px';

  document.getElementById('hint-word').textContent = q.vocabWord;
  document.getElementById('hint-def').textContent = q.vocabDef;

  document.getElementById('feedback').className = 'feedback';
  document.getElementById('feedback').innerHTML = '';
  document.getElementById('next-btn').className = 'next-btn';
  document.getElementById('check-btn').disabled = true;
}

function renderSlots(q) {
  const row = document.getElementById('rail-slots');
  row.innerHTML = '';
  q.answer.forEach((_, i) => {
    const slot = document.createElement('div');
    slot.className = 'rail-slot';
    slot.dataset.index = i;
    slot.innerHTML = `<span class="slot-num">${i + 1}</span>`;

    slot.addEventListener('dragover', e => { e.preventDefault(); slot.classList.add('drag-over'); });
    slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
    slot.addEventListener('drop', e => {
      e.preventDefault(); slot.classList.remove('drag-over');
      placeWord(e.dataTransfer.getData('text/plain'), i);
    });
    slot.addEventListener('click', () => {
      if (filledSlots[i] !== null) { removeFromSlot(i); }
      else if (selectedPiece) { placeWord(selectedPiece, i); selectedPiece = null; clearSelection(); }
    });
    row.appendChild(slot);
  });
}

function renderPieces(q) {
  const depot = document.getElementById('depot-area');
  depot.innerHTML = '';
  shuffle([...q.pieces]).forEach(word => {
    const piece = document.createElement('div');
    piece.className = 'rail-piece';
    piece.textContent = word;
    piece.draggable = true;
    piece.dataset.word = word;

    const lw = word.toLowerCase(), lv = q.vocabWord.toLowerCase();
    if (lv.includes(lw) || lw.includes(lv)) piece.classList.add('vocab-hl');

    piece.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', word); piece.classList.add('dragging'); });
    piece.addEventListener('dragend', () => piece.classList.remove('dragging'));
    piece.addEventListener('click', () => {
      if (piece.classList.contains('used')) return;
      clearSelection(); selectedPiece = word;
      piece.style.outline = '2px solid #3DDC84'; piece.style.outlineOffset = '2px';
    });
    depot.appendChild(piece);
  });
}

function clearSelection() {
  selectedPiece = null;
  document.querySelectorAll('.rail-piece').forEach(p => { p.style.outline = ''; p.style.outlineOffset = ''; });
}

// ══════════════════════════════════
//  PLACE / REMOVE
// ══════════════════════════════════
function placeWord(word, idx) {
  if (filledSlots[idx] !== null) return;
  filledSlots[idx] = word;

  document.querySelectorAll('.rail-piece').forEach(p => {
    if (p.dataset.word === word && !p.classList.contains('used')) p.classList.add('used');
  });

  const slot = document.querySelectorAll('.rail-slot')[idx];
  slot.className = 'rail-slot filled';
  slot.textContent = word;

  document.getElementById('check-btn').disabled = !filledSlots.every(s => s !== null);
}

function removeFromSlot(idx) {
  const word = filledSlots[idx];
  if (!word) return;
  filledSlots[idx] = null;

  const pieces = document.querySelectorAll('.rail-piece.used');
  for (const p of pieces) { if (p.dataset.word === word) { p.classList.remove('used'); break; } }

  const slot = document.querySelectorAll('.rail-slot')[idx];
  slot.className = 'rail-slot';
  slot.innerHTML = `<span class="slot-num">${idx + 1}</span>`;
  document.getElementById('check-btn').disabled = true;
}

// ══════════════════════════════════
//  CHECK
// ══════════════════════════════════
function checkAnswer() {
  const qIdx = queue[0];
  const q = QUESTIONS[qIdx];

  let allCorrect = true;
  for (let i = 0; i < q.answer.length; i++) {
    if (!filledSlots[i] || filledSlots[i].toLowerCase() !== q.answer[i].toLowerCase()) {
      allCorrect = false; break;
    }
  }

  if (allCorrect) handleComplete(qIdx);
  else handleWrong(qIdx);
}

function handleComplete(qIdx) {
  totalAnswered++;
  queue.shift();
  completed++;
  disableAll();
  playCorrect();

  // Train runs!
  setTimeout(() => {
    playTrain();
    const train = document.getElementById('train-anim');
    train.className = 'train-anim run';
  }, 400);

  // Light up slots
  document.querySelectorAll('.rail-slot').forEach(s => {
    s.style.borderColor = '#69F0AE';
    s.style.background = 'rgba(105,240,174,0.1)';
    s.style.boxShadow = '0 0 10px rgba(105,240,174,0.15)';
  });

  showFeedback(true, qIdx);
}

function handleWrong(qIdx) {
  const q = QUESTIONS[qIdx];
  mistakes++; roundMistakes++;
  mistakeMap[q.vocabWord] = (mistakeMap[q.vocabWord] || 0) + 1;
  playWrong();
  updateProgress();

  if (roundMistakes >= MAX_ROUND_MISTAKES) {
    totalAnswered++;
    queue.shift();
    reinsertQuestion(qIdx);
    q.answer.forEach((word, i) => {
      const slot = document.querySelectorAll('.rail-slot')[i];
      slot.className = 'rail-slot filled';
      slot.textContent = word;
      slot.style.borderColor = '#FF5252';
    });
    disableAll();
    showFeedback(false, qIdx);
  } else {
    document.querySelectorAll('.rail-slot').forEach(s => {
      s.classList.add('wrong-shake');
      setTimeout(() => s.classList.remove('wrong-shake'), 500);
    });
    setTimeout(() => resetRound(qIdx), 600);
  }
}

function resetRound(qIdx) {
  const q = QUESTIONS[qIdx];
  filledSlots = new Array(q.answer.length).fill(null);
  selectedPiece = null; clearSelection();
  renderSlots(q);
  document.querySelectorAll('.rail-piece').forEach(p => p.classList.remove('used'));
  document.getElementById('check-btn').disabled = true;
}

function disableAll() {
  document.querySelectorAll('.rail-piece').forEach(p => p.style.pointerEvents = 'none');
  document.querySelectorAll('.rail-slot').forEach(s => s.style.pointerEvents = 'none');
  document.getElementById('check-btn').disabled = true;
}

// ══════════════════════════════════
//  RETRY
// ══════════════════════════════════
function reinsertQuestion(qIdx) {
  const minPos = Math.min(2, queue.length);
  const maxPos = queue.length;
  const insertAt = minPos + Math.floor(Math.random() * (maxPos - minPos + 1));
  queue.splice(insertAt, 0, qIdx);
}

// ══════════════════════════════════
//  FEEDBACK
// ══════════════════════════════════
function showFeedback(isCorrect, qIdx) {
  const q = QUESTIONS[qIdx];
  const fb = document.getElementById('feedback');
  if (isCorrect) {
    fb.className = 'feedback show correct-fb';
    fb.innerHTML = `
      <div class="fb-title">&#128646; Track Complete!</div>
      <div class="fb-sentence">${q.sentence}</div>
      <div class="fb-definition"><strong>${q.vocabWord}</strong> = ${q.vocabDef}</div>
    `;
  } else {
    fb.className = 'feedback show wrong-fb';
    fb.innerHTML = `
      <div class="fb-title">&#10007; Derailed!</div>
      <div class="fb-sentence">${q.sentence}</div>
      <div class="fb-definition"><strong>${q.vocabWord}</strong> = ${q.vocabDef}</div>
      <div class="fb-retry">This track will reappear under the aurora!</div>
    `;
  }
  updateProgress();
  document.getElementById('next-btn').className = 'next-btn show';
}

function resetCurrent() {
  const qIdx = queue[0];
  if (qIdx === undefined) return;
  resetRound(qIdx);
}

// ══════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════
function nextRound() {
  if (queue.length === 0) endGame();
  else showRound();
}

// ══════════════════════════════════
//  END GAME
// ══════════════════════════════════
function endGame() {
  document.getElementById('game-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'flex';
  document.getElementById('final-completed').textContent = QUESTIONS.length;
  document.getElementById('final-mistakes').textContent = mistakes;

  let emoji = '\uD83C\uDF20';
  if (mistakes === 0) emoji = '\uD83C\uDF1F';
  else if (mistakes <= 5) emoji = '\uD83C\uDF0C';
  else if (mistakes <= 10) emoji = '\uD83D\uDE82';
  else emoji = '\u2744\uFE0F';
  document.getElementById('end-emoji').textContent = emoji;

  const tbody = document.getElementById('vocab-tbody');
  tbody.innerHTML = '';
  QUESTIONS.forEach(q => {
    const mc = mistakeMap[q.vocabWord] || 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="vt-word">${q.vocabWord}</td>
      <td>${q.vocabDef}</td>
      <td class="vt-sentence">${q.sentence}</td>
      ${mc > 0 ? `<td style="color:#FF5252;">${mc}x</td>` : `<td style="color:#69F0AE;">&#10003;</td>`}
    `;
    tbody.appendChild(tr);
  });
}
