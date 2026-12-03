// ============================================================================
// KUIS CERDAS CERMAT SD - MULTI-MODE PROJECTOR EDITION (app.js)
// ============================================================================

const TEAM_PRESETS = [
  { name: 'Kelompok 1', dot: 'bg-rose-500', text: 'text-rose-400' },
  { name: 'Kelompok 2', dot: 'bg-sky-500', text: 'text-sky-400' },
  { name: 'Kelompok 3', dot: 'bg-amber-400', text: 'text-amber-400' },
  { name: 'Kelompok 4', dot: 'bg-emerald-500', text: 'text-emerald-400' },
  { name: 'Kelompok 5', dot: 'bg-purple-500', text: 'text-purple-400' },
  { name: 'Kelompok 6', dot: 'bg-pink-500', text: 'text-pink-400' }
];

const OPTION_STYLES = [
  { key: 'A', bg: 'bg-slate-900 hover:bg-slate-800/90 border-slate-700', badge: 'bg-rose-500 text-white' },
  { key: 'B', bg: 'bg-slate-900 hover:bg-slate-800/90 border-slate-700', badge: 'bg-sky-500 text-white' },
  { key: 'C', bg: 'bg-slate-900 hover:bg-slate-800/90 border-slate-700', badge: 'bg-amber-400 text-slate-950' },
  { key: 'D', bg: 'bg-slate-900 hover:bg-slate-800/90 border-slate-700', badge: 'bg-emerald-500 text-slate-950' }
];

const DEMO_QUESTIONS = [
  {
    question: 'Hewan yang hanya memakan tumbuhan disebut...',
    options: { A: 'Karnivora', B: 'Herbivora', C: 'Omnivora', D: 'Insektivora' },
    answer: 'B',
    image: '',
    duration: 20
  },
  {
    question: 'Berapakah hasil dari 15 × 4 + 10?',
    options: { A: '60', B: '65', C: '70', D: '75' },
    answer: 'C',
    image: '',
    duration: 20
  },
  {
    question: 'Lagu kebangsaan Indonesia Raya diciptakan oleh...',
    options: { A: 'W.R. Supratman', B: 'Ismail Marzuki', C: 'Ibu Sud', D: 'C. Simanjuntak' },
    answer: 'A',
    image: '',
    duration: 15
  },
  {
    question: 'Planet yang paling dekat dengan Matahari adalah...',
    options: { A: 'Venus', B: 'Mars', C: 'Bumi', D: 'Merkurius' },
    answer: 'D',
    image: '',
    duration: 20
  },
  {
    question: 'Perubahan wujud benda dari cair menjadi gas disebut...',
    options: { A: 'Membeku', B: 'Mencair', C: 'Menguap', D: 'Menyublim' },
    answer: 'C',
    image: '',
    duration: 20
  },
  {
    question: 'Ibu kota Provinsi Jawa Barat adalah...',
    options: { A: 'Semarang', B: 'Bandung', C: 'Surabaya', D: 'Serang' },
    answer: 'B',
    image: '',
    duration: 15
  },
  {
    question: 'Sila ketiga Pancasila dilambangkan dengan gambar...',
    options: { A: 'Bintang', B: 'Rantai', C: 'Pohon Beringin', D: 'Kepala Banteng' },
    answer: 'C',
    image: '',
    duration: 15
  },
  {
    question: 'Jumlah sudut pada bangun datar segitiga adalah...',
    options: { A: '2 sudut', B: '3 sudut', C: '4 sudut', D: '5 sudut' },
    answer: 'B',
    image: '',
    duration: 15
  }
];

let state = {
  questions: [],
  activeQuestions: [],
  currentIndex: 0,
  teams: [],
  defaultDuration: 20,
  basePoints: 100,
  currentPointMultiplier: 1,
  timeLeft: 20,
  timerInterval: null,
  isPaused: false,
  isRevealed: false,
  selectedOption: null,
  soundEnabled: true,
  sourceLabel: '',
  gameMode: 'classic', // 'classic' | 'mystery' | 'truefalse' | 'wheel'
  mysteryBoxes: [],
  tfQuestions: [],
  currentTurnTeamIndex: 0
};

