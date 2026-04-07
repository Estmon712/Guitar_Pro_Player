/* ═══════════════════════════════════════════════
   GP PLAYER v3 — APP LOGIC
   - Layout tipo Songsterr (fullpage scroll)
   - Panel de pistas con volumen por pista, mute, solo
   - Inputs numéricos + sliders para velocidad y volumen
   ═══════════════════════════════════════════════ */
'use strict';

// ─── DOM REFS ────────────────────────────────────
const fileInput       = document.getElementById('fileInput');
const dropOverlay     = document.getElementById('dropOverlay');
const dropZone        = document.getElementById('dropZone');
const appEl           = document.getElementById('app');
const loadingOverlay  = document.getElementById('loadingOverlay');
const loadingText     = document.getElementById('loadingText');

const songTitleEl     = document.getElementById('songTitle');
const songArtistEl    = document.getElementById('songArtist');

const btnTracks       = document.getElementById('btnTracks');
const btnCloseSidebar = document.getElementById('btnCloseSidebar');
const sidebar         = document.getElementById('sidebar');
const bodyEl          = document.querySelector('.body');
const trackList       = document.getElementById('trackList');
const sfBadge         = document.getElementById('sfBadge');
const sfLabel         = document.getElementById('sfLabel');
const viewToggle      = document.getElementById('viewToggle');

const btnPlayPause    = document.getElementById('btnPlayPause');
const btnStop         = document.getElementById('btnStop');
const iconPlay        = document.getElementById('iconPlay');
const iconPause       = document.getElementById('iconPause');

const progressTrack   = document.getElementById('progressTrack');
const progressFill    = document.getElementById('progressFill');
const progressThumb   = document.getElementById('progressThumb');
const timeCurrent     = document.getElementById('timeCurrent');
const timeTotal       = document.getElementById('timeTotal');

const speedSlider     = document.getElementById('speedSlider');
const speedInput      = document.getElementById('speedInput');
const volumeSlider    = document.getElementById('volumeSlider');
const volumeInput     = document.getElementById('volumeInput');

// ─── STATE ───────────────────────────────────────
let api        = null;
let isPlaying  = false;
let totalMs    = 0;

// Track color palette
const TRACK_COLORS = [
  '#a78bfa','#60a5fa','#f472b6','#34d399','#fbbf24',
  '#fb7185','#38bdf8','#a3e635','#fb923c','#e879f9',
];

// ─── UTILS ───────────────────────────────────────
const fmt = (ms) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ─── LOADING ─────────────────────────────────────
function showLoading(msg = 'Cargando…') {
  loadingText.textContent = msg;
  loadingOverlay.style.display = 'flex';
}
function hideLoading() {
  loadingOverlay.style.display = 'none';
}

// ─── PROGRESS BAR ────────────────────────────────
function setProgress(posMs) {
  const pct = totalMs > 0 ? (posMs / totalMs) * 100 : 0;
  progressFill.style.width = `${pct}%`;
  progressThumb.style.left = `${pct}%`;
  timeCurrent.textContent  = fmt(posMs);
}

// ─── PLAY ICON ───────────────────────────────────
function setPlaying(playing) {
  isPlaying = playing;
  iconPlay.style.display  = playing ? 'none'  : 'block';
  iconPause.style.display = playing ? 'block' : 'none';
}

// ─── SIDEBAR TOGGLE ──────────────────────────────
function openSidebar() {
  bodyEl.classList.add('sidebar-open');
  btnTracks.classList.add('active');
}
function closeSidebar() {
  bodyEl.classList.remove('sidebar-open');
  btnTracks.classList.remove('active');
}
btnTracks.addEventListener('click', () => {
  if (bodyEl.classList.contains('sidebar-open')) closeSidebar();
  else openSidebar();
});
btnCloseSidebar.addEventListener('click', closeSidebar);

// ─── SHOW APP / SHOW DROP ────────────────────────
function showApp() {
  dropOverlay.style.display = 'none';
  appEl.style.display = 'grid';
}
function showDrop() {
  dropOverlay.style.display = 'flex';
  appEl.style.display = 'none';
  setPlaying(false);
  setProgress(0);
  trackList.innerHTML = '';
  closeSidebar();
}

// ─── TRACK PANEL ─────────────────────────────────
const visibleTrackIdxs = new Set(); // indices of tracks currently shown in score

function updateVisibleTracks(score) {
  if (!api || !score) return;
  const selected = score.tracks.filter((_, i) => visibleTrackIdxs.has(i));
  // If nothing selected, show all to avoid blank score
  api.renderTracks(selected.length > 0 ? selected : score.tracks);
}

