export type GaitProfileId =
  | 'luffy-base'
  | 'luffy-gear5'
  | 'yuji-base'
  | 'sukuna-form'
  | 'asta-base'
  | 'asta-union';

export type FootContactKind =
  | 'dust'
  | 'rubber-puff'
  | 'cursed-ripple'
  | 'antimagic-spark';

export interface SpringState {
  value: number;
  velocity: number;
}

export interface LocomotionBodyState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  stridePhase: number;
  anticipationTimer: number;
  active: boolean;
  isFlashStepping: boolean;
  facingLeft: boolean;
  // Secondary spring-bone physics (straw hat / hair / cloak / wings)
  secondaryYawSpring: SpringState;
  secondaryRollSpring: SpringState;
  /** Used as the body squash/stretch spring (positive = compressed). */
  verticalBounceSpring: SpringState;
  /** Inertial pitch: leans forward while accelerating, back while braking. */
  leanSpring: SpringState;
  /** Banking spring driven by the turn rate of the velocity vector. */
  bankSpring: SpringState;
  /** Smoothed facing blend (-1 left .. +1 right) so turning is a swing, not a flip. */
  facingBlend: number;
  wasMoving: boolean;
  /** Seconds since the last launch, used for the first-stride push-off. */
  launchTimer: number;
}

export interface ComputedFramePose {
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  roll: number;
  depthZ: number;
  bobY: number;
  scaleX: number;
  scaleY: number;
  secondaryLagDeg: number;
  facingLeft: boolean;
  isMoving: boolean;
  isFlashStepping: boolean;
  footfallTriggered: boolean;
  contactKind: FootContactKind;
}

export function resolveGaitProfile(
  archetype: 'onepiece' | 'jjk' | 'blackclover' | 'custom',
  transformed: boolean
): GaitProfileId {
  if (archetype === 'onepiece') return transformed ? 'luffy-gear5' : 'luffy-base';
  if (archetype === 'jjk') return transformed ? 'sukuna-form' : 'yuji-base';
  if (archetype === 'blackclover') return transformed ? 'asta-union' : 'asta-base';
  return 'yuji-base';
}

export function createInitialLocomotionState(x: number, y: number): LocomotionBodyState {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    targetX: x,
    targetY: y,
    stridePhase: 0,
    anticipationTimer: 0,
    active: false,
    isFlashStepping: false,
    facingLeft: false,
    secondaryYawSpring: { value: 0, velocity: 0 },
    secondaryRollSpring: { value: 0, velocity: 0 },
    verticalBounceSpring: { value: 0, velocity: 0 },
    leanSpring: { value: 0, velocity: 0 },
    bankSpring: { value: 0, velocity: 0 },
    facingBlend: 1,
    wasMoving: false,
    launchTimer: 9,
  };
}

