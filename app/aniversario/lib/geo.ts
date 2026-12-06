export type Vec3Tuple = [number, number, number];

const DEG2RAD = Math.PI / 180;

/**
 * Convert geographic latitude / longitude (degrees) to a 3D point on a sphere.
 * Matches standard right-handed Three.js Y-up coordinates.
 */
export function latLngToVec3(lat: number, lng: number, radius = 1): Vec3Tuple {
  const phi = (90 - lat) * DEG2RAD;
  const theta = (lng + 180) * DEG2RAD;
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return [x, y, z];
}

/**
 * Interpolate points along a great-circle arc between two coordinates.
 */
export function greatCirclePoints(
  latA: number,
  lngA: number,
  latB: number,
  lngB: number,
  radius: number,
  segments: number,
  maxLift = 0,
): Vec3Tuple[] {
  const a = latLngToVec3(latA, lngA, 1);
  const b = latLngToVec3(latB, lngB, 1);
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: Vec3Tuple[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;

    if (sinOmega < 1e-5) {
      x = a[0] + (b[0] - a[0]) * t;
      y = a[1] + (b[1] - a[1]) * t;
      z = a[2] + (b[2] - a[2]) * t;
    } else {
      const wA = Math.sin((1 - t) * omega) / sinOmega;
      const wB = Math.sin(t * omega) / sinOmega;
      x = wA * a[0] + wB * b[0];
      y = wA * a[1] + wB * b[1];
      z = wA * a[2] + wB * b[2];
    }

    const len = Math.hypot(x, y, z) || 1;
    const altitude = radius + maxLift * Math.sin(Math.PI * t);
    pts.push([(x / len) * altitude, (y / len) * altitude, (z / len) * altitude]);
  }
  return pts;
}
