import * as THREE from 'three';
import { RoadSpline, LOCATIONS } from './world/RoadSpline.js';
import { WorldGenerator } from './world/WorldGenerator.js';
import { VehicleModel } from './world/VehicleModel.js';
import { DrivingPhysics } from './game/Physics.js';
import { AudioEngine } from './game/AudioEngine.js';
import { EnglishDirector } from './game/EnglishDirector.js';
import { HudController } from './ui/HudController.js';

const SCENE_PRESETS = [
  { location: 'HILLS', season: 'summer', time: 'day', weather: 'clear' },
  { location: 'HILLS', season: 'summer', time: 'day', weather: 'overcast' },
  { location: 'HILLS', season: 'autumn', time: 'dusk', weather: 'clear' },
  { location: 'COAST', season: 'summer', time: 'dawn', weather: 'clear' },
  { location: 'HILLS', season: 'winter', time: 'day', weather: 'overcast' },
  { location: 'DESERT', season: 'summer', time: 'dusk', weather: 'clear' },
  { location: 'HILLS', season: 'spring', time: 'night', weather: 'clear' },
  { location: 'OFF-WORLD', season: 'autumn', time: 'dusk', weather: 'mist' }
];

class SlowRoadsEnglishApp {
  constructor() {
    this.isPlaying = false;
    this.cameraMode = 0; // 0: Chase, 1: Far, 2: Hood, 3: Cine Orbit
    this.presetIndex = 0;
    this.keys = {};
    this.touchState = { left: false, right: false, brake: false, boost: false };
    this.input = { throttle: 0, brake: 0, steer: 0, boost: false, touchCruise: false };

    // Default state (overridden by URL params if opened from a friend's share link!)
    this.state = {
      seed: '5a0fa319',
      location: 'HILLS',
      roadStyle: 'NORMAL',
      season: 'summer',
      time: 'day',
      weather: 'clear',
      mode: 'flow', // 'flow' | 'sprint' | 'radio'
      vehicle: 'coupe',
      drive: 'AWD',
      paint: '#f0ede6'
    };

    this.parseUrlParams();
    this.initThree();
    this.initSystems();
    this.bindKeyboard();

    this.hud = new HudController(this);
    this.hud.syncStateUI(this.state);
    this.hud.updateProgressSummary(this.director.getSummary());

    if (this.friendChallengeText) {
      this.hud.showSplashChallenge(this.friendChallengeText);
    }

    // Highlight active splash mode pill if loaded from link
    document.querySelectorAll('[data-splash-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.splashMode === this.state.mode);
    });

