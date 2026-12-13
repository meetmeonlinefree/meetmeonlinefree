import * as THREE from 'three';

// Deterministic hash + PRNG so any seed produces the exact same endless road
export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || '5a0fa319');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth 2D value noise for rolling hills & valleys
export class ValueNoise2D {
  constructor(seed) {
    this.seed = seed >>> 0;
  }

  hash(ix, iz) {
    let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(this.seed, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  sample(x, z) {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const u = fx * fx * (3 - 2 * fx);
    const v = fz * fz * (3 - 2 * fz);
    const a = this.hash(ix, iz);
    const b = this.hash(ix + 1, iz);
    const c = this.hash(ix, iz + 1);
    const d = this.hash(ix + 1, iz + 1);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }

  fbm(x, z, octaves = 3) {
    let value = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      value += amp * (this.sample(x * freq, z * freq) * 2 - 1);
      norm += amp;
      amp *= 0.5;
      freq *= 2.05;
    }
    return value / norm;
  }
}

export const ROAD_STYLES = {
  NORMAL: { label: 'NORMAL', width: 9.8, curvScale: 1.0, elevScale: 1.0 },
  WINDING: { label: 'WINDING', width: 9.2, curvScale: 1.65, elevScale: 1.2 },
  HIGHWAY: { label: 'HIGHWAY', width: 11.4, curvScale: 0.55, elevScale: 0.72 }
};

export const LOCATIONS = ['HILLS', 'COAST', 'DESERT', 'OFF-WORLD'];

export class RoadSpline {
  constructor(seedStr = '5a0fa319', location = 'HILLS', roadStyle = 'NORMAL') {
    this.seedStr = seedStr;
    this.location = location;
    this.roadStyle = roadStyle;
    this.step = 4; // meters between spline control samples
    this.reset(seedStr, location, roadStyle);
  }

  reset(seedStr, location, roadStyle) {
    this.seedStr = seedStr;
    this.location = location;
    this.roadStyle = roadStyle;
    const numSeed = hashSeed(`${seedStr}:${location}:${roadStyle}`);
    this.rng = mulberry32(numSeed);
    this.noise = new ValueNoise2D(numSeed ^ 0x9e3779b9);

    // Pre-generate harmonic phases for endless smooth organic curvature & elevation
    this.curvWaves = [
      { freq: 0.0022, amp: 0.0032, phase: this.rng() * Math.PI * 2 },
      { freq: 0.0051, amp: 0.0044, phase: this.rng() * Math.PI * 2 },
      { freq: 0.0108, amp: 0.0030, phase: this.rng() * Math.PI * 2 },
      { freq: 0.0195, amp: 0.0014, phase: this.rng() * Math.PI * 2 }
    ];
    this.elevWaves = [
      { freq: 0.0017, amp: 22.0, phase: this.rng() * Math.PI * 2 },
      { freq: 0.0041, amp: 11.5, phase: this.rng() * Math.PI * 2 },
      { freq: 0.0092, amp: 4.5, phase: this.rng() * Math.PI * 2 }
    ];

    this.styleCfg = ROAD_STYLES[roadStyle] || ROAD_STYLES.NORMAL;
    this.roadWidth = this.styleCfg.width;

    // Sample cache indexed by i (s = i * step)
    this.samples = [];
    this.heading = 0; // radians (0 = -Z forward)
    this.pos = new THREE.Vector3(0, this.computeElevation(0), 0);

    // Generate initial 1400m ahead
    this.ensureGenerated(1400);
  }

  computeCurvature(s) {
    // Keep the opening 60m gentle so drop-in looks majestic and centered
    const introFade = Math.min(1, Math.max(0, (s - 15) / 70));
    let k = 0;
    for (const w of this.curvWaves) {
      k += Math.sin(s * w.freq + w.phase) * w.amp;
    }
    const locMult = this.location === 'COAST' ? 1.15 : this.location === 'DESERT' ? 0.78 : 1.0;
    const raw = k * this.styleCfg.curvScale * locMult * introFade;
    // Keep min turn radius >= 120m so extruded terrain skirts never self-intersect on curves
    return THREE.MathUtils.clamp(raw, -0.0082, 0.0082);
  }

  computeElevation(s) {
    let y = 0;
    for (const w of this.elevWaves) {
      y += Math.sin(s * w.freq + w.phase) * w.amp;
    }
    const locMult =
      this.location === 'HILLS' ? 1.05 :
      this.location === 'COAST' ? 0.52 :
      this.location === 'DESERT' ? 0.65 :
      0.92;
    const baseHeight = this.location === 'COAST' ? 14 : 0;
    return baseHeight + y * this.styleCfg.elevScale * locMult;
  }

