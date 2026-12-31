// Deterministic 3D particle target shapes used by ProjectSculpture.
// Every shape returns exactly PARTICLE_COUNT points roughly normalised to a
// unit sphere, plus a scatter cloud, per-particle gather delays, hover offsets
// and a 10% light-colour mask.

export const PARTICLE_COUNT = 1500;

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const SHAPE_BY_PROJECT = {
  cuewise: 'sphere',
  'api-fix': 'linkedRings',
  glfunnel: 'funnel',
  'vidhaigal-school-erp': 'stackedLayers',
  'driver-drowsiness-detection': 'eye',
  'airlines-reservation': 'globeOrbit',
  'ml-transaction-alert': 'shield',
};

const hashString = (value) => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const makeRng = (seed) => {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const setPoint = (out, index, x, y, z) => {
  const offset = index * 3;
  out[offset] = x;
  out[offset + 1] = y;
  out[offset + 2] = z;
};

/* ------------------------------ shape generators ------------------------- */

const sphere = (out, rng, count) => {
  for (let i = 0; i < count; i += 1) {
    const y = 1 - ((i + 0.5) * 2) / count;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = i * GOLDEN_ANGLE;
    let radius = 0.95 + rng() * 0.05;
    if (i % 6 === 0) radius = 0.56 + rng() * 0.26;
    setPoint(
      out,
      i,
      Math.cos(angle) * ring * radius,
      y * radius,
      Math.sin(angle) * ring * radius,
    );
  }
};

const linkedRings = (out, rng, count) => {
  const major = 0.6;
  const tube = 0.12;
  const half = Math.floor(count / 2);

  const addRing = (start, amount, offsetX, tiltY, tiltX) => {
    const cy = Math.cos(tiltY);
    const sy = Math.sin(tiltY);
    const cx = Math.cos(tiltX);
    const sx = Math.sin(tiltX);

    for (let i = 0; i < amount; i += 1) {
      const u = rng() * TAU;
      const v = rng() * TAU;
      const ringRadius = major + Math.cos(v) * tube;
      const px = Math.cos(u) * ringRadius;
      const py = Math.sin(u) * ringRadius;
      const pz = Math.sin(v) * tube;

      // Tilt around Y, then X so the two rings weave through each other.
      const x1 = px * cy + pz * sy;
      const z1 = -px * sy + pz * cy;
      const y2 = py * cx - z1 * sx;
      const z2 = py * sx + z1 * cx;

      setPoint(out, start + i, x1 + offsetX, y2, z2);
    }
  };

  addRing(0, half, -0.33, -0.28, 0.08);
  addRing(half, count - half, 0.33, 1.08, 0.55);
};

const funnel = (out, rng, count) => {
  const rimCount = Math.floor(count * 0.24);
  const lipCount = Math.floor(count * 0.09);

  for (let i = 0; i < count; i += 1) {
    const angle = rng() * TAU;
    if (i < rimCount) {
      const radius = 0.82 + (rng() - 0.5) * 0.055;
      setPoint(
        out,
        i,
        Math.cos(angle) * radius,
        0.74 + (rng() - 0.5) * 0.04,
        Math.sin(angle) * radius,
      );
    } else if (i < rimCount + lipCount) {
      const radius = 0.63 + (rng() - 0.5) * 0.045;
      setPoint(
        out,
        i,
        Math.cos(angle) * radius,
        0.66 + (rng() - 0.5) * 0.04,
        Math.sin(angle) * radius,
      );
    } else {
      const t = rng();
      let radius;
      let y;
      if (t < 0.8) {
        const u = t / 0.8;
        radius = 0.8 * Math.pow(1 - u, 1.28) + 0.145;
        y = 0.72 - 1.02 * u;
      } else {
        const u = (t - 0.8) / 0.2;
        radius = 0.145 + (rng() - 0.5) * 0.025;
        y = -0.3 - 0.55 * u;
      }
      const wobble = 1 + (rng() - 0.5) * 0.035;
      setPoint(
        out,
        i,
        Math.cos(angle) * radius * wobble,
        y,
        Math.sin(angle) * radius * wobble,
      );
    }
  }
};

const stackedLayers = (out, rng, count) => {
  const layers = 4;
  const perLayer = count / layers;
  const halfSize = 0.64;
  const tilt = 0.55;
  const sinTilt = Math.sin(tilt);
  const cosTilt = Math.cos(tilt);
  const layerY = [0.55, 0.183, -0.183, -0.55];
  const exponent = 3.6;

  for (let layer = 0; layer < layers; layer += 1) {
    const start = Math.round(layer * perLayer);
    const end = Math.round((layer + 1) * perLayer);
    for (let i = start; i < end; i += 1) {
      const angle = rng() * TAU;
      const ca = Math.abs(Math.cos(angle));
      const sa = Math.abs(Math.sin(angle));
      const edge = halfSize / Math.pow(Math.pow(ca, exponent) + Math.pow(sa, exponent), 1 / exponent);
      const onEdge = rng() < 0.72;
      const radius = onEdge
        ? edge * (0.94 + rng() * 0.08)
        : edge * Math.sqrt(rng()) * 0.92;
      const px = Math.cos(angle) * radius;
      const pz = Math.sin(angle) * radius;
      // Flatten the rounded square into a diamond plate, keeping the stack
      // vertical, then the component spins the whole form around Y.
      setPoint(
        out,
        i,
        px,
        layerY[layer] - pz * sinTilt,
        pz * cosTilt,
      );
    }
  }
};

const eye = (out, rng, count) => {
  const outlineCount = Math.floor(count * 0.27);
  const scleraCount = Math.floor(count * 0.08);
  const irisCount = Math.floor(count * 0.43);
  const pupilCount = count - outlineCount - scleraCount - irisCount;
  let index = 0;

  // Gentle eyeball curvature keeps the eye readable as it turns around Y.
  const domeZ = (x, y) => {
    const nx = x / 0.98;
    const ny = y / 0.46;
    const d = 1 - nx * nx - ny * ny;
    return d > 0 ? 0.46 * Math.pow(d, 0.75) : 0;
  };

  // Almond-shaped eye outline, slightly pinched at the corners.
  for (let i = 0; i < outlineCount; i += 1) {
    const t = (i / outlineCount) * TAU + (rng() - 0.5) * 0.01;
    const sin = Math.sin(t);
    const x = Math.cos(t) * 0.96;
    const y = Math.sign(sin) * Math.pow(Math.abs(sin), 1.32) * 0.43;
    setPoint(out, index, x, y, domeZ(x, y) + (rng() - 0.5) * 0.01);
    index += 1;
  }

  // Sparse sclera fill.
  for (let i = 0; i < scleraCount; i += 1) {
    const x = (rng() * 2 - 1) * 0.88;
    const edge = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 0.96, 2)), 0.7) * 0.4;
    const y = (rng() * 2 - 1) * edge;
    if (x * x + y * y > 0.13 * 0.13) {
      setPoint(out, index, x, y, domeZ(x, y) + (rng() - 0.5) * 0.01);
      index += 1;
    } else {
      i -= 1;
    }
  }

  // Iris ring + radial fibres.
  const irisRadius = 0.34;
  const irisRing = Math.floor(irisCount * 0.36);
  for (let i = 0; i < irisCount; i += 1) {
    const angle = rng() * TAU;
    let radius;
    if (i < irisRing) {
      radius = irisRadius * (0.94 + rng() * 0.08);
    } else {
      radius = 0.145 + Math.sqrt(rng()) * (irisRadius - 0.14);
    }
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    setPoint(out, index, x, y, domeZ(x, y) + 0.012 + rng() * 0.012);
    index += 1;
  }

  // Dark pupil boundary + a faint inner ring to keep the centre readable.
  for (let i = 0; i < pupilCount; i += 1) {
    const angle = rng() * TAU;
    const radius = i < pupilCount * 0.78
      ? 0.14 + (rng() - 0.5) * 0.025
      : 0.055 * (0.8 + rng() * 0.4);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    setPoint(out, index, x, y, domeZ(x, y) + 0.02 + rng() * 0.012);
    index += 1;
  }
};

