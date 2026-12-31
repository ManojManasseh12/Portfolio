import { useEffect, useRef } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import {
  PARTICLE_COUNT,
  getProjectShape,
  getShapeName,
} from './particleShapes';

const DPR_CAP = 1.5;
const GATHER_MS = 1600;
const ENTER_THRESHOLD = 0.35;
const START_ROTATION = -0.38;
const STILL_ROTATION = -0.26;
const ROTATION_SPEED = 0.24;
const FOCAL_LENGTH = 4.2;
const SHAPE_SCALE = 0.36;
const DEPTH_RANGE = 1.22;
const TAU = Math.PI * 2;

const COLOR_LEVELS = 16;
const TEAL = [82, 222, 197];
const LIGHT = [218, 249, 242];

const makePalette = ([r, g, b]) => {
  const palette = new Array(COLOR_LEVELS);
  for (let i = 0; i < COLOR_LEVELS; i += 1) {
    const alpha = (0.24 + (i / (COLOR_LEVELS - 1)) * 0.76).toFixed(3);
    palette[i] = `rgba(${r},${g},${b},${alpha})`;
  }
  return palette;
};

const PALETTE = makePalette(TEAL).concat(makePalette(LIGHT));
const TOTAL_BUCKETS = COLOR_LEVELS * 2;

const clamp01 = (value) => (value <= 0 ? 0 : value >= 1 ? 1 : value);

/**
 * Canvas 2D particle sculpture for a project card.
 * One rAF loop while the card is at least 35% visible; stops and replays the
 * gather whenever the card leaves and returns. Reduced motion draws one still.
 */
