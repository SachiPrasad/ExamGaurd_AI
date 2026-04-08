// ── ExamGuard AI: Exam Engine ──
// Models load 100% from CDN — no local files needed

// Auth guard
const examUser = sessionStorage.getItem('examUser') || 'Student001';
if (!sessionStorage.getItem('loggedIn')) window.location.href = 'index.html';
document.getElementById('candidateName').textContent = examUser;

// ── QUESTION BANK ──
let questions = [];

// ── STATE ──
let currentQ           = 0;
let answers            = [];
let integrityScore     = 100;
let faceAlerts         = 0;
let tabSwitches        = 0;
let examTime           = 30 * 60;
let timerInterval      = null;
let examSubmitted      = false;
let faceDetectionReady = false;

const timerEl      = document.getElementById('timer');
const timerBox     = document.getElementById('timerBox');
const progressFill = document.getElementById('progressFill');
const qDots        = document.getElementById('qDots');

// ── DOTS ──
function initDots() {
  questions.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'q-dot' + (i === 0 ? ' current' : '');
    d.title = 'Question ' + (i + 1);
    d.onclick = () => goToQuestion(i);
    qDots.appendChild(d);
  });
}

function updateDots() {
  qDots.querySelectorAll('.q-dot').forEach((d, i) => {
    d.className = 'q-dot';
    if (answers[i] !== null) d.classList.add('answered');
    if (i === currentQ)      d.classList.add('current');
  });
}

// ── QUESTIONS ──
function loadQuestion() {
  const q = questions[currentQ];
  document.getElementById('qNum').textContent        = 'Question ' + (currentQ + 1);
  document.getElementById('qTotal').textContent      = 'of ' + questions.length;
  document.getElementById('questionText').textContent = q.q;

  const letters = ['A', 'B', 'C', 'D'];
  const list    = document.getElementById('optionsList');
  list.innerHTML = '';

  q.options.forEach((opt, i) => {
    const el = document.createElement('div');
    el.className = 'option-item' + (answers[currentQ] === i ? ' selected' : '');
    el.innerHTML = '<div class="option-letter">' + letters[i] + '</div><span>' + opt + '</span>';
    el.onclick   = () => selectAnswer(i);
    list.appendChild(el);
  });

  progressFill.style.width = ((currentQ + 1) / questions.length * 100) + '%';
  document.getElementById('prevBtn').disabled = currentQ === 0;

  const nextBtn = document.getElementById('nextBtn');
  if (currentQ === questions.length - 1) {
    nextBtn.innerHTML = 'Submit Exam <svg viewBox="0 0 24 24" fill="none" width="16"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  } else {
    nextBtn.innerHTML = 'Next <svg viewBox="0 0 24 24" fill="none" width="16"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  document.getElementById('navLabel').textContent = answers[currentQ] !== null
    ? 'Option ' + letters[answers[currentQ]] + ' selected'
    : 'Select an answer to continue';

  updateDots();
}

function selectAnswer(idx) { answers[currentQ] = idx; loadQuestion(); }
function goToQuestion(idx) { currentQ = idx; loadQuestion(); }
function prevQuestion()    { if (currentQ > 0) { currentQ--; loadQuestion(); } }
function nextQuestion() {
  if (currentQ === questions.length - 1) confirmSubmit();
  else { currentQ++; loadQuestion(); }
}

// ── TIMER ──
function startTimer() {
  timerInterval = setInterval(() => {
    examTime--;
    const m = Math.floor(examTime / 60);
    const s = examTime % 60;
    timerEl.textContent = m + ':' + (s < 10 ? '0' : '') + s;
    timerBox.className  = 'timer-box';
    if (examTime <= 300) timerBox.classList.add('warn');
    if (examTime <= 60)  timerBox.classList.add('danger');
    if (examTime <= 0)   { clearInterval(timerInterval); submitExam(); }
  }, 1000);
}

// ── VIOLATIONS ──
function reduceIntegrity(amount, reason) {
  integrityScore = Math.max(0, integrityScore - amount);
  document.getElementById('integrityScore').textContent = integrityScore + '%';
  const bar = document.getElementById('scoreBar');
  bar.style.width = integrityScore + '%';
  bar.className   = 'score-bar' + (integrityScore < 50 ? ' low' : integrityScore < 75 ? ' mid' : '');
  addLog(reason);
}

function showViolation(msg) {
  const popup = document.getElementById('violationPopup');
  popup.textContent   = '⚠ ' + msg;
  popup.style.display = 'block';
  setTimeout(() => { popup.style.display = 'none'; }, 3500);
}

function addLog(msg) {
  const log   = document.getElementById('log');
  const empty = log.querySelector('.log-empty');
  if (empty) empty.remove();
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = '<span class="log-time">' + new Date().toLocaleTimeString() + '</span> — ' + msg;
  log.insertBefore(entry, log.firstChild);
}

// ── TAB / FOCUS DETECTION ──
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !examSubmitted) {
    tabSwitches++;
    document.getElementById('tabCount').textContent = tabSwitches;
    reduceIntegrity(10, 'Tab switch detected (#' + tabSwitches + ')');
    showViolation('Tab switching detected — violation logged!');
  }
});

