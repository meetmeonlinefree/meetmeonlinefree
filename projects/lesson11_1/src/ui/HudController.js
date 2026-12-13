import { SENTENCES_11_1 } from '../data/sentences.js';
import { LOCATIONS, ROAD_STYLES } from '../world/RoadSpline.js';

export class HudController {
  constructor(app) {
    this.app = app;
    this.activeDrawer = null;
    this.lessonFilter = 'all';
    this.feedbackTimeout = null;
    this.toastTimeout = null;

    this.cacheElements();
    this.bindEvents();
    this.detectTouchDevice();
  }

  cacheElements() {
    this.el = {
      splash: document.getElementById('splash-screen'),
      btnBegin: document.getElementById('btn-begin'),
      splashProgress: document.getElementById('splash-progress-badge'),
      splashChallenge: document.getElementById('splash-challenge-banner'),
      splashAboutBtn: document.getElementById('btn-splash-about'),
      splashAboutPanel: document.getElementById('splash-about-panel'),
      splashDeckBtn: document.getElementById('btn-splash-deck'),

      hud: document.getElementById('hud'),
      keycapHints: document.getElementById('keycap-hints'),
      vignette: document.getElementById('feedback-vignette'),

      // Portal prompt & feedback
      portalPrompt: document.getElementById('portal-prompt'),
      promptTag: document.getElementById('prompt-tag'),
      promptDist: document.getElementById('prompt-distance'),
      promptRu: document.getElementById('prompt-ru'),
      laneLeft: document.getElementById('lane-card-left'),
      laneRight: document.getElementById('lane-card-right'),
      laneTextLeft: document.getElementById('lane-text-left'),
      laneTextRight: document.getElementById('lane-text-right'),
      btnPromptSpeak: document.getElementById('btn-prompt-speak'),

      feedbackBanner: document.getElementById('feedback-banner'),
      feedbackBadge: document.getElementById('feedback-badge'),
      feedbackEn: document.getElementById('feedback-en'),
      feedbackRu: document.getElementById('feedback-ru'),
      btnFeedbackSpeak: document.getElementById('btn-feedback-speak'),

      // Zen radio
      radioWidget: document.getElementById('radio-widget'),
      radioCounter: document.getElementById('radio-counter'),
      radioEn: document.getElementById('radio-en'),
      radioRu: document.getElementById('radio-ru'),
      btnRadioPrev: document.getElementById('btn-radio-prev'),
      btnRadioNext: document.getElementById('btn-radio-next'),
      btnRadioSpeak: document.getElementById('btn-radio-speak'),
      btnRadioReveal: document.getElementById('btn-radio-reveal'),

      // Stats & Telemetry
      hudMastery: document.getElementById('hud-mastery'),
      hudStreak: document.getElementById('hud-streak'),
      chipSprint: document.getElementById('chip-sprint'),
      hudSprint: document.getElementById('hud-sprint'),
      hudDistance: document.getElementById('hud-distance'),
      hudSpeed: document.getElementById('hud-speed'),
      hudBoostDot: document.getElementById('hud-boost-dot'),
      splineCanvas: document.getElementById('upcoming-spline'),
      btnAutodrive: document.getElementById('btn-autodrive'),

      // Drawers & Bottom Bar
      drawerContainer: document.getElementById('drawer-container'),
      drawers: {
        world: document.getElementById('drawer-world'),
        style: document.getElementById('drawer-style'),
        vehicle: document.getElementById('drawer-vehicle'),
        lesson: document.getElementById('drawer-lesson')
      },
      barTabs: Array.from(document.querySelectorAll('.bar-tab')),
      btnModeCycle: document.getElementById('btn-mode-cycle'),
      btnShareQuick: document.getElementById('btn-share-quick'),
      btnVoiceToggle: document.getElementById('btn-voice-toggle'),
      btnAudioToggle: document.getElementById('btn-audio-toggle'),
      btnSettingsOpen: document.getElementById('btn-settings-open'),

      // World drawer
      valLocation: document.getElementById('val-location'),
      valRoadStyle: document.getElementById('val-road-style'),
      inputSeed: document.getElementById('input-seed'),
      valWorldCode: document.getElementById('val-world-code'),
      btnRandomSeed: document.getElementById('btn-random-seed'),
      btnCopyLink: document.getElementById('btn-copy-link'),
      btnGenerateWorld: document.getElementById('btn-generate-world'),

      // Lesson drawer
      lessonSummary: document.getElementById('lesson-summary-text'),
      lessonList: document.getElementById('lesson-list'),
      btnResetProgress: document.getElementById('btn-reset-progress'),

      // Modals
      settingsOverlay: document.getElementById('settings-overlay'),
      btnSettingsClose: document.getElementById('btn-settings-close'),
      setGateSpacing: document.getElementById('set-gate-spacing'),
      setDifficulty: document.getElementById('set-difficulty'),
      setSteerAssist: document.getElementById('set-steer-assist'),
      setSpeechRate: document.getElementById('set-speech-rate'),

      sprintModal: document.getElementById('sprint-modal'),
      resAccuracy: document.getElementById('res-accuracy'),
      resTime: document.getElementById('res-time'),
      resStreak: document.getElementById('res-streak'),
      resKm: document.getElementById('res-km'),
      resMistakes: document.getElementById('res-mistakes'),
      btnSprintShare: document.getElementById('btn-sprint-share'),
      btnSprintRetry: document.getElementById('btn-sprint-retry'),
      btnSprintFlow: document.getElementById('btn-sprint-flow'),

      // Touch controls & Toast
      touchControls: document.getElementById('touch-controls'),
      toast: document.getElementById('toast')
    };
    this.splineCtx = this.el.splineCanvas.getContext('2d');
  }