// ============================================================================
// AUDIO SYNTHESIZER (Web Audio API)
// ============================================================================
const AudioFX = {
  ctx: null,
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  playTone(freq, type, duration, startTime = 0, gainVal = 0.18) {
    if (!state.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + startTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },
  tick(urgent = false) {
    this.playTone(urgent ? 960 : 600, 'sine', 0.07, 0, urgent ? 0.18 : 0.06);
  },
  correct() {
    this.playTone(523.25, 'triangle', 0.14, 0, 0.22);
    this.playTone(659.25, 'triangle', 0.14, 0.11, 0.22);
    this.playTone(783.99, 'triangle', 0.14, 0.22, 0.22);
    this.playTone(1046.5, 'triangle', 0.4, 0.33, 0.25);
  },
  wrong() {
    this.playTone(220, 'sawtooth', 0.22, 0, 0.16);
    this.playTone(175, 'sawtooth', 0.4, 0.18, 0.18);
  },
  pointAdded() {
    this.playTone(880, 'sine', 0.1, 0, 0.18);
    this.playTone(1174.66, 'sine', 0.22, 0.08, 0.2);
  },
  bonus() {
    this.playTone(587.33, 'sine', 0.12, 0, 0.22);
    this.playTone(880, 'sine', 0.12, 0.1, 0.22);
    this.playTone(1174.66, 'triangle', 0.35, 0.2, 0.25);
  },
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.14, 0.28, 0.42, 0.62, 0.78];
    const durs  = [0.14, 0.14, 0.14, 0.18, 0.14, 0.55];
    notes.forEach((n, i) => this.playTone(n, 'triangle', durs[i], times[i], 0.24));
  }
};

// ============================================================================
// INISIALISASI SETUP & TIM
// ============================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('sd_quiz_theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.add('light');
  }
  updateThemeButtonUI();
}

function toggleTheme() {
  document.documentElement.classList.toggle('light');
  const isLight = document.documentElement.classList.contains('light');
  localStorage.setItem('sd_quiz_theme', isLight ? 'light' : 'dark');
  updateThemeButtonUI();
}

function updateThemeButtonUI() {
  const isLight = document.documentElement.classList.contains('light');
  const icon = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');
  if (icon) icon.textContent = isLight ? '🌙' : '☀️';
  if (label) label.textContent = isLight ? 'Gelap' : 'Terang';
}