const globeOrbit = (out, rng, count) => {
  const globeCount = Math.floor(count * 0.6);
  const orbitCount = count - globeCount;
  const globeRadius = 0.7;

  // Globe wireframe: meridians, latitude rings and a light surface stipple.
  const meridians = 8;
  const meridianCount = Math.floor(globeCount * 0.46);
  const latitudeCount = Math.floor(globeCount * 0.26);
  const stippleCount = globeCount - meridianCount - latitudeCount;
  let index = 0;

  const meridianBase = Math.floor(meridianCount / meridians);
  const meridianRemainder = meridianCount - meridianBase * meridians;
  for (let m = 0; m < meridians; m += 1) {
    const longitude = (m / meridians) * Math.PI + 0.18;
    const share = meridianBase + (m < meridianRemainder ? 1 : 0);
    for (let i = 0; i < share; i += 1) {
      const latitude = -Math.PI / 2 + ((i + 0.5) / share) * Math.PI;
      const radius = globeRadius * (0.985 + rng() * 0.02);
      setPoint(
        out,
        index,
        Math.cos(latitude) * Math.cos(longitude) * radius,
        Math.sin(latitude) * radius,
        Math.cos(latitude) * Math.sin(longitude) * radius,
      );
      index += 1;
    }
  }

  const latitudes = [-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05];
  const latitudeBase = Math.floor(latitudeCount / latitudes.length);
  const latitudeRemainder = latitudeCount - latitudeBase * latitudes.length;
  for (let l = 0; l < latitudes.length; l += 1) {
    const latitude = latitudes[l];
    const cosLat = Math.cos(latitude);
    const share = latitudeBase + (l < latitudeRemainder ? 1 : 0);
    for (let i = 0; i < share; i += 1) {
      const longitude = rng() * TAU;
      const radius = globeRadius * (0.985 + rng() * 0.02);
      setPoint(
        out,
        index,
        cosLat * Math.cos(longitude) * radius,
        Math.sin(latitude) * radius,
        cosLat * Math.sin(longitude) * radius,
      );
      index += 1;
    }
  }

  for (let i = 0; i < stippleCount; i += 1) {
    const y = rng() * 2 - 1;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = rng() * TAU;
    const radius = globeRadius * (0.98 + rng() * 0.03);
    setPoint(
      out,
      index,
      Math.cos(angle) * ring * radius,
      y * radius,
      Math.sin(angle) * ring * radius,
    );
    index += 1;
  }

  // One tilted orbit ring around the globe.
  const orbitRadius = 0.99;
  const tilt = 0.38;
  const roll = -0.32;
  const sinTilt = Math.sin(tilt);
  const cosTilt = Math.cos(tilt);
  const sinRoll = Math.sin(roll);
  const cosRoll = Math.cos(roll);
  for (let i = 0; i < orbitCount; i += 1) {
    const u = rng() * TAU;
    const radius = orbitRadius + (rng() - 0.5) * 0.035;
    const px = Math.cos(u) * radius;
    const pz = Math.sin(u) * radius;
    const y1 = -pz * sinTilt;
    const z1 = pz * cosTilt;
    setPoint(
      out,
      index,
      px * cosRoll - y1 * sinRoll,
      px * sinRoll + y1 * cosRoll,
      z1,
    );
    index += 1;
  }
};