window.addEventListener('blur', () => {
  if (!examSubmitted) showViolation('⚠ Focus lost from exam window');
});

// ── CAMERA ──
function startCamera() {
  navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
    .then(stream => {
      const video    = document.getElementById('camera');
      video.srcObject = stream;
      video.onloadedmetadata = () => {
        video.play();
        tryFaceDetection();
      };
    })
    .catch(() => {
      document.getElementById('faceStatus').textContent      = 'Camera access denied';
      document.getElementById('faceStatusBadge').textContent = 'No Camera';
      document.getElementById('faceStatusBadge').className   = 'face-status-badge bad';
      addLog('Camera access denied by user');
    });
}

// ── FACE DETECTION  (models loaded 100% from CDN — no local files needed) ──
async function tryFaceDetection() {
  const statusTxt = document.getElementById('faceStatus');
  const badge     = document.getElementById('faceStatusBadge');

  statusTxt.textContent = 'Loading AI models from CDN...';

  // Wait up to 15 seconds for face-api.js script to load
  let attempts = 0;
  while (typeof faceapi === 'undefined' && attempts < 30) {
    await sleep(500);
    attempts++;
  }

  if (typeof faceapi === 'undefined') {
    statusTxt.textContent = 'face-api.js not loaded — check internet';
    badge.textContent     = 'AI Offline';
    badge.className       = 'face-status-badge bad';
    addLog('face-api.js CDN load failed — no face detection');
    return;
  }

  try {
    statusTxt.textContent = 'Loading face detection model...';

    // Primary CDN source — @vladmandic (most reliable)
    const CDN_MODELS = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';

    await faceapi.nets.tinyFaceDetector.loadFromUri(CDN_MODELS);

    faceDetectionReady    = true;
    statusTxt.textContent = '✔ Face clearly visible';
    badge.textContent     = 'AI Ready';
    badge.className       = 'face-status-badge ok';
    addLog('Face detection AI loaded and active');

    startFaceMonitor();

  } catch (e) {
    console.warn('Primary CDN failed, trying fallback...', e);
    try {
      // Fallback CDN — justadudewhohacks (original face-api author)
      const FALLBACK = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights';
      await faceapi.nets.tinyFaceDetector.loadFromUri(FALLBACK);

      faceDetectionReady    = true;
      statusTxt.textContent = '✔ Face clearly visible';
      badge.textContent     = 'AI Ready';
      badge.className       = 'face-status-badge ok';
      addLog('Face detection AI loaded (fallback CDN)');

      startFaceMonitor();

    } catch (e2) {
      console.warn('Both CDNs failed:', e2);
      statusTxt.textContent = 'AI face detection unavailable (offline?)';
      badge.textContent     = 'No AI';
      badge.className       = 'face-status-badge warn';
      addLog('Face detection unavailable — exam continues without it');
    }
  }
}