/** Semi-implicit damped spring; stable for dt <= 0.05 at the stiffness values used here. */
function stepSpring(
  spring: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringState {
  const force = (target - spring.value) * stiffness;
  const nextVel = (spring.velocity + force * dt) * Math.max(0, 1 - damping * dt);
  const nextVal = spring.value + nextVel * dt;
  return { value: nextVal, velocity: nextVel };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Smooth ease helpers for key poses (anticipation / settle). */
function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;
}

/** Frame-rate independent exponential approach factor. */
function approach(rate: number, dt: number): number {
  return 1 - Math.exp(-rate * dt);
}

interface GaitParams {
  maxSpeed: number;
  accel: number;
  /** Braking is stronger than acceleration so stops feel decisive. */
  brake: number;
  cadence: number;
  /** Arrival easing: higher = later, snappier braking. */
  arrive: number;
  bob: number;
  idleBob: number;
  lean: number;
  roll: number;
  squash: number;
  /** How strongly footfalls compress the body (weight). */
  impact: number;
  contact: FootContactKind;
}

const DEFAULT_PARAMS: GaitParams = {
  maxSpeed: 240,
  accel: 920,
  brake: 1500,
  cadence: 11.5,
  arrive: 4.8,
  bob: 10,
  idleBob: 2,
  lean: 0,
  roll: 0,
  squash: 0.06,
  impact: 0.6,
  contact: 'dust',
};

const PROFILE_PARAMS: Record<GaitProfileId, GaitParams> = {
  'luffy-base': {
    ...DEFAULT_PARAMS,
    maxSpeed: 250,
    accel: 880,
    brake: 1400,
    cadence: 12.2,
    bob: 12,
    idleBob: 2.5,
    lean: -4,
    roll: 5.5,
    squash: 0.09,
    impact: 0.7,
  },
  'luffy-gear5': {
    ...DEFAULT_PARAMS,
    maxSpeed: 320,
    accel: 1150,
    brake: 1300,
    cadence: 10.5,
    arrive: 4.2,
    bob: 26,
    idleBob: 9,
    roll: 16,
    squash: 0.24,
    impact: 1.5,
    contact: 'rubber-puff',
  },
  'yuji-base': {
    ...DEFAULT_PARAMS,
    maxSpeed: 275,
    accel: 1080,
    brake: 1700,
    cadence: 13.5,
    bob: 8,
    lean: 8,
    squash: 0.06,
    impact: 0.8,
  },
  'sukuna-form': {
    ...DEFAULT_PARAMS,
    maxSpeed: 145,
    accel: 650,
    brake: 1200,
    cadence: 6.2,
    bob: 5,
    idleBob: 3,
    roll: 3.5,
    squash: 0.03,
    impact: 0.35,
    contact: 'cursed-ripple',
  },
  'asta-base': {
    ...DEFAULT_PARAMS,
    maxSpeed: 290,
    accel: 1180,
    brake: 1800,
    cadence: 14.5,
    bob: 9,
    lean: 12,
    roll: 6.5,
    squash: 0.08,
    impact: 1.1,
  },
  'asta-union': {
    ...DEFAULT_PARAMS,
    maxSpeed: 480,
    accel: 1950,
    brake: 2200,
    cadence: 9.0,
    bob: 12,
    idleBob: 6,
    lean: 15,
    roll: 0,
    squash: 0.04,
    impact: 0.3,
    contact: 'antimagic-spark',
  },
};

/** Sukuna-profile long-range burst (kept from the original design). */
const FLASH_STEP = { distance: 130, maxSpeed: 760, accel: 3800, cadence: 8 };

/**
 * Steps procedural gait, 3-axis steering, volume-preserving squash & stretch and
 * secondary spring-bone lag at 60fps.
 *
 * Motion principles applied here:
 *  - anticipation (pull-back + crouch) that flows straight into the launch
 *  - acceleration-driven lean and turn-rate banking (inertia, not fixed angles)
 *  - stride phase advanced by distance travelled, so feet never slide
 *  - footfall impact squash and a spring-driven landing with overshoot
 *  - turning is a swing through the facing blend, not an instant flip
 */
export function stepProceduralLocomotion(
  state: LocomotionBodyState,
  profile: GaitProfileId,
  dtSec: number
): ComputedFramePose {
  const dt = Math.min(0.05, Math.max(0.008, dtSec));
  const P = PROFILE_PARAMS[profile] ?? DEFAULT_PARAMS;

  const dx = state.targetX - state.x;
  const dy = state.targetY - state.y;
  const dist = Math.hypot(dx, dy);

  const prevSin = Math.sin(state.stridePhase);
  let footfallTriggered = false;
  let isMoving = false;
  let isFlashStepping = false;

  // ---- Anticipation: pull back opposite to travel, crouch, then release into the launch ----
  if (state.anticipationTimer > 0) {
    const total = 0.1;
    state.anticipationTimer = Math.max(0, state.anticipationTimer - dt);
    const p = easeInOutSine(1 - state.anticipationTimer / total);
    const dirX = dist > 0.001 ? dx / dist : state.facingLeft ? -1 : 1;
    const dirY = dist > 0.001 ? dy / dist : 0;
    const wind = p * (state.facingLeft ? -1 : 1);
    state.launchTimer = 0;
    state.facingBlend += (((dirX < 0 ? -1 : 1) - state.facingBlend)) * approach(18, dt);
    state.leanSpring = stepSpring(state.leanSpring, -9 * p, 260, 14, dt); // lean back
    state.verticalBounceSpring = stepSpring(state.verticalBounceSpring, 0.9 * p, 260, 14, dt);
    const sq = state.verticalBounceSpring.value;
    return {
      x: state.x - dirX * 2.5 * p, // tiny pull-back opposite to the direction of travel
      y: state.y - dirY * 2.5 * p,
      yaw: wind * 14,
      pitch: state.leanSpring.value + 12 * p,
      roll: 0,
      depthZ: 0,
      bobY: 6 * p,
      scaleX: 1 + 0.14 * clamp(sq, 0, 1.2),
      scaleY: 1 - 0.14 * clamp(sq, 0, 1.2),
      secondaryLagDeg: state.secondaryRollSpring.value,
      facingLeft: state.facingLeft,
      isMoving: false,
      isFlashStepping: false,
      footfallTriggered: false,
      contactKind: P.contact,
    };
  }

  let ax = 0;
  let ay = 0;
  let maxSpeed = P.maxSpeed;
  let accel = P.accel;
  let cadenceRate = P.cadence;
  const arrive = P.arrive;

  if (state.active && dist > 3.5) {
    isMoving = true;
    const dirX = dx / dist;
    const dirY = dy / dist;
    if (Math.abs(dirX) > 0.12) {
      state.facingLeft = dirX < 0;
    }

    // Predatory unhurried walk when close, razor-sharp flash-step when far
    if (profile === 'sukuna-form' && dist > FLASH_STEP.distance) {
      maxSpeed = FLASH_STEP.maxSpeed;
      accel = FLASH_STEP.accel;
      cadenceRate = FLASH_STEP.cadence;
      isFlashStepping = true;
    }

    // Exponential ease-out toward the target gives a natural brake without a hard stop.
    const desiredSpeed = Math.min(maxSpeed, dist * (isFlashStepping ? 7 : arrive));
    const targetVx = dirX * desiredSpeed;
    const targetVy = dirY * desiredSpeed;

    // Ease-in launch: the first ~0.18s ramps acceleration up so the start is not a jolt.
    const launchEase = easeOutCubic(state.launchTimer / 0.18);
    const speedNow = Math.hypot(state.vx, state.vy);
    const braking = speedNow > desiredSpeed + 6;
    const limit = (braking ? P.brake : accel * (0.35 + 0.65 * launchEase)) * dt;

    const prevVx = state.vx;
    const prevVy = state.vy;
    state.vx += clamp(targetVx - state.vx, -limit, limit);
    state.vy += clamp(targetVy - state.vy, -limit, limit);
    state.launchTimer += dt;

    state.x += state.vx * dt;
    state.y += state.vy * dt;

    ax = (state.vx - prevVx) / dt;
    ay = (state.vy - prevVy) / dt;

    // Advance stride phase strictly proportional to ground speed (prevents foot-sliding)
    const speedMag = Math.hypot(state.vx, state.vy);
    const speedNorm = clamp(speedMag / maxSpeed, 0.2, 1.35);
    state.stridePhase += cadenceRate * speedNorm * dt;

    const nextSin = Math.sin(state.stridePhase);
    // Zero-crossing of the stride = foot contact
    if ((prevSin >= 0 && nextSin < 0) || (prevSin <= 0 && nextSin > 0)) {
      footfallTriggered = !isFlashStepping || Math.random() > 0.35;
    }
  } else {
    // Arrival: ease the last pixels into the target and let springs overshoot (follow-through).
    state.active = false;
    state.vx *= Math.max(0, 1 - 14 * dt);
    state.vy *= Math.max(0, 1 - 14 * dt);
    if (dist > 0.01) {
      const settle = approach(12, dt);
      state.x += dx * settle;
      state.y += dy * settle;
    }
    state.isFlashStepping = false;
    state.stridePhase += 2.2 * dt; // subtle breathing phase
    state.launchTimer = 9;
  }

  const speedMag = Math.hypot(state.vx, state.vy);
  const speedNorm = clamp(speedMag / maxSpeed, 0, 1.35);
  const dirSign = state.facingLeft ? -1 : 1;

  // ---- Landing impulse when we stop: compress hard, lean back, then spring through ----
  if (state.wasMoving && !isMoving) {
    state.verticalBounceSpring.velocity += clamp(speedMag * 0.012 * (0.6 + P.impact), 0, 5);
    state.leanSpring.velocity -= clamp(speedMag * 0.05, 0, 22);
    state.secondaryRollSpring.velocity += clamp(-state.vx * 0.5, -60, 60);
    state.secondaryYawSpring.velocity += clamp(-state.vx * 0.4, -50, 50);
  }
  state.wasMoving = isMoving;

  // ---- Footfall impact: every contact squashes the body proportional to speed and weight ----
  if (footfallTriggered) {
    state.verticalBounceSpring.velocity += P.impact * (1.2 + 2.4 * speedNorm);
  }

  // ---- Inertial springs ----
  // Lean follows acceleration along the facing axis (forward while speeding up, back while braking).
  const accelAlong = ax * dirSign;
  const leanTarget = isMoving ? clamp(accelAlong * 0.006, -10, 10) : 0;
  state.leanSpring = stepSpring(state.leanSpring, leanTarget, 120, 9, dt);

  // Bank into turns from the turn rate of the velocity vector.
  const sp2 = Math.max(1, speedMag * speedMag);
  const turnRate = isMoving ? (state.vx * ay - state.vy * ax) / sp2 : 0; // rad/s
  const bankTarget = isMoving ? clamp(-turnRate * 7, -8, 8) : 0;
  state.bankSpring = stepSpring(state.bankSpring, bankTarget, 110, 9, dt);

  // Squash spring relaxes to rest (0) with overshoot (a bounce back = stretch).
  state.verticalBounceSpring = stepSpring(state.verticalBounceSpring, 0, 210, 7.5, dt);

  // Secondary chain (hair / hat / cloak / wings) lags behind acceleration & velocity.
  if (isMoving) {
    state.secondaryRollSpring = stepSpring(
      state.secondaryRollSpring,
      clamp(-ax * 0.015 - state.vx * 0.032, -26, 26),
      140,
      10,
      dt
    );
    state.secondaryYawSpring = stepSpring(
      state.secondaryYawSpring,
      clamp(state.vx * 0.08, -32, 32),
      160,
      11,
      dt
    );
  } else {
    state.secondaryRollSpring = stepSpring(state.secondaryRollSpring, 0, 150, 9, dt);
    state.secondaryYawSpring = stepSpring(state.secondaryYawSpring, 0, 150, 9, dt);
  }

  // Swing through the facing change instead of snapping.
  state.facingBlend += ((state.facingLeft ? -1 : 1) - state.facingBlend) * approach(16, dt);

  state.isFlashStepping = isFlashStepping;

  // ---- Compose the pose ----
  const s = Math.sin(state.stridePhase);
  const absS = Math.abs(s);
  // Arc with a little hang-time at the apex (feels lighter than a plain |sin|).
  const arc = Math.pow(absS, 0.85);
  const sq = clamp(state.verticalBounceSpring.value, -0.9, 1.6);

  let yaw = isMoving
    ? state.facingBlend * clamp(speedMag * 0.09, 10, 30)
    : Math.sin(state.stridePhase * 0.7) * 5;
  let pitch = isMoving ? clamp(-state.vy * 0.055, -16, 16) : 0;
  let roll = isMoving ? clamp(state.vx * 0.032, -16, 16) : 0;
  let depthZ = isMoving ? clamp(speedMag * 0.08, 8, 34) : 0;
  let bobY = isMoving ? -arc * P.bob : -arc * P.idleBob;

  pitch += (isMoving ? P.lean : P.lean * 0.1) + state.leanSpring.value;
  roll += (isMoving ? s * P.roll : s * P.roll * 0.27) + state.bankSpring.value;

  // Volume-preserving squash & stretch: stride bob + impact spring.
  const strideStretch = isMoving ? (absS - 0.45) * P.squash : Math.sin(state.stridePhase * 2) * P.squash * 0.15;
  let scaleY = 1 + strideStretch - sq * 0.11 * (0.5 + P.squash * 4);
  scaleY = clamp(scaleY, 0.78, 1.28);
  let scaleX = clamp(2 - scaleY, 0.82, 1.24);

  if (profile === 'luffy-gear5') {
    depthZ += isMoving ? absS * 24 : absS * 8;
    yaw += isMoving ? s * 18 : Math.sin(state.stridePhase) * 9;
  } else if (profile === 'sukuna-form') {
    if (isFlashStepping) {
      // Warp smear: stretch along the travel axis, lean into it, no bob.
      bobY = -10;
      pitch += 14;
      yaw = dirSign * 34;
      depthZ = 38;
      scaleX = 1.12;
      scaleY = 0.92;
      roll = 0;
    } else {
      roll = isMoving ? s * P.roll : 0;
      depthZ += 6;
      bobY = isMoving ? -absS * P.bob : -Math.sin(state.stridePhase) * 3;
    }
  } else if (profile === 'asta-base') {
    pitch += isMoving ? 0 : 1;
  } else if (profile === 'asta-union') {
    // Hover-dash: no ground contact bob, sharper banking.
    bobY = isMoving
      ? -12 - Math.sin(state.stridePhase * 1.4) * 7
      : -6 - Math.sin(state.stridePhase) * 4;
    roll = isMoving ? clamp(state.vx * 0.055, -24, 24) + state.bankSpring.value : s * 2;
    depthZ += isMoving ? 28 : 10;
    scaleX = isMoving ? 1.05 : 1.01;
    scaleY = isMoving ? 0.96 : 1.01;
  }

  return {
    x: state.x,
    y: state.y,
    yaw,
    pitch,
    roll,
    depthZ,
    bobY,
    scaleX,
    scaleY,
    secondaryLagDeg: state.secondaryRollSpring.value,
    facingLeft: state.facingLeft,
    isMoving,
    isFlashStepping,
    footfallTriggered,
    contactKind: P.contact,
  };
}