const shield = (out, rng, count) => {
  // Convex shield face adds real depth during Y rotation.
  const domeZ = (x, y) => {
    const nx = x / 0.74;
    const ny = (y + 0.04) / 0.94;
    const d = 1 - 0.75 * nx * nx - 0.35 * ny * ny;
    return d > 0 ? 0.4 * d : 0;
  };
  const topY = (x) => 0.76 + 0.1 * (1 - Math.pow(Math.abs(x) / 0.74, 1.5));
  const upperBoundary = (y) => {
    // Side half-width from the top shoulders down to the point (y=-0.94).
    if (y >= 0.12) {
      return 0.74 - ((y - 0.12) / 0.64) * 0.04;
    }
    const t = Math.min(1, Math.max(0, (0.12 - y) / 1.06));
    return 0.7 * Math.pow(1 - t, 1.15);
  };

  const outerCount = Math.floor(count * 0.52);
  const innerCount = Math.floor(count * 0.25);
  const fillCount = count - outerCount - innerCount;

  const addBoundary = (targetStart, targetCount, scale) => {
    const topCount = Math.round(targetCount * 0.2);
    const sideCount = Math.round(targetCount * 0.1);
    const lowerRightCount = Math.round(targetCount * 0.3);
    const lowerLeftCount =
      targetCount - topCount - sideCount * 2 - lowerRightCount;
    let cursor = targetStart;
    const cy = -0.04;
    const sx = (x) => x * scale;
    const sy = (y) => cy + (y - cy) * scale;
    const thickness = scale < 1 ? 0.012 : 0.025;
    const push = (x, y) => {
      const wx = sx(x);
      const wy = sy(y);
      setPoint(out, cursor, wx, wy, domeZ(wx, wy) + (rng() - 0.5) * thickness);
      cursor += 1;
    };

    for (let i = 0; i < topCount; i += 1) {
      const u = (i + rng()) / topCount;
      const x = -0.74 + u * 1.48;
      push(x, topY(x));
    }
    for (let i = 0; i < sideCount; i += 1) {
      const u = (i + rng()) / sideCount;
      const x = 0.74 - u * 0.04;
      const y = 0.76 - u * 0.64;
      push(x, y);
    }
    for (let i = 0; i < lowerRightCount; i += 1) {
      const u = (i + rng()) / lowerRightCount;
      const x = 0.7 * Math.pow(1 - u, 1.15);
      const y = 0.12 - u * 1.06;
      push(x, y);
    }
    // Mirror the right half to the left.
    for (let i = 0; i < sideCount; i += 1) {
      const u = (i + rng()) / sideCount;
      const x = -(0.74 - u * 0.04);
      const y = 0.76 - u * 0.64;
      push(x, y);
    }
    for (let i = 0; i < lowerLeftCount; i += 1) {
      const u = (i + rng()) / lowerLeftCount;
      const x = -(0.7 * Math.pow(1 - u, 1.15));
      const y = 0.12 - u * 1.06;
      push(x, y);
    }
  };

  addBoundary(0, outerCount, 1);
  addBoundary(outerCount, innerCount, 0.62);
  let index = outerCount + innerCount;

  // Sparse crest fill inside the inner contour.
  const fillScale = 0.6;
  const centerY = -0.04;
  for (let i = 0; i < fillCount; i += 1) {
    const nx = (rng() * 2 - 1) * 0.74;
    const ny = -0.94 + rng() * 1.8;
    if (Math.abs(nx) <= upperBoundary(ny) && ny <= topY(nx)) {
      const wx = nx * fillScale;
      const wy = centerY + (ny - centerY) * fillScale;
      setPoint(out, index, wx, wy, domeZ(wx, wy) + (rng() - 0.5) * 0.02);
      index += 1;
    } else {
      i -= 1;
    }
  }
};

