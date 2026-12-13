import * as THREE from 'three';
import { SENTENCES_11_1 } from '../data/sentences.js';
import { mulberry32, hashSeed } from '../world/RoadSpline.js';

const STORAGE_KEY = 'slowroads_en11_1_progress_v1';

// Helper to draw crisp overhead highway sign textures for 3D portals
function createGateSignTexture(text, sideLabel, accentColor = '#f4f1ea') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Frosted dark glass card
  ctx.fillStyle = 'rgba(22, 26, 32, 0.88)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 176, 18);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top lane badge
  ctx.fillStyle = 'rgba(244, 241, 234, 0.58)';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(sideLabel, 256, 44);

  // Word-wrapped English sentence
  ctx.fillStyle = '#F7F4ED';
  ctx.font = '600 32px Inter, system-ui, sans-serif';
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 440 && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineHeight = 40;
  const startY = lines.length === 1 ? 116 : 96;
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 256, startY + i * lineHeight);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class EnglishDirector {
  constructor(scene, spline, audio, callbacks) {
    this.scene = scene;
    this.spline = spline;
    this.audio = audio;
    this.cb = callbacks; // { onHudUpdate, onFeedback, onSprintFinish, onProgressChange }

    this.mode = 'flow'; // 'flow' | 'sprint' | 'radio'
    this.gateSpacing = 220;
    this.difficulty = 'mixed'; // 'mixed' | 'meaning' | 'grammar'

    this.progress = this.loadProgress();
    this.pinnedQueue = [];
    this.retryQueue = []; // { sentenceId, dueAfterGates }
    this.gatesPassedTotal = 0;

    // Session metrics
    this.streak = 0;
    this.maxStreak = 0;
    this.sprintTarget = 15;
    this.sprintDone = 0;
    this.sprintCorrect = 0;
    this.sprintTime = 0;
    this.sprintStartKm = 0;
    this.sprintMistakes = [];
    this.sprintOrder = [];
    this.sprintFinished = false;

    // Zen Radio state
    this.radioIndex = 0;
    this.radioTimer = 0;
    this.radioHideEn = false;

    // Active 3D portal gates on the road
    this.gates = [];
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.nextGateS = 140;
    this.gateCounter = 0;
    this.rng = mulberry32(hashSeed('5a0fa319:en'));

    // Shared portal pillar material
    this.pillarMat = new THREE.MeshStandardMaterial({
      color: 0xe6e3dc,
      roughness: 0.35,
      metalness: 0.45
    });
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  }

  saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // ignore
    }
    this.cb.onProgressChange?.(this.getSummary());
  }

  resetProgress() {
    this.progress = {};
    this.streak = 0;
    this.saveProgress();
  }

  getEntry(id) {
    if (!this.progress[id]) {
      this.progress[id] = { seen: 0, correct: 0, wrong: 0, mastery: 0 };
    }
    return this.progress[id];
  }

  getSummary() {
    let mastered = 0;
    let seen = 0;
    for (const s of SENTENCES_11_1) {
      const e = this.progress[s.id];
      if (e) {
        if (e.seen > 0) seen++;
        if (e.mastery >= 2) mastered++;
      }
    }
    return { mastered, seen, total: SENTENCES_11_1.length };
  }

  pinSentenceNext(sentenceId) {
    if (!this.pinnedQueue.includes(sentenceId)) {
      this.pinnedQueue.unshift(sentenceId);
    }
  }

  resetForRoad(seedStr, mode = this.mode, currentS = 8, startKm = 0) {
    this.mode = mode;
    this.clearGates();
    this.rng = mulberry32(hashSeed(`${seedStr}:gates:${mode}`));
    this.gateCounter = 0;
    this.nextGateS = currentS + (mode === 'sprint' ? 115 : 135);
    this.streak = 0;
    this.maxStreak = 0;
    this.retryQueue = [];

    // Deterministic 15-sentence sprint order for friend challenges!
    if (mode === 'sprint') {
      const pool = [...SENTENCES_11_1];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      this.sprintOrder = pool.slice(0, this.sprintTarget);
      this.sprintDone = 0;
      this.sprintCorrect = 0;
      this.sprintTime = 0;
      this.sprintStartKm = startKm;
      this.sprintMistakes = [];
      this.sprintFinished = false;
    }

    if (mode === 'radio') {
      this.radioTimer = 0;
      this.notifyRadio();
    }
  }

  clearGates() {
    for (const g of this.gates) {
      this.disposeGate(g);
    }
    this.gates = [];
  }

  disposeGate(gate) {
    this.group.remove(gate.group);
    gate.disposables.forEach((d) => d.dispose());
  }

  pickNextSentence() {
    if (this.mode === 'sprint') {
      return this.sprintOrder[this.gateCounter % this.sprintOrder.length];
    }

    // 1. User-pinned sentence from Lesson 11.1 drawer
    if (this.pinnedQueue.length > 0) {
      const id = this.pinnedQueue.shift();
      const found = SENTENCES_11_1.find((s) => s.id === id);
      if (found) return found;
    }

    // 2. Spaced repetition retry of recently missed sentences
    const dueIdx = this.retryQueue.findIndex((r) => r.dueAt <= this.gateCounter);
    if (dueIdx !== -1) {
      const [item] = this.retryQueue.splice(dueIdx, 1);
      const found = SENTENCES_11_1.find((s) => s.id === item.id);
      if (found) return found;
    }

    // 3. Weighted draw: strongly favor unseen & unmastered sentences
    const weights = SENTENCES_11_1.map((s) => {
      const e = this.progress[s.id];
      if (!e || e.seen === 0) return 6.0;
      if (e.mastery === 0) return 5.0;
      if (e.mastery === 1) return 3.0;
      return 0.7; // gentle review of mastered items
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let r = this.rng() * totalW;
    for (let i = 0; i < SENTENCES_11_1.length; i++) {
      r -= weights[i];
      if (r <= 0) return SENTENCES_11_1[i];
    }
    return SENTENCES_11_1[Math.floor(this.rng() * SENTENCES_11_1.length)];
  }

  chooseDistractor(sentence) {
    const entry = this.getEntry(sentence.id);
    if (this.difficulty === 'meaning') return sentence.meaningWrong;
    if (this.difficulty === 'grammar') return sentence.grammarWrong;
    // Adaptive mixed: first time prefers meaning/clear contrast; once seen prefers sharp grammar traps!
    if (entry.mastery >= 1 || this.rng() < 0.55) {
      return sentence.grammarWrong;
    }
    return sentence.meaningWrong;
  }

  spawnGate(sPos) {
    if (this.mode === 'sprint' && this.gateCounter >= this.sprintTarget) return;

    const sentence = this.pickNextSentence();
    const distractor = this.chooseDistractor(sentence);
    const correctLane = this.rng() < 0.5 ? 'left' : 'right';
    const leftText = correctLane === 'left' ? sentence.en : distractor;
    const rightText = correctLane === 'right' ? sentence.en : distractor;

    const sample = this.spline.sampleAt(sPos);
    const roadW = this.spline.roadWidth;
    const halfW = roadW * 0.5;
    const archH = 5.4;

    const group = new THREE.Group();
    const disposables = [];

    // Align gate cleanly with road tangent & heading
    group.position.copy(sample.position);
    group.rotation.order = 'YXZ';
    group.rotation.y = -sample.heading;
    group.rotation.z = -sample.bank;

    // 3 sleek vertical pillars: left shoulder, center divider, right shoulder
    const pillarGeo = new THREE.CylinderGeometry(0.11, 0.14, archH, 8);
    disposables.push(pillarGeo);
    for (const x of [-(halfW + 0.35), halfW + 0.35]) {
      const p = new THREE.Mesh(pillarGeo, this.pillarMat);
      p.position.set(x, archH * 0.5, 0);
      group.add(p);
    }

    // Sleek overhead crossbeam
    const beamGeo = new THREE.BoxGeometry(roadW + 1.1, 0.18, 0.24);
    disposables.push(beamGeo);
    const beam = new THREE.Mesh(beamGeo, this.pillarMat);
    beam.position.set(0, archH, 0);
    group.add(beam);

    // Translucent luminous glass portals for Left & Right lanes
    const paneGeo = new THREE.PlaneGeometry(halfW - 0.35, archH - 1.5);
    disposables.push(paneGeo);

    const leftPaneMat = new THREE.MeshBasicMaterial({
      color: 0xdcebf7,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const rightPaneMat = new THREE.MeshBasicMaterial({
      color: 0xdcebf7,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    disposables.push(leftPaneMat, rightPaneMat);

    const leftPane = new THREE.Mesh(paneGeo, leftPaneMat);
    leftPane.position.set(-halfW * 0.5, (archH - 1.3) * 0.5, 0);
    group.add(leftPane);

    const rightPane = new THREE.Mesh(paneGeo, rightPaneMat);
    rightPane.position.set(halfW * 0.5, (archH - 1.3) * 0.5, 0);
    group.add(rightPane);

    // Crisp overhead highway signboards displaying each lane's English option
    const leftTex = createGateSignTexture(leftText, '◀ LEFT LANE', 'rgba(244,241,234,0.8)');
    const rightTex = createGateSignTexture(rightText, 'RIGHT LANE ▶', 'rgba(244,241,234,0.8)');
    disposables.push(leftTex, rightTex);

    const signGeo = new THREE.PlaneGeometry(halfW * 0.96, 1.85);
    disposables.push(signGeo);

    const leftSignMat = new THREE.MeshBasicMaterial({ map: leftTex, transparent: true });
    const rightSignMat = new THREE.MeshBasicMaterial({ map: rightTex, transparent: true });
    disposables.push(leftSignMat, rightSignMat);

    const leftSign = new THREE.Mesh(signGeo, leftSignMat);
    leftSign.position.set(-halfW * 0.5, archH - 0.72, 0.16);
    group.add(leftSign);

    const rightSign = new THREE.Mesh(signGeo, rightSignMat);
    rightSign.position.set(halfW * 0.5, archH - 0.72, 0.16);
    group.add(rightSign);

    // Subtle ground lane-edge glow strips leading into portal
    const stripGeo = new THREE.PlaneGeometry(0.16, 14);
    stripGeo.rotateX(-Math.PI / 2);
    disposables.push(stripGeo);
    const stripMat = new THREE.MeshBasicMaterial({
      color: 0xf4f1ea,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    disposables.push(stripMat);
    const centerGlow = new THREE.Mesh(stripGeo, stripMat);
    centerGlow.position.set(0, 0.09, 7.5);
    group.add(centerGlow);

    this.group.add(group);
    this.gateCounter++;

    this.gates.push({
      index: this.gateCounter,
      s: sPos,
      sentence,
      correctLane,
      leftText,
      rightText,
      passed: false,
      group,
      leftPaneMat,
      rightPaneMat,
      disposables
    });
  }

  // Zen Radio controls
  radioNext(speak = true) {
    this.radioIndex = (this.radioIndex + 1) % SENTENCES_11_1.length;
    this.radioTimer = 0;
    this.notifyRadio(speak);
  }

  radioPrev(speak = true) {
    this.radioIndex = (this.radioIndex - 1 + SENTENCES_11_1.length) % SENTENCES_11_1.length;
    this.radioTimer = 0;
    this.notifyRadio(speak);
  }

  radioSpeakCurrent() {
    const s = SENTENCES_11_1[this.radioIndex];
    if (s) this.audio.speakEnglish(s.en, true);
  }

  toggleRadioHideEn() {
    this.radioHideEn = !this.radioHideEn;
    this.notifyRadio(false);
    return this.radioHideEn;
  }

  notifyRadio(speak = false) {
    const s = SENTENCES_11_1[this.radioIndex];
    if (speak && s) this.audio.speakEnglish(s.en);
    this.cb.onRadioUpdate?.({
      sentence: s,
      index: this.radioIndex,
      total: SENTENCES_11_1.length,
      hideEn: this.radioHideEn
    });
  }

  getActivePromptSentence() {
    if (this.mode === 'radio') return SENTENCES_11_1[this.radioIndex];
    const upcoming = this.gates.find((g) => !g.passed);
    return upcoming ? upcoming.sentence : null;
  }

  update(dt, physics, isPlaying) {
    if (!isPlaying) return;

    // Radio mode: chill passive audio/text cycling without road gates
    if (this.mode === 'radio') {
      this.radioTimer += dt;
      if (this.radioTimer >= 9.5) {
        this.radioNext(true);
      }
      this.cb.onHudUpdate?.({
        mode: 'radio',
        upcomingGate: null,
        currentLane: physics.getCurrentLane(),
        streak: this.streak,
        summary: this.getSummary()
      });
      return;
    }

    // Track sprint timer
    if (this.mode === 'sprint' && !this.sprintFinished) {
      this.sprintTime += dt;
    }

    // Spawn upcoming gates ahead of the car
    const spacing = this.mode === 'sprint' ? 165 : this.gateSpacing;
    while (this.nextGateS < physics.s + 520) {
      if (this.mode === 'sprint' && this.gateCounter >= this.sprintTarget) break;
      this.spawnGate(this.nextGateS);
      this.nextGateS += spacing;
    }

    const currentLane = physics.getCurrentLane();
    let upcomingGate = null;

    for (let i = this.gates.length - 1; i >= 0; i--) {
      const gate = this.gates[i];
      const dist = gate.s - physics.s;

      // Highlight the lane the car is currently aiming at!
      if (!gate.passed && dist < 175 && dist > 0) {
        gate.leftPaneMat.opacity = currentLane === 'left' ? 0.28 : 0.08;
        gate.rightPaneMat.opacity = currentLane === 'right' ? 0.28 : 0.08;
        gate.leftPaneMat.color.setHex(currentLane === 'left' ? 0x9be7ff : 0xdcebf7);
        gate.rightPaneMat.color.setHex(currentLane === 'right' ? 0x9be7ff : 0xdcebf7);
      }

      // Check portal crossing!
      if (!gate.passed && dist <= 0.8) {
        gate.passed = true;
        this.handleGateCross(gate, currentLane, physics);
      }

      // Track closest unpassed gate for HUD
      if (!gate.passed && dist > 0 && dist < 185) {
        if (!upcomingGate || dist < upcomingGate.distance) {
          upcomingGate = {
            index: gate.index,
            distance: dist,
            sentence: gate.sentence,
            leftText: gate.leftText,
            rightText: gate.rightText
          };
        }
      }

      // Cleanup gates far behind
      if (dist < -55) {
        this.disposeGate(gate);
        this.gates.splice(i, 1);
      }
    }

    this.cb.onHudUpdate?.({
      mode: this.mode,
      upcomingGate,
      currentLane,
      streak: this.streak,
      summary: this.getSummary(),
      sprint: this.mode === 'sprint' ? {
        done: this.sprintDone,
        total: this.sprintTarget,
        time: this.sprintTime
      } : null
    });
  }

  handleGateCross(gate, chosenLane, physics) {
    const isCorrect = chosenLane === gate.correctLane;
    const entry = this.getEntry(gate.sentence.id);
    entry.seen++;

    if (isCorrect) {
      entry.correct++;
      entry.mastery = Math.min(3, entry.mastery + 1);
      this.streak++;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;

      // Visual glow on passed portal
      const winMat = chosenLane === 'left' ? gate.leftPaneMat : gate.rightPaneMat;
      winMat.color.setHex(0x4ef0a8);
      winMat.opacity = 0.55;

      // Euphoric Flow Boost + chime + natural English voice!
      physics.triggerFlowBoost(this.streak >= 5 ? 3.2 : 2.3);
      this.audio.playSuccessChime(this.streak);
      this.audio.speakEnglish(gate.sentence.en);
    } else {
      entry.wrong++;
      entry.mastery = Math.max(0, entry.mastery - 1);
      this.streak = 0;

      // Warm amber tint on missed lane, soft green hint on the right one
      const missMat = chosenLane === 'left' ? gate.leftPaneMat : gate.rightPaneMat;
      const rightMat = gate.correctLane === 'left' ? gate.leftPaneMat : gate.rightPaneMat;
      missMat.color.setHex(0xf2a154);
      missMat.opacity = 0.45;
      rightMat.color.setHex(0x4ef0a8);
      rightMat.opacity = 0.42;

      // Schedule spaced repetition retry in 2–3 gates!
      this.retryQueue.push({ id: gate.sentence.id, dueAt: this.gateCounter + 2 });

      // Gentle zen slowdown + soft tone + speak the correct English!
      physics.triggerGentleSlowdown(1.1);
      this.audio.playSoftMiss();
      this.audio.speakEnglish(gate.sentence.en);
    }

    this.saveProgress();
    this.cb.onFeedback?.({
      isCorrect,
      streak: this.streak,
      sentence: gate.sentence
    });

    if (this.mode === 'sprint' && !this.sprintFinished) {
      this.sprintDone++;
      if (isCorrect) this.sprintCorrect++;
      else this.sprintMistakes.push(gate.sentence);

      if (this.sprintDone >= this.sprintTarget) {
        this.sprintFinished = true;
        const km = Math.max(0.1, (physics.totalDistance / 1000) - this.sprintStartKm);
        this.cb.onSprintFinish?.({
          accuracy: Math.round((this.sprintCorrect / this.sprintTarget) * 100),
          correct: this.sprintCorrect,
          total: this.sprintTarget,
          time: this.sprintTime,
          maxStreak: this.maxStreak,
          km,
          mistakes: this.sprintMistakes
        });
      }
    }
  }
}
