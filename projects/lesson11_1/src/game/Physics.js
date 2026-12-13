import * as THREE from 'three';

const DRIVE_PROFILES = {
  AWD: { accel: 14.5, maxSpeed: 37, turnGrip: 1.08, driftDamp: 5.4 },
  FWD: { accel: 13.0, maxSpeed: 35, turnGrip: 0.96, driftDamp: 6.2 },
  RWD: { accel: 15.8, maxSpeed: 39, turnGrip: 1.15, driftDamp: 4.5 }
};

export class DrivingPhysics {
  constructor(spline) {
    this.spline = spline;
    this.driveMode = 'AWD';
    this.steerAssist = 0.7;
    this.autodrive = false;
    this.autodriveTargetLane = 1; // +1 right lane, -1 left lane

    this.reset(false);
  }

  reset(withDropIn = true) {
    this.s = 8; // distance along road spline (meters)
    this.totalDistance = 0;
    this.lateral = 2.2; // starts smoothly in right lane
    this.lateralVel = 0;
    this.speed = withDropIn ? 14 : 18; // m/s (~50-65 km/h smooth glide)
    this.steerAngle = 0;
    this.yawOffset = 0;
    this.isBraking = false;
    this.isBoosting = false;
    this.accelVisual = 0;
    this.offRoadAmount = 0;

    // Flow Boost & Gentle Wrong-Lane Slowdown
    this.flowBoostTimer = 0;
    this.slowdownTimer = 0;

    // Intro drop-in height
    this.dropHeight = withDropIn ? 16 : 0;
    this.dropVel = 0;

    this.worldPosition = new THREE.Vector3();
    this.worldHeading = 0;
    this.roadPitch = 0;
    this.roadRoll = 0;

    this.syncWorldTransform();
  }

  triggerFlowBoost(duration = 2.6) {
    this.flowBoostTimer = Math.max(this.flowBoostTimer, duration);
    this.speed = Math.min(48, Math.max(this.speed + 7.5, 29));
  }

  triggerGentleSlowdown(duration = 1.2) {
    this.slowdownTimer = duration;
    this.speed = Math.max(12, this.speed * 0.76);
  }

  recenterOnRoad() {
    this.lateral = this.lateral < 0 ? -2.2 : 2.2;
    this.lateralVel = 0;
    this.yawOffset = 0;
  }

  setDriveMode(mode) {
    if (DRIVE_PROFILES[mode]) this.driveMode = mode;
  }

  update(dt, input, isPlaying) {
    const profile = DRIVE_PROFILES[this.driveMode] || DRIVE_PROFILES.AWD;
    const halfRoad = this.spline.roadWidth * 0.5;
    const maxLat = halfRoad + 1.5;

    // Intro smooth parachute drop-in
    if (this.dropHeight > 0.001) {
      this.dropHeight = THREE.MathUtils.lerp(this.dropHeight, 0, Math.min(1, dt * 3.6));
      if (this.dropHeight < 0.02) this.dropHeight = 0;
    }

    if (this.flowBoostTimer > 0) this.flowBoostTimer = Math.max(0, this.flowBoostTimer - dt);
    if (this.slowdownTimer > 0) this.slowdownTimer = Math.max(0, this.slowdownTimer - dt);

    // If on splash screen, cruise gently in scenic autodrive
    const useAuto = !isPlaying || this.autodrive;

    let throttle = 0;
    let brake = 0;
    let steerInput = 0;
    let boost = false;

    if (useAuto) {
      // Smooth zen cruise speed (~74 km/h)
      const targetSpeed = isPlaying ? 21.5 : 17.0;
      if (this.speed < targetSpeed) throttle = 0.55;
      else if (this.speed > targetSpeed + 2) brake = 0.25;

      // Allow player to gently nudge lanes with A/D even during autodrive!
      if (isPlaying && Math.abs(input.steer) > 0.1) {
        this.autodriveTargetLane = input.steer < 0 ? -1 : 1;
      }
      const laneCenter = this.autodriveTargetLane * (halfRoad * 0.48);
      const latErr = laneCenter - this.lateral;
      steerInput = THREE.MathUtils.clamp(latErr * 0.42 - this.lateralVel * 0.08, -0.75, 0.75);
    } else {
      throttle = input.throttle;
      brake = input.brake;
      steerInput = input.steer;
      boost = input.boost;

      // Gentle auto-cruise minimum on touch devices if not braking
      if (input.touchCruise && brake < 0.1 && throttle < 0.1) {
        throttle = this.speed < 20 ? 0.65 : 0.22;
      }
    }

    this.isBraking = brake > 0.15;
    this.isBoosting = boost || this.flowBoostTimer > 0;

    // Longitudinal acceleration + slope + drag
    const sample = this.spline.sampleAt(this.s);
    const boostMult = this.flowBoostTimer > 0 ? 1.55 : boost ? 1.32 : 1.0;
    const maxSpeed = profile.maxSpeed * (this.flowBoostTimer > 0 ? 1.3 : boost ? 1.18 : 1.0);
    const offRoadDrag = this.offRoadAmount * 14;

    let accel = 0;
    if (throttle > 0) {
      accel += throttle * profile.accel * boostMult;
    } else if (!this.isBraking && this.speed > 0.5) {
      // Gentle Slow Roads coasting drag (very smooth, never jerky!)
      accel -= 1.35 + this.speed * 0.04;
    }

    if (brake > 0) {
      if (this.speed > 1.2) {
        accel -= brake * 22;
      } else {
        accel -= brake * 6.5; // gentle reverse
      }
    }

    // Uphill / downhill physical feel
    accel -= sample.slope * 9.5;
    // Aerodynamic & offroad drag
    accel -= (this.speed * Math.abs(this.speed)) * 0.0042 + offRoadDrag * Math.sign(this.speed);

    this.speed = THREE.MathUtils.clamp(this.speed + accel * dt, -8, maxSpeed);
    this.accelVisual = THREE.MathUtils.clamp(accel / 15, -1, 1);

    // Steering response (silky & crisp for lane switching!)
    const targetSteer = steerInput * profile.turnGrip;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, Math.min(1, dt * 10));

