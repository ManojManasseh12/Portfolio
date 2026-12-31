import { useEffect, useRef } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const TAU = Math.PI * 2;
const MAX_DPR = 1.5;
const HALO_COUNT = 700;
const SPHERE_COUNT_DESKTOP = 4200;
const SPHERE_COUNT_NARROW = 1500;
const PARAGRAPH_MIN_OPACITY = 0.24;
const PARAGRAPH_FEATHER = 26;
const PARAGRAPH_PAD_X = 12;
const PARAGRAPH_PAD_Y = 8;
const BOTTOM_FADE_PX = 120;
const NAVY = '#0b1220';

const CALLOUTS = [
  ['REACT.JS', -1, -1],
  ['GEN AI', 1, -1],
  ['FASTAPI', -1, 1],
  ['LANGGRAPH', 1, 1],
];

const createHalo = () =>
  Array.from({ length: HALO_COUNT }, () => ({
    a: Math.random() * TAU,
    r: 1.08 + Math.random() * Math.random() * 0.6,
    s: Math.random(),
    x: 0,
    y: 0,
  }));

const createBall = (count) =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    return {
      y,
      q: Math.sqrt(1 - y * y),
      a: i * 2.39996,
      s: Math.random(),
      u: Math.random() - 0.5,
      v: Math.random() - 0.5,
      ox: 0,
      oy: 0,
    };
  });

// Layout box relative to the hero section, ignoring CSS transforms (AOS,
// float, parallax) so the heading anchor stays put while the typewriter runs.
const getLayoutBox = (element, root) => {
  if (!element || !root) return null;
  let x = 0;
  let y = 0;
  let node = element;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  if (node !== root) return null;
  return {
    x,
    y,
    width: element.offsetWidth,
    height: element.offsetHeight,
  };
};

const smoothstep = (value) => value * value * (3 - 2 * value);

/**
 * Full-hero Canvas 2D effects matching hero-cursor-particles.html:
 * dot floor, shaded particle sphere behind the heading, portrait halo,
 * and drawing callout lines around the real portrait.
 * Decorative only; DOM text, buttons, and portrait stay above the canvas.
 */
