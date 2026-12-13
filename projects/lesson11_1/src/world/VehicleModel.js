import * as THREE from 'three';

export class VehicleModel {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);
    this.scene.add(this.root);

    this.type = 'coupe';
    this.paintHex = '#f0ede6';
    this.headlightsOn = false;

    this.wheels = [];
    this.frontWheelPivots = [];
    this.taillightMat = null;
    this.headlightMat = null;
    this.spotLights = [];
    this.boostGlowMat = null;

    this.bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.paintHex),
      roughness: 0.38,
      metalness: 0.14
    });

    this.glassMat = new THREE.MeshStandardMaterial({
      color: 0x222933,
      roughness: 0.12,
      metalness: 0.72
    });

    this.trimMat = new THREE.MeshStandardMaterial({
      color: 0x1b1e23,
      roughness: 0.75,
      metalness: 0.1
    });

    this.tireMat = new THREE.MeshStandardMaterial({
      color: 0x17181b,
      roughness: 0.9
    });

    this.rimMat = new THREE.MeshStandardMaterial({
      color: 0xc8ccd2,
      roughness: 0.35,
      metalness: 0.65
    });

    this.taillightMat = new THREE.MeshStandardMaterial({
      color: 0x7c1414,
      emissive: new THREE.Color(0xd92626),
      emissiveIntensity: 0.65,
      roughness: 0.25
    });

    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xf4f2e8,
      emissive: new THREE.Color(0xfff4d6),
      emissiveIntensity: 0.2,
      roughness: 0.2
    });

    this.boostGlowMat = new THREE.MeshBasicMaterial({
      color: 0x6ce5ff,
      transparent: true,
      opacity: 0.0
    });

    this.build('coupe');
  }

  clearBody() {
    while (this.bodyGroup.children.length > 0) {
      const child = this.bodyGroup.children[0];
      this.bodyGroup.remove(child);
    }
    this.wheels = [];
    this.frontWheelPivots = [];
    this.spotLights = [];
  }

  setPaint(hex) {
    this.paintHex = hex;
    this.bodyMat.color.set(hex);
  }

  setHeadlights(on) {
    this.headlightsOn = !!on;
    this.headlightMat.emissiveIntensity = this.headlightsOn ? 2.4 : 0.2;
    for (const light of this.spotLights) {
      light.intensity = this.headlightsOn ? 55 : 0;
    }
  }

  addWheel(x, y, z, radius, width, isFront) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const spinGroup = new THREE.Group();
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 18);
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, this.tireMat);
    tire.castShadow = true;
    spinGroup.add(tire);

    const rimGeo = new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.02, 12);
    rimGeo.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, this.rimMat);
    spinGroup.add(rim);

    pivot.add(spinGroup);
    this.bodyGroup.add(pivot);
    this.wheels.push({ mesh: spinGroup, radius });
    if (isFront) this.frontWheelPivots.push(pivot);
  }

  addHeadlightBeams(y, zFront, spreadX) {
    for (const sx of [-spreadX, spreadX]) {
      const spot = new THREE.SpotLight(0xfff1d0, this.headlightsOn ? 55 : 0, 85, Math.PI / 5.5, 0.55, 1.3);
      spot.position.set(sx, y, zFront);
      const target = new THREE.Object3D();
      target.position.set(sx * 1.3, y - 1.2, zFront - 28);
      this.bodyGroup.add(target);
      spot.target = target;
      this.bodyGroup.add(spot);
      this.spotLights.push(spot);
    }
  }

  build(type = 'coupe') {
    this.type = type;
    this.clearBody();

    // Soft ground contact shadow disc beneath vehicle
    const shadowGeo = new THREE.PlaneGeometry(type === 'moto' ? 1.2 : 2.35, type === 'coach' ? 7.6 : type === 'moto' ? 2.5 : 4.7);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0b0d10,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.position.y = 0.07;
    this.bodyGroup.add(contactShadow);

    if (type === 'coupe') {
      this.buildCoupe();
    } else if (type === 'coach') {
      this.buildCoach();
    } else {
      this.buildMoto();
    }

    this.setHeadlights(this.headlightsOn);
  }

  // Slow Roads signature minimalist matte electric coupe
  buildCoupe() {
    // Lower sculpted chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.54, 4.38), this.bodyMat);
    chassis.position.set(0, 0.58, 0);
    chassis.castShadow = true;
    this.bodyGroup.add(chassis);

    // Tapered sleek hood front
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 1.45), this.bodyMat);
    hood.position.set(0, 0.85, -1.28);
    hood.rotation.x = 0.09;
    hood.castShadow = true;
    this.bodyGroup.add(hood);

    // Upper cabin roof (tapered fastback silhouette)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.44, 2.02), this.bodyMat);
    roof.position.set(0, 1.12, 0.12);
    roof.castShadow = true;
    this.bodyGroup.add(roof);

    // Rear fastback deck
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.24, 0.92), this.bodyMat);
    trunk.position.set(0, 0.86, 1.64);
    trunk.rotation.x = -0.07;
    trunk.castShadow = true;
    this.bodyGroup.add(trunk);

    // Sloped front windshield
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.48, 0.72), this.glassMat);
    windshield.position.set(0, 1.07, -0.84);
    windshield.rotation.x = -0.62;
    this.bodyGroup.add(windshield);

    // Sloped rear window
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.78), this.glassMat);
    rearGlass.position.set(0, 1.09, 1.15);
    rearGlass.rotation.x = 0.58;
    this.bodyGroup.add(rearGlass);

    // Tinted side greenhouse windows
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.34, 1.82), this.glassMat);
    sideGlass.position.set(0, 1.09, 0.14);
    this.bodyGroup.add(sideGlass);

    // Dark rear diffuser bumper (matching Slow Roads screenshot!)
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.28, 0.22), this.trimMat);
    diffuser.position.set(0, 0.38, 2.13);
    this.bodyGroup.add(diffuser);

    // Side mirrors
    for (const sx of [-0.96, 0.96]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.14), this.bodyMat);
      mirror.position.set(sx, 0.95, -0.65);
      this.bodyGroup.add(mirror);
    }

    // Wrap-around dark red taillights
    for (const sx of [-0.66, 0.66]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.08), this.taillightMat);
      tl.position.set(sx, 0.72, 2.18);
      this.bodyGroup.add(tl);
    }
    // Center rear emblem dot
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), this.trimMat);
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(0, 0.73, 2.2);
    this.bodyGroup.add(emblem);

    // Crisp LED headlights
    for (const sx of [-0.66, 0.66]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.08), this.headlightMat);
      hl.position.set(sx, 0.66, -2.18);
      this.bodyGroup.add(hl);
    }

    // Subtle Flow Boost underglow strip
    const boostBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.14), this.boostGlowMat);
    boostBar.position.set(0, 0.26, 2.22);
    this.bodyGroup.add(boostBar);

    // 4 wheels
    this.addWheel(-0.92, 0.36, -1.34, 0.36, 0.24, true);
    this.addWheel(0.92, 0.36, -1.34, 0.36, 0.24, true);
    this.addWheel(-0.92, 0.36, 1.36, 0.36, 0.26, false);
    this.addWheel(0.92, 0.36, 1.36, 0.36, 0.26, false);

    this.addHeadlightBeams(0.7, -2.15, 0.65);
  }

  buildCoach() {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.28, 2.15, 7.2), this.bodyMat);
    body.position.set(0, 1.52, 0);
    body.castShadow = true;
    this.bodyGroup.add(body);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.88, 6.7), this.glassMat);
    glassBand.position.set(0, 1.88, -0.1);
    this.bodyGroup.add(glassBand);

    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.05, 0.12), this.glassMat);
    frontGlass.position.set(0, 1.84, -3.58);
    this.bodyGroup.add(frontGlass);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.36, 0.2), this.trimMat);
    bumper.position.set(0, 0.56, 3.56);
    this.bodyGroup.add(bumper);

    for (const sx of [-0.82, 0.82]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.08), this.taillightMat);
      tl.position.set(sx, 0.92, 3.6);
      this.bodyGroup.add(tl);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.08), this.headlightMat);
      hl.position.set(sx, 0.85, -3.6);
      this.bodyGroup.add(hl);
    }

    const boostBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.14), this.boostGlowMat);
    boostBar.position.set(0, 0.42, 3.64);
    this.bodyGroup.add(boostBar);

    this.addWheel(-1.08, 0.46, -2.2, 0.46, 0.3, true);
    this.addWheel(1.08, 0.46, -2.2, 0.46, 0.3, true);
    this.addWheel(-1.08, 0.46, 2.0, 0.46, 0.34, false);
    this.addWheel(1.08, 0.46, 2.0, 0.46, 0.34, false);

    this.addHeadlightBeams(0.95, -3.55, 0.8);
  }

  buildMoto() {
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 1.82), this.bodyMat);
    fairing.position.set(0, 0.78, -0.05);
    fairing.castShadow = true;
    this.bodyGroup.add(fairing);

    const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.44), this.glassMat);
    windscreen.position.set(0, 1.12, -0.66);
    windscreen.rotation.x = -0.58;
    this.bodyGroup.add(windscreen);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.78), this.trimMat);
    seat.position.set(0, 0.98, 0.42);
    this.bodyGroup.add(seat);

    // Minimalist rider silhouette
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.32), this.trimMat);
    torso.position.set(0, 1.32, 0.18);
    torso.rotation.x = -0.34;
    this.bodyGroup.add(torso);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), this.bodyMat);
    helmet.position.set(0, 1.66, 0.04);
    this.bodyGroup.add(helmet);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.08), this.taillightMat);
    tl.position.set(0, 0.94, 0.92);
    this.bodyGroup.add(tl);

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.08), this.headlightMat);
    hl.position.set(0, 0.9, -0.96);
    this.bodyGroup.add(hl);

    const boostBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.14), this.boostGlowMat);
    boostBar.position.set(0, 0.78, 0.96);
    this.bodyGroup.add(boostBar);

    this.addWheel(0, 0.36, -0.82, 0.36, 0.16, true);
    this.addWheel(0, 0.36, 0.84, 0.36, 0.2, false);

    this.addHeadlightBeams(0.92, -0.95, 0.12);
  }

  updateVisuals(physics, dt) {
    // Place root on spline transform
    this.root.position.copy(physics.worldPosition);
    this.root.rotation.order = 'YXZ';
    this.root.rotation.y = physics.worldHeading;
    this.root.rotation.x = physics.roadPitch;
    this.root.rotation.z = physics.roadRoll;

    // Suspension pitch, body roll (or bike lean!), and intro drop offset
    this.bodyGroup.position.y = physics.dropHeight;
    const rollMult = this.type === 'moto' ? -0.45 : 0.11;
    this.bodyGroup.rotation.z = THREE.MathUtils.lerp(
      this.bodyGroup.rotation.z,
      physics.steerAngle * Math.min(1, physics.speed / 16) * rollMult,
      Math.min(1, dt * 8)
    );
    this.bodyGroup.rotation.x = THREE.MathUtils.lerp(
      this.bodyGroup.rotation.x,
      physics.accelVisual * -0.025,
      Math.min(1, dt * 7)
    );

    // Spin wheels & steer front pivots
    const dist = physics.speed * dt;
    for (const w of this.wheels) {
      w.mesh.rotation.x -= dist / w.radius;
    }
    for (const pivot of this.frontWheelPivots) {
      pivot.rotation.y = -physics.steerAngle * 0.55;
    }

    // Brake light glow
    const braking = physics.isBraking || physics.speed < 0.8;
    this.taillightMat.emissiveIntensity = braking ? 2.6 : 0.65;

    // Flow boost glow pulse
    this.boostGlowMat.opacity = physics.flowBoostTimer > 0
      ? Math.min(0.85, physics.flowBoostTimer * 0.5)
      : physics.isBoosting ? 0.45 : 0.0;
  }
}