    // Lateral velocity across the road lanes
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 14, 0.25, 1.35);
    const desiredLatVel = this.steerAngle * 9.2 * speedFactor * Math.sign(this.speed || 1);
    this.lateralVel = THREE.MathUtils.lerp(this.lateralVel, desiredLatVel, Math.min(1, dt * profile.driftDamp));

    // Subtle steer assist keeps car gracefully tracking road curves when not actively steering
    if (!useAuto && Math.abs(steerInput) < 0.05 && this.steerAssist > 0) {
      // Gently dampen lateral drift toward current lane center
      const currentLaneCenter = this.lateral < 0 ? -(halfRoad * 0.48) : (halfRoad * 0.48);
      const lanePull = (currentLaneCenter - this.lateral) * 0.65 * this.steerAssist;
      this.lateralVel += lanePull * dt * 2.2;
    }

    this.lateral += this.lateralVel * dt;

    // Soft guardrail boundary so player never flies off the world
    if (Math.abs(this.lateral) > maxLat) {
      this.lateral = Math.sign(this.lateral) * maxLat;
      this.lateralVel *= -0.25;
      this.speed *= 0.96;
    }

    // Track whether tires are slightly off asphalt shoulder
    this.offRoadAmount = Math.max(0, (Math.abs(this.lateral) - (halfRoad - 0.6)) / 2.2);

    // Advance along spline
    const ds = this.speed * dt;
    this.s = Math.max(2, this.s + ds);
    if (ds > 0 && isPlaying) {
      this.totalDistance += ds;
    }

    // Visual heading slip angle
    const targetYaw = THREE.MathUtils.clamp(-this.lateralVel / Math.max(9, Math.abs(this.speed) + 4), -0.35, 0.35);
    this.yawOffset = THREE.MathUtils.lerp(this.yawOffset, targetYaw, Math.min(1, dt * 8));

    this.syncWorldTransform();
  }

  syncWorldTransform() {
    const sample = this.spline.sampleAt(this.s);
    this.currentSample = sample;

    this.worldPosition.copy(sample.position)
      .addScaledVector(sample.right, this.lateral);
    this.worldPosition.y += 0.06;

    // Road heading (Note: Three.js -Z forward with heading rotation around Y)
    this.worldHeading = -sample.heading + this.yawOffset;
    this.roadPitch = Math.atan(sample.slope);
    this.roadRoll = -sample.bank;
  }

  getSpeedKmh() {
    return Math.abs(this.speed) * 3.6;
  }

  // Returns 'left' or 'right' based on road centerline
  getCurrentLane() {
    return this.lateral < 0 ? 'left' : 'right';
  }
}
