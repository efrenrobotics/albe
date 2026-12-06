"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  Mesh,
  Shape,
  TubeGeometry,
  Vector3,
} from "three";
import { CITIES, LEGS, type RouteLeg } from "../../data/trip";
import { greatCirclePoints, latLngToVec3 } from "../../lib/geo";
import { isLand } from "../../lib/land";

export type GlobeMode = "despegue" | "final" | null;

const RADIUS = 1.65;
const SEGMENTS = 96;
const WORLD_UP = new Vector3(0, 1, 0);

const AURA_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 viewPos = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-viewPos.xyz);
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewPos;
  }
`;

const AURA_FRAGMENT = `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 3.1);
    vec3 col = mix(vec3(0.46, 0.28, 0.44), vec3(0.92, 0.72, 0.40), rim);
    gl_FragColor = vec4(col, rim * 0.62);
  }
`;

function buildLandPositions(): Float32Array {
  const pts: number[] = [];
  for (let lat = -58; lat <= 80; lat += 2.1) {
    const step = 2.1 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (let lng = -178; lng < 178; lng += step) {
      if (isLand(lng, lat)) {
        pts.push(...latLngToVec3(lat, lng, RADIUS + 0.008));
      }
    }
  }
  return new Float32Array(pts);
}

function buildGraticulePositions(): Float32Array {
  const pts: number[] = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lng = -180; lng < 180; lng += 5) {
      pts.push(...latLngToVec3(lat, lng, RADIUS + 0.003));
    }
  }
  for (let lng = -180; lng < 180; lng += 30) {
    for (let lat = -75; lat <= 75; lat += 5) {
      pts.push(...latLngToVec3(lat, lng, RADIUS + 0.003));
    }
  }
  return new Float32Array(pts);
}

function buildStars(): Float32Array {
  const pts: number[] = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 360; i++) {
    const r = 7 + rand() * 14;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    pts.push(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta),
    );
  }
  return new Float32Array(pts);
}

function makeLegCurve(leg: RouteLeg, lift: number): CatmullRomCurve3 {
  const a = CITIES[leg.from];
  const b = CITIES[leg.to];
  const pts = greatCirclePoints(a.lat, a.lng, b.lat, b.lng, RADIUS + 0.025, SEGMENTS, lift);
  return new CatmullRomCurve3(pts.map((p) => new Vector3(p[0], p[1], p[2])));
}

function makePlaneShape(): Shape {
  const s = new Shape();
  s.moveTo(0, 0.8);
  s.lineTo(0.12, 0.25);
  s.lineTo(0.68, -0.15);
  s.lineTo(0.68, -0.3);
  s.lineTo(0.12, -0.14);
  s.lineTo(0.08, -0.52);
  s.lineTo(0.32, -0.68);
  s.lineTo(0.32, -0.8);
  s.lineTo(0, -0.68);
  s.lineTo(-0.32, -0.8);
  s.lineTo(-0.32, -0.68);
  s.lineTo(-0.08, -0.52);
  s.lineTo(-0.12, -0.14);
  s.lineTo(-0.68, -0.3);
  s.lineTo(-0.68, -0.15);
  s.lineTo(-0.12, 0.25);
  s.closePath();
  return s;
}

/**
 * Full closed gold loop that traces AUS -> ROMA -> FIRENZE -> WIEN -> AUS
 * and smoothly morphs into a floating infinity ribbon for the Finale.
 */
function FinaleInfinityRibbon({
  progressRef,
  cameraAxis,
}: {
  progressRef: React.RefObject<number>;
  cameraAxis: Vector3;
}) {
  const { geom, startPts, endPts } = useMemo(() => {
    const raw: Vector3[] = [];
    LEGS.forEach((leg, idx) => {
      const lift = idx === 0 ? 0.22 : idx === 3 ? 0.34 : 0.07;
      const curve = makeLegCurve(leg, lift);
      raw.push(...curve.getPoints(56).slice(0, -1));
    });
    raw.push(raw[0].clone());

    const right = new Vector3().crossVectors(WORLD_UP, cameraAxis).normalize();
    const up = new Vector3().crossVectors(cameraAxis, right).normalize();
    const center = cameraAxis.clone().multiplyScalar(RADIUS + 0.34);

    // Lemniscate of Gerono / infinity symbol centered toward viewer
    const target = raw.map((_, i) => {
      const t = (2 * Math.PI * i) / (raw.length - 1);
      return center
        .clone()
        .addScaledVector(right, 1.05 * Math.cos(t))
        .addScaledVector(up, 0.42 * Math.sin(2 * t));
    });

    const positions = new Float32Array(raw.length * 2 * 3);
    const indices = new Uint16Array((raw.length - 1) * 6);
    for (let i = 0; i < raw.length - 1; i++) {
      const a = i * 2;
      indices.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], i * 6);
    }

    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    g.setIndex(new BufferAttribute(indices, 1));
    return { geom: g, startPts: raw, endPts: target };
  }, [cameraAxis]);

  const tempP = useMemo(() => new Vector3(), []);
  const tempNext = useMemo(() => new Vector3(), []);
  const tangent = useMemo(() => new Vector3(), []);
  const side = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const p = progressRef.current;
    // 0..0.52 draws the loop around the globe, 0.56..1.0 morphs smoothly into infinity
    const drawRatio = Math.min(1, p / 0.52);
    const morphRaw = Math.max(0, Math.min(1, (p - 0.56) / 0.44));
    const morph = morphRaw * morphRaw * (3 - 2 * morphRaw);

    const posAttr = geom.getAttribute("position") as BufferAttribute;
    const count = startPts.length;
    const halfWidth = 0.018 + morph * 0.014;

    for (let i = 0; i < count; i++) {
      tempP.copy(startPts[i]).lerp(endPts[i], morph);
      const nextIdx = Math.min(count - 1, i + 1);
      tempNext.copy(startPts[nextIdx]).lerp(endPts[nextIdx], morph);
      tangent.subVectors(tempNext, tempP).normalize();
      side.crossVectors(tangent, cameraAxis).normalize().multiplyScalar(halfWidth);

      const idx = i * 6;
      posAttr.array[idx] = tempP.x - side.x;
      posAttr.array[idx + 1] = tempP.y - side.y;
      posAttr.array[idx + 2] = tempP.z - side.z;
      posAttr.array[idx + 3] = tempP.x + side.x;
      posAttr.array[idx + 4] = tempP.y + side.y;
      posAttr.array[idx + 5] = tempP.z + side.z;
    }

    posAttr.needsUpdate = true;
    const activeSegments = Math.max(1, Math.floor((count - 1) * drawRatio));
    geom.setDrawRange(0, activeSegments * 6);
  });

  return (
    <mesh geometry={geom}>
      <meshBasicMaterial
        color="#f6d27a"
        transparent
        opacity={0.95}
        side={DoubleSide}
        blending={AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function GlobeScene({
  mode,
  reduced,
  onFlightProgress,
  onFlightComplete,
}: {
  mode: GlobeMode;
  reduced: boolean;
  onFlightProgress?: (t: number) => void;
  onFlightComplete?: () => void;
}) {
  const { camera } = useThree();
  const globeGroup = useRef<Group>(null);
  const planeRef = useRef<Group>(null);
  const arcMeshRef = useRef<Mesh>(null);
  const flightT = useRef(0);
  const finaleT = useRef(0);
  const finishedRef = useRef(false);
  const lastModeRef = useRef<GlobeMode>(null);

  const land = useMemo(() => buildLandPositions(), []);
  const grid = useMemo(() => buildGraticulePositions(), []);
  const stars = useMemo(() => buildStars(), []);
  const atlanticCurve = useMemo(() => makeLegCurve(LEGS[0], 0.32), []);
  const atlanticTube = useMemo(
    () => new TubeGeometry(atlanticCurve, SEGMENTS, 0.013, 6, false),
    [atlanticCurve],
  );
  const planeGeom = useMemo(() => makePlaneShape(), []);

  const cityPositions = useMemo(
    () =>
      (["austin", "roma", "firenze", "wien"] as const).map((id) => ({
        id,
        pos: new Vector3(...latLngToVec3(CITIES[id].lat, CITIES[id].lng, RADIUS + 0.025)),
      })),
    [],
  );

  // Mid-Atlantic facing axis for Finale view
  const finaleAxis = useMemo(
    () => new Vector3(...latLngToVec3(38, -36, 1)).normalize(),
    [],
  );

  const camTarget = useMemo(() => new Vector3(), []);
  const lookTarget = useMemo(() => new Vector3(), []);
  const planePos = useMemo(() => new Vector3(), []);
  const planeAhead = useMemo(() => new Vector3(), []);
  const planeNormal = useMemo(() => new Vector3(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (lastModeRef.current !== mode) {
      lastModeRef.current = mode;
      if (mode === "despegue") {
        flightT.current = reduced ? 1 : 0;
        finishedRef.current = false;
        if (reduced) {
          onFlightProgress?.(1);
          onFlightComplete?.();
          finishedRef.current = true;
        }
      } else if (mode === "final") {
        finaleT.current = reduced ? 1 : 0;
      }
    }

    if (mode === "despegue") {
      if (!reduced && flightT.current < 1) {
        flightT.current = Math.min(1, flightT.current + delta / 6.2);
        onFlightProgress?.(flightT.current);
        if (flightT.current >= 1 && !finishedRef.current) {
          finishedRef.current = true;
          onFlightComplete?.();
        }
      }

      // Smooth ease-in-out cubic along the great circle
      const t = flightT.current;
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      if (arcMeshRef.current) {
        const totalIdx = atlanticTube.index ? atlanticTube.index.count : 0;
        atlanticTube.setDrawRange(0, Math.floor(totalIdx * Math.max(0.01, eased)));
      }

      atlanticCurve.getPointAt(eased, planePos);
      atlanticCurve.getPointAt(Math.min(1, eased + 0.015), planeAhead);
      planeNormal.copy(planePos).normalize();

      if (planeRef.current) {
        planeRef.current.position.copy(planePos);
        planeRef.current.up.copy(planeNormal);
        planeRef.current.lookAt(planeAhead);
        planeRef.current.rotateX(Math.PI / 2);
      }

      // Camera sweeps gracefully behind & above the Atlantic arc
      camTarget
        .copy(planeNormal)
        .multiplyScalar(RADIUS + 2.55)
        .addScaledVector(WORLD_UP, 0.48);
      camera.position.lerp(camTarget, reduced ? 1 : 0.055);
      lookTarget.copy(planePos).multiplyScalar(0.42);
      camera.lookAt(lookTarget);
    } else if (mode === "final") {
      if (!reduced && finaleT.current < 1) {
        finaleT.current = Math.min(1, finaleT.current + delta / 4.2);
      }

      camTarget.copy(finaleAxis).multiplyScalar(RADIUS + 2.95);
      camera.position.lerp(camTarget, reduced ? 1 : 0.045);
      camera.lookAt(0, 0.06, 0);
    }
  });

  return (
    <group>
      {/* Subtle deep starfield */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#f6e7c4"
          size={0.045}
          transparent
          opacity={0.55}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <ambientLight intensity={0.7} color="#ffe8c4" />
      <directionalLight position={[4, 3, 5]} intensity={1.35} color="#ffd89a" />
      <pointLight position={[-4, -2, -3]} intensity={0.7} color="#b55fba" />

      <group ref={globeGroup}>
        {/* Dark nocturnal obsidian globe body */}
        <mesh>
          <sphereGeometry args={[RADIUS, 64, 64]} />
          <meshStandardMaterial
            color="#120c1b"
            roughness={0.86}
            metalness={0.18}
          />
        </mesh>

        {/* Fresnel atmospheric rim glow */}
        <mesh scale={1.12}>
          <sphereGeometry args={[RADIUS, 48, 48]} />
          <shaderMaterial
            vertexShader={AURA_VERTEX}
            fragmentShader={AURA_FRAGMENT}
            side={BackSide}
            transparent
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Subtle graticule dots */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[grid, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#735b8a"
            size={0.011}
            transparent
            opacity={0.28}
            sizeAttenuation
            depthWrite={false}
          />
        </points>

        {/* Stylized golden continent point cloud */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[land, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#e7c27c"
            size={0.024}
            transparent
            opacity={0.86}
            sizeAttenuation
            depthWrite={false}
          />
        </points>

        {/* City beacons */}
        {cityPositions.map(({ id, pos }) => (
          <mesh key={id} position={pos}>
            <sphereGeometry args={[id === "austin" || id === "roma" ? 0.036 : 0.028, 16, 16]} />
            <meshBasicMaterial color="#ffe49e" />
          </mesh>
        ))}

        {/* Despegue route arc + gilded aircraft */}
        {mode === "despegue" && (
          <>
            <mesh ref={arcMeshRef} geometry={atlanticTube}>
              <meshBasicMaterial
                color="#f7cf78"
                transparent
                opacity={0.92}
                blending={AdditiveBlending}
              />
            </mesh>
            <group ref={planeRef} scale={0.14}>
              <mesh>
                <shapeGeometry args={[planeGeom]} />
                <meshBasicMaterial color="#fff3d2" side={DoubleSide} />
              </mesh>
            </group>
          </>
        )}

        {/* Finale full closed route morphing into infinity */}
        {mode === "final" && (
          <FinaleInfinityRibbon progressRef={finaleT} cameraAxis={finaleAxis} />
        )}
      </group>
    </group>
  );
}