const ProjectSculpture = ({ projectId, size = 220 }) => {
  const canvasRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const shapeName = getShapeName(projectId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    const shape = getProjectShape(projectId);
    const { target, scatter, loosen, delay, light } = shape;

    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    const pixelSize = Math.max(1, Math.round(size * dpr));
    canvas.width = pixelSize;
    canvas.height = pixelSize;

    const width = pixelSize;
    const height = pixelSize;
    const centerX = width * 0.5;
    const centerY = height * 0.5;
    const unit = size * SHAPE_SCALE * dpr;
    const cssPixel = dpr;
    const count = PARTICLE_COUNT;

    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    // Preallocated scratch buffers keep the frame loop allocation-free.
    const projectedX = new Float32Array(count);
    const projectedY = new Float32Array(count);
    const dotSize = new Float32Array(count);
    const nextInBucket = new Int16Array(count);
    const bucketHeads = new Int16Array(TOTAL_BUCKETS);

    // Project + bucket particles, then draw each colour/brightness bucket with
    // one fillStyle change so Software Canvas never re-parses 1500 rgba strings.
    const renderFrame = (progress, rotY, loosenAmount) => {
      bucketHeads.fill(-1);
      const cos = Math.cos(rotY);
      const sin = Math.sin(rotY);
      const gathered = progress >= 1;

      for (let i = 0; i < count; i += 1) {
        const offset = i * 3;

        let eased = 1;
        if (!gathered) {
          const local = clamp01((progress - delay[i]) * 2);
          eased = local * local * (3 - 2 * local);
        }

        const sx = scatter[offset];
        const sy = scatter[offset + 1];
        const sz = scatter[offset + 2];
        const tx = target[offset];
        const ty = target[offset + 1];
        const tz = target[offset + 2];

        const x = sx + (tx - sx) * eased + loosen[offset] * loosenAmount;
        const y = sy + (ty - sy) * eased + loosen[offset + 1] * loosenAmount;
        const z = sz + (tz - sz) * eased + loosen[offset + 2] * loosenAmount;

        const rx = x * cos + z * sin;
        const rz = z * cos - x * sin;
        const perspective = FOCAL_LENGTH / (FOCAL_LENGTH - rz);
        projectedX[i] = centerX + rx * perspective * unit;
        projectedY[i] = centerY - y * perspective * unit;

        const depth = clamp01((rz + DEPTH_RANGE) / (DEPTH_RANGE * 2));
        dotSize[i] = (0.8 + depth * 1.2) * cssPixel;
        const brightness = (0.4 + depth * 0.6) * (0.6 + eased * 0.4);
        let level = Math.round(brightness * (COLOR_LEVELS - 1));
        if (level < 0) level = 0;
        else if (level > COLOR_LEVELS - 1) level = COLOR_LEVELS - 1;

        const bucket = light[i] * COLOR_LEVELS + level;
        nextInBucket[i] = bucketHeads[bucket];
        bucketHeads[bucket] = i;
      }

      ctx.clearRect(0, 0, width, height);
      for (let bucket = 0; bucket < TOTAL_BUCKETS; bucket += 1) {
        let index = bucketHeads[bucket];
        if (index < 0) continue;
        ctx.fillStyle = PALETTE[bucket];
        while (index >= 0) {
          const dot = dotSize[index];
          const half = dot * 0.5;
          ctx.fillRect(projectedX[index] - half, projectedY[index] - half, dot, dot);
          index = nextInBucket[index];
        }
      }
    };

    if (prefersReducedMotion) {
      renderFrame(1, STILL_ROTATION, 0);
      return undefined;
    }

    let frameId = null;
    let active = false;
    let hovered = false;
    let gatherElapsed = 0;
    let rotY = START_ROTATION;
    let loosenAmount = 0;
    let loosenVelocity = 0;
    let lastTime = 0;
    let disposed = false;

    const card = canvas.closest('[data-project-card]') || canvas.parentElement;

    const stopLoop = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      lastTime = 0;
    };

    const frame = (now) => {
      frameId = null;
      if (disposed) return;

      if (lastTime === 0) lastTime = now;
      const elapsedMs = Math.min(Math.max(0, now - lastTime), 50);
      lastTime = now;
      const dt = elapsedMs / 1000;

      if (gatherElapsed < GATHER_MS) {
        gatherElapsed = Math.min(GATHER_MS, gatherElapsed + elapsedMs);
      }
      const progress = gatherElapsed / GATHER_MS;
      rotY += ROTATION_SPEED * dt;
      if (rotY > TAU) rotY -= TAU;

      // Springy loosen so hover opens the form slightly and settles again.
      const targetLoosen = hovered ? 1 : 0;
      const stiffness = 150;
      const damping = 13.5;
      let remaining = dt;
      while (remaining > 0) {
        const step = remaining > 1 / 60 ? 1 / 60 : remaining;
        const accel =
          (targetLoosen - loosenAmount) * stiffness - loosenVelocity * damping;
        loosenVelocity += accel * step;
        loosenAmount += loosenVelocity * step;
        remaining -= step;
      }
      if (
        Math.abs(targetLoosen - loosenAmount) < 0.0005 &&
        Math.abs(loosenVelocity) < 0.0005
      ) {
        loosenAmount = targetLoosen;
        loosenVelocity = 0;
      }

      renderFrame(progress, rotY, loosenAmount);

      if (active && !document.hidden && !disposed) {
        frameId = window.requestAnimationFrame(frame);
      }
    };

    const startLoop = () => {
      if (disposed || !active || document.hidden || frameId !== null) return;
      lastTime = 0;
      frameId = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (active) {
        startLoop();
      }
    };

    const handleIntersection = (entries) => {
      if (disposed) return;
      const entry = entries[entries.length - 1];
      const visible =
        !!entry &&
        entry.isIntersecting &&
        entry.intersectionRatio >= ENTER_THRESHOLD - 0.001;

      if (visible) {
        if (!active) {
          active = true;
          gatherElapsed = 0;
          rotY = START_ROTATION;
          loosenAmount = 0;
          loosenVelocity = 0;
          startLoop();
        }
      } else if (active) {
        active = false;
        stopLoop();
        loosenAmount = 0;
        loosenVelocity = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const handlePointerEnter = (event) => {
      if (event.pointerType === 'touch') return;
      hovered = true;
    };

    const handlePointerLeave = () => {
      hovered = false;
    };

    if (card) {
      card.addEventListener('pointerenter', handlePointerEnter, { passive: true });
      card.addEventListener('pointerleave', handlePointerLeave, { passive: true });
      card.addEventListener('pointercancel', handlePointerLeave, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibility);

    let observer = null;
    if (typeof IntersectionObserver === 'undefined') {
      active = true;
      startLoop();
    } else {
      observer = new IntersectionObserver(handleIntersection, {
        threshold: [ENTER_THRESHOLD],
      });
      observer.observe(card || canvas);
    }

    return () => {
      disposed = true;
      stopLoop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (card) {
        card.removeEventListener('pointerenter', handlePointerEnter);
        card.removeEventListener('pointerleave', handlePointerLeave);
        card.removeEventListener('pointercancel', handlePointerLeave);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [projectId, size, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-project-sculpture={projectId}
      data-shape={shapeName}
      data-particle-count={PARTICLE_COUNT}
      className="block shrink-0 pointer-events-none select-none"
      style={{ width: size, height: size, pointerEvents: 'none' }}
    />
  );
};

export default ProjectSculpture;