  ensureGenerated(targetS) {
    const targetIndex = Math.ceil(Math.max(0, targetS) / this.step) + 4;
    while (this.samples.length <= targetIndex) {
      const i = this.samples.length;
      const s = i * this.step;
      const curvature = this.computeCurvature(s);
      const y = this.computeElevation(s);
      const yNext = this.computeElevation(s + this.step);
      const slope = (yNext - y) / this.step;

      if (i > 0) {
        this.heading += curvature * this.step;
        this.pos = this.pos.clone().add(
          new THREE.Vector3(
            Math.sin(this.heading) * this.step,
            0,
            -Math.cos(this.heading) * this.step
          )
        );
        this.pos.y = y;
      } else {
        this.pos.set(0, y, 0);
      }

      const tangent = new THREE.Vector3(
        Math.sin(this.heading),
        slope,
        -Math.cos(this.heading)
      ).normalize();

      const bank = THREE.MathUtils.clamp(-curvature * 14, -0.085, 0.085);
      const flatRight = new THREE.Vector3(Math.cos(this.heading), 0, Math.sin(this.heading));
      const upBase = new THREE.Vector3().crossVectors(flatRight, tangent).normalize();
      const right = flatRight.clone().multiplyScalar(Math.cos(bank)).addScaledVector(upBase, Math.sin(bank)).normalize();
      const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

      this.samples.push({
        s,
        position: this.pos.clone(),
        tangent,
        right,
        up,
        heading: this.heading,
        curvature,
        slope,
        bank
      });
    }
  }

  sampleAt(s) {
    const clampedS = Math.max(0, s);
    this.ensureGenerated(clampedS + this.step * 4);
    const exactIdx = clampedS / this.step;
    const i0 = Math.floor(exactIdx);
    const i1 = Math.min(this.samples.length - 1, i0 + 1);
    const t = exactIdx - i0;

    const a = this.samples[i0];
    const b = this.samples[i1];

    const position = new THREE.Vector3().lerpVectors(a.position, b.position, t);
    const tangent = new THREE.Vector3().lerpVectors(a.tangent, b.tangent, t).normalize();
    const right = new THREE.Vector3().lerpVectors(a.right, b.right, t).normalize();
    const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

    return {
      s: clampedS,
      position,
      tangent,
      right,
      up,
      heading: a.heading + (b.heading - a.heading) * t,
      curvature: a.curvature + (b.curvature - a.curvature) * t,
      slope: a.slope + (b.slope - a.slope) * t,
      bank: a.bank + (b.bank - a.bank) * t
    };
  }

  // Sculpt rolling countryside smoothly blended onto road shoulders
  getTerrainHeight(worldX, worldZ, roadSample, lateralOffset) {
    const halfRoad = this.roadWidth * 0.5;
    const absLat = Math.abs(lateralOffset);
    const roadY = roadSample.position.y + lateralOffset * Math.sin(roadSample.bank);

    // Flat shoulder apron right next to asphalt
    const shoulder = halfRoad + 1.4;
    if (absLat <= shoulder) {
      return roadY - Math.max(0, absLat - halfRoad) * 0.08;
    }

    const d = absLat - shoulder;
    // Smooth quintic blend from 0 at shoulder to 1 further out
    const blend = Math.min(1, d / 36);
    const smooth = blend * blend * (3 - 2 * blend);

    const nBig = this.noise.fbm(worldX * 0.0055, worldZ * 0.0055, 3);
    const nMed = this.noise.fbm(worldX * 0.018 + 41.3, worldZ * 0.018 - 17.7, 2);

    let hillAmp = 42;
    let sideBias = 0;

    if (this.location === 'HILLS') {
      // Classic Slow Roads feel: gentle hillside rise on one side, open valley on the other
      const ridgeWave = Math.sin(roadSample.s * 0.0026 + 0.8);
      sideBias = (lateralOffset < 0 ? 1 : -0.75) * ridgeWave * Math.min(d * 0.28, 28);
      hillAmp = 44;
    } else if (this.location === 'COAST') {
      // Left side rises into coastal cliffs; right side drops gently toward ocean!
      if (lateralOffset > 0) {
        const seaDrop = Math.min(d * 0.34, roadY - 0.8);
        return Math.max(0.2, roadY - seaDrop + nMed * 2.5 * smooth);
      }
      sideBias = Math.min(d * 0.32, 34);
      hillAmp = 28;
    } else if (this.location === 'DESERT') {
      // Layered desert mesas
      const raw = nBig * 32 + nMed * 6;
      const terraced = Math.round(raw / 9) * 9 * 0.45 + raw * 0.55;
      return roadY - 0.12 + terraced * smooth;
    } else if (this.location === 'OFF-WORLD') {
      // Cratered lunar/martian dunes
      const dune = Math.abs(nBig) * 34 + nMed * 9;
      return roadY - 0.12 + (dune - 12) * smooth;
    }

    const organicHill = (nBig * hillAmp + nMed * 7.5 + sideBias) * smooth;
    return roadY - 0.14 + organicHill;
  }
}
