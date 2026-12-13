import * as THREE from 'three';
import { getBiomePalette, createRoadTexture, createTerrainTexture, createSkyDome } from './Biomes.js';
import { mulberry32, hashSeed } from './RoadSpline.js';

const CHUNK_LEN = 32; // meters per road/terrain chunk
const CHUNK_STEPS = 8; // longitudinal subdivisions per chunk (4m each)
const CHUNKS_AHEAD = 26; // ~832m visible road ahead
const CHUNKS_BEHIND = 4;

// Lateral offsets from road centerline for smooth terrain cross-section
const LATERAL_PROFILE = [
  -210, -145, -95, -58, -34, -19, -10.5, -6.2,
  6.2, 10.5, 19, 34, 58, 95, 145, 210
];

export class WorldGenerator {
  constructor(scene, spline) {
    this.scene = scene;
    this.spline = spline;

    this.location = 'HILLS';
    this.season = 'summer';
    this.time = 'day';
    this.weather = 'clear';
    this.palette = getBiomePalette(this.location, this.season, this.time, this.weather);

    this.chunks = new Map();
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Shared procedural textures & materials
    this.roadTexture = createRoadTexture();
    this.terrainTexture = createTerrainTexture();

    this.roadMat = new THREE.MeshStandardMaterial({
      map: this.roadTexture,
      roughness: 0.88,
      metalness: 0.04
    });

    this.terrainMat = new THREE.MeshStandardMaterial({
      map: this.terrainTexture,
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.0
    });

    this.railMat = new THREE.MeshStandardMaterial({
      color: 0xc2c8cf,
      roughness: 0.45,
      metalness: 0.55
    });

    this.postMat = new THREE.MeshStandardMaterial({
      color: 0x7b828a,
      roughness: 0.65,
      metalness: 0.35
    });

    this.trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5d4736,
      roughness: 0.95
    });

    this.foliageMat1 = new THREE.MeshStandardMaterial({
      color: this.palette.foliage1,
      roughness: 0.88,
      flatShading: true
    });

    this.foliageMat2 = new THREE.MeshStandardMaterial({
      color: this.palette.foliage2,
      roughness: 0.86,
      flatShading: true
    });

    this.grassTuftMat = new THREE.MeshStandardMaterial({
      color: this.palette.grassNear,
      roughness: 0.92,
      side: THREE.DoubleSide
    });

    // Shared prop geometries
    this.coneGeo1 = new THREE.ConeGeometry(2.6, 7.2, 6);
    this.coneGeo2 = new THREE.ConeGeometry(2.0, 5.8, 6);
    this.crownGeo = new THREE.DodecahedronGeometry(2.6, 0);
    this.trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 3.2, 5);
    this.bushGeo = new THREE.DodecahedronGeometry(0.95, 0);
    this.postGeo = new THREE.BoxGeometry(0.14, 0.88, 0.14);

    // Sky dome + lighting + optional ocean plane (Coast biome)
    this.sky = createSkyDome();
    this.scene.add(this.sky.mesh);

    this.hemiLight = new THREE.HemisphereLight(0xb9d7f5, 0x706c56, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7e6, 1.9);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 55;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Ocean plane for Coast location
    const oceanGeo = new THREE.PlaneGeometry(2400, 2400);
    oceanGeo.rotateX(-Math.PI / 2);
    this.oceanMat = new THREE.MeshStandardMaterial({
      color: 0x3b7391,
      roughness: 0.25,
      metalness: 0.18
    });
    this.oceanMesh = new THREE.Mesh(oceanGeo, this.oceanMat);
    this.oceanMesh.position.y = 0.35;
    this.oceanMesh.visible = false;
    this.scene.add(this.oceanMesh);

    // Keep distant hills blending softly into horizon fog
    this.groundBackdropMat = new THREE.MeshBasicMaterial({
      color: this.palette.hillFar,
      fog: true
    });
    const backdropGeo = new THREE.CircleGeometry(900, 32);
    backdropGeo.rotateX(-Math.PI / 2);
    this.groundBackdrop = new THREE.Mesh(backdropGeo, this.groundBackdropMat);
    this.groundBackdrop.position.y = -45;
    this.scene.add(this.groundBackdrop);

    // Subtle weather particles (snow / mist / petals)
    this.createWeatherParticles();

    this.applyStyle(this.location, this.season, this.time, this.weather, false);
  }

  createWeatherParticles() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 90;
      positions[i * 3 + 1] = Math.random() * 34;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.32,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.particles = new THREE.Points(geo, this.particleMat);
    this.particles.frustumCulled = false;
    this.scene.add(this.particles);
  }

  applyStyle(location, season, time, weather, rebuildChunks = true) {
    const locationChanged = this.location !== location;
    const seasonChanged = this.season !== season;
    this.location = location;
    this.season = season;
    this.time = time;
    this.weather = weather;

    this.palette = getBiomePalette(location, season, time, weather);

    // Update sky & fog
    this.sky.uniforms.uTopColor.value.copy(this.palette.skyTop);
    this.sky.uniforms.uHorizonColor.value.copy(this.palette.skyHorizon);
    this.sky.uniforms.uSunColor.value.copy(this.palette.sunColor);
    this.sky.uniforms.uCloudOpacity.value = this.palette.cloudOpacity;

    const elevRad = THREE.MathUtils.degToRad(this.palette.sunElev);
    const azimRad = THREE.MathUtils.degToRad(this.palette.sunAzim);
    this.sunDir = new THREE.Vector3(
      Math.cos(elevRad) * Math.sin(azimRad),
      Math.sin(elevRad),
      -Math.cos(elevRad) * Math.cos(azimRad)
    ).normalize();
    this.sky.uniforms.uSunDir.value.copy(this.sunDir);

    this.scene.fog = new THREE.Fog(this.palette.fog, this.palette.fogNear, this.palette.fogFar);
    this.scene.background = this.palette.fog.clone();

    this.hemiLight.color.copy(this.palette.hemiSky);
    this.hemiLight.groundColor.copy(this.palette.hemiGround);
    this.hemiLight.intensity = this.palette.hemiIntensity;

    this.sunLight.color.copy(this.palette.sunColor);
    this.sunLight.intensity = this.palette.sunIntensity;

    this.foliageMat1.color.copy(this.palette.foliage1);
    this.foliageMat2.color.copy(this.palette.foliage2);
    this.grassTuftMat.color.copy(this.palette.grassNear);
    this.oceanMesh.visible = location === 'COAST';
    this.oceanMat.color.copy(this.palette.ocean);
    if (this.groundBackdropMat) {
      this.groundBackdropMat.color.copy(this.palette.hillFar).lerp(this.palette.fog, 0.45);
      this.groundBackdrop.visible = location !== 'COAST';
    }

    // Weather particles: visible in Winter or Mist
    if (season === 'winter') {
      this.particleMat.color.setHex(0xffffff);
      this.particleMat.size = 0.34;
      this.particleMat.opacity = weather === 'clear' ? 0.35 : 0.72;
    } else if (weather === 'mist') {
      this.particleMat.color.setHex(0xe8eef5);
      this.particleMat.size = 0.24;
      this.particleMat.opacity = 0.28;
    } else if (season === 'autumn' && weather !== 'clear') {
      this.particleMat.color.setHex(0xd9893b);
      this.particleMat.size = 0.3;
      this.particleMat.opacity = 0.42;
    } else {
      this.particleMat.opacity = 0.0;
    }

    if (rebuildChunks && (locationChanged || seasonChanged)) {
      this.clearAllChunks();
    }
  }

  clearAllChunks() {
    for (const chunk of this.chunks.values()) {
      this.disposeChunk(chunk);
    }
    this.chunks.clear();
  }

  disposeChunk(chunk) {
    this.group.remove(chunk.group);
    chunk.disposables.forEach((g) => g.dispose());
  }

  update(playerS, playerPos, dt, elapsedTime) {
    this.sky.uniforms.uTime.value = elapsedTime;
    this.sky.mesh.position.copy(playerPos);

    if (this.oceanMesh.visible) {
      this.oceanMesh.position.x = playerPos.x;
      this.oceanMesh.position.z = playerPos.z;
    }
    if (this.groundBackdrop) {
      this.groundBackdrop.position.set(playerPos.x, playerPos.y - 42, playerPos.z);
    }

    // Keep directional shadow frustum centered around car
    this.sunLight.position.copy(playerPos).addScaledVector(this.sunDir, 95);
    this.sunLight.target.position.copy(playerPos);
    this.sunLight.target.updateMatrixWorld();

    // Animate particles gently around car
    if (this.particleMat.opacity > 0.01) {
      this.particles.position.set(playerPos.x, playerPos.y - 4, playerPos.z);
      const posArr = this.particles.geometry.attributes.position.array;
      const fallSpeed = this.season === 'winter' ? 4.2 : 2.1;
      for (let i = 0; i < posArr.length; i += 3) {
        posArr[i + 1] -= fallSpeed * dt;
        posArr[i] += Math.sin(elapsedTime + i) * 0.6 * dt;
        if (posArr[i + 1] < 0) posArr[i + 1] = 34;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Stream road/terrain chunks ahead & prune far behind
    const currentChunk = Math.floor(playerS / CHUNK_LEN);
    const minChunk = Math.max(0, currentChunk - CHUNKS_BEHIND);
    const maxChunk = currentChunk + CHUNKS_AHEAD;

    this.spline.ensureGenerated((maxChunk + 2) * CHUNK_LEN);

    for (const [idx, chunk] of this.chunks.entries()) {
      if (idx < minChunk || idx > maxChunk) {
        this.disposeChunk(chunk);
        this.chunks.delete(idx);
      }
    }

    // Build at most 3 chunks per frame during driving (all on initial load if empty)
    let builtThisFrame = 0;
    const budget = this.chunks.size < 10 ? 32 : 3;
    for (let idx = minChunk; idx <= maxChunk; idx++) {
      if (!this.chunks.has(idx)) {
        const chunk = this.buildChunk(idx);
        this.chunks.set(idx, chunk);
        this.group.add(chunk.group);
        builtThisFrame++;
        if (builtThisFrame >= budget) break;
      }
    }
  }

  buildChunk(chunkIdx) {
    const group = new THREE.Group();
    const disposables = [];
    const startS = chunkIdx * CHUNK_LEN;
    const halfW = this.spline.roadWidth * 0.5;

    const samples = [];
    for (let i = 0; i <= CHUNK_STEPS; i++) {
      samples.push(this.spline.sampleAt(startS + (i / CHUNK_STEPS) * CHUNK_LEN));
    }

    // 1. ROAD RIBBON GEOMETRY
    const roadVerts = [];
    const roadUVs = [];
    const roadIndices = [];
    for (let i = 0; i <= CHUNK_STEPS; i++) {
      const smp = samples[i];
      const left = smp.position.clone().addScaledVector(smp.right, -halfW);
      const right = smp.position.clone().addScaledVector(smp.right, halfW);
      left.y += 0.05;
      right.y += 0.05;

      roadVerts.push(left.x, left.y, left.z, right.x, right.y, right.z);
      const v = (startS + (i / CHUNK_STEPS) * CHUNK_LEN) / 14;
      roadUVs.push(0, v, 1, v);

      if (i < CHUNK_STEPS) {
        const b = i * 2;
        roadIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUVs, 2));
    roadGeo.setIndex(roadIndices);
    roadGeo.computeVertexNormals();
    disposables.push(roadGeo);

    const roadMesh = new THREE.Mesh(roadGeo, this.roadMat);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // 2. SCULPTED TERRAIN SKIRT (LEFT & RIGHT SIDE)
    const buildTerrainSide = (offsets) => {
      const cols = offsets.length;
      const verts = [];
      const uvs = [];
      const colors = [];
      const indices = [];
      const tmpColor = new THREE.Color();

      for (let i = 0; i <= CHUNK_STEPS; i++) {
        const smp = samples[i];
        const sVal = smp.s;
        for (let j = 0; j < cols; j++) {
          const lat = offsets[j];
          const wx = smp.position.x + smp.right.x * lat;
          const wz = smp.position.z + smp.right.z * lat;
          const wy = this.spline.getTerrainHeight(wx, wz, smp, lat);
          verts.push(wx, wy, wz);
          uvs.push(lat * 0.07, sVal * 0.07);

          const absLat = Math.abs(lat);
          const elevDelta = wy - smp.position.y;
          const tFar = Math.min(1, Math.max(0, (absLat - 8) / 90));
          tmpColor.copy(this.palette.grassNear).lerp(this.palette.grassMid, Math.min(1, absLat / 38));
          tmpColor.lerp(this.palette.hillFar, tFar * 0.65);

          // Rocky patches on steeper hillside cuts (like Slow Roads)
          if (elevDelta > 5.5) {
            const rockMix = Math.min(0.7, (elevDelta - 5.5) / 18);
            tmpColor.lerp(this.palette.rock, rockMix);
          }
          // Subtle color variation
          const micro = this.spline.noise.sample(wx * 0.04, wz * 0.04);
          tmpColor.offsetHSL(0, 0, (micro - 0.5) * 0.06);
          colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
        }

        if (i < CHUNK_STEPS) {
          for (let j = 0; j < cols - 1; j++) {
            const a = i * cols + j;
            const b = a + 1;
            const c = a + cols;
            const d = c + 1;
            indices.push(a, b, c, b, d, c);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      disposables.push(geo);

      const mesh = new THREE.Mesh(geo, this.terrainMat);
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const leftProfile = [-104, -74, -48, -28, -16, -9.2, -(halfW - 0.15)];
    const rightProfile = [halfW - 0.15, 9.2, 16, 28, 48, 74, 104];
    buildTerrainSide(leftProfile);
    buildTerrainSide(rightProfile);

    // 3. GALVANIZED GUARDRAILS on steep drops or sweeping curves
    this.buildGuardrails(group, disposables, samples, halfW);

    // 4. ROADSIDE TREES, BUSHES & GRASS TUFTS
    this.buildSceneryProps(group, samples, chunkIdx, halfW);

    return { group, disposables };
  }

  buildGuardrails(group, disposables, samples, halfW) {
    const mid = samples[Math.floor(samples.length / 2)];
    const railSides = [];
    // Check drop-off on left or right
    for (const side of [-1, 1]) {
      const checkLat = side * (halfW + 9);
      const wx = mid.position.x + mid.right.x * checkLat;
      const wz = mid.position.z + mid.right.z * checkLat;
      const ty = this.spline.getTerrainHeight(wx, wz, mid, checkLat);
      if (ty < mid.position.y - 1.2 || Math.abs(mid.curvature) > 0.0042) {
        if (ty < mid.position.y - 0.4) railSides.push(side);
      }
    }

    for (const side of railSides) {
      const lat = side * (halfW + 0.85);
      const verts = [];
      const indices = [];
      const hLow = 0.42;
      const hHigh = 0.78;

      for (let i = 0; i < samples.length; i++) {
        const smp = samples[i];
        const p = smp.position.clone().addScaledVector(smp.right, lat);
        verts.push(p.x, p.y + hLow, p.z, p.x, p.y + hHigh, p.z);
        if (i < samples.length - 1) {
          const b = i * 2;
          indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
          // Double-sided rail face
          indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }

        // Guardrail vertical support posts every 2nd step
        if (i % 2 === 0 && i < samples.length - 1) {
          const post = new THREE.Mesh(this.postGeo, this.postMat);
          post.position.set(p.x, p.y + 0.4, p.z);
          post.rotation.y = smp.heading;
          group.add(post);
        }
      }

      const railGeo = new THREE.BufferGeometry();
      railGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      railGeo.setIndex(indices);
      railGeo.computeVertexNormals();
      disposables.push(railGeo);
      const railMesh = new THREE.Mesh(railGeo, this.railMat);
      group.add(railMesh);
    }
  }

  buildSceneryProps(group, samples, chunkIdx, halfW) {
    const rng = mulberry32(hashSeed(`${this.spline.seedStr}:chunk:${chunkIdx}`));
    const isSparse = this.location === 'DESERT' || this.location === 'OFF-WORLD';
    const treeCount = isSparse ? 4 : 13;

    for (let t = 0; t < treeCount; t++) {
      const smp = samples[Math.floor(rng() * (samples.length - 1))];
      const side = rng() < 0.5 ? -1 : 1;
      // Keep Coast ocean side open & unobstructed!
      if (this.location === 'COAST' && side > 0) continue;

      const distFromRoad = halfW + 5.5 + Math.pow(rng(), 1.35) * 92;
      const lat = side * distFromRoad;
      const wx = smp.position.x + smp.right.x * lat;
      const wz = smp.position.z + smp.right.z * lat;
      const wy = this.spline.getTerrainHeight(wx, wz, smp, lat);

      if (this.location === 'COAST' && wy < 2.2) continue;

      const scale = 0.72 + rng() * 0.9;
      if (this.location === 'OFF-WORLD') {
        // Stylized basalt spire / boulder
        const rock = new THREE.Mesh(this.crownGeo, this.foliageMat1);
        rock.position.set(wx, wy + 1.1 * scale, wz);
        rock.scale.set(scale * 1.1, scale * (0.7 + rng() * 1.1), scale);
        rock.rotation.set(rng() * 2, rng() * 3, rng() * 2);
        group.add(rock);
        continue;
      }

      if (this.location === 'DESERT') {
        // Desert scrub / rock cluster
        const scrub = new THREE.Mesh(this.bushGeo, rng() < 0.5 ? this.foliageMat1 : this.foliageMat2);
        scrub.position.set(wx, wy + 0.55 * scale, wz);
        scrub.scale.set(scale * 1.2, scale * 0.75, scale * 1.2);
        group.add(scrub);
        continue;
      }

      // Stylized Hills / Coast trees (mix of conifers & broadleaf)
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(this.trunkGeo, this.trunkMat);
      trunk.position.y = 1.5;
      tree.add(trunk);

      const foliageMat = rng() < 0.55 ? this.foliageMat1 : this.foliageMat2;
      if (rng() < 0.6) {
        const c1 = new THREE.Mesh(this.coneGeo1, foliageMat);
        c1.position.y = 5.0;
        const c2 = new THREE.Mesh(this.coneGeo2, foliageMat);
        c2.position.y = 7.6;
        tree.add(c1, c2);
      } else {
        const crown = new THREE.Mesh(this.crownGeo, foliageMat);
        crown.position.y = 4.6;
        crown.scale.set(1.15, 0.95, 1.15);
        tree.add(crown);
      }

      tree.position.set(wx, wy - 0.15, wz);
      tree.rotation.y = rng() * Math.PI * 2;
      tree.scale.setScalar(scale);
      group.add(tree);
    }

    // Roadside bushes right near embankments (like Slow Roads hedgerows/shrubs)
    const bushCount = isSparse ? 2 : 6;
    for (let b = 0; b < bushCount; b++) {
      const smp = samples[Math.floor(rng() * (samples.length - 1))];
      const side = rng() < 0.5 ? -1 : 1;
      if (this.location === 'COAST' && side > 0 && rng() < 0.6) continue;
      const lat = side * (halfW + 1.8 + rng() * 6.5);
      const wx = smp.position.x + smp.right.x * lat;
      const wz = smp.position.z + smp.right.z * lat;
      const wy = this.spline.getTerrainHeight(wx, wz, smp, lat);
      const bush = new THREE.Mesh(this.bushGeo, b % 2 === 0 ? this.foliageMat1 : this.foliageMat2);
      const sc = 0.45 + rng() * 0.65;
      bush.position.set(wx, wy + 0.35 * sc, wz);
      bush.scale.set(sc * 1.25, sc * 0.75, sc * 1.1);
      bush.rotation.y = rng() * Math.PI;
      group.add(bush);
    }
  }
}
