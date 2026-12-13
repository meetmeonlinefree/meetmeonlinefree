import * as THREE from 'three';

// Cohesive Slow Roads color palettes across Location × Season × Time × Weather
const SEASON_BASE = {
  spring: {
    grassNear: new THREE.Color('#5a8739'),
    grassMid: new THREE.Color('#7ca249'),
    hillFar: new THREE.Color('#4c7538'),
    rock: new THREE.Color('#6f6d63'),
    foliage1: new THREE.Color('#3e6b27'),
    foliage2: new THREE.Color('#67913a'),
    blossom: new THREE.Color('#f2d7dd')
  },
  summer: {
    grassNear: new THREE.Color('#4d6f2a'),
    grassMid: new THREE.Color('#8f8e4d'),
    hillFar: new THREE.Color('#6d7a42'),
    rock: new THREE.Color('#68655c'),
    foliage1: new THREE.Color('#2c4e1b'),
    foliage2: new THREE.Color('#4b6b28'),
    blossom: new THREE.Color('#f4f1e1')
  },
  autumn: {
    grassNear: new THREE.Color('#7f6c32'),
    grassMid: new THREE.Color('#a47a38'),
    hillFar: new THREE.Color('#7c5733'),
    rock: new THREE.Color('#6b5f55'),
    foliage1: new THREE.Color('#9e471e'),
    foliage2: new THREE.Color('#c8822b'),
    blossom: new THREE.Color('#e8b251')
  },
  winter: {
    grassNear: new THREE.Color('#c9d2da'),
    grassMid: new THREE.Color('#dce3ea'),
    hillFar: new THREE.Color('#b6c3d0'),
    rock: new THREE.Color('#6d7680'),
    foliage1: new THREE.Color('#2e473c'),
    foliage2: new THREE.Color('#445e53'),
    blossom: new THREE.Color('#ffffff')
  }
};

const LOCATION_OVERRIDES = {
  HILLS: null,
  COAST: {
    grassNear: new THREE.Color('#76884a'),
    grassMid: new THREE.Color('#b4a26a'),
    hillFar: new THREE.Color('#798c68'),
    rock: new THREE.Color('#9b8f77'),
    ocean: new THREE.Color('#3b7391')
  },
  DESERT: {
    grassNear: new THREE.Color('#bd8858'),
    grassMid: new THREE.Color('#c97d4b'),
    hillFar: new THREE.Color('#a35f3c'),
    rock: new THREE.Color('#844d34'),
    foliage1: new THREE.Color('#5a6d3c'),
    foliage2: new THREE.Color('#7a7d44')
  },
  'OFF-WORLD': {
    grassNear: new THREE.Color('#7b625c'),
    grassMid: new THREE.Color('#8f695b'),
    hillFar: new THREE.Color('#5c4a52'),
    rock: new THREE.Color('#473b42'),
    foliage1: new THREE.Color('#6f4f5c'),
    foliage2: new THREE.Color('#8a5f6d')
  }
};

const TIME_PALETTES = {
  dawn: {
    skyTop: new THREE.Color('#3f5885'),
    skyHorizon: new THREE.Color('#f0b695'),
    fog: new THREE.Color('#e1baa2'),
    sunColor: new THREE.Color('#ffd3a8'),
    sunIntensity: 1.5,
    hemiSky: new THREE.Color('#9eb4d6'),
    hemiGround: new THREE.Color('#6b5848'),
    hemiIntensity: 0.72,
    sunElev: 14,
    sunAzim: 52,
    headlights: true
  },
  day: {
    skyTop: new THREE.Color('#5c9ae8'),
    skyHorizon: new THREE.Color('#cfe1f2'),
    fog: new THREE.Color('#c7d7e6'),
    sunColor: new THREE.Color('#fff7e6'),
    sunIntensity: 1.95,
    hemiSky: new THREE.Color('#b9d7f5'),
    hemiGround: new THREE.Color('#706c56'),
    hemiIntensity: 0.85,
    sunElev: 44,
    sunAzim: 38,
    headlights: false
  },
  dusk: {
    skyTop: new THREE.Color('#2d375c'),
    skyHorizon: new THREE.Color('#e48b63'),
    fog: new THREE.Color('#c98d77'),
    sunColor: new THREE.Color('#ffa970'),
    sunIntensity: 1.35,
    hemiSky: new THREE.Color('#837b9c'),
    hemiGround: new THREE.Color('#54443c'),
    hemiIntensity: 0.62,
    sunElev: 10,
    sunAzim: -64,
    headlights: true
  },
  night: {
    skyTop: new THREE.Color('#0c1426'),
    skyHorizon: new THREE.Color('#22304a'),
    fog: new THREE.Color('#1c273d'),
    sunColor: new THREE.Color('#9fbcf0'),
    sunIntensity: 0.45,
    hemiSky: new THREE.Color('#354b75'),
    hemiGround: new THREE.Color('#1a202b'),
    hemiIntensity: 0.45,
    sunElev: 32,
    sunAzim: -35,
    headlights: true
  }
};