function buildTrackPanel(score) {
  trackList.innerHTML = '';
  visibleTrackIdxs.clear(); // reset on new file

  score.tracks.forEach((track, idx) => {
    const color = TRACK_COLORS[idx % TRACK_COLORS.length];

    // Initial volume from the track (0-16 in GP, normalized to 0-1 for alphaTab)
    // We display as 0-100 to user
    let volPct = 100; // default

    // All tracks visible by default
    visibleTrackIdxs.add(idx);

    const card = document.createElement('div');
    card.className = 'track-card';
    card.dataset.idx = idx;

    const eyeOpen = `<svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/></svg>`;
    const eyeClosed = `<svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12"><path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clip-rule="evenodd"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.064 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/></svg>`;

    card.innerHTML = `
      <div class="track-header">
        <div class="track-color-dot" style="background:${color}"></div>
        <span class="track-name" title="${track.name || `Pista ${idx+1}`}">${track.name || `Pista ${idx+1}`}</span>
        <div class="track-actions">
          <button class="tbtn-sm btn-vis active-vis" data-idx="${idx}" title="Mostrar en partitura">${eyeOpen}</button>
          <button class="tbtn-sm btn-mute" data-idx="${idx}" title="Silenciar audio">M</button>
          <button class="tbtn-sm btn-solo" data-idx="${idx}" title="Solo">S</button>
        </div>
      </div>
      <div class="track-vol-row">
        <span class="track-vol-label">Vol</span>
        <input type="range" class="track-vol-slider" data-idx="${idx}"
          min="0" max="150" value="100" />
        <input type="number" class="track-vol-input" data-idx="${idx}"
          min="0" max="150" value="100" />
      </div>
    `;

    trackList.appendChild(card);

    // ── Per-track volume ──
    const slider = card.querySelector('.track-vol-slider');
    const input  = card.querySelector('.track-vol-input');

    function applyTrackVolume(val) {
      val = clamp(val, 0, 150);
      slider.value = val;
      input.value  = val;
      if (api) api.changeTrackVolume([track], val / 100);
    }

    slider.addEventListener('input', () => applyTrackVolume(parseInt(slider.value)));
    input.addEventListener('change', () => applyTrackVolume(parseInt(input.value)));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyTrackVolume(parseInt(input.value));
    });

    // ── Visibility (show/hide in score) ──
    const btnVis = card.querySelector('.btn-vis');
    let visible = true;
    btnVis.addEventListener('click', () => {
      visible = !visible;
      if (visible) {
        visibleTrackIdxs.add(idx);
        btnVis.innerHTML = eyeOpen;
        btnVis.classList.add('active-vis');
        card.classList.remove('track-hidden');
      } else {
        visibleTrackIdxs.delete(idx);
        btnVis.innerHTML = eyeClosed;
        btnVis.classList.remove('active-vis');
        card.classList.add('track-hidden');
      }
      updateVisibleTracks(api.score);
    });

    // ── Mute ──
    const btnMute = card.querySelector('.btn-mute');
    let muted = false;
    btnMute.addEventListener('click', () => {
      muted = !muted;
      if (api) api.changeTrackMute([track], muted);
      btnMute.classList.toggle('active-mute', muted);
    });

    // ── Solo ──
    const btnSolo = card.querySelector('.btn-solo');
    let soloed = false;
    btnSolo.addEventListener('click', () => {
      soloed = !soloed;
      if (api) api.changeTrackSolo([track], soloed);
      btnSolo.classList.toggle('active-solo', soloed);
    });
  });
}

