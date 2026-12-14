import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FootContactKind } from '../utils/locomotionPhysics';

export interface FootContactParticle {
  id: number;
  kind: FootContactKind;
  offsetX: number;
}

interface SakugaVfxLayerProps {
  archetype: 'onepiece' | 'jjk' | 'blackclover' | 'custom';
  isTransformed: boolean;
  isDashing: boolean;
  isFlashStepping: boolean;
  animMode: string;
  animKey: number;
  footContacts: FootContactParticle[];
}

const SPEED_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export const SakugaVfxLayer: React.FC<SakugaVfxLayerProps> = ({
  archetype,
  isTransformed,
  isDashing,
  isFlashStepping,
  animMode,
  animKey,
  footContacts,
}) => {
  const isSignatureBurst = animMode.startsWith('sig-') || animMode === 'runaway';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {/* Ambient Transformed Aura Ring (Zero Background Box) */}
      {isTransformed && (
        <motion.svg
          viewBox="0 0 120 120"
          animate={{ rotate: archetype === 'onepiece' ? 360 : -360, scale: [0.96, 1.06, 0.96] }}
          transition={{
            rotate: { repeat: Infinity, duration: archetype === 'onepiece' ? 7 : 5, ease: 'linear' },
            scale: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
          }}
          className="absolute -inset-5 h-[calc(100%+40px)] w-[calc(100%+40px)] opacity-80"
        >
          {archetype === 'onepiece' && (
            <>
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="2.5"
                strokeDasharray="10 7 4 7"
              />
              <path
                d="M16 58 Q20 44 34 44 Q42 36 56 40 Q68 32 82 40 Q96 42 102 56"
                fill="none"
                stroke="#C4B5FD"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          )}
          {archetype === 'jjk' && (
            <>
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="#E11D48"
                strokeWidth="2"
                strokeDasharray="14 6 3 6"
              />
              <path d="M26 26 L94 94 M94 26 L26 94" stroke="#FB7185" strokeWidth="1.6" opacity="0.65" />
            </>
          )}
          {archetype === 'blackclover' && (
            <>
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="#DC2626"
                strokeWidth="2.4"
                strokeDasharray="16 5 6 5"
              />
              <path
                d="M18 88 Q56 18 102 22"
                fill="none"
                stroke="#18181B"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          )}
        </motion.svg>
      )}

      {/* Grounded Footstep Contact Ripples / Cartoon Dust Puffs / Anti-Magic Sparks */}
      <AnimatePresence>
        {footContacts.map((fx) => {
          if (fx.kind === 'cursed-ripple') {
            return (
              <motion.svg
                key={fx.id}
                viewBox="0 0 60 24"
                initial={{ opacity: 0.9, scale: 0.45 }}
                animate={{ opacity: 0, scale: 1.55 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: 'easeOut' }}
                className="absolute -bottom-2 left-1/2 h-5 w-14 -translate-x-1/2"
                style={{ marginLeft: `${fx.offsetX}px` }}
              >
                <ellipse
                  cx="30"
                  cy="12"
                  rx="24"
                  ry="8"
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="30"
                  cy="12"
                  rx="13"
                  ry="4"
                  fill="none"
                  stroke="#1E1B4B"
                  strokeWidth="1.6"
                />
              </motion.svg>
            );
          }

          if (fx.kind === 'antimagic-spark') {
            return (
              <motion.svg
                key={fx.id}
                viewBox="0 0 48 24"
                initial={{ opacity: 0.95, scale: 0.5, y: 0 }}
                animate={{ opacity: 0, scale: 1.35, y: -6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.36, ease: 'easeOut' }}
                className="absolute -bottom-1 left-1/2 h-5 w-12 -translate-x-1/2"
                style={{ marginLeft: `${fx.offsetX}px` }}
              >
                <path d="M6 16 L22 6 L18 14 L40 10 L26 20" fill="none" stroke="#DC2626" strokeWidth="2.2" />
              </motion.svg>
            );
          }

          if (fx.kind === 'rubber-puff') {
            return (
              <motion.svg
                key={fx.id}
                viewBox="0 0 56 26"
                initial={{ opacity: 0.92, scale: 0.5, y: 2 }}
                animate={{ opacity: 0, scale: 1.45, y: -4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="absolute -bottom-1.5 left-1/2 h-6 w-14 -translate-x-1/2"
                style={{ marginLeft: `${fx.offsetX}px` }}
              >
                <path
                  d="M10 18 Q12 8 22 10 Q28 4 36 10 Q46 8 46 18 Z"
                  fill="#F8FAFC"
                  stroke="#A78BFA"
                  strokeWidth="1.6"
                />
              </motion.svg>
            );
          }

          return (
            <motion.svg
              key={fx.id}
              viewBox="0 0 44 20"
              initial={{ opacity: 0.72, scale: 0.4 }}
              animate={{ opacity: 0, scale: 1.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="absolute -bottom-1 left-1/2 h-4 w-10 -translate-x-1/2"
              style={{ marginLeft: `${fx.offsetX}px` }}
            >
              <circle cx="14" cy="12" r="5" fill="#CBD5E1" opacity="0.6" />
              <circle cx="28" cy="12" r="4" fill="#94A3B8" opacity="0.5" />
            </motion.svg>
          );
        })}
      </AnimatePresence>

      {/* Sakuga Impact Burst + Radial Anime Speed Lines on Transform / Flash-Step / Dash */}
      <AnimatePresence>
        {(isSignatureBurst || isDashing || isFlashStepping) && (
          <motion.svg
            key={`sakuga-speed-${animKey}-${isFlashStepping ? 'flash' : isDashing ? 'dash' : 'burst'}`}
            viewBox="0 0 140 140"
            initial={{ opacity: 0.95, scale: 0.65 }}
            animate={{ opacity: 0, scale: isSignatureBurst || isFlashStepping ? 1.85 : 1.38 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: isFlashStepping ? 0.38 : isSignatureBurst ? 0.82 : 0.55,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute -inset-8 h-[calc(100%+64px)] w-[calc(100%+64px)]"
          >
            {SPEED_ANGLES.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 70 + Math.cos(rad) * 30;
              const y1 = 70 + Math.sin(rad) * 30;
              const x2 = 70 + Math.cos(rad) * 66;
              const y2 = 70 + Math.sin(rad) * 66;
              const strokeColor =
                archetype === 'onepiece'
                  ? '#8B5CF6'
                  : archetype === 'jjk'
                  ? '#E11D48'
                  : archetype === 'blackclover'
                  ? '#DC2626'
                  : '#0F766E';
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={strokeColor}
                  strokeWidth={deg % 60 === 0 ? '2.6' : '1.4'}
                  strokeLinecap="round"
                />
              );
            })}
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Anime Transformation Impact Slash / Flash */}
      <AnimatePresence>
        {animMode === 'sig-jjk' && (
          <motion.svg
            key={`sukuna-slash-${animKey}`}
            viewBox="0 0 120 120"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 0], scale: [0.6, 1.45, 1.7] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.72, ease: 'easeOut' }}
            className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
          >
            <path d="M12 36 L108 82" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
            <path d="M22 86 L98 28" stroke="#FFF1F2" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="60" cy="60" r="42" fill="none" stroke="#1E1B4B" strokeWidth="2" />
          </motion.svg>
        )}

        {animMode === 'sig-onepiece' && (
          <motion.svg
            key={`gear5-burst-${animKey}`}
            viewBox="0 0 120 120"
            initial={{ opacity: 0.95, scale: 0.45 }}
            animate={{ opacity: [0.95, 0.85, 0], scale: [0.45, 1.5, 1.9] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
          >
            <circle cx="60" cy="60" r="46" fill="none" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="60" cy="60" r="34" fill="none" stroke="#A78BFA" strokeWidth="2.5" strokeDasharray="8 6" />
          </motion.svg>
        )}

        {animMode === 'sig-asta' && (
          <motion.svg
            key={`asta-slash-${animKey}`}
            viewBox="0 0 120 120"
            initial={{ opacity: 0, scale: 0.5, rotate: -25 }}
            animate={{ opacity: [0, 1, 0], scale: [0.55, 1.45, 1.75], rotate: 16 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
          >
            <path d="M14 96 Q58 18 106 20 Q62 44 14 96 Z" fill="#DC2626" stroke="#09090B" strokeWidth="2.5" />
            <path d="M24 22 Q72 62 104 98" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" />
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
};
