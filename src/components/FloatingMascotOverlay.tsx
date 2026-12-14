import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  EyeOff,
  Flame,
  Heart,
  Maximize2,
  Minimize2,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { CharacterPack, MascotSettings } from '../types/daymate';
import { GeneratedSpeech, getEffectivePackIdentity } from '../utils/dialogueEngine';
import { TransparentSpriteImg } from './TransparentSpriteImg';
import { FootContactParticle, SakugaVfxLayer } from './SakugaVfxLayer';
import {
  ComputedFramePose,
  createInitialLocomotionState,
  LocomotionBodyState,
  resolveGaitProfile,
  stepProceduralLocomotion,
} from '../utils/locomotionPhysics';
import { offlineAnimeAudio } from '../utils/offlineAudioEngine';

export type ChibiAnimMode =
  | 'idle'
  | 'walk'
  | 'hop'
  | 'dizzy'
  | 'angry'
  | 'runaway'
  | 'celebrate'
  | 'sig-onepiece'
  | 'sig-jjk'
  | 'sig-asta'
  | 'sig-custom';

interface SpatialPose3D {
  yaw: number;
  pitch: number;
  roll: number;
  depthZ: number;
  bobY: number;
  scaleX: number;
  scaleY: number;
  secondaryLagDeg: number;
}

const NEUTRAL_3D: SpatialPose3D = {
  yaw: 0,
  pitch: 0,
  roll: 0,
  depthZ: 0,
  bobY: 0,
  scaleX: 1,
  scaleY: 1,
  secondaryLagDeg: 0,
};

interface FloatingMascotOverlayProps {
  pack: CharacterPack;
  settings: MascotSettings;
  speech: GeneratedSpeech | null;
  animMode: ChibiAnimMode;
  animKey: number;
  onUpdatePosition: (x: number, y: number) => void;
  onTapMascot: () => void;
  onMultiTapMascot: () => void;
  onRunawayTrigger: () => void;
  onTriggerSignatureMove: () => void;
  onToggleTransform: () => void;
  onCompleteFromBubble: (speech: GeneratedSpeech) => void;
  onPostponeFromBubble: (speech: GeneratedSpeech) => void;
  onReadAnother: () => void;
  onDismissSpeech: () => void;
  onToggleMinimize: () => void;
  onHideMascot: () => void;
}