const GENERATORS = {
  sphere,
  linkedRings,
  funnel,
  stackedLayers,
  eye,
  globeOrbit,
  shield,
};

/* --------------------------------- assembly ------------------------------ */

const cache = new Map();

export const getShapeName = (projectId) => SHAPE_BY_PROJECT[projectId] || 'sphere';

export const getProjectShape = (projectId) => {
  const shapeName = getShapeName(projectId);
  if (cache.has(shapeName)) return cache.get(shapeName);

  const rng = makeRng(hashString(shapeName));
  const target = new Float32Array(PARTICLE_COUNT * 3);
  const scatter = new Float32Array(PARTICLE_COUNT * 3);
  const loosen = new Float32Array(PARTICLE_COUNT * 3);
  const delay = new Float32Array(PARTICLE_COUNT);
  const light = new Uint8Array(PARTICLE_COUNT);

  GENERATORS[shapeName](target, rng, PARTICLE_COUNT);

  // Cloud the particles gather from.
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const y = rng() * 2 - 1;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = rng() * TAU;
    const radius = 0.28 + Math.pow(rng(), 0.48) * 0.84;
    setPoint(
      scatter,
      i,
      Math.cos(angle) * ring * radius,
      y * radius,
      Math.sin(angle) * ring * radius,
    );
  }

  // Per-particle hover drift direction (slightly radial + random).
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const offset = i * 3;
    const tx = target[offset];
    const ty = target[offset + 1];
    const tz = target[offset + 2];
    const length = Math.hypot(tx, ty, tz) || 1;
    const ry = rng() * 2 - 1;
    const rr = Math.sqrt(Math.max(0, 1 - ry * ry));
    const ra = rng() * TAU;
    const rx = Math.cos(ra) * rr;
    const rz = Math.sin(ra) * rr;
    const magnitude = 0.045 + rng() * 0.07;
    loosen[offset] = (tx / length) * 0.55 * magnitude + rx * 0.45 * magnitude;
    loosen[offset + 1] = (ty / length) * 0.55 * magnitude + ry * 0.45 * magnitude;
    loosen[offset + 2] = (tz / length) * 0.55 * magnitude + rz * 0.45 * magnitude;
  }

  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    delay[i] = rng() * 0.5;
  }

  // Exact 10% light-colour particles, shuffled deterministically.
  const lightCount = Math.round(PARTICLE_COUNT * 0.1);
  for (let i = 0; i < lightCount; i += 1) light[i] = 1;
  for (let i = PARTICLE_COUNT - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = light[i];
    light[i] = light[j];
    light[j] = tmp;
  }

  const shape = {
    name: shapeName,
    target,
    scatter,
    loosen,
    delay,
    light,
  };
  cache.set(shapeName, shape);
  return shape;
};