export function getBiomePalette(location, season, time, weather) {
  const base = SEASON_BASE[season] || SEASON_BASE.summer;
  const loc = LOCATION_OVERRIDES[location];
  const tp = TIME_PALETTES[time] || TIME_PALETTES.day;

  const palette = {
    grassNear: (loc?.grassNear || base.grassNear).clone(),
    grassMid: (loc?.grassMid || base.grassMid).clone(),
    hillFar: (loc?.hillFar || base.hillFar).clone(),
    rock: (loc?.rock || base.rock).clone(),
    foliage1: (loc?.foliage1 || base.foliage1).clone(),
    foliage2: (loc?.foliage2 || base.foliage2).clone(),
    blossom: base.blossom.clone(),
    ocean: loc?.ocean ? loc.ocean.clone() : new THREE.Color('#3b7391'),

    skyTop: tp.skyTop.clone(),
    skyHorizon: tp.skyHorizon.clone(),
    fog: tp.fog.clone(),
    sunColor: tp.sunColor.clone(),
    sunIntensity: tp.sunIntensity,
    hemiSky: tp.hemiSky.clone(),
    hemiGround: tp.hemiGround.clone(),
    hemiIntensity: tp.hemiIntensity,
    sunElev: tp.sunElev,
    sunAzim: tp.sunAzim,
    headlights: tp.headlights,
    fogNear: 120,
    fogFar: 680,
    cloudOpacity: 0.38
  };

  if (location === 'OFF-WORLD') {
    palette.skyTop.lerp(new THREE.Color('#1a1426'), 0.65);
    palette.skyHorizon.lerp(new THREE.Color('#8a5f58'), 0.55);
    palette.fog.lerp(new THREE.Color('#6b4f50'), 0.55);
  }

  if (weather === 'overcast') {
    const grey = time === 'night' ? new THREE.Color('#222a38') : new THREE.Color('#b6bcc4');
    palette.skyTop.lerp(grey.clone().multiplyScalar(0.84), 0.78);
    palette.skyHorizon.lerp(grey, 0.85);
    palette.fog.lerp(grey, 0.88);
    palette.sunIntensity *= 0.48;
    palette.hemiIntensity *= 1.15;
    palette.fogNear = 90;
    palette.fogFar = 520;
    palette.cloudOpacity = 0.85;
  } else if (weather === 'mist') {
    const mist = time === 'night' ? new THREE.Color('#232d40') : new THREE.Color('#cfd7df');
    palette.skyTop.lerp(mist, 0.65);
    palette.skyHorizon.lerp(mist, 0.9);
    palette.fog.lerp(mist, 0.92);
    palette.sunIntensity *= 0.65;
    palette.fogNear = 45;
    palette.fogFar = 340;
    palette.cloudOpacity = 0.72;
  }

  return palette;
}

// Procedural high-resolution asphalt texture with Slow Roads double center lines & edge lines
export function createRoadTexture() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Base warm-charcoal Slow Roads asphalt
  ctx.fillStyle = '#565553';
  ctx.fillRect(0, 0, w, h);

  // Subtle tire-wear lighter/darker longitudinal bands
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, 'rgba(30,30,28,0.22)');
  grad.addColorStop(0.12, 'rgba(255,255,255,0.03)');
  grad.addColorStop(0.28, 'rgba(20,20,20,0.14)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.04)');
  grad.addColorStop(0.72, 'rgba(20,20,20,0.14)');
  grad.addColorStop(0.88, 'rgba(255,255,255,0.03)');
  grad.addColorStop(1.0, 'rgba(30,30,28,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine mineral aggregate noise
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = ((seed >>> 24) / 255 - 0.5) * 26;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Crisp off-white roadside edge lines
  ctx.fillStyle = 'rgba(238, 236, 228, 0.88)';
  ctx.fillRect(14, 0, 7, h);
  ctx.fillRect(w - 21, 0, 7, h);

  // Iconic Slow Roads double white center lines
  ctx.fillStyle = 'rgba(242, 240, 232, 0.9)';
  ctx.fillRect(w * 0.5 - 10, 0, 6, h);
  ctx.fillRect(w * 0.5 + 4, 0, 6, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Organic terrain micro-detail texture so hills look richly textured instead of flat
export function createTerrainTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(0, 0, size, size);

  let seed = 918273;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed >>> 8) / 16777216;
  };

  // Soft grass / turf mottling
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 5;
    const shade = 185 + Math.floor(rand() * 68);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.25)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine grass blade specks
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const shade = 150 + Math.floor(rand() * 90);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.35)`;
    ctx.fillRect(x, y, 1.4, 3.2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Atmospheric Sky Dome with smooth gradient, sun disc, and soft cloud veil
export function createSkyDome() {
  const geo = new THREE.SphereGeometry(950, 32, 20);
  const uniforms = {
    uTopColor: { value: new THREE.Color('#5c9ae8') },
    uHorizonColor: { value: new THREE.Color('#cfe1f2') },
    uSunDir: { value: new THREE.Vector3(0.4, 0.6, -0.6).normalize() },
    uSunColor: { value: new THREE.Color('#fff5dc') },
    uCloudOpacity: { value: 0.38 },
    uTime: { value: 0 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uCloudOpacity;
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.58));

        // Soft layered clouds overhead
        if (dir.y > 0.02) {
          vec2 uv = dir.xz / (dir.y + 0.16) * 1.45 + vec2(uTime * 0.008, uTime * 0.004);
          float c = fbm(uv);
          float cloudMask = smoothstep(0.42, 0.78, c) * smoothstep(0.02, 0.24, dir.y);
          vec3 cloudCol = mix(uHorizonColor, vec3(0.95, 0.96, 0.98), 0.55);
          col = mix(col, cloudCol, cloudMask * uCloudOpacity);
        }

        // Subtle solar glow & disc
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunDot, 10.0) * 0.22 * (1.0 - uCloudOpacity * 0.55);
        col += uSunColor * smoothstep(0.9985, 0.9996, sunDot) * 0.75 * (1.0 - uCloudOpacity * 0.7);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