const HeroEffects = ({
  ready = false,
  paused = false,
  headingRef,
  paragraphRef,
  photoRef,
}) => {
  const canvasRef = useRef(null);
  const pausedRef = useRef(paused);
  const controllerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    pausedRef.current = paused;
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (!ready) return undefined;

    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    let g = null;
    try {
      g = canvas.getContext('2d');
    } catch {
      g = null;
    }
    if (!g) return undefined;

    const root =
      canvas.closest('section') || canvas.offsetParent || canvas.parentElement;
    if (!root) return undefined;

    const halo = createHalo();
    const ballDesktop = createBall(SPHERE_COUNT_DESKTOP);
    const ballNarrow = createBall(SPHERE_COUNT_NARROW);

    let disposed = false;
    let raf = 0;
    let lastTimestamp = 0;
    let elapsed = 0;
    let pausedInternal = pausedRef.current;
    let lastWidth = 0;
    let lastHeight = 0;
    let mx = -999;
    let my = -999;
    let headingAnchor = { valid: false, x: 0, y: 0 };
    let paragraphBox = null;
    let stillFrameKey = '';

    const still = prefersReducedMotion;

    const updateLayout = () => {
      const headingBox = getLayoutBox(headingRef?.current, root);
      if (headingBox && headingBox.width > 0 && headingBox.height > 0) {
        headingAnchor = {
          valid: true,
          x: headingBox.x + headingBox.width * 0.5,
          y: headingBox.y + headingBox.height * 0.5,
        };
      } else {
        headingAnchor = { valid: false, x: 0, y: 0 };
      }

      const paragraph = getLayoutBox(paragraphRef?.current, root);
      if (
        paragraph &&
        paragraph.width > 0 &&
        paragraph.height > 0
      ) {
        paragraphBox = {
          left: paragraph.x - PARAGRAPH_PAD_X,
          top: paragraph.y - PARAGRAPH_PAD_Y,
          right: paragraph.x + paragraph.width + PARAGRAPH_PAD_X,
          bottom: paragraph.y + paragraph.height + PARAGRAPH_PAD_Y,
        };
      } else {
        paragraphBox = null;
      }
    };

    // Softly dim particles under the paragraph so the copy stays readable.
    const dimAt = (px, py) => {
      if (!paragraphBox) return 1;
      const { left, top, right, bottom } = paragraphBox;
      if (
        px < left - PARAGRAPH_FEATHER ||
        px > right + PARAGRAPH_FEATHER ||
        py < top - PARAGRAPH_FEATHER ||
        py > bottom + PARAGRAPH_FEATHER
      ) {
        return 1;
      }
      const dx = px < left ? left - px : px > right ? px - right : 0;
      const dy = py < top ? top - py : py > bottom ? py - bottom : 0;
      if (dx === 0 && dy === 0) return PARAGRAPH_MIN_OPACITY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance >= PARAGRAPH_FEATHER) return 1;
      return (
        PARAGRAPH_MIN_OPACITY +
        (1 - PARAGRAPH_MIN_OPACITY) * smoothstep(distance / PARAGRAPH_FEATHER)
      );
    };

    const getPhotoCircle = () => {
      const photo = photoRef?.current;
      if (!photo) return null;
      const rect = photo.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const canvasRect = canvas.getBoundingClientRect();
      const r = Math.min(rect.width, rect.height) * 0.5;
      if (r <= 0) return null;
      return {
        cx: rect.left + rect.width * 0.5 - canvasRect.left,
        cy: rect.top + rect.height * 0.5 - canvasRect.top,
        r,
      };
    };

    const render = (t) => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) return;

      const D = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      if (
        canvas.width !== Math.round(W * D) ||
        canvas.height !== Math.round(H * D)
      ) {
        canvas.width = Math.round(W * D);
        canvas.height = Math.round(H * D);
      }

      if (W !== lastWidth || H !== lastHeight) {
        lastWidth = W;
        lastHeight = H;
        updateLayout();
      }

      const photo = getPhotoCircle();

      g.setTransform(D, 0, 0, D, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#52dec5';
      g.strokeStyle = '#52dec5';

      // Dot floor
      for (let z = 0; z < 24; z += 1) {
        for (let x = -34; x <= 34; x += 1) {
          const q = 1 / (1 + (23 - z) * 0.1);
          const px = W * 0.5 + x * W * 0.034 * q;
          const by = H * 0.72 + H * 0.3 * q;
          const near = Math.max(
            0,
            1 - Math.hypot(px - mx, by - my) / 150
          );
          const h =
            (Math.sin(x * 0.3 + t * 1.3) + Math.cos(z * 0.4 + t)) * 8 +
            near * 34;
          g.globalAlpha = q * 0.55 * dimAt(px, by - h * q);
          g.fillRect(px, by - h * q, 2.4 * q, 2.4 * q);
        }
      }

      // Shaded particle sphere behind the heading
      {
        const narrow = W < 760;
        const sx = headingAnchor.valid
          ? headingAnchor.x
          : narrow
            ? W * 0.5
            : W * 0.27;
        const sy = headingAnchor.valid
          ? headingAnchor.y
          : narrow
            ? H * 0.24
            : H * 0.34;
        const rad = narrow ? W * 0.36 : Math.min(W * 0.18, H * 0.34);
        const wave = ((t % 8) / 8) * 4 - 2;
        const ball = narrow ? ballNarrow : ballDesktop;

        g.globalCompositeOperation = 'lighter';
        for (const p of ball) {
          const a = p.a + t * 0.22;
          const x = p.q * Math.cos(a);
          const z = p.q * Math.sin(a);
          const y = p.y;
          const band = Math.sin(y * 9 + x * 5 + z * 3 - t * 1.4);
          const lit = Math.max(0, -x * 0.5 - y * 0.6 + z * 0.62);
          const hit = Math.max(0, 1 - Math.abs(x + y * 0.4 - wave) * 2.6);
          const k =
            1 +
            band * 0.05 +
            Math.sin(t * 0.9) * 0.015 +
            hit * p.s * 0.55;
          const q = 3.4 / (3.4 - z);
          const px = sx + (x * k + p.u * hit * 0.6) * rad * q;
          const py = sy + (y * k + p.v * hit * 0.6) * rad * q;
          const dx = px + p.ox - mx;
          const dy = py + p.oy - my;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 110) {
            p.ox += (dx - dy) / d * (110 - d) * 0.06;
            p.oy += (dy + dx) / d * (110 - d) * 0.06;
          }
          p.ox *= 0.92;
          p.oy *= 0.92;
          g.globalAlpha =
            Math.min(
              0.85,
              (0.06 +
                lit * 0.6 +
                (band > 0.45 ? 0.22 : 0) +
                hit * 0.25) *
                (z < 0 ? 0.45 : 1)
            ) * dimAt(px + p.ox, py + p.oy);
          g.fillStyle =
            lit > 0.7 && p.s > 0.6
              ? '#eef8ff'
              : band > 0.45
                ? '#9fc4e8'
                : p.s > 0.8
                  ? '#52dec5'
                  : '#4f7398';
          const size = (0.7 + p.s * 1.6) * q;
          g.fillRect(px + p.ox, py + p.oy, size, size);
        }
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#52dec5';
        g.globalAlpha = 1;
      }

      const showHalo = W >= 768 && photo;

      g.globalCompositeOperation = 'lighter';

      // Portrait halo
      if (showHalo) {
        const { cx, cy, r } = photo;
        for (const p of halo) {
          const a = p.a + t * (0.05 + p.s * 0.08);
          const x = cx + Math.cos(a) * r * p.r;
          const y = cy + Math.sin(a) * r * p.r;
          const dx = x + p.x - mx;
          const dy = y + p.y - my;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 90) {
            p.x += (dx / d) * (90 - d) * 0.09;
            p.y += (dy / d) * (90 - d) * 0.09;
          }
          p.x *= 0.93;
          p.y *= 0.93;
          g.globalAlpha =
            (0.15 + p.s * p.s * 0.7) * dimAt(x + p.x, y + p.y);
          g.fillRect(x + p.x, y + p.y, 0.7 + p.s * 2, 0.7 + p.s * 2);
        }
      }

      g.fillStyle = '#52dec5';
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;

      // The real DOM portrait sits above this canvas; callouts follow its rect.
      g.fillStyle = '#52dec5';
      g.strokeStyle = '#52dec5';
      g.globalAlpha = 1;
      g.font = '12px ui-monospace,monospace';

      if (W >= 1024 && photo) {
        const { cx, cy, r } = photo;
        CALLOUTS.forEach(([label, dirX, dirY], i) => {
          const k = Math.max(0, Math.min(1, (t - 0.6 - i * 0.3) / 0.8));
          if (!k) return;
          const x1 = cx + dirX * r * 0.72;
          const y1 = cy + dirY * r * 0.7;
          const x2 = cx + dirX * r * 1.15;
          const y2 = cy + dirY * r * 1.12;
          const x3raw = x2 + dirX * Math.min(70, W * 0.07);
          const x3 = Math.max(8, Math.min(W - 8, x3raw));
          const a = Math.min(1, k * 2);
          const b = Math.max(0, k * 2 - 1);
          g.globalAlpha = 0.85;
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a);
          if (b) g.lineTo(x2 + (x3 - x2) * b, y2);
          g.stroke();
          g.fillRect(x1 - 2, y1 - 2, 4, 4);
          g.globalAlpha = b;
          g.textAlign = dirX < 0 ? 'left' : 'right';
          g.fillText(label, x3, y2 - 7);
        });
      }

      // Fade the bottom edge into the next section's navy so the dot floor
      // settles into the page instead of being cut off at the section seam.
      const fadeStart = Math.max(0, H - BOTTOM_FADE_PX);
      const fadeHeight = H - fadeStart;
      if (fadeHeight > 0) {
        const fade = g.createLinearGradient(0, fadeStart, 0, H);
        fade.addColorStop(0, 'rgba(11, 18, 32, 0)');
        fade.addColorStop(1, NAVY);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        g.fillStyle = fade;
        g.fillRect(0, fadeStart, W, fadeHeight);
      }

      g.globalAlpha = 1;
    };

    const handlePointerMove = (event) => {
      if (disposed || pausedInternal) return;
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      mx = event.clientX - rect.left;
      my = event.clientY - rect.top;
    };

    const tick = (now) => {
      raf = 0;
      if (disposed || pausedInternal) return;
      if (!lastTimestamp) lastTimestamp = now;
      const dt = Math.min(Math.max(0, (now - lastTimestamp) / 1000), 0.1);
      lastTimestamp = now;
      elapsed += dt;
      render(elapsed);
      if (!disposed && !pausedInternal) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (disposed || pausedInternal || raf) return;
      if (still) {
        render(5);
        return;
      }
      lastTimestamp = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      lastTimestamp = 0;
    };

    const setPaused = (next) => {
      if (disposed) return;
      if (next) {
        pausedInternal = true;
        stop();
      } else if (pausedInternal) {
        pausedInternal = false;
        lastTimestamp = 0;
        start();
      }
    };

    const getStillFrameKey = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      const D = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const headingKey = headingAnchor.valid
        ? `${headingAnchor.x.toFixed(2)},${headingAnchor.y.toFixed(2)}`
        : 'none';
      const paragraphKey = paragraphBox
        ? `${paragraphBox.left.toFixed(2)},${paragraphBox.top.toFixed(2)},${paragraphBox.right.toFixed(2)},${paragraphBox.bottom.toFixed(2)}`
        : 'none';
      return `${W}|${H}|${D}|${headingKey}|${paragraphKey}`;
    };

    const renderStill = () => {
      const key = getStillFrameKey();
      if (key === stillFrameKey) return;
      stillFrameKey = key;
      render(5);
    };

    const handleLayoutChange = () => {
      if (disposed) return;
      updateLayout();
      if (still) renderStill();
    };

    const handleFontsReady = () => {
      if (disposed) return;
      updateLayout();
      if (still) renderStill();
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleLayoutChange);
      resizeObserver.observe(root);
    }
    window.addEventListener('resize', handleLayoutChange);
    if (!still) {
      window.addEventListener('pointermove', handlePointerMove, {
        passive: true,
      });
    }

    updateLayout();
    controllerRef.current = { setPaused };

    if (still) {
      renderStill();
    } else {
      render(0);
      if (!pausedInternal) start();
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(handleFontsReady).catch(() => {});
    }

    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleLayoutChange);
      window.removeEventListener('pointermove', handlePointerMove);
      controllerRef.current = null;
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [ready, prefersReducedMotion, headingRef, paragraphRef, photoRef]);

  return (
    <canvas
      ref={canvasRef}
      data-hero-effects=""
      aria-hidden="true"
      className="hero-effects pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
};

export default HeroEffects;
