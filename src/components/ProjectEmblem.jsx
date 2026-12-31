import { getShapeName } from './particleShapes';

// Lightweight static SVG emblems for the mobile project cards. They echo each
// project's desktop particle sculpture without a canvas or animation loop.

const SHAPE_NAMES = [
  'sphere',
  'linkedRings',
  'funnel',
  'stackedLayers',
  'eye',
  'globeOrbit',
  'shield',
];

const buildDots = (seed) => {
  let state = seed >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  return Array.from({ length: 11 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = 17 + random() * 11;
    return {
      x: 32 + Math.cos(angle) * radius,
      y: 32 + Math.sin(angle) * radius,
      r: 0.8 + random() * 1.05,
      light: random() > 0.8,
    };
  });
};

const DOT_FIELDS = Object.fromEntries(
  SHAPE_NAMES.map((name, index) => [name, buildDots(9176 + index * 7919)]),
);

const lineProps = {
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const ShapeArt = ({ shape }) => {
  switch (shape) {
    case 'linkedRings':
      return (
        <>
          <circle cx="25" cy="32" r="13" strokeOpacity="0.45" strokeWidth="1.3" {...lineProps} />
          <circle cx="39" cy="32" r="13" strokeOpacity="0.45" strokeWidth="1.3" {...lineProps} />
          <circle cx="25" cy="32" r="2.2" fill="currentColor" />
          <circle cx="39" cy="32" r="2.2" fill="currentColor" />
        </>
      );
    case 'funnel':
      return (
        <>
          <path d="M17 17 H47 L38 35 H26 Z" strokeOpacity="0.5" strokeWidth="1.3" {...lineProps} />
          <path d="M26 35 L22 47 H42 L38 35" strokeOpacity="0.4" strokeWidth="1.3" {...lineProps} />
          <path d="M23 28 H41" strokeOpacity="0.3" strokeWidth="1" {...lineProps} />
          <circle cx="32" cy="41" r="2" fill="currentColor" />
        </>
      );
    case 'stackedLayers':
      return (
        <>
          {[24, 32, 40].map((y) => (
            <path
              key={y}
              d={`M32 ${y - 8} L50 ${y} L32 ${y + 8} L14 ${y} Z`}
              strokeOpacity="0.4"
              strokeWidth="1.2"
              {...lineProps}
            />
          ))}
          <circle cx="32" cy="32" r="2.2" fill="currentColor" />
        </>
      );
    case 'eye':
      return (
        <>
          <path d="M8 32 Q32 12 56 32 Q32 52 8 32 Z" strokeOpacity="0.5" strokeWidth="1.3" {...lineProps} />
          <circle cx="32" cy="32" r="9" strokeOpacity="0.45" strokeWidth="1.2" {...lineProps} />
          <circle cx="32" cy="32" r="3.4" fill="currentColor" />
          <circle cx="29.5" cy="29.5" r="1.1" fill="currentColor" className="text-brand-100" />
        </>
      );
    case 'globeOrbit':
      return (
        <>
          <circle cx="32" cy="32" r="16" strokeOpacity="0.45" strokeWidth="1.2" {...lineProps} />
          <ellipse cx="32" cy="32" rx="7" ry="16" strokeOpacity="0.3" strokeWidth="1" {...lineProps} />
          <path d="M16 32 H48 M20 22 H44 M20 42 H44" strokeOpacity="0.25" strokeWidth="1" {...lineProps} />
          <ellipse
            cx="32"
            cy="32"
            rx="26"
            ry="9"
            transform="rotate(-22 32 32)"
            strokeOpacity="0.35"
            strokeWidth="1"
            {...lineProps}
          />
          <circle cx="52" cy="21" r="2" fill="currentColor" />
        </>
      );
    case 'shield':
      return (
        <>
          <path
            d="M32 9 L51 17 V33 C51 44 43 51 32 55 C21 51 13 44 13 33 V17 Z"
            strokeOpacity="0.5"
            strokeWidth="1.3"
            {...lineProps}
          />
          <path d="M24 32 L30 38 L41 26" strokeOpacity="0.55" strokeWidth="1.4" {...lineProps} />
          <circle cx="32" cy="47" r="1.8" fill="currentColor" />
        </>
      );
    default:
      return (
        <>
          <circle cx="32" cy="32" r="19" strokeOpacity="0.4" strokeWidth="1.2" {...lineProps} />
          <ellipse cx="32" cy="32" rx="19" ry="7" strokeOpacity="0.25" strokeWidth="1" {...lineProps} />
          <ellipse cx="32" cy="32" rx="8" ry="19" strokeOpacity="0.25" strokeWidth="1" {...lineProps} />
          <circle cx="32" cy="32" r="2.2" fill="currentColor" />
        </>
      );
  }
};

const ProjectEmblem = ({ projectId, className = '' }) => {
  const shape = getShapeName(projectId);
  const dots = DOT_FIELDS[shape] || DOT_FIELDS.sphere;

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center justify-center overflow-hidden rounded-xl border border-brand/25 bg-[radial-gradient(circle_at_50%_35%,rgba(82,222,197,0.18),rgba(11,18,32,0.92)_72%)] text-brand shadow-[0_6px_18px_rgba(0,0,0,0.35)] ${className}`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
        <ShapeArt shape={shape} />
        {dots.map((dot, index) => (
          <circle
            key={index}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill="currentColor"
            fillOpacity={dot.light ? 0.9 : 0.45}
            className={dot.light ? 'text-brand-100' : undefined}
          />
        ))}
      </svg>
    </span>
  );
};

export default ProjectEmblem;