export const FloatingMascotOverlay: React.FC<FloatingMascotOverlayProps> = ({
  pack,
  settings,
  speech,
  animMode,
  animKey,
  onUpdatePosition,
  onTapMascot,
  onMultiTapMascot,
  onRunawayTrigger,
  onTriggerSignatureMove,
  onToggleTransform,
  onCompleteFromBubble,
  onPostponeFromBubble,
  onReadAnother,
  onDismissSpeech,
  onToggleMinimize,
  onHideMascot,
}) => {
  const identity = getEffectivePackIdentity(pack, settings.transformed);
  const [imgError, setImgError] = useState(false);
  const [pos, setPos] = useState({ x: settings.posX, y: settings.posY });
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [overTrashZone, setOverTrashZone] = useState(false);
  const [showStars, setShowStars] = useState(false);
  const [expandedQuietBubble, setExpandedQuietBubble] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [isFlashStepping, setIsFlashStepping] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [spatial3D, setSpatial3D] = useState<SpatialPose3D>(NEUTRAL_3D);
  const [footContacts, setFootContacts] = useState<FootContactParticle[]>([]);

  const locoRef = useRef<LocomotionBodyState>(
    createInitialLocomotionState(settings.posX, settings.posY)
  );
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const bubbleSwipeRef = useRef<{ x: number; y: number } | null>(null);
  const contactIdRef = useRef(1);
  const settingsRef = useRef(settings);
  const packRef = useRef(pack);
  settingsRef.current = settings;
  packRef.current = pack;

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startClientX: number;
    startClientY: number;
    lastClientX: number;
    lastClientY: number;
    startPosX: number;
    startPosY: number;
  }>({
    active: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    lastClientX: 0,
    lastClientY: 0,
    startPosX: settings.posX,
    startPosY: settings.posY,
  });

  const effectiveHeight = settings.minimized ? 60 : settings.sizePx;
  const effectiveWidth = Math.round(effectiveHeight * 0.72);

  useEffect(() => {
    setImgError(false);
  }, [identity.avatarUrl, pack.id, settings.transformed]);

  useEffect(() => {
    setExpandedQuietBubble(false);
  }, [speech?.text, animKey]);

  // Sync external position targets (such as runaway / reset) into procedural locomotion body
  useEffect(() => {
    const clampedX = Math.min(
      Math.max(12, settings.posX),
      Math.max(12, window.innerWidth - effectiveWidth - 12)
    );
    const clampedY = Math.min(
      Math.max(72, settings.posY),
      Math.max(72, window.innerHeight - effectiveHeight - 24)
    );

    const dist = Math.hypot(clampedX - locoRef.current.x, clampedY - locoRef.current.y);
    if (dist > 8 && !dragRef.current.active) {
      locoRef.current.targetX = clampedX;
      locoRef.current.targetY = clampedY;
      locoRef.current.anticipationTimer = 0.08;
      locoRef.current.active = true;
    } else if (!locoRef.current.active) {
      locoRef.current.x = clampedX;
      locoRef.current.y = clampedY;
      locoRef.current.targetX = clampedX;
      locoRef.current.targetY = clampedY;
      setPos({ x: clampedX, y: clampedY });
    }
  }, [settings.posX, settings.posY, effectiveWidth, effectiveHeight]);

  const clampAngle = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v));

  // 60fps Procedural Gait, Spring-Bone & Footfall Foley Simulation Loop
  useEffect(() => {
    if (!settings.visible) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;

      if (!dragRef.current.active) {
        const curPack = packRef.current;
        const curSettings = settingsRef.current;
        const profile = resolveGaitProfile(curPack.archetype, curSettings.transformed);

        const frame: ComputedFramePose = stepProceduralLocomotion(locoRef.current, profile, dtSec);

        setPos((prev) =>
          Math.abs(prev.x - frame.x) > 0.25 || Math.abs(prev.y - frame.y) > 0.25
            ? { x: frame.x, y: frame.y }
            : prev
        );
        setFacingLeft(frame.facingLeft);
        setIsWalking(frame.isMoving);
        setIsFlashStepping(frame.isFlashStepping);

        setSpatial3D({
          yaw: frame.yaw,
          pitch: frame.pitch,
          roll: frame.roll,
          depthZ: frame.depthZ,
          bobY: frame.bobY,
          scaleX: frame.scaleX,
          scaleY: frame.scaleY,
          secondaryLagDeg: frame.secondaryLagDeg,
        });

        if (frame.footfallTriggered) {
          const cid = contactIdRef.current++;
          const strideOffset = Math.sin(locoRef.current.stridePhase) * 6;
          setFootContacts((prev) => [
            ...prev.slice(-4),
            { id: cid, kind: frame.contactKind, offsetX: strideOffset },
          ]);
          window.setTimeout(() => {
            setFootContacts((prev) => prev.filter((item) => item.id !== cid));
          }, 480);

          offlineAnimeAudio.playFootstepFoley(
            curPack,
            curSettings.transformed,
            frame.isFlashStepping,
            curSettings.soundEnabled,
            curSettings.soundVolume
          );
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [settings.visible]);

  // Autonomous Screen Roaming using procedural locomotion targets (zero linear CSS transition)
  useEffect(() => {
    if (!settings.visible || !settings.autoRoam || isDraggingUI || speech) {
      return undefined;
    }

    const roamTimer = window.setInterval(() => {
      if (dragRef.current.active || locoRef.current.active) return;

      const maxX = Math.max(20, window.innerWidth - effectiveWidth - 20);
      const maxY = Math.max(90, window.innerHeight - effectiveHeight - 96);
      const stepX = (Math.random() - 0.5) * Math.min(340, maxX * 0.78);
      const stepY = (Math.random() - 0.5) * Math.min(200, maxY * 0.52);

      const nextX = Math.round(Math.min(Math.max(16, locoRef.current.x + stepX), maxX));
      const nextY = Math.round(Math.min(Math.max(84, locoRef.current.y + stepY), maxY));

      locoRef.current.targetX = nextX;
      locoRef.current.targetY = nextY;
      locoRef.current.anticipationTimer = 0.1;
      locoRef.current.active = true;
    }, 4400);

    return () => window.clearInterval(roamTimer);
  }, [settings.visible, settings.autoRoam, isDraggingUI, speech, effectiveWidth, effectiveHeight]);

  useEffect(() => {
    if (animMode === 'celebrate' || animMode.startsWith('sig-')) {
      setShowStars(true);
      const t = window.setTimeout(() => setShowStars(false), 1400);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [animMode, animKey]);

  if (!settings.visible) return null;

  const isInsideDropZone = (x: number, y: number) => {
    const centerX = x + effectiveWidth / 2;
    const centerY = y + effectiveHeight / 2;
    const zoneCenterX = window.innerWidth / 2;
    const zoneCenterY = window.innerHeight - 96;
    const dist = Math.hypot(centerX - zoneCenterX, centerY - zoneCenterY);
    return dist < 82;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    locoRef.current.active = false;
    dragRef.current = {
      active: true,
      moved: false,
      startClientX: e.clientX,
      startClientY: e.clientY,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      startPosX: locoRef.current.x,
      startPosY: locoRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active) return;
    const dxTotal = e.clientX - dragRef.current.startClientX;
    const dyTotal = e.clientY - dragRef.current.startClientY;
    const vx = e.clientX - dragRef.current.lastClientX;
    const vy = e.clientY - dragRef.current.lastClientY;
    dragRef.current.lastClientX = e.clientX;
    dragRef.current.lastClientY = e.clientY;

    if (Math.abs(dxTotal) > 6 || Math.abs(dyTotal) > 6) {
      dragRef.current.moved = true;
      setIsDraggingUI(true);
    }

    const maxX = Math.max(12, window.innerWidth - effectiveWidth - 12);
    const maxY = Math.max(72, window.innerHeight - effectiveHeight - 16);
    const nextX = Math.min(Math.max(12, dragRef.current.startPosX + dxTotal), maxX);
    const nextY = Math.min(Math.max(72, dragRef.current.startPosY + dyTotal), maxY);
    if (Math.abs(vx) > 1.5) setFacingLeft(vx < 0);

    locoRef.current.x = nextX;
    locoRef.current.y = nextY;
    locoRef.current.targetX = nextX;
    locoRef.current.targetY = nextY;

    // Real-time 3-axis 3D tilt (Yaw, Pitch, Roll), secondary spring lag & lifted Z-depth while dragging
    setSpatial3D({
      yaw: clampAngle(vx * 2.2, 34),
      pitch: clampAngle(-vy * 1.6, 22),
      roll: clampAngle(vx * 1.15, 18),
      depthZ: 34,
      bobY: -6,
      scaleX: 1.04,
      scaleY: 1.04,
      secondaryLagDeg: clampAngle(-vx * 1.4, 24),
    });

    setPos({ x: nextX, y: nextY });

    if (dragRef.current.moved) {
      setOverTrashZone(isInsideDropZone(nextX, nextY));
    }
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDraggingUI(false);
    setSpatial3D(NEUTRAL_3D);

    if (dragRef.current.moved) {
      const droppedOnHide = isInsideDropZone(locoRef.current.x, locoRef.current.y);
      setOverTrashZone(false);
      if (droppedOnHide) {
        onHideMascot();
        return;
      }
      onUpdatePosition(Math.round(locoRef.current.x), Math.round(locoRef.current.y));
      return;
    }

    // Gesture hierarchy: Single-tap (reminder), Double-tap (transform/fusion), Triple-tap (dizzy/angry)
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);

    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onMultiTapMascot();
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      const count = tapCountRef.current;
      tapCountRef.current = 0;
      if (count === 2) {
        onToggleTransform();
      } else if (count === 1) {
        if (!speech && Math.random() < 0.12) {
          onRunawayTrigger();
        } else {
          onTapMascot();
        }
      }
    }, 240);
  };

  const isNearRight = typeof window !== 'undefined' ? pos.x > window.innerWidth / 2 : false;
  const isNearTop = pos.y < 230;

  type PoseVariantKey =
    | 'idle-neutral'
    | 'drag'
    | 'tap-onepiece'
    | 'tap-jjk'
    | 'tap-asta'
    | 'tap-custom'
    | 'multi-onepiece'
    | 'multi-jjk'
    | 'multi-asta'
    | 'multi-custom'
    | 'runaway'
    | 'celebrate'
    | 'sig-onepiece'
    | 'sig-jjk'
    | 'sig-asta'
    | 'sig-custom';

  const resolvePoseVariant = (): PoseVariantKey => {
    if (isDraggingUI) return 'drag';
    if (
      animMode === 'sig-onepiece' ||
      animMode === 'sig-jjk' ||
      animMode === 'sig-asta' ||
      animMode === 'sig-custom'
    ) {
      return animMode;
    }
    if (animMode === 'celebrate') return 'celebrate';
    if (animMode === 'runaway') return 'runaway';
    if (animMode === 'dizzy' || animMode === 'angry') {
      if (pack.archetype === 'onepiece') return 'multi-onepiece';
      if (pack.archetype === 'jjk') return 'multi-jjk';
      if (pack.archetype === 'blackclover') return 'multi-asta';
      return 'multi-custom';
    }
    if (animMode === 'hop') {
      if (pack.archetype === 'onepiece') return 'tap-onepiece';
      if (pack.archetype === 'jjk') return 'tap-jjk';
      if (pack.archetype === 'blackclover') return 'tap-asta';
      return 'tap-custom';
    }
    return 'idle-neutral';
  };

  const resolvedPose = resolvePoseVariant();

  const avatarVariants = {
    'idle-neutral': {
      scale: 1,
      transition: { duration: 0.18 },
    },
    drag: {
      rotateZ: [-4, 4, -4],
      transition: { repeat: Infinity, duration: 0.4, ease: 'easeInOut' as const },
    },
    'tap-onepiece': {
      y: [0, -22, 3, -10, 0],
      rotateY: [0, -18, 18, 0],
      scale: [1, 1.1, 0.95, 1.04, 1],
      transition: { duration: 0.56, ease: 'easeOut' as const },
    },
    'tap-jjk': {
      y: [0, -10, -8, 0],
      rotateY: [0, 16, -10, 0],
      rotateZ: [0, -6, 4, 0],
      scale: [1, 1.07, 1.03, 1],
      transition: { duration: 0.54, ease: 'easeInOut' as const },
    },
    'tap-asta': {
      y: [0, -18, 2, -6, 0],
      x: [0, -4, 4, -3, 3, 0],
      rotateY: [0, -14, 14, 0],
      scale: [1, 1.12, 0.96, 1.06, 1],
      transition: { duration: 0.52, ease: 'easeOut' as const },
    },
    'tap-custom': {
      y: [0, -16, 2, 0],
      scale: [1, 1.08, 1],
      transition: { duration: 0.48, ease: 'easeOut' as const },
    },
    'multi-onepiece': {
      rotateY: [0, 360, 720],
      y: [0, -24, 0, -14, 0],
      scale: [1, 1.1, 0.94, 1],
      transition: { duration: 0.78, ease: 'easeInOut' as const },
    },
    'multi-jjk': {
      x: isNearRight ? [0, -24, -12, 0] : [0, 24, 12, 0],
      rotateY: isNearRight ? [0, -30, -12, 0] : [0, 30, 12, 0],
      scale: [1, 1.08, 1.02, 1],
      transition: { duration: 0.65, ease: 'easeOut' as const },
    },
    'multi-asta': {
      y: [0, -8, 12, 12, -14, 0],
      rotateZ: [0, -16, -72, -68, 8, 0],
      scale: [1, 1.06, 0.95, 0.95, 1.14, 1],
      transition: { duration: 0.85, ease: 'easeInOut' as const },
    },
    'multi-custom': {
      rotateY: [0, 360],
      transition: { duration: 0.65, ease: 'easeInOut' as const },
    },
    runaway: {
      rotateY: isNearRight ? [-35, 15, 0] : [35, -15, 0],
      y: [0, -16, 0],
      transition: { duration: 0.5, ease: 'easeOut' as const },
    },
    celebrate: {
      y: [0, -26, 0, -16, 0],
      rotateY: [0, -20, 20, 0],
      scale: [1, 1.14, 1, 1.08, 1],
      transition: { duration: 0.72, ease: 'easeOut' as const },
    },
    'sig-onepiece': {
      y: [0, -34, 6, -18, 0],
      rotateY: [0, 360],
      scaleY: [1, 1.36, 0.74, 1.18, 0.94, 1],
      scaleX: [1, 0.78, 1.26, 0.9, 1.05, 1],
      transition: { duration: 0.92, ease: 'easeOut' as const },
    },
    'sig-jjk': {
      y: [0, -16, -12, -18, 0],
      rotateY: [0, -22, 18, 0],
      scale: [1, 1.12, 1.06, 1.1, 1],
      transition: { duration: 1.0, ease: 'easeInOut' as const },
    },
    'sig-asta': {
      x: [0, -12, 16, -10, 8, 0],
      rotateY: [0, -26, 22, 0],
      rotateZ: [0, -12, 16, -6, 0],
      scale: [1, 1.18, 1.06, 1.12, 1],
      transition: { duration: 0.72, ease: 'easeOut' as const },
    },
    'sig-custom': {
      rotateY: [0, 360],
      scale: [1, 1.14, 1],
      transition: { duration: 0.7, ease: 'easeOut' as const },
    },
  };

  const expressionMarker = () => {
    if (animMode === 'angry') return pack.archetype === 'blackclover' ? '💥' : '💢';
    if (animMode === 'dizzy') return '💫';
    if (animMode === 'celebrate') return '⭐';
    if (animMode === 'runaway') return '⚡';
    if (animMode === 'sig-onepiece') return '☁️';
    if (animMode === 'sig-jjk') return '👹';
    if (animMode === 'sig-asta') return '⚔️';
    if (speech?.expression === 'smug') return '✨';
    if (speech?.expression === 'excited') return '⚡';
    return '💛';
  };

  const bubbleCatchphrase = () => {
    if (animMode === 'sig-onepiece') return 'Gear 5 ☁️';
    if (animMode === 'sig-jjk') return 'سوكونا 👹';
    if (animMode === 'sig-asta') return 'اندماج ليبي ⚔️';
    return identity.displayName;
  };

  const useCompactBubble = settings.quietNotifications && !expandedQuietBubble;
  const shadowScale = Math.max(0.52, 1 - (spatial3D.depthZ + Math.abs(spatial3D.bobY)) / 95);
  const shadowOpacity = isDraggingUI || isWalking ? 0.18 : 0.34;

  return (
    <>
      {/* Animated Drag-to-Hide Vortex Zone (Appears Only While Dragging) */}
      <AnimatePresence>
        {isDraggingUI && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: overTrashZone ? 1.12 : 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.85 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-8"
          >
            <div className="relative flex h-16 w-16 items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: overTrashZone ? 0.9 : 2.2, ease: 'linear' }}
                className={`absolute inset-0 rounded-full border-2 border-dashed ${
                  overTrashZone
                    ? 'border-rose-500 shadow-[0_0_18px_rgba(244,63,94,0.65)]'
                    : 'border-teal-600/70 dark:border-teal-400/70'
                }`}
              />
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-lg transition-colors ${
                  overTrashZone
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-slate-300 bg-white/95 text-slate-600 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-300'
                }`}
              >
                <Trash2 className="h-5 w-5" />
              </div>
            </div>
            <span className="rounded-xl bg-slate-900/85 px-3 py-1 text-xs font-medium text-white shadow-sm">
              اسحب إلى الدوامة للإخفاء المؤقت
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Free-Roaming 3D Space Container (Zero Background Box, 60fps Physics Position) */}
      <div
        className="fixed z-50 select-none overflow-visible"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          opacity: overTrashZone ? 0.5 : settings.opacity,
          touchAction: 'none',
          perspective: '780px',
        }}
      >
        {/* Sakuga Speed Lines, Footstep Ripples & Character Auras */}
        <SakugaVfxLayer
          archetype={pack.archetype}
          isTransformed={identity.isTransformed}
          isDashing={isDraggingUI || isWalking}
          isFlashStepping={isFlashStepping}
          animMode={animMode}
          animKey={animKey}
          footContacts={footContacts}
        />

        {/* Subtle Reaction Markers */}
        <AnimatePresence>
          {(showStars ||
            animMode === 'angry' ||
            animMode === 'dizzy' ||
            animMode === 'hop' ||
            animMode.startsWith('sig-')) && (
            <motion.div
              key={`fx-${animKey}`}
              initial={{ opacity: 0, y: 6, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: -28, scale: [0.6, 1.15, 1] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
              className="pointer-events-none absolute -top-5 left-1/2 flex -translate-x-1/2 items-center gap-1 text-sm"
            >
              {animMode === 'celebrate' ? (
                <>
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <Sparkles className="h-3.5 w-3.5 text-teal-500" />
                  <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-500" />
                </>
              ) : (
                <span className="font-bold drop-shadow-sm">{expressionMarker()}</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reminder-First Speech Bubble (Swipeable horizontally to cycle notes) */}
        <AnimatePresence>
          {speech && !isDraggingUI && (
            <motion.div
              key={`bubble-${animKey}-${useCompactBubble ? 'q' : 'f'}-${speech.text.slice(0, 10)}`}
              dir="rtl"
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onTouchStart={(e) => {
                const t = e.touches[0];
                bubbleSwipeRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                if (!bubbleSwipeRef.current) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - bubbleSwipeRef.current.x;
                const dy = t.clientY - bubbleSwipeRef.current.y;
                bubbleSwipeRef.current = null;
                if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                  e.stopPropagation();
                  onReadAnother();
                }
              }}
              className={`absolute shadow-lg ${identity.bubbleBg} ${identity.bubbleText} ${identity.bubbleBorder} ${
                useCompactBubble
                  ? 'w-60 max-w-[74vw] rounded-2xl border px-3 py-2.5'
                  : 'w-80 max-w-[84vw] rounded-3xl border-2 p-4 shadow-xl'
              }`}
              style={{
                ...(isNearRight
                  ? { right: `${effectiveWidth + 12}px` }
                  : { left: `${effectiveWidth + 12}px` }),
                ...(isNearTop ? { top: '0px' } : { bottom: '0px' }),
              }}
            >
              {useCompactBubble ? (
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedQuietBubble(true)}
                      className="text-right text-xs font-medium leading-relaxed hover:underline"
                      title="اضغط للتوسيع أو اسحب الفقاعة لتغيير الملاحظة"
                    >
                      {speech.text}
                    </button>
                    <button
                      type="button"
                      onClick={onDismissSpeech}
                      aria-label="إغلاق"
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full opacity-70 hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] opacity-85">
                    {(speech.linkedTaskId || speech.linkedNoteId) && (
                      <button
                        type="button"
                        onClick={() => onCompleteFromBubble(speech)}
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-300"
                      >
                        <Check className="h-3 w-3" />
                        <span>إنجاز</span>
                      </button>
                    )}
                    {speech.linkedTaskId && (
                      <button
                        type="button"
                        onClick={() => onPostponeFromBubble(speech)}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <Clock className="h-3 w-3" />
                        <span>تأجيل</span>
                      </button>
                    )}
                    {pack.transformedAvatarUrl && (
                      <button type="button" onClick={onToggleTransform} className="hover:underline">
                        {identity.isTransformed ? 'عادي' : pack.transformationLabel || 'تحوّل'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedQuietBubble(true)}
                      className="mr-auto hover:underline"
                    >
                      توسيع
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold"
                      style={{ color: identity.accentHex }}
                    >
                      {bubbleCatchphrase()} · {speech.sourceLabel}
                    </span>
                    <button
                      type="button"
                      onClick={onDismissSpeech}
                      aria-label="إغلاق فقاعة الحوار"
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-semibold leading-relaxed">{speech.text}</p>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-current/15 pt-3">
                    {(speech.linkedTaskId || speech.linkedNoteId) && (
                      <button
                        type="button"
                        onClick={() => onCompleteFromBubble(speech)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{speech.linkedTaskId ? 'إنجاز المهمة' : 'تمت المراجعة'}</span>
                      </button>
                    )}

                    {speech.linkedTaskId && (
                      <button
                        type="button"
                        onClick={() => onPostponeFromBubble(speech)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-current/20 px-2.5 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>تأجيل للفترة التالية</span>
                      </button>
                    )}

                    {pack.transformedAvatarUrl && (
                      <button
                        type="button"
                        onClick={onToggleTransform}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-current/20 px-2.5 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                      >
                        <Flame className="h-3.5 w-3.5" />
                        <span>
                          {identity.isTransformed
                            ? 'العودة للحالة العادية'
                            : pack.transformationLabel || 'تحوّل'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onReadAnother}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-current/20 px-3 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>ملاحظة أخرى</span>
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full 3D Locomotion Stage: Procedural Gait + Secondary Spring-Bone + Dynamic Ground Shadow */}
        <div
          className="group relative overflow-visible"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Dynamic Z-Depth Floor Shadow (shrinks & softens on high leaps) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 left-1/2 h-2.5 w-4/5 -translate-x-1/2 rounded-full bg-slate-950/60 blur-[3px]"
            style={{
              transform: `translateX(-50%) scale(${shadowScale})`,
              opacity: shadowOpacity,
            }}
          />

          {/* 3-Axis Spatial Locomotion & Squash/Stretch Wrapper (60fps procedural transform) */}
          <div
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '50% 100%',
              transform: `translate3d(0px, ${spatial3D.bobY}px, ${spatial3D.depthZ}px) rotateY(${spatial3D.yaw}deg) rotateX(${spatial3D.pitch}deg) rotateZ(${spatial3D.roll}deg) scale(${spatial3D.scaleX}, ${spatial3D.scaleY})`,
            }}
          >
            <motion.button
              key={`mascot-${pack.id}-${identity.isTransformed ? 'tr' : 'base'}-${animKey}`}
              type="button"
              variants={avatarVariants}
              animate={resolvedPose}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              aria-label={`الشخصية ${identity.displayName} — نقرة للتذكير، نقرتان للتحوّل، اسحب للتحريك 3D`}
              title="نقرة: تذكير · نقرتان: تحوّل/اندماج · 3 نقرات: رد فعل · اسحب بحرية للتحريك 3D"
              className="relative flex origin-bottom items-center justify-center overflow-visible bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              style={{
                width: `${effectiveWidth}px`,
                height: `${effectiveHeight}px`,
                transformStyle: 'preserve-3d',
              }}
            >
              {!imgError && identity.avatarUrl ? (
                <>
                  {/* Anime Flash-Step & Spring-Bone Afterimage Trail */}
                  {(isDraggingUI ||
                    isWalking ||
                    isFlashStepping ||
                    animMode === 'runaway' ||
                    animMode.startsWith('sig-')) && (
                    <TransparentSpriteImg
                      src={identity.avatarUrl}
                      alt=""
                      draggable={false}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain blur-[1px]"
                      style={{
                        opacity: isFlashStepping ? 0.45 : 0.28,
                        transform: `${facingLeft ? 'scaleX(-1)' : 'scaleX(1)'} translateX(${facingLeft ? '14px' : '-14px'}) rotate(${spatial3D.secondaryLagDeg * 0.45}deg)`,
                        filter: 'saturate(1.5) brightness(1.08)',
                      }}
                    />
                  )}
                  <TransparentSpriteImg
                    src={identity.avatarUrl}
                    alt={identity.displayName}
                    draggable={false}
                    onError={() => setImgError(true)}
                    className="pointer-events-none relative h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.32)]"
                    style={{
                      transformOrigin: '50% 92%',
                      transform: `${facingLeft ? 'scaleX(-1)' : 'scaleX(1)'} skewX(${clampAngle(spatial3D.secondaryLagDeg * 0.18, 6)}deg)`,
                    }}
                  />
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-slate-700 dark:text-slate-200">
                  <Sparkles className="h-5 w-5" />
                  <span className="text-[10px] font-bold">{identity.displayName}</span>
                </div>
              )}
            </motion.button>
          </div>

          <div className="absolute -bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            {pack.transformedAvatarUrl && (
              <button
                type="button"
                onClick={onToggleTransform}
                title={
                  identity.isTransformed
                    ? 'العودة للحالة العادية'
                    : pack.transformationLabel || 'تحوّل خاص'
                }
                aria-label="تبديل التحوّل أو الاندماج"
                className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-rose-600 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-400"
              >
                <Flame className="h-2.5 w-2.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onTriggerSignatureMove}
              title={pack.signatureMoveTitle}
              aria-label={pack.signatureMoveTitle}
              className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-amber-600 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-400"
            >
              <Zap className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              onClick={onToggleMinimize}
              title={settings.minimized ? 'الحجم المختار' : 'تصغير أكثر'}
              aria-label={settings.minimized ? 'تكبير الشخصية' : 'تصغير الشخصية'}
              className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {settings.minimized ? (
                <Maximize2 className="h-2.5 w-2.5" />
              ) : (
                <Minimize2 className="h-2.5 w-2.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onHideMascot}
              title="إخفاء مؤقت"
              aria-label="إخفاء مؤقت"
              className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <EyeOff className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