function startFaceMonitor() {
  const video     = document.getElementById('camera');
  const canvas    = document.getElementById('overlay');
  const badge     = document.getElementById('faceStatusBadge');
  const statusTxt = document.getElementById('faceStatus');

  setInterval(async () => {
    if (examSubmitted || !faceDetectionReady || video.readyState < 2) return;
    try {
      const detections = await faceapi.detectAllFaces(
        video,
        new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 })
      );

      // Draw detection boxes on canvas overlay
      canvas.width  = video.videoWidth  || 320;
      canvas.height = video.videoHeight || 240;
      faceapi.matchDimensions(canvas, { width: canvas.width, height: canvas.height });
      const resized = faceapi.resizeResults(detections, { width: canvas.width, height: canvas.height });
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawDetections(canvas, resized);

      if (detections.length === 0) {
        faceAlerts++;
        document.getElementById('faceCount').textContent = faceAlerts;
        badge.textContent     = 'Face Missing';
        badge.className       = 'face-status-badge bad';
        statusTxt.textContent = '⚠ No face detected';
        reduceIntegrity(5, 'Face missing from frame (#' + faceAlerts + ')');
        showViolation('Face not detected — please look at the camera!');

      } else if (detections.length > 1) {
        badge.textContent     = 'Multiple Faces';
        badge.className       = 'face-status-badge warn';
        statusTxt.textContent = '⚠ ' + detections.length + ' faces detected';
        reduceIntegrity(8, 'Multiple persons detected (' + detections.length + ' faces)');
        showViolation('Multiple faces detected — violation logged!');

      } else {
        badge.textContent     = '✓ Face Detected';
        badge.className       = 'face-status-badge ok';
        statusTxt.textContent = '✔ Face clearly visible';
      }
    } catch (e) {
      // silent — keep exam running even if detection blips
    }
  }, 3000);
}

// ── SUBMIT ──
function confirmSubmit() {
  const unanswered = answers.filter(a => a === null).length;
  const msg = unanswered > 0
    ? 'You have ' + unanswered + ' unanswered question(s). Submit anyway?'
    : 'Submit your exam? This cannot be undone.';
  if (confirm(msg)) submitExam();
}

function submitExam() {
  if (examSubmitted) return;
  examSubmitted = true;
  clearInterval(timerInterval);

  let correct = 0;
  answers.forEach((ans, i) => { if (ans === questions[i].correct) correct++; });

  const result = {
    user:       examUser,
    correct:    correct,
    wrong:      answers.filter((a, i) => a !== null && a !== questions[i].correct).length,
    skipped:    answers.filter(a => a === null).length,
    total:      questions.length,
    percent:    Math.round((correct / questions.length) * 100),
    integrity:  integrityScore,
    faceAlerts: faceAlerts,
    tabSwitches: tabSwitches,
    timeTaken:  (30 * 60) - examTime,
    date:       new Date().toISOString()
  };

  fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result)
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      window.location.href = 'result.html?id=' + data.resultId;
    } else {
      alert('Failed to save result: ' + data.error);
    }
  })
  .catch(err => {
    console.error('Error submitting exam:', err);
    alert('Error saving result. Please check connection.');
  });
}

// ── LOADING SEQUENCE ──
async function initExam() {
  const loadBar = document.getElementById('loadBar');

  document.getElementById('ls1').classList.add('active');
  loadBar.style.width = '30%';
  await sleep(1000);
  document.getElementById('ls1').classList.remove('active');
  document.getElementById('ls1').classList.add('done');

  document.getElementById('ls2').classList.add('active');
  loadBar.style.width = '65%';
  startCamera();
  await sleep(1200);
  document.getElementById('ls2').classList.remove('active');
  document.getElementById('ls2').classList.add('done');

  document.getElementById('ls3').classList.add('active');
  loadBar.style.width = '100%';

  try {
    const resp = await fetch('/api/questions');
    const data = await resp.json();
    if (data.success) {
      questions = data.questions;
      answers = new Array(questions.length).fill(null);
    } else {
      alert('Failed to load questions from server');
    }
  } catch (err) {
    console.error('Error fetching questions', err);
    alert('Error loading questions');
  }

  await sleep(700);
  document.getElementById('ls3').classList.remove('active');
  document.getElementById('ls3').classList.add('done');

  const loading = document.getElementById('loadingScreen');
  loading.style.opacity    = '0';
  loading.style.transition = 'opacity 0.4s';
  setTimeout(() => { loading.style.display = 'none'; }, 400);

  initDots();
  loadQuestion();
  startTimer();
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

window.addEventListener('DOMContentLoaded', initExam);