  detectTouchDevice() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
      this.el.touchControls.classList.remove('hidden');
      this.app.input.touchCruise = true;
    }
  }

  bindEvents() {
    // Splash mode pills
    document.querySelectorAll('[data-splash-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-splash-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.app.setMode(btn.dataset.splashMode, false);
      });
    });

    this.el.btnBegin.addEventListener('click', () => this.app.startGame());
    this.el.splashAboutBtn.addEventListener('click', () => {
      this.el.splashAboutPanel.classList.toggle('hidden');
    });
    this.el.splashDeckBtn.addEventListener('click', () => {
      this.app.startGame();
      this.toggleDrawer('lesson');
    });

    // Bottom navigation tabs
    this.el.barTabs.forEach((tab) => {
      tab.addEventListener('click', () => this.toggleDrawer(tab.dataset.drawer));
    });

    this.el.btnAutodrive.addEventListener('click', () => this.app.toggleAutodrive());
    this.el.btnModeCycle.addEventListener('click', () => this.app.cycleMode());
    this.el.btnShareQuick.addEventListener('click', () => this.app.copyShareLink());
    this.el.btnVoiceToggle.addEventListener('click', () => this.app.toggleVoice());
    this.el.btnAudioToggle.addEventListener('click', () => this.app.toggleAudio());
    this.el.btnSettingsOpen.addEventListener('click', () => this.el.settingsOverlay.classList.remove('hidden'));
    this.el.btnSettingsClose.addEventListener('click', () => this.el.settingsOverlay.classList.add('hidden'));

    // Speak buttons
    this.el.btnPromptSpeak.addEventListener('click', () => this.app.speakActiveSentence());
    this.el.btnFeedbackSpeak.addEventListener('click', () => {
      if (this.lastFeedbackSentence) this.app.audio.speakEnglish(this.lastFeedbackSentence.en, true);
    });

    // Zen Radio buttons
    this.el.btnRadioPrev.addEventListener('click', () => this.app.director.radioPrev(true));
    this.el.btnRadioNext.addEventListener('click', () => this.app.director.radioNext(true));
    this.el.btnRadioSpeak.addEventListener('click', () => this.app.director.radioSpeakCurrent());
    this.el.btnRadioReveal.addEventListener('click', () => {
      const hidden = this.app.director.toggleRadioHideEn();
      this.el.btnRadioReveal.textContent = hidden ? 'показать en' : 'скрыть en';
    });
    this.el.radioEn.addEventListener('click', () => {
      if (this.el.radioEn.classList.contains('blurred')) {
        this.el.radioEn.classList.remove('blurred');
        this.app.director.radioSpeakCurrent();
      }
    });

    // World carousel buttons
    const roadStyleKeys = Object.keys(ROAD_STYLES);
    document.querySelectorAll('[data-world-prev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.worldPrev === 'location') {
          const idx = (LOCATIONS.indexOf(this.app.state.location) - 1 + LOCATIONS.length) % LOCATIONS.length;
          this.app.setLocation(LOCATIONS[idx]);
        } else {
          const idx = (roadStyleKeys.indexOf(this.app.state.roadStyle) - 1 + roadStyleKeys.length) % roadStyleKeys.length;
          this.app.setRoadStyle(roadStyleKeys[idx]);
        }
      });
    });
    document.querySelectorAll('[data-world-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.worldNext === 'location') {
          const idx = (LOCATIONS.indexOf(this.app.state.location) + 1) % LOCATIONS.length;
          this.app.setLocation(LOCATIONS[idx]);
        } else {
          const idx = (roadStyleKeys.indexOf(this.app.state.roadStyle) + 1) % roadStyleKeys.length;
          this.app.setRoadStyle(roadStyleKeys[idx]);
        }
      });
    });

    this.el.btnRandomSeed.addEventListener('click', () => {
      const randHex = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
      this.el.inputSeed.value = randHex;
      this.app.regenerateWorld(randHex);
    });
    this.el.btnGenerateWorld.addEventListener('click', () => {
      this.app.regenerateWorld(this.el.inputSeed.value.trim() || '5a0fa319');
    });
    this.el.btnCopyLink.addEventListener('click', () => this.app.copyShareLink());

    // Style tiles
    document.querySelectorAll('[data-style-group]').forEach((group) => {
      const key = group.dataset.styleGroup;
      group.querySelectorAll('.icon-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('.icon-tile').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.app.setStyleProp(key, btn.dataset.value);
        });
      });
    });

    // Vehicle tiles & paint swatches
    document.querySelectorAll('[data-vehicle-group]').forEach((group) => {
      const key = group.dataset.vehicleGroup;
      group.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.app.setVehicleProp(key, btn.dataset.value);
        });
      });
    });

    // Lesson filters
    document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.lessonFilter = btn.dataset.filter;
        this.renderLessonDeck();
      });
    });
    this.el.btnResetProgress.addEventListener('click', () => {
      if (confirm('Сбросить прогресс по 50 предложениям урока 11.1?')) {
        this.app.director.resetProgress();
        this.renderLessonDeck();
        this.showToast('Прогресс сброшен');
      }
    });

    // Settings inputs
    this.el.setGateSpacing.addEventListener('change', (e) => {
      this.app.director.gateSpacing = Number(e.target.value);
      this.showToast(`Частота ворот: ${e.target.value} м`);
    });
    this.el.setDifficulty.addEventListener('change', (e) => {
      this.app.director.difficulty = e.target.value;
    });
    this.el.setSteerAssist.addEventListener('input', (e) => {
      this.app.physics.steerAssist = Number(e.target.value);
    });
    this.el.setSpeechRate.addEventListener('input', (e) => {
      this.app.audio.setSpeechRate(Number(e.target.value));
    });

    // Sprint finish buttons
    this.el.btnSprintShare.addEventListener('click', () => this.app.copySprintResultShare());
    this.el.btnSprintRetry.addEventListener('click', () => {
      this.el.sprintModal.classList.add('hidden');
      this.app.setMode('sprint', true);
    });
    this.el.btnSprintFlow.addEventListener('click', () => {
      this.el.sprintModal.classList.add('hidden');
      this.app.setMode('flow', true);
    });

    // Touch controls
    const bindHold = (id, key) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const on = (e) => { e.preventDefault(); this.app.touchState[key] = true; };
      const off = (e) => { e.preventDefault(); this.app.touchState[key] = false; };
      btn.addEventListener('touchstart', on, { passive: false });
      btn.addEventListener('touchend', off, { passive: false });
      btn.addEventListener('touchcancel', off, { passive: false });
      btn.addEventListener('mousedown', on);
      btn.addEventListener('mouseup', off);
      btn.addEventListener('mouseleave', off);
    };
    bindHold('touch-left', 'left');
    bindHold('touch-right', 'right');
    bindHold('touch-brake', 'brake');
    bindHold('touch-boost', 'boost');
  }

  toggleDrawer(name) {
    if (this.activeDrawer === name) {
      this.closeDrawers();
      return;
    }
    this.activeDrawer = name;
    this.el.drawerContainer.classList.remove('hidden');
    Object.entries(this.el.drawers).forEach(([k, panel]) => {
      panel.classList.toggle('hidden', k !== name);
    });
    this.el.barTabs.forEach((t) => t.classList.toggle('active', t.dataset.drawer === name));
    if (name === 'lesson') this.renderLessonDeck();
  }

  closeDrawers() {
    this.activeDrawer = null;
    this.el.drawerContainer.classList.add('hidden');
    Object.values(this.el.drawers).forEach((p) => p.classList.add('hidden'));
    this.el.barTabs.forEach((t) => t.classList.remove('active'));
  }

  showSplashChallenge(text) {
    this.el.splashChallenge.textContent = text;
    this.el.splashChallenge.classList.remove('hidden');
  }

  hideSplash() {
    this.el.splash.classList.add('fade-out');
    this.el.hud.classList.remove('hidden');
    this.el.keycapHints.classList.remove('hidden');
    setTimeout(() => {
      this.el.keycapHints.classList.add('fade-out');
      setTimeout(() => this.el.keycapHints.classList.add('hidden'), 900);
    }, 5200);
  }

  syncStateUI(state) {
    this.el.valLocation.textContent = state.location;
    this.el.valRoadStyle.textContent = state.roadStyle;
    this.el.inputSeed.value = state.seed;
    const locCode = state.location[0];
    const styleCode = state.roadStyle === 'NORMAL' ? '1' : state.roadStyle === 'WINDING' ? '2' : '3';
    this.el.valWorldCode.textContent = `${locCode}${styleCode}-${state.seed}`;

    // Sync active style tiles
    ['season', 'time', 'weather'].forEach((groupKey) => {
      const container = document.querySelector(`[data-style-group="${groupKey}"]`);
      if (!container) return;
      container.querySelectorAll('.icon-tile').forEach((b) => {
        b.classList.toggle('active', b.dataset.value === state[groupKey]);
      });
    });

    // Mode button label
    const modeNames = { flow: 'MODE: FLOW', sprint: 'MODE: SPRINT', radio: 'MODE: RADIO' };
    this.el.btnModeCycle.textContent = modeNames[state.mode] || 'MODE: FLOW';
    this.el.radioWidget.classList.toggle('hidden', state.mode !== 'radio');
    this.el.chipSprint.classList.toggle('hidden', state.mode !== 'sprint');
    if (state.mode === 'radio') {
      this.el.portalPrompt.classList.add('hidden');
    }

    // Autodrive indicator
    this.el.btnAutodrive.classList.toggle('active', this.app.physics.autodrive);
    this.el.btnAudioToggle.classList.toggle('active', !this.app.audio.muted);
    this.el.btnVoiceToggle.classList.toggle('active', this.app.audio.voiceEnabled);
  }

  updateProgressSummary(summary) {
    this.el.splashProgress.textContent = `${summary.mastered} / ${summary.total} освоенных фраз`;
    this.el.hudMastery.textContent = `${summary.mastered}/${summary.total}`;
  }

  updateTelemetry(physics, spline) {
    this.el.hudDistance.textContent = (physics.totalDistance / 1000).toFixed(1);
    this.el.hudSpeed.textContent = physics.getSpeedKmh().toFixed(1);
    this.el.hudBoostDot.classList.toggle('active', physics.isBoosting);
    this.drawUpcomingRoadSpline(physics, spline);
  }

  // Slow Roads signature glowing upcoming-road spline preview!
  drawUpcomingRoadSpline(physics, spline) {
    const ctx = this.splineCtx;
    const w = this.el.splineCanvas.width;
    const h = this.el.splineCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const base = spline.sampleAt(physics.s);
    const cosH = Math.cos(base.heading);
    const sinH = Math.sin(base.heading);

    ctx.beginPath();
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const smp = spline.sampleAt(physics.s + i * 10);
      const dx = smp.position.x - base.position.x;
      const dz = smp.position.z - base.position.z;
      // Rotate into car-forward local 2D space
      const localX = dx * cosH + dz * sinH;
      const localFwd = dx * sinH - dz * cosH;

      const px = w * 0.5 + localX * 0.45;
      const py = h - 10 - localFwd * 0.48;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.strokeStyle = 'rgba(248, 246, 240, 0.92)';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Small glowing car dot at base of spline
    ctx.beginPath();
    ctx.arc(w * 0.5, h - 10, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#262b30';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }

  updateEnglishHud({ mode, upcomingGate, currentLane, streak, summary, sprint }) {
    this.el.hudMastery.textContent = `${summary.mastered}/${summary.total}`;
    this.el.hudStreak.textContent = `×${Math.max(1, streak)}`;

    if (sprint) {
      const mins = String(Math.floor(sprint.time / 60)).padStart(2, '0');
      const secs = String(Math.floor(sprint.time % 60)).padStart(2, '0');
      this.el.hudSprint.textContent = `${sprint.done}/${sprint.total} · ${mins}:${secs}`;
    }

    if (mode === 'radio' || !upcomingGate) {
      this.el.portalPrompt.classList.add('hidden');
      return;
    }

    this.el.portalPrompt.classList.remove('hidden');
    this.el.promptTag.textContent = mode === 'sprint'
      ? `SPRINT GATE ${upcomingGate.index} / 15`
      : `PHRASE #${upcomingGate.sentence.id}`;
    this.el.promptDist.textContent = `${Math.max(1, Math.round(upcomingGate.distance))} m`;
    this.el.promptRu.textContent = upcomingGate.sentence.ru;
    this.el.laneTextLeft.textContent = upcomingGate.leftText;
    this.el.laneTextRight.textContent = upcomingGate.rightText;

    this.el.laneLeft.classList.toggle('active-lane', currentLane === 'left');
    this.el.laneRight.classList.toggle('active-lane', currentLane === 'right');
  }

  updateRadioWidget({ sentence, index, total, hideEn }) {
    if (!sentence) return;
    this.el.radioCounter.textContent = `${index + 1} / ${total}`;
    this.el.radioEn.textContent = sentence.en;
    this.el.radioRu.textContent = sentence.ru;
    this.el.radioEn.classList.toggle('blurred', hideEn);
  }

  showPortalFeedback({ isCorrect, streak, sentence }) {
    this.lastFeedbackSentence = sentence;
    clearTimeout(this.feedbackTimeout);

    this.el.feedbackBanner.classList.remove('hidden', 'miss');
    if (!isCorrect) this.el.feedbackBanner.classList.add('miss');

    this.el.feedbackBadge.textContent = isCorrect
      ? (streak >= 5 ? `TURBO FLOW ×${streak}` : `FLOW ×${streak}`)
      : 'ПОВТОРИМ ПОЗЖЕ';
    this.el.feedbackEn.textContent = sentence.en;
    this.el.feedbackRu.textContent = isCorrect
      ? sentence.ru
      : `${sentence.ru} · 💡 ${sentence.tip}`;

    // Subtle edge vignette pulse
    this.el.vignette.classList.remove('boost', 'miss');
    void this.el.vignette.offsetWidth;
    this.el.vignette.classList.add(isCorrect ? 'boost' : 'miss');
    setTimeout(() => this.el.vignette.classList.remove('boost', 'miss'), 950);

    if (isCorrect && streak > 0 && streak % 5 === 0) {
      this.showToast(`🔥 Серия ×${streak}! Отличный ритм!`);
    }

    this.feedbackTimeout = setTimeout(() => {
      this.el.feedbackBanner.classList.add('hidden');
    }, isCorrect ? 3200 : 4800);
  }

  showSprintResult(res) {
    this.lastSprintResult = res;
    const mins = String(Math.floor(res.time / 60)).padStart(2, '0');
    const secs = String(Math.floor(res.time % 60)).padStart(2, '0');
    this.el.resAccuracy.textContent = `${res.accuracy}%`;
    this.el.resTime.textContent = `${mins}:${secs}`;
    this.el.resStreak.textContent = `×${res.maxStreak}`;
    this.el.resKm.textContent = `${res.km.toFixed(1)} km`;

    if (res.mistakes.length === 0) {
      this.el.resMistakes.innerHTML = '<div style="color:#7ee8c7">Идеально! Ни одной ошибки из 15 предложений 🎉</div>';
    } else {
      this.el.resMistakes.innerHTML =
        `<div style="margin-bottom:6px;color:#f4f1ea">Что стоит закрепить (${res.mistakes.length}):</div>` +
        res.mistakes.map((m) => `
          <div class="res-mistake-row">
            <strong style="color:#fff">${m.en}</strong> — ${m.ru}<br/>
            <small style="color:#f4b266">💡 ${m.tip}</small>
          </div>
        `).join('');
    }
    this.el.sprintModal.classList.remove('hidden');
  }

  renderLessonDeck() {
    const progress = this.app.director.progress;
    const summary = this.app.director.getSummary();
    this.el.lessonSummary.textContent =
      `Освоено ${summary.mastered} из ${summary.total} · Кликни фразу: озвучит и поставит следующими воротами!`;

    const filtered = SENTENCES_11_1.filter((s) => {
      const m = progress[s.id]?.mastery || 0;
      if (this.lessonFilter === 'mastered') return m >= 2;
      if (this.lessonFilter === 'learning') return m < 2;
      return true;
    });

    this.el.lessonList.innerHTML = '';
    for (const s of filtered) {
      const m = progress[s.id]?.mastery || 0;
      const item = document.createElement('button');
      item.className = `lesson-item ${m >= 2 ? 'mastered' : ''}`;
      const stars = m >= 2 ? '★★ ОСВОЕНО' : m === 1 ? '★ В ПРОЦЕССЕ' : '○ НОВОЕ';
      item.innerHTML = `
        <div class="lesson-item-top">
          <span>#${s.id}</span>
          <span class="lesson-item-status">${stars}</span>
        </div>
        <div class="lesson-item-en">${s.en}</div>
        <div class="lesson-item-ru">${s.ru}</div>
      `;
      item.addEventListener('click', () => {
        this.app.audio.speakEnglish(s.en, true);
        this.app.director.pinSentenceNext(s.id);
        this.showToast(`🔊 #${s.id} поставлено следующими воротами!`);
      });
      this.el.lessonList.appendChild(item);
    }
  }

  showToast(msg) {
    clearTimeout(this.toastTimeout);
    this.el.toast.textContent = msg;
    this.el.toast.classList.remove('hidden');
    this.toastTimeout = setTimeout(() => {
      this.el.toast.classList.add('hidden');
    }, 2800);
  }
}