// ─── NOTATION ELEMENTS ───────────────────────────
// Construye un Map habilitando todos los elementos de notación
function buildNotationElements() {
  const ne = alphaTab.NotationElement;
  const map = new Map();

  // Habilitar TODO explícitamente
  const all = [
    // Efectos de guitarra (hammer-on, pull-off, slide, bend, vibrato, etc.)
    ne.EffectHarmonics,       // Armónicos
    ne.EffectLetRing,         // Let ring
    ne.EffectPalmMute,        // Palm mute
    ne.EffectPickStroke,      // Dirección de púa
    ne.EffectSlightBeatVibrato,
    ne.EffectSlightNoteVibrato,
    ne.EffectWideBeatVibrato,
    ne.EffectWideNoteVibrato,
    ne.EffectTap,             // Tapping
    ne.EffectTrill,           // Trino
    ne.EffectWhammyBar,       // Whammy bar
    ne.EffectWhammyBarLine,
    ne.ScoreBendSlur,         // Ligaduras de bend
    ne.EffectCapo,            // Cejilla
    ne.EffectFingering,       // Digitación
    ne.EffectChordNames,      // Nombres de acordes
    ne.EffectCrescendo,       // Crescendo/decrescendo
    ne.EffectDynamics,        // Dinámica (p, f, mf, etc.)
    ne.EffectFadeIn,
    ne.EffectFermata,         // Fermata
    ne.EffectAlternateEndings,// Casillas de repetición
    ne.EffectMarker,          // Marcadores de sección
    ne.EffectTripletFeel,     // Tresillos
    ne.EffectTempo,           // Tempo
    ne.EffectText,            // Texto libre
    ne.EffectOttavia,         // 8va / 15ma
    ne.EffectPickSlide,       // Pick slide
    ne.EffectLeftHandTap,
    ne.EffectGolpe,
    ne.EffectRasgueado,
    ne.EffectBeatBarre,
    ne.EffectNoteOrnament,
    ne.EffectDirections,
    ne.EffectBeatTimer,
    ne.EffectFreeTime,
    ne.EffectSustainPedal,
    ne.EffectWahPedal,
    ne.EffectLyrics,          // Letras
    // Elementos de partitura
    ne.ChordDiagrams,
    ne.ChordDiagramFretboardNumbers,
    ne.GuitarTuning,
    ne.TrackNames,
    ne.BarNumber,             // Números de compás
    ne.RepeatCount,           // Contador de repetición
    ne.ParenthesisOnTiedBends,
    ne.TabNotesOnTiedBends,
    ne.ZerosOnDiveWhammys,
  ].filter(Boolean); // filtra undefined por si alguna versión no tiene el elemento

  all.forEach(el => map.set(el, true));
  return map;
}

// ─── alphaTab INIT ───────────────────────────────
function initAlphaTab() {
  const element      = document.getElementById('alphaTabEl');
  const scoreViewport = document.getElementById('scoreViewport');

  const settings = {
    core: {
      fontDirectory: 'https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/font/',
    },
    display: {
      layoutMode:    0,  // Page (varias líneas)
      staveProfile:  3,  // Tab — muestra efectos inline en la tablatura
      tabRhythmMode: 3,  // Automatic
      resources: {
        staffLineColor:      'rgba(255,255,255,0.12)',
        barSeparatorColor:   'rgba(255,255,255,0.15)',
        mainGlyphColor:      'rgba(240,240,255,0.9)',
        secondaryGlyphColor: 'rgba(200,200,230,0.6)',
        scoreInfoColor:      'rgba(200,200,230,0.8)',
      },
    },
    notation: {
      notationMode:     0,  // 0 = GuitarPro (renderizado auténtico, efectos en ambos staves)
      // Habilitar TODOS los elementos de notación relevantes
      notationElements: buildNotationElements(),
    },
    player: {
      enablePlayer:          true,
      enableCursor:          true,
      enableUserInteraction: true,
      soundFont: 'https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/soundfont/sonivox.sf2',
      scrollMode:    2,   // Continuous
      scrollElement: scoreViewport,
      scrollOffsetY: -80,
    },
  };

  api = new alphaTab.AlphaTabApi(element, settings);
  window._gpApi = api;

  // ─── Events ───────────────────────────────────

  api.scoreLoaded.on((score) => {
    console.log('[GP] Score loaded:', score.title, '| tracks:', score.tracks.length);

    totalMs = score.duration;
    timeTotal.textContent = fmt(totalMs);

    songTitleEl.textContent  = score.title  || 'Sin título';
    songArtistEl.textContent = score.artist || score.album || '';

    buildTrackPanel(score);
    openSidebar();
    showApp();
    hideLoading();
    setProgress(0);
    setPlaying(false);
  });

  api.renderStarted.on(() => showLoading('Renderizando partitura…'));
  api.renderFinished.on(() => hideLoading());

  api.playerStateChanged.on((args) => {
    const playing = args.state === 1
      || (alphaTab.PlayerState && args.state === alphaTab.PlayerState.Playing);
    setPlaying(playing);
  });

  api.playerPositionChanged.on((args) => {
    setProgress(args.currentTime);
    if (args.endTime > 0) {
      totalMs = args.endTime;
      timeTotal.textContent = fmt(totalMs);
    }
  });

  api.playerFinished.on(() => {
    setPlaying(false);
    setProgress(0);
  });

  api.soundFontLoad.on((e) => {
    // e.total can be 0 while the browser hasn't received Content-Length yet
    if (e.total > 0) {
      const pct = Math.round((e.loaded / e.total) * 100);
      sfLabel.textContent = `Cargando audio… ${pct}%`;
    } else {
      sfLabel.textContent = 'Cargando audio…';
    }
    sfBadge.style.display = 'flex';
  });

  api.soundFontLoaded.on(() => {
    sfBadge.style.display = 'none';
  });

  api.error.on((err) => {
    hideLoading();
    console.error('[alphaTab Error]', err);
    alert(`Error: ${err.message ?? err}`);
    showDrop();
  });
}