function initApp() {
  initTheme();
  const savedTeams = localStorage.getItem('sd_quiz_saved_teams');
  if (savedTeams) {
    try {
      const parsedTeams = JSON.parse(savedTeams);
      if (Array.isArray(parsedTeams) && parsedTeams.length >= 2) {
        state.teams = parsedTeams.map((name, i) => ({
          ...TEAM_PRESETS[i % TEAM_PRESETS.length],
          name: name || `Kelompok ${i + 1}`,
          score: 0
        }));
      }
    } catch (e) {
      console.warn('Gagal memuat nama kelompok:', e);
    }
  }

  if (state.teams.length === 0) {
    state.teams = [
      { ...TEAM_PRESETS[0], score: 0 },
      { ...TEAM_PRESETS[1], score: 0 },
      { ...TEAM_PRESETS[2], score: 0 }
    ];
  }
  renderTeamsSetup();

  const cached = localStorage.getItem('sd_quiz_cached_questions');
  const cachedUrl = localStorage.getItem('sd_quiz_last_url');
  if (cachedUrl) {
    document.getElementById('input-gdrive-url').value = cachedUrl;
  }
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setLoadedQuestions(parsed, 'Tersimpan di browser');
      }
    } catch (e) {
      console.warn('Gagal membaca cache soal:', e);
    }
  }

  document.addEventListener('keydown', (e) => {
    const quizVisible = !document.getElementById('screen-quiz').classList.contains('hidden');
    if (!quizVisible) return;

    const key = e.key.toUpperCase();
    if (state.gameMode === 'truefalse') {
      if ((key === 'A' || key === '1' || key === 'B') && !state.isRevealed) selectOption('BENAR');
      else if ((key === 'B' || key === '2' || key === 'S') && !state.isRevealed) selectOption('SALAH');
    } else {
      if (['A', 'B', 'C', 'D'].includes(key) && !state.isRevealed) {
        selectOption(key);
      } else if (['1', '2', '3', '4'].includes(key) && !state.isRevealed) {
        const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        selectOption(map[key]);
      }
    }

    if (e.code === 'Space') {
      e.preventDefault();
      if (!state.isRevealed) revealAnswer();
      else nextStepAfterQuestion();
    } else if (e.key === 'ArrowRight' && state.isRevealed) {
      nextStepAfterQuestion();
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function saveTeamsToStorage() {
  localStorage.setItem('sd_quiz_saved_teams', JSON.stringify(state.teams.map(t => t.name)));
}

function renderTeamsSetup() {
  const container = document.getElementById('teams-setup-list');
  container.innerHTML = '';

  state.teams.forEach((team, idx) => {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2 bg-slate-950 border border-slate-700/80 focus-within:border-indigo-500 rounded-xl px-3 py-2 transition';
    row.innerHTML = `
      <span class="w-2.5 h-2.5 rounded-full ${team.dot} shrink-0"></span>
      <input type="text" value="${escapeHtml(team.name)}"
        onfocus="this.select()"
        oninput="updateTeamName(${idx}, this.value)"
        class="flex-1 min-w-0 bg-transparent text-white font-semibold text-sm focus:outline-none placeholder-slate-600"
        placeholder="Ketik nama kelompok...">
      <span class="text-[11px] text-slate-600 pointer-events-none">✎</span>
      ${state.teams.length > 2 ? `<button onclick="removeTeam(${idx})" class="text-slate-500 hover:text-rose-400 text-xs font-bold pl-1" title="Hapus kelompok">✕</button>` : ''}
    `;
    container.appendChild(row);
  });

  document.getElementById('btn-add-team').disabled = state.teams.length >= 6;
}

function addTeamInput() {
  if (state.teams.length >= 6) return;
  const preset = TEAM_PRESETS[state.teams.length % TEAM_PRESETS.length];
  state.teams.push({ ...preset, score: 0 });
  saveTeamsToStorage();
  renderTeamsSetup();
}

function removeTeam(index) {
  if (state.teams.length <= 2) return;
  state.teams.splice(index, 1);
  saveTeamsToStorage();
  renderTeamsSetup();
}

function updateTeamName(index, val) {
  state.teams[index].name = val;
  saveTeamsToStorage();
}

// ============================================================================
// PENGAMBILAN & PARSING SOAL
// ============================================================================
function extractGoogleId(url) {
  const patterns = [
    /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
    /\/file\/d\/([a-zA-Z0-9-_]+)/,
    /[?&]id=([a-zA-Z0-9-_]+)/
  ];
  for (const regex of patterns) {
    const match = url.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

async function loadFromGoogleDrive() {
  const urlInput = document.getElementById('input-gdrive-url').value.trim();
  if (!urlInput) {
    alert('Tempel link Google Sheets atau Google Drive terlebih dahulu.');
    return;
  }

  const fileId = extractGoogleId(urlInput);
  if (!fileId) {
    alert('Link tidak dikenali. Pastikan menyalin link lengkap dari Google Sheets atau Google Drive.');
    return;
  }

  const btn = document.getElementById('btn-fetch-drive');
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Memuat...';

  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${fileId}/gviz/tq?tqx=out:csv`;
    const response = await fetch(gvizUrl);

    if (!response.ok) {
      throw new Error(`Gagal mengakses Google Sheets (${response.status}). Pastikan akses berbagi disetel ke "Siapa saja yang memiliki link".`);
    }

    const csvText = await response.text();
    if (csvText.trim().startsWith('<!DOCTYPE html')) {
      throw new Error('File tidak dapat diakses publik atau bukan format Google Sheets. Pastikan file dibuka di Google Sheets dan dibagikan publik (Anyone with the link).');
    }

    const questions = parseCSVQuestions(csvText);
    if (questions.length === 0) {
      throw new Error('Tidak ditemukan baris soal yang valid. Periksa header kolom: Pertanyaan, Opsi_A, Opsi_B, Opsi_C, Opsi_D, Jawaban.');
    }

    localStorage.setItem('sd_quiz_last_url', urlInput);
    localStorage.setItem('sd_quiz_cached_questions', JSON.stringify(questions));
    setLoadedQuestions(questions, 'Google Sheets');
  } catch (err) {
    alert('Gagal memuat soal:\n\n' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

function loadDemoQuestions() {
  setLoadedQuestions(DEMO_QUESTIONS, 'Soal Contoh');
}

function handleLocalFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target.result;
      let questions = [];
      if (file.name.toLowerCase().endsWith('.json')) {
        questions = normalizeJsonQuestions(JSON.parse(content));
      } else {
        questions = parseCSVQuestions(content);
      }

      if (questions.length === 0) {
        alert('File tidak berisi soal yang valid.');
        return;
      }
      localStorage.setItem('sd_quiz_cached_questions', JSON.stringify(questions));
      setLoadedQuestions(questions, file.name);
    } catch (err) {
      alert('Gagal membaca file: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function setLoadedQuestions(questions, sourceLabel) {
  state.questions = questions;
  state.sourceLabel = sourceLabel;

  const box = document.getElementById('soal-status-box');
  box.classList.remove('hidden');
  document.getElementById('soal-status-title').textContent = `${questions.length} Soal Siap (${sourceLabel})`;
  document.getElementById('btn-start-quiz').disabled = false;
}

function parseCSVRow(row) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    const nextChar = row[i + 1];
    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCSVQuestions(csvText) {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  const headers = parseCSVRow(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const idxQ = headers.findIndex(h => h.includes('pertanyaan') || h.includes('soal') || h === 'question');
  const idxA = headers.findIndex(h => h === 'opsia' || h === 'a' || h === 'optiona');
  const idxB = headers.findIndex(h => h === 'opsib' || h === 'b' || h === 'optionb');
  const idxC = headers.findIndex(h => h === 'opsic' || h === 'c' || h === 'optionc');
  const idxD = headers.findIndex(h => h === 'opsid' || h === 'd' || h === 'optiond');
  const idxAns = headers.findIndex(h => h.includes('jawaban') || h.includes('kunci') || h === 'answer');
  const idxImg = headers.findIndex(h => h.includes('gambar') || h.includes('image') || h.includes('foto'));
  const idxDur = headers.findIndex(h => h.includes('waktu') || h.includes('durasi') || h.includes('time'));

  if (idxQ === -1 || idxA === -1 || idxB === -1 || idxAns === -1) return [];

  const questions = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVRow(lines[i]);
    const qText = cols[idxQ] || '';
    const ansRaw = (cols[idxAns] || '').trim().toUpperCase();
    const ansLetter = ['A', 'B', 'C', 'D'].includes(ansRaw[0]) ? ansRaw[0] : '';

    if (!qText || !ansLetter) continue;

    questions.push({
      question: qText,
      options: {
        A: cols[idxA] || '-',
        B: cols[idxB] || '-',
        C: idxC !== -1 ? (cols[idxC] || '-') : '-',
        D: idxD !== -1 ? (cols[idxD] || '-') : '-'
      },
      answer: ansLetter,
      image: idxImg !== -1 ? formatDriveImageUrl(cols[idxImg] || '') : '',
      duration: idxDur !== -1 && parseInt(cols[idxDur]) > 0 ? parseInt(cols[idxDur]) : 0
    });
  }
  return questions;
}

function normalizeJsonQuestions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(item => ({
    question: item.question || item.pertanyaan || '',
    options: item.options || {
      A: item.opsi_a || item.A || '-',
      B: item.opsi_b || item.B || '-',
      C: item.opsi_c || item.C || '-',
      D: item.opsi_d || item.D || '-'
    },
    answer: (item.answer || item.jawaban || 'A').toUpperCase()[0],
    image: formatDriveImageUrl(item.image || item.gambar || ''),
    duration: parseInt(item.duration || item.waktu || 0)
  })).filter(q => q.question && ['A', 'B', 'C', 'D'].includes(q.answer));
}

function formatDriveImageUrl(url) {
  if (!url) return '';
  const id = extractGoogleId(url);
  if (id && url.includes('drive.google.com')) {
    return `https://lh3.googleusercontent.com/d/${id}`;
  }
  return url;
}

// ============================================================================
// NAVIGASI KE LAYAR PILIHAN MODE PERMAINAN (GAME HUB)
// ============================================================================
function goToModeSelect() {
  if (state.questions.length === 0) return;
  clearInterval(state.timerInterval);
  document.getElementById('top-timer-track').classList.add('hidden');

  // Bersihkan nama kelompok kosong jika ada
  state.teams.forEach((t, i) => {
    if (!t.name.trim()) t.name = `Kelompok ${i + 1}`;
  });
  saveTeamsToStorage();

  document.getElementById('mode-subtitle').textContent = `${state.questions.length} Soal Siap • ${state.teams.length} Kelompok`;
  switchScreen('screen-modes');
}

function prepareShuffledQuestions() {
  let list = [...state.questions];
  if (document.getElementById('chk-shuffle').checked) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  }
  return list;
}

function launchGameMode(mode) {
  AudioFX.init();
  state.gameMode = mode;
  state.defaultDuration = parseInt(document.getElementById('select-duration').value) || 20;
  state.basePoints = parseInt(document.getElementById('select-points').value) || 100;
  state.currentPointMultiplier = 1;
  state.teams.forEach(t => t.score = 0);
  state.activeQuestions = prepareShuffledQuestions();
  state.currentIndex = 0;

  if (mode === 'mystery') {
    setupMysteryBoard();
    return;
  }

  if (mode === 'truefalse') {
    setupTrueFalseQuestions();
  }

  switchScreen('screen-quiz');
  document.getElementById('top-timer-track').classList.remove('hidden');
  renderScoreboard('quiz-scoreboard-slot');
  loadQuestion(0);
}

// ============================================================================
// MODE 2: KOTAK MISTERI (MYSTERY BOX)
// ============================================================================
function setupMysteryBoard() {
  const totalBoxes = Math.min(15, Math.max(state.activeQuestions.length, 6));
  const boxes = [];

  for (let i = 0; i < totalBoxes; i++) {
    const q = state.activeQuestions[i % state.activeQuestions.length];
    // Distribusikan tipe kotak: mayoritas soal biasa, beberapa 2X Poin, dan Bonus Poin langsung
    let type = 'normal';
    if (i % 5 === 2) type = 'double';
    else if (i % 7 === 4) type = 'bonus';

    boxes.push({
      number: i + 1,
      opened: false,
      type,
      question: q
    });
  }

  // Acak isi kotak agar tidak tertebak urutannya
  for (let i = boxes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tempType = boxes[i].type;
    const tempQ = boxes[i].question;
    boxes[i].type = boxes[j].type;
    boxes[i].question = boxes[j].question;
    boxes[j].type = tempType;
    boxes[j].question = tempQ;
  }

  state.mysteryBoxes = boxes;
  openMysteryBoardScreen();
}

function openMysteryBoardScreen() {
  clearInterval(state.timerInterval);
  document.getElementById('top-timer-track').classList.add('hidden');
  switchScreen('screen-mystery-board');
  renderScoreboard('mystery-scoreboard-slot');

  const grid = document.getElementById('mystery-grid');
  grid.innerHTML = '';

  state.mysteryBoxes.forEach((box, idx) => {
    const btn = document.createElement('button');
    if (box.opened) {
      btn.disabled = true;
      const label = box.type === 'bonus' ? '🎁 BONUS' : box.type === 'double' ? '⭐ 2X POIN' : '✓ SELESAI';
      btn.className = 'h-24 md:h-28 rounded-2xl bg-slate-900/40 border border-slate-800/60 text-slate-600 font-bold text-sm flex flex-col items-center justify-center cursor-default';
      btn.innerHTML = `<span>#${box.number}</span><span class="text-xs mt-1">${label}</span>`;
    } else {
      btn.onclick = () => openMysteryBox(idx);
      btn.className = 'h-24 md:h-28 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-white font-extrabold text-3xl md:text-4xl transition flex items-center justify-center cursor-pointer shadow-sm';
      btn.textContent = box.number;
    }
    grid.appendChild(btn);
  });
}

function openMysteryBox(idx) {
  const box = state.mysteryBoxes[idx];
  if (!box || box.opened) return;
  box.opened = true;

  if (box.type === 'bonus') {
    AudioFX.bonus();
    triggerConfetti(0.9);
    const bonusPts = Math.round(state.basePoints / 2);
    alert(`🎉 KOTAK #${box.number} BERISI BONUS LANGSUNG!\n\nTim yang memilih kotak ini langsung mendapat +${bonusPts} Poin tanpa menjawab soal!\nSilakan klik tombol + pada kelompok pemilih kotak.`);
    state.currentPointMultiplier = 0.5;
    openMysteryBoardScreen();
    return;
  }

  state.currentPointMultiplier = box.type === 'double' ? 2 : 1;
  state.activeQuestions[0] = box.question;
  state.currentIndex = 0;

  switchScreen('screen-quiz');
  document.getElementById('top-timer-track').classList.remove('hidden');
  renderScoreboard('quiz-scoreboard-slot');
  loadQuestion(0, `KOTAK #${box.number}`);
}

// ============================================================================
// MODE 3: BENAR ATAU SALAH (TRUE / FALSE GENERATOR)
// ============================================================================
function setupTrueFalseQuestions() {
  state.tfQuestions = state.activeQuestions.map((q) => {
    const isTrueStatement = Math.random() >= 0.45;
    const optionKeys = ['A', 'B', 'C', 'D'].filter(k => q.options[k] && q.options[k] !== '-');
    let shownKey = q.answer;

    if (!isTrueStatement && optionKeys.length > 1) {
      const wrongKeys = optionKeys.filter(k => k !== q.answer);
      shownKey = wrongKeys[Math.floor(Math.random() * wrongKeys.length)];
    }

    const cleanPrompt = q.question.replace(/\.{2,}$/, '').replace(/\?$/, '');
    return {
      statement: `"${cleanPrompt} → ${q.options[shownKey]}"`,
      isTrue: shownKey === q.answer,
      correctAnswerText: `${q.answer}. ${q.options[q.answer]}`,
      image: q.image
    };
  });
}

// ============================================================================
// LOAD SOAL & LOGIKA ARENA KUIS
// ============================================================================
function loadQuestion(index, customBadge = '') {
  clearInterval(state.timerInterval);
  state.currentIndex = index;
  state.isRevealed = false;
  state.isPaused = false;
  state.selectedOption = null;

  const isTF = state.gameMode === 'truefalse';
  const total = isTF ? state.tfQuestions.length : state.activeQuestions.length;
  const q = isTF ? state.tfQuestions[index] : state.activeQuestions[index];

  document.getElementById('quiz-badge-num').textContent = customBadge || `SOAL ${index + 1} / ${total}`;

  // Pill Pengganda Poin (Khusus Kotak Misteri 2X)
  const pill = document.getElementById('quiz-mode-pill');
  if (state.gameMode === 'mystery' && state.currentPointMultiplier === 2) {
    pill.classList.remove('hidden');
    pill.textContent = `⭐ 2X POIN (+${state.basePoints * 2})`;
  } else {
    pill.classList.add('hidden');
  }

  // Banner Giliran Tim (Khusus Mode Undian)
  const turnBanner = document.getElementById('turn-banner');
  if (state.gameMode === 'wheel') {
    turnBanner.classList.remove('hidden');
    spinNextTeam();
  } else {
    turnBanner.classList.add('hidden');
  }

  document.getElementById('question-text').textContent = isTF ? q.statement : q.question;

  const imgWrap = document.getElementById('question-image-wrap');
  const imgEl = document.getElementById('question-image');
  if (q.image) {
    imgEl.src = q.image;
    imgWrap.classList.remove('hidden');
  } else {
    imgEl.src = '';
    imgWrap.classList.add('hidden');
  }

  const feedback = document.getElementById('answer-feedback');
  feedback.classList.add('hidden');
  document.getElementById('btn-reveal').classList.remove('hidden');
  document.getElementById('btn-next').classList.add('hidden');
  document.getElementById('btn-pause').textContent = 'Jeda';

  const btn50 = document.getElementById('btn-5050');
  if (isTF) {
    btn50.classList.add('hidden');
  } else {
    btn50.classList.remove('hidden');
    btn50.disabled = false;
    btn50.classList.remove('opacity-40', 'cursor-not-allowed');
  }

  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';

  if (isTF) {
    const tfChoices = [
      { key: 'BENAR', label: 'BENAR', badge: '✓', style: 'bg-slate-900 hover:bg-emerald-950/60 border-slate-700 hover:border-emerald-500', badgeBg: 'bg-emerald-500 text-slate-950' },
      { key: 'SALAH', label: 'SALAH', badge: '✕', style: 'bg-slate-900 hover:bg-rose-950/60 border-slate-700 hover:border-rose-500', badgeBg: 'bg-rose-500 text-white' }
    ];
    tfChoices.forEach(item => {
      const btn = document.createElement('button');
      btn.id = `opt-btn-${item.key}`;
      btn.onclick = () => selectOption(item.key);
      btn.className = `w-full text-left p-5 md:p-6 rounded-2xl border ${item.style} transition flex items-center justify-center gap-4 cursor-pointer`;
      btn.innerHTML = `
        <span class="w-12 h-12 rounded-xl ${item.badgeBg} text-2xl font-extrabold flex items-center justify-center shrink-0">${item.badge}</span>
        <span class="text-2xl sm:text-3xl font-extrabold text-white tracking-wide">${item.label}</span>
      `;
      grid.appendChild(btn);
    });
  } else {
    OPTION_STYLES.forEach(opt => {
      const btn = document.createElement('button');
      btn.id = `opt-btn-${opt.key}`;
      btn.onclick = () => selectOption(opt.key);
      btn.className = `w-full text-left p-4 md:p-5 rounded-2xl border ${opt.bg} transition flex items-center gap-4 cursor-pointer`;
      btn.innerHTML = `
        <span class="w-11 h-11 md:w-12 md:h-12 rounded-xl ${opt.badge} text-xl md:text-2xl font-extrabold flex items-center justify-center shrink-0">
          ${opt.key}
        </span>
        <span class="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-snug">
          ${q.options[opt.key]}
        </span>
      `;
      grid.appendChild(btn);
    });
  }

  const duration = isTF ? Math.min(15, state.defaultDuration) : (q.duration > 0 ? q.duration : state.defaultDuration);
  startTimer(duration);
}

function spinNextTeam() {
  const nameEl = document.getElementById('turn-team-name');
  let ticks = 0;
  const maxTicks = 12;
  const spinTimer = setInterval(() => {
    const randIdx = Math.floor(Math.random() * state.teams.length);
    nameEl.textContent = state.teams[randIdx].name;
    AudioFX.tick(false);
    ticks++;
    if (ticks >= maxTicks) {
      clearInterval(spinTimer);
      state.currentTurnTeamIndex = randIdx;
      AudioFX.pointAdded();
    }
  }, 70);
}

function startTimer(seconds) {
  clearInterval(state.timerInterval);
  state.timeLeft = seconds;
  updateTimerUI(seconds, seconds);

  state.timerInterval = setInterval(() => {
    if (state.isPaused || state.isRevealed) return;

    state.timeLeft--;
    updateTimerUI(state.timeLeft, seconds);

    if (state.timeLeft > 0 && state.timeLeft <= 5) {
      AudioFX.tick(true);
    } else if (state.timeLeft > 5) {
      AudioFX.tick(false);
    }

    if (state.timeLeft <= 0) {
      clearInterval(state.timerInterval);
      revealAnswer(true);
    }
  }, 1000);
}

function updateTimerUI(current, max) {
  const pct = Math.max(0, (current / max) * 100);
  const bar = document.getElementById('timer-bar');
  const text = document.getElementById('timer-text');

  bar.style.width = `${pct}%`;
  text.textContent = `${current}s`;

  bar.classList.remove('bg-emerald-400', 'bg-amber-400', 'bg-rose-500');
  text.classList.remove('text-emerald-400', 'text-amber-400', 'text-rose-500');

  if (pct > 50) {
    bar.classList.add('bg-emerald-400');
    text.classList.add('text-emerald-400');
  } else if (pct > 25) {
    bar.classList.add('bg-amber-400');
    text.classList.add('text-amber-400');
  } else {
    bar.classList.add('bg-rose-500');
    text.classList.add('text-rose-500');
  }
}

function togglePauseTimer() {
  if (state.isRevealed) return;
  state.isPaused = !state.isPaused;
  document.getElementById('btn-pause').textContent = state.isPaused ? 'Lanjut' : 'Jeda';
}

function useFiftyFifty() {
  if (state.isRevealed || state.gameMode === 'truefalse') return;
  const q = state.activeQuestions[state.currentIndex];
  const wrongKeys = ['A', 'B', 'C', 'D'].filter(k => k !== q.answer);
  wrongKeys.sort(() => Math.random() - 0.5);
  const toHide = wrongKeys.slice(0, 2);

  toHide.forEach(k => {
    const btn = document.getElementById(`opt-btn-${k}`);
    if (btn) {
      btn.disabled = true;
      btn.classList.add('opacity-20', 'pointer-events-none');
    }
  });

  const btn50 = document.getElementById('btn-5050');
  btn50.disabled = true;
  btn50.classList.add('opacity-40', 'cursor-not-allowed');
  AudioFX.playTone(600, 'sine', 0.12, 0, 0.16);
}

function selectOption(chosenKey) {
  if (state.isRevealed) return;
  state.selectedOption = chosenKey;
  revealAnswer(false);
}

function revealAnswer(isTimeUp = false) {
  if (state.isRevealed) return;
  state.isRevealed = true;
  clearInterval(state.timerInterval);

  const isTF = state.gameMode === 'truefalse';
  const q = isTF ? state.tfQuestions[state.currentIndex] : state.activeQuestions[state.currentIndex];
  const correctKey = isTF ? (q.isTrue ? 'BENAR' : 'SALAH') : q.answer;
  const keys = isTF ? ['BENAR', 'SALAH'] : ['A', 'B', 'C', 'D'];
  const feedback = document.getElementById('answer-feedback');

  keys.forEach(k => {
    const btn = document.getElementById(`opt-btn-${k}`);
    if (!btn) return;
    btn.disabled = true;
    if (k === correctKey) {
      btn.classList.remove('opacity-20', 'bg-slate-900', 'border-slate-700');
      btn.classList.add('bg-emerald-600/30', 'border-emerald-400', 'ring-2', 'ring-emerald-400');
    } else if (k === state.selectedOption && k !== correctKey) {
      btn.classList.remove('bg-slate-900', 'border-slate-700');
      btn.classList.add('bg-rose-600/20', 'border-rose-500', 'opacity-60');
    } else {
      btn.classList.add('opacity-25');
    }
  });

  feedback.classList.remove('hidden', 'bg-emerald-500/15', 'text-emerald-300', 'bg-rose-500/15', 'text-rose-300', 'bg-amber-500/15', 'text-amber-300');
  const answerSummary = isTF ? `${correctKey} (Jawaban tepat: ${q.correctAnswerText})` : `${correctKey}. ${q.options[correctKey]}`;

  if (isTimeUp) {
    AudioFX.wrong();
    feedback.classList.add('bg-amber-500/15', 'text-amber-300');
    feedback.textContent = `Waktu habis! Jawaban benar: ${answerSummary}`;
  } else if (state.selectedOption === correctKey) {
    AudioFX.correct();
    triggerConfetti(0.8);
    feedback.classList.add('bg-emerald-500/15', 'text-emerald-300');
    feedback.textContent = `Benar! (${answerSummary})`;
  } else if (state.selectedOption) {
    AudioFX.wrong();
    feedback.classList.add('bg-rose-500/15', 'text-rose-300');
    feedback.textContent = `Kurang tepat. Jawaban benar: ${answerSummary}`;
  } else {
    AudioFX.pointAdded();
    feedback.classList.add('bg-emerald-500/15', 'text-emerald-300');
    feedback.textContent = `Jawaban: ${answerSummary}`;
  }

  document.getElementById('btn-reveal').classList.add('hidden');
  const btnNext = document.getElementById('btn-next');
  btnNext.classList.remove('hidden');

  if (state.gameMode === 'mystery') {
    const remaining = state.mysteryBoxes.filter(b => !b.opened).length;
    btnNext.textContent = remaining > 0 ? 'Kembali ke Kotak Misteri →' : 'Lihat Hasil Akhir';
  } else {
    const total = isTF ? state.tfQuestions.length : state.activeQuestions.length;
    btnNext.textContent = state.currentIndex + 1 < total ? 'Soal Berikutnya →' : 'Lihat Hasil Akhir';
  }
}

function nextStepAfterQuestion() {
  if (state.gameMode === 'mystery') {
    state.currentPointMultiplier = 1;
    const remaining = state.mysteryBoxes.filter(b => !b.opened).length;
    if (remaining > 0) openMysteryBoardScreen();
    else showPodium();
    return;
  }

  const total = state.gameMode === 'truefalse' ? state.tfQuestions.length : state.activeQuestions.length;
  if (state.currentIndex + 1 < total) {
    loadQuestion(state.currentIndex + 1);
  } else {
    showPodium();
  }
}

// ============================================================================
// PAPAN SKOR KELOMPOK & HASIL AKHIR
// ============================================================================
function renderScoreboard(targetSlotId) {
  const slot = document.getElementById(targetSlotId);
  if (!slot) return;

  const stepPoints = Math.round(state.basePoints * state.currentPointMultiplier);
  const bar = document.createElement('div');
  bar.className = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5';

  state.teams.forEach((team, idx) => {
    const card = document.createElement('div');
    card.className = 'rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 flex items-center justify-between gap-2';
    card.innerHTML = `
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full ${team.dot} shrink-0"></span>
          <span class="text-xs font-semibold text-slate-400 truncate">${escapeHtml(team.name)}</span>
        </div>
        <div data-team-score="${idx}" class="text-xl font-extrabold text-white tabular-nums mt-0.5">${team.score}</div>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button onclick="changeTeamScore(${idx}, -${stepPoints})" class="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold" title="Kurangi">-</button>
        <button onclick="changeTeamScore(${idx}, ${stepPoints})" class="px-2.5 h-7 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-extrabold" title="Tambah +${stepPoints}">+${stepPoints}</button>
      </div>
    `;
    bar.appendChild(card);
  });

  slot.innerHTML = '';
  slot.appendChild(bar);
}

function changeTeamScore(teamIdx, delta) {
  state.teams[teamIdx].score = Math.max(0, state.teams[teamIdx].score + delta);
  document.querySelectorAll(`[data-team-score="${teamIdx}"]`).forEach(el => {
    el.textContent = state.teams[teamIdx].score;
  });
  if (delta > 0) AudioFX.pointAdded();
}

function showPodium() {
  clearInterval(state.timerInterval);
  document.getElementById('top-timer-track').classList.add('hidden');
  switchScreen('screen-podium');
  AudioFX.fanfare();
  triggerConfetti(1);

  const sorted = [...state.teams].sort((a, b) => b.score - a.score);
  const podiumContainer = document.getElementById('podium-container');
  const otherRanks = document.getElementById('other-ranks');
  podiumContainer.innerHTML = '';
  otherRanks.innerHTML = '';

  const podiumOrder = [];
  if (sorted[1]) podiumOrder.push({ team: sorted[1], rank: 2, height: 'h-32', style: 'bg-slate-800 border-slate-700 text-slate-200' });
  if (sorted[0]) podiumOrder.push({ team: sorted[0], rank: 1, height: 'h-44', style: 'bg-amber-400 border-amber-300 text-slate-950' });
  if (sorted[2]) podiumOrder.push({ team: sorted[2], rank: 3, height: 'h-24', style: 'bg-slate-900 border-slate-800 text-slate-300' });

  podiumOrder.forEach(item => {
    const col = document.createElement('div');
    col.className = 'flex-1 flex flex-col items-center';
    col.innerHTML = `
      <div class="text-sm md:text-base font-bold text-slate-200 truncate max-w-[150px]">${escapeHtml(item.team.name)}</div>
      <div class="text-xl md:text-2xl font-extrabold text-amber-400 mb-3 tabular-nums">${item.team.score}</div>
      <div class="w-full ${item.height} rounded-t-2xl border ${item.style} flex items-center justify-center">
        <span class="text-2xl md:text-3xl font-extrabold">#${item.rank}</span>
      </div>
    `;
    podiumContainer.appendChild(col);
  });

  if (sorted.length > 3) {
    sorted.slice(3).forEach((t, i) => {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm';
      row.innerHTML = `
        <span class="text-slate-400 font-semibold">#${i + 4} &nbsp; <strong class="text-white">${escapeHtml(t.name)}</strong></span>
        <span class="font-bold text-amber-400 tabular-nums">${t.score}</span>
      `;
      otherRanks.appendChild(row);
    });
  }
}

// ============================================================================
// UTILITAS
// ============================================================================
function switchScreen(screenId) {
  ['screen-setup', 'screen-modes', 'screen-mystery-board', 'screen-quiz', 'screen-podium'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(screenId).classList.remove('hidden');
}

function backToSetup() {
  clearInterval(state.timerInterval);
  document.getElementById('top-timer-track').classList.add('hidden');
  switchScreen('screen-setup');
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  document.getElementById('btn-sound').textContent = state.soundEnabled ? '🔊' : '🔇';
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function triggerConfetti(scale = 1) {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: Math.round(70 * scale),
      spread: 65,
      origin: { y: 0.65 }
    });
  }
}

window.addEventListener('DOMContentLoaded', initApp);