    this.clock = new THREE.Clock();
    this.elapsedTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('seed')) this.state.seed = params.get('seed').slice(0, 10);
    if (params.get('loc') && LOCATIONS.includes(params.get('loc'))) this.state.location = params.get('loc');
    if (params.get('mode') && ['flow', 'sprint', 'radio'].includes(params.get('mode'))) {
      this.state.mode = params.get('mode');
    }
    if (params.get('season')) this.state.season = params.get('season');
    if (params.get('time')) this.state.time = params.get('time');
    if (params.get('weather')) this.state.weather = params.get('weather');

    const friendScore = params.get('score');
    const friendTime = params.get('t');
    if (friendScore && friendTime) {
      this.friendChallengeText = `🏁 Вызов друга: ${friendScore}% точность за ${friendTime} на трассе #${this.state.seed}`;
    } else if (params.get('seed')) {
      this.friendChallengeText = `🛣️ Открыта трасса друга · код #${this.state.seed}`;
    }
  }

  initThree() {
    const container = document.getElementById('canvas-container');
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 1200);
    this.camCurrentPos = new THREE.Vector3(0, 6, 12);
    this.camCurrentLook = new THREE.Vector3(0, 2, -20);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initSystems() {
    this.spline = new RoadSpline(this.state.seed, this.state.location, this.state.roadStyle);
    this.world = new WorldGenerator(this.scene, this.spline);
    this.world.applyStyle(this.state.location, this.state.season, this.state.time, this.state.weather, false);

    this.vehicle = new VehicleModel(this.scene);
    this.vehicle.setHeadlights(this.world.palette.headlights);

    this.physics = new DrivingPhysics(this.spline);
    this.audio = new AudioEngine();

    this.director = new EnglishDirector(this.scene, this.spline, this.audio, {
      onHudUpdate: (data) => this.hud?.updateEnglishHud(data),
      onFeedback: (fb) => this.hud?.showPortalFeedback(fb),
      onRadioUpdate: (data) => this.hud?.updateRadioWidget(data),
      onSprintFinish: (res) => this.hud?.showSprintResult(res),
      onProgressChange: (summary) => this.hud?.updateProgressSummary(summary)
    });

    // Populate initial road immediately so Splash backdrop shows live rolling hills!
    this.world.update(this.physics.s, this.physics.worldPosition, 0.016, 0);
  }

  startGame() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.audio.start();
    this.physics.reset(true);
    this.director.resetForRoad(this.state.seed, this.state.mode, this.physics.s, 0);
    this.hud.hideSplash();
    this.hud.syncStateUI(this.state);
  }

  bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      // Ignore shortcuts while typing in seed input
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;

      const code = e.code;
      this.keys[code] = true;

      if (!this.isPlaying) {
        if (code === 'Enter' || code === 'Space') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (code === 'KeyF') this.toggleAutodrive();
      else if (code === 'KeyC') this.cycleCamera();
      else if (code === 'KeyR') {
        this.physics.recenterOnRoad();
        this.hud.showToast('Возврат на дорогу');
      }
      else if (code === 'KeyM') this.toggleAudio();
      else if (code === 'KeyH') {
        this.vehicle.setHeadlights(!this.vehicle.headlightsOn);
        this.hud.showToast(this.vehicle.headlightsOn ? 'Фары включены' : 'Фары выключены');
      }
      else if (code === 'KeyV') this.speakActiveSentence();
      else if (code === 'KeyE') this.cycleScenePreset(1);
      else if (code === 'KeyQ') this.cycleScenePreset(-1);
      else if (code === 'Escape') {
        this.hud.closeDrawers();
        this.hud.el.settingsOverlay.classList.add('hidden');
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  readInput() {
    const up = this.keys.KeyW || this.keys.ArrowUp ? 1 : 0;
    const down = this.keys.KeyS || this.keys.ArrowDown || this.keys.Space || this.touchState.brake ? 1 : 0;
    const left = this.keys.KeyA || this.keys.ArrowLeft || this.touchState.left ? 1 : 0;
    const right = this.keys.KeyD || this.keys.ArrowRight || this.touchState.right ? 1 : 0;
    const boost = !!(this.keys.ShiftLeft || this.keys.ShiftRight || this.touchState.boost);

    this.input.throttle = up;
    this.input.brake = down;
    this.input.steer = right - left;
    this.input.boost = boost;
  }

  // User Actions
  toggleAutodrive() {
    this.physics.autodrive = !this.physics.autodrive;
    this.hud.syncStateUI(this.state);
    this.hud.showToast(this.physics.autodrive ? 'AUTODRIVE ON (A/D меняет полосу)' : 'AUTODRIVE OFF');
  }

  toggleAudio() {
    this.audio.setMuted(!this.audio.muted);
    this.hud.syncStateUI(this.state);
  }

  toggleVoice() {
    this.audio.setVoiceEnabled(!this.audio.voiceEnabled);
    this.hud.syncStateUI(this.state);
    this.hud.showToast(this.audio.voiceEnabled ? 'Озвучка английского ВКЛ' : 'Озвучка английского ВЫКЛ');
  }

  speakActiveSentence() {
    const s = this.director.getActivePromptSentence();
    if (s) this.audio.speakEnglish(s.en, true);
  }

  cycleCamera() {
    this.cameraMode = (this.cameraMode + 1) % 4;
    const labels = ['CHASE CAM', 'FAR SCENIC CAM', 'HOOD CAM', 'CINECAM'];
    this.hud.showToast(labels[this.cameraMode]);
    const grp = document.querySelector('[data-vehicle-group="camera"]');
    if (grp) {
      grp.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.value) === this.cameraMode);
      });
    }
  }

  setMode(mode, resetRoad = true) {
    this.state.mode = mode;
    if (resetRoad && this.isPlaying) {
      if (mode === 'sprint') {
        this.physics.reset(false);
        this.world.clearAllChunks();
      }
      this.director.resetForRoad(this.state.seed, mode, this.physics.s, this.physics.totalDistance / 1000);
    }
    this.hud?.syncStateUI(this.state);
  }

  cycleMode() {
    const order = ['flow', 'sprint', 'radio'];
    const next = order[(order.indexOf(this.state.mode) + 1) % order.length];
    this.setMode(next, true);
    const desc = {
      flow: 'FLOW DRIVE · Выбирай правильную полосу!',
      sprint: 'TURBO SPRINT · 15 ворот на точность и время!',
      radio: 'ZEN RADIO · Чилл-езда с озвучкой 50 фраз'
    };
    this.hud.showToast(desc[next]);
  }

  setLocation(loc) {
    this.state.location = loc;
    this.regenerateWorld(this.state.seed);
  }

  setRoadStyle(style) {
    this.state.roadStyle = style;
    this.regenerateWorld(this.state.seed);
  }

  setStyleProp(key, value) {
    this.state[key] = value;
    this.world.applyStyle(this.state.location, this.state.season, this.state.time, this.state.weather, true);
    this.vehicle.setHeadlights(this.world.palette.headlights);
    this.hud.syncStateUI(this.state);
  }

  cycleScenePreset(dir) {
    this.presetIndex = (this.presetIndex + dir + SCENE_PRESETS.length) % SCENE_PRESETS.length;
    const p = SCENE_PRESETS[this.presetIndex];
    const locChanged = p.location !== this.state.location;
    this.state.location = p.location;
    this.state.season = p.season;
    this.state.time = p.time;
    this.state.weather = p.weather;

    if (locChanged) {
      this.regenerateWorld(this.state.seed);
    } else {
      this.world.applyStyle(this.state.location, this.state.season, this.state.time, this.state.weather, true);
      this.vehicle.setHeadlights(this.world.palette.headlights);
      this.hud.syncStateUI(this.state);
    }
    this.hud.showToast(`${p.location} · ${p.season} · ${p.time}`);
  }

  setVehicleProp(key, value) {
    if (key === 'type') {
      this.state.vehicle = value;
      this.vehicle.build(value);
    } else if (key === 'drive') {
      this.state.drive = value;
      this.physics.setDriveMode(value);
    } else if (key === 'paint') {
      this.state.paint = value;
      this.vehicle.setPaint(value);
    } else if (key === 'camera') {
      this.cameraMode = Number(value);
    }
  }

  regenerateWorld(seedStr) {
    this.state.seed = seedStr;
    this.spline.reset(this.state.seed, this.state.location, this.state.roadStyle);
    this.world.applyStyle(this.state.location, this.state.season, this.state.time, this.state.weather, false);
    this.world.clearAllChunks();
    this.vehicle.setHeadlights(this.world.palette.headlights);
    this.physics.reset(false);
    if (this.isPlaying) {
      this.director.resetForRoad(this.state.seed, this.state.mode, this.physics.s, this.physics.totalDistance / 1000);
    }
    this.hud.syncStateUI(this.state);
    this.hud.showToast(`Трасса #${this.state.seed} · ${this.state.location}`);
  }

  buildShareUrl(extraParams = {}) {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('seed', this.state.seed);
    url.searchParams.set('loc', this.state.location);
    url.searchParams.set('mode', this.state.mode);
    url.searchParams.set('season', this.state.season);
    url.searchParams.set('time', this.state.time);
    Object.entries(extraParams).forEach(([k, v]) => url.searchParams.set(k, v));
    return url.toString();
  }

  copyShareLink() {
    const link = this.buildShareUrl();
    navigator.clipboard?.writeText(link).catch(() => {});
    this.hud.showToast('🔗 Ссылка на эту трассу скопирована! Отправь друзьям');
  }

  copySprintResultShare() {
    const res = this.hud.lastSprintResult;
    if (!res) return;
    const mins = String(Math.floor(res.time / 60)).padStart(2, '0');
    const secs = String(Math.floor(res.time % 60)).padStart(2, '0');
    const timeStr = `${mins}:${secs}`;
    const link = this.buildShareUrl({ mode: 'sprint', score: res.accuracy, t: timeStr });
    const text = `🚗 Slow Roads English 11.1 — я прошёл Turbo Sprint (${res.accuracy}% точность, время ${timeStr}, серия ×${res.maxStreak})! Сможешь побить мой рекорд на этой же трассе? ${link}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    this.hud.showToast('📋 Результат и ссылка скопированы! Отправь друзьям');
  }

  updateCamera(dt) {
    const smp = this.physics.currentSample;
    const carPos = this.physics.worldPosition.clone();
    carPos.y += this.physics.dropHeight * 0.45;

    const fwd = smp.tangent.clone();
    const right = smp.right.clone();

    let desiredPos;
    let desiredLook;
    let targetFov = 58;

    if (!this.isPlaying) {
      // Sweeping cinematic title-screen camera gliding behind & slightly offset
      desiredPos = carPos.clone().addScaledVector(fwd, -11.5).addScaledVector(right, 2.4);
      desiredPos.y += 4.6;
      desiredLook = carPos.clone().addScaledVector(fwd, 32);
      desiredLook.y += 1.6;
      targetFov = 54;
    } else if (this.cameraMode === 0) {
      // Classic Slow Roads Chase Cam
      const speedBoostDist = Math.min(1.6, this.physics.speed * 0.035);
      desiredPos = carPos.clone().addScaledVector(fwd, -(7.6 + speedBoostDist)).addScaledVector(right, -this.physics.yawOffset * 2.0);
      desiredPos.y += 3.05;
      desiredLook = carPos.clone().addScaledVector(fwd, 28);
      desiredLook.y += 1.5;
      targetFov = 57 + Math.min(13, (this.physics.speed / 36) * 9) + (this.physics.flowBoostTimer > 0 ? 7 : 0);
    } else if (this.cameraMode === 1) {
      // Far Scenic Cam
      desiredPos = carPos.clone().addScaledVector(fwd, -12.5);
      desiredPos.y += 5.1;
      desiredLook = carPos.clone().addScaledVector(fwd, 38);
      desiredLook.y += 1.8;
      targetFov = 55;
    } else if (this.cameraMode === 2) {
      // Hood / Bonnet Cam (ultra crisp view of road & portals!)
      desiredPos = carPos.clone().addScaledVector(fwd, 0.8);
      desiredPos.y += this.state.vehicle === 'coach' ? 2.55 : 1.48;
      desiredLook = carPos.clone().addScaledVector(fwd, 45);
      desiredLook.y += 1.25;
      targetFov = 64 + (this.physics.flowBoostTimer > 0 ? 6 : 0);
    } else {
      // CineCam gentle orbiting drone
      const angle = this.elapsedTime * 0.25;
      desiredPos = carPos.clone()
        .addScaledVector(fwd, -Math.cos(angle) * 10 - 3)
        .addScaledVector(right, Math.sin(angle) * 8);
      desiredPos.y += 4.5 + Math.sin(this.elapsedTime * 0.4) * 1.1;
      desiredLook = carPos.clone().addScaledVector(fwd, 12);
      desiredLook.y += 1.1;
      targetFov = 50;
    }

    const smooth = this.cameraMode === 2 ? Math.min(1, dt * 18) : Math.min(1, dt * 6.5);
    this.camCurrentPos.lerp(desiredPos, smooth);
    this.camCurrentLook.lerp(desiredLook, Math.min(1, dt * 8.5));

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 5));
    this.camera.updateProjectionMatrix();
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsedTime += dt;

    this.readInput();
    this.physics.update(dt, this.input, this.isPlaying);
    this.vehicle.updateVisuals(this.physics, dt);
    this.world.update(this.physics.s, this.physics.worldPosition, dt, this.elapsedTime);
    this.director.update(dt, this.physics, this.isPlaying);
    this.audio.updateDrivingSound(this.physics.speed, this.physics.isBoosting, this.physics.offRoadAmount);
    this.updateCamera(dt);

    if (this.isPlaying) {
      this.hud.updateTelemetry(this.physics, this.spline);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__slowRoadsApp = new SlowRoadsEnglishApp();
});