// ─── LOAD FILE ───────────────────────────────────
function loadFile(file) {
  if (!file) return;
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['gp','gp3','gp4','gp5','gpx','gp7'].includes(ext)) {
    alert(`Formato no soportado: .${ext}`);
    return;
  }
  showLoading('Leyendo archivo…');

  const reader = new FileReader();
  reader.onload = (e) => {
    const bytes = new Uint8Array(e.target.result);
    console.log('[GP] Bytes leídos:', bytes.byteLength);
    try {
      api.load(bytes);
    } catch (err) {
      hideLoading();
      console.error('[Load error]', err);
      alert(`No se pudo cargar: ${err.message ?? err}`);
      showDrop();
    }
  };
  reader.onerror = () => { hideLoading(); alert('Error leyendo el archivo.'); };
  reader.readAsArrayBuffer(file);
}

// ─── DRAG & DROP ─────────────────────────────────
const prevent = (e) => { e.preventDefault(); e.stopPropagation(); };
['dragenter','dragover','dragleave','drop'].forEach(ev => document.addEventListener(ev, prevent));

dropZone.addEventListener('dragenter',  () => dropZone.classList.add('dragging'));
dropZone.addEventListener('dragleave',  () => dropZone.classList.remove('dragging'));
document.addEventListener('drop', (e) => {
  dropZone.classList.remove('dragging');
  const file = e.dataTransfer?.files?.[0];
  if (file) loadFile(file);
});

// Also allow drop on the score area while playing
document.addEventListener('dragover', (e) => { e.dataTransfer.dropEffect = 'copy'; });

// ─── FILE INPUT ───────────────────────────────────
fileInput.addEventListener('change', () => {
  const f = fileInput.files[0];
  if (f) loadFile(f);
  fileInput.value = '';
});

// ─── TRANSPORT BUTTONS ───────────────────────────
btnPlayPause.addEventListener('click', () => { if (api) api.playPause(); });
btnStop.addEventListener('click', () => {
  if (!api) return;
  api.stop();
  setPlaying(false);
  setProgress(0);
});

// ─── PROGRESS CLICK (SEEK) ───────────────────────
progressTrack.addEventListener('click', (e) => {
  if (!api || totalMs === 0) return;
  const rect = progressTrack.getBoundingClientRect();
  const pct  = clamp((e.clientX - rect.left) / rect.width, 0, 1);
  // timePosition is a settable property (ms)
  api.timePosition = Math.floor(pct * totalMs);
});

// ─── SPEED ───────────────────────────────────────
function applySpeed(val) {
  val = clamp(val, 25, 200);
  speedSlider.value = val;
  speedInput.value  = val;
  if (api) api.playbackSpeed = val / 100;
}
speedSlider.addEventListener('input',  () => applySpeed(parseInt(speedSlider.value)));
speedInput.addEventListener('change',  () => applySpeed(parseInt(speedInput.value)));
speedInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') applySpeed(parseInt(speedInput.value)); });

// ─── MASTER VOLUME ───────────────────────────────
function applyMasterVolume(val) {
  val = clamp(val, 0, 150);
  volumeSlider.value = val;
  volumeInput.value  = val;
  if (api) api.masterVolume = val / 100;
}
volumeSlider.addEventListener('input',  () => applyMasterVolume(parseInt(volumeSlider.value)));
volumeInput.addEventListener('change',  () => applyMasterVolume(parseInt(volumeInput.value)));
volumeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyMasterVolume(parseInt(volumeInput.value)); });

// ─── KEYBOARD SHORTCUTS ───────────────────────────
document.addEventListener('keydown', (e) => {
  if (!api) return;
  if (['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)) return;
  switch (e.code) {
    case 'Space':
      e.preventDefault();
      api.playPause();
      break;
    case 'KeyS':
    case 'Escape':
      api.stop();
      setPlaying(false);
      setProgress(0);
      break;
  }
});

// ─── VIEW TOGGLE (TAB / Score / Score+Tab) ────────
viewToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('.vtbtn');
  if (!btn || !api) return;
  const profile = parseInt(btn.dataset.profile, 10);

  // Update active state
  viewToggle.querySelectorAll('.vtbtn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Apply to alphaTab
  api.settings.display.staveProfile = profile;
  api.updateSettings();
  api.render();
});

// ─── BOOTSTRAP ───────────────────────────────────
function waitForAlphaTab(n = 0) {
  if (typeof alphaTab !== 'undefined') {
    initAlphaTab();
  } else if (n < 30) {
    setTimeout(() => waitForAlphaTab(n + 1), 200);
  } else {
    alert('No se pudo cargar alphaTab. Verifica tu conexión.');
  }
}
waitForAlphaTab();

