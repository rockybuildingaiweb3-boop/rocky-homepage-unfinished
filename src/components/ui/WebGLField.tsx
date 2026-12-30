import React, { useRef, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSkillsTrackingState, StarBackgroundProps } from './ParticleBackground';
import {
  type ParticleRenderMode,
  type StarLayerSpec,
  STARFIELD_LAYER_SPECS,
  TOTAL_STARFIELD_COUNT,
  TOTAL_PERIPHERAL_STARFIELD_COUNT,
  SKILLS_CULL_MIX_THRESHOLD,
  generateScreenSpaceStarLayerData,
  STELLAR_TRAIL_SPECS,
  evaluateStellarTrails,
} from '../../features/starfield/starfieldEngine';

/**
 * Custom GPU Shader for the Dual-Mode Global Cosmic Starfield
 * - Mode A (uSkillsMix = 0): Full 5,500-star screen-space field
 * - Mode B (uSkillsMix = 1): 800-star peripheral subset via drawRange, with
 *   real-time elliptical occlusion tracking the actual Skills atmospheric region
 */
const STARFIELD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform float uPixelRatio;
  uniform float uViewportScale;
  uniform float uTwinkleAmp;
  uniform float uSwayAmp;
  uniform float uIsGlintLayer;
  uniform vec4 uSkillsRectUv;
  uniform float uSkillsMix;

  attribute vec2 aUv0;
  attribute vec2 aVelocity;
  attribute float aDepth;
  attribute float aSizePx;
  attribute float aBaseOpacity;
  attribute float aTwinklePhase;
  attribute float aTwinkleFreq;
  attribute vec3 aColor;
  attribute float aIsPeripheral;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vIsGlint;

  void main() {
    vec2 sway = vec2(
      sin(uTime * 0.42 + aTwinklePhase) * uSwayAmp,
      cos(uTime * 0.36 + aTwinklePhase * 1.3) * uSwayAmp
    );
    vec2 uv = fract(aUv0 + aVelocity * uTime + sway);

    // Dynamic Skills Atmospheric Occlusion & Mode Blend
    float skillsVisibility = 1.0;
    if (uSkillsMix > 0.0005) {
      vec2 deltaSkills = (uv - uSkillsRectUv.xy) / max(uSkillsRectUv.zw, vec2(0.05));
      float eDist = length(deltaSkills);
      float coreMask = smoothstep(0.74, 1.14, eDist);
      float interiorFade = clamp(1.0 - uSkillsMix / 0.86, 0.0, 1.0);
      float earlyCoreSuppression = mix(1.0, coreMask, smoothstep(0.0, 0.5, uSkillsMix));
      skillsVisibility = mix(
        interiorFade * earlyCoreSuppression,
        mix(1.0, coreMask * 0.88, uSkillsMix),
        aIsPeripheral
      );
    }

    // Cull occluded vertices outside clip space before fragment stage
    if (skillsVisibility <= 0.005) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vColor = aColor;
      vIsGlint = uIsGlintLayer;
      return;
    }

    float tanHalfFov = 0.767326988; // tan(75 deg / 2)
    float overscan = 1.015;

    float halfHeight = aDepth * tanHalfFov * overscan;
    float halfWidth = halfHeight * uAspect;

    vec3 worldPos = vec3(
      (2.0 * uv.x - 1.0) * halfWidth,
      (1.0 - 2.0 * uv.y) * halfHeight,
      1.0 - aDepth
    );

    vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vec2 centeredUv = abs(uv * 2.0 - 1.0);
    float edgePresence = smoothstep(0.48, 0.98, max(centeredUv.x, centeredUv.y));
    float lowerPresence = smoothstep(0.58, 0.98, uv.y);
    float marginBoost = 1.0 + 0.12 * max(edgePresence, lowerPresence);

    float twinkle = sin(uTime * aTwinkleFreq + aTwinklePhase) * uTwinkleAmp;
    float alphaScale = mix(0.68, 1.0, uViewportScale);
    vAlpha = clamp((aBaseOpacity + twinkle) * marginBoost * alphaScale * skillsVisibility, 0.0, 0.96);
    vColor = aColor;
    vIsGlint = uIsGlintLayer;

    float depthScale = 1.28 / pow(aDepth, 0.44);
    gl_PointSize = clamp(
      aSizePx * uViewportScale * uPixelRatio * depthScale * (1.0 + 0.06 * edgePresence),
      1.1,
      12.5
    );
  }
`;

const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vIsGlint;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r2 = dot(cxy, cxy);
    if (r2 > 1.0) discard;

    float core = exp(-r2 * 2.55);
    float halo = (1.0 - smoothstep(0.08, 1.0, r2)) * 0.44;
    float intensity = clamp(core + halo, 0.0, 1.0);

    if (vIsGlint > 0.5) {
      float crossX = exp(-abs(cxy.y) * 10.5) * exp(-abs(cxy.x) * 2.0);
      float crossY = exp(-abs(cxy.x) * 10.5) * exp(-abs(cxy.y) * 2.0);
      float glintSpikes = (crossX + crossY) * 0.58;
      intensity = clamp(intensity * 0.82 + glintSpikes, 0.0, 1.0);
    }

    gl_FragColor = vec4(vColor, vAlpha * intensity);
  }
`;

interface WebGLStarLayerProps {
  spec: StarLayerSpec;
  skillsTrackerRef: React.MutableRefObject<MutableSkillsTrackingState>;
}

const WebGLStarLayer: React.FC<WebGLStarLayerProps> = ({ spec, skillsTrackerRef }) => {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const lastDrawCountRef = useRef<number>(-1);

  const layerData = useMemo(() => generateScreenSpaceStarLayerData(spec), [spec]);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const dummyPositions = new Float32Array(layerData.count * 3);
    geom.setAttribute('position', new THREE.BufferAttribute(dummyPositions, 3));
    geom.setAttribute('aUv0', new THREE.BufferAttribute(layerData.uv0, 2));
    geom.setAttribute('aVelocity', new THREE.BufferAttribute(layerData.velocity, 2));
    geom.setAttribute('aDepth', new THREE.BufferAttribute(layerData.depth, 1));
    geom.setAttribute('aSizePx', new THREE.BufferAttribute(layerData.sizePx, 1));
    geom.setAttribute(
      'aBaseOpacity',
      new THREE.BufferAttribute(layerData.baseOpacity, 1)
    );
    geom.setAttribute(
      'aTwinklePhase',
      new THREE.BufferAttribute(layerData.twinklePhase, 1)
    );
    geom.setAttribute(
      'aTwinkleFreq',
      new THREE.BufferAttribute(layerData.twinkleFreq, 1)
    );
    geom.setAttribute('aColor', new THREE.BufferAttribute(layerData.colorNorm, 3));
    geom.setAttribute(
      'aIsPeripheral',
      new THREE.BufferAttribute(layerData.isPeripheral, 1)
    );
    geom.setDrawRange(0, layerData.count);
    return geom;
  }, [layerData]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAspect: {
        value:
          typeof window !== 'undefined' && window.innerHeight > 0
            ? window.innerWidth / window.innerHeight
            : 16 / 9,
      },
      uPixelRatio: {
        value:
          typeof window !== 'undefined'
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1,
      },
      uViewportScale: {
        value:
          typeof window !== 'undefined'
            ? Math.max(0.58, Math.min(1.0, Math.min(window.innerWidth, window.innerHeight) / 900))
            : 1.0,
      },
      uTwinkleAmp: { value: spec.twinkleAmp },
      uSwayAmp: { value: spec.swayAmp },
      uIsGlintLayer: { value: spec.isGlintLayer },
      uSkillsRectUv: { value: new THREE.Vector4(0.5, 0.5, 0.36, 0.36) },
      uSkillsMix: { value: 0 },
    }),
    [spec.twinkleAmp, spec.swayAmp, spec.isGlintLayer]
  );

  useFrame((state) => {
    const tracker = skillsTrackerRef.current;
    const isSkillsDrawRange = tracker.currentMix >= SKILLS_CULL_MIX_THRESHOLD;
    const desiredCount = isSkillsDrawRange
      ? layerData.peripheralCount
      : layerData.count;

    if (lastDrawCountRef.current !== desiredCount) {
      geometry.setDrawRange(0, desiredCount);
      lastDrawCountRef.current = desiredCount;
    }

    if (materialRef.current) {
      const w = state.size.width || window.innerWidth || 1440;
      const h = state.size.height || window.innerHeight || 900;
      materialRef.current.uniforms.uTime.value = tracker.prefersReducedMotion
        ? 0
        : state.clock.elapsedTime;
      materialRef.current.uniforms.uAspect.value = w / Math.max(1, h);
      materialRef.current.uniforms.uPixelRatio.value = tracker.isLowPerfDevice
        ? 1
        : Math.min(state.gl.getPixelRatio(), 2);
      materialRef.current.uniforms.uViewportScale.value = Math.max(
        0.58,
        Math.min(1.0, Math.min(w, h) / 900)
      );
      materialRef.current.uniforms.uSkillsRectUv.value.set(
        tracker.centerU,
        tracker.centerV,
        tracker.radiusU,
        tracker.radiusV
      );
      materialRef.current.uniforms.uSkillsMix.value = tracker.currentMix;
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={STARFIELD_VERTEX_SHADER}
        fragmentShader={STARFIELD_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

interface WebGLSkillsCoordinatorProps {
  skillsTrackerRef: React.MutableRefObject<MutableSkillsTrackingState>;
  hostContainerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Advances `currentMix` exponentially once per WebGL frame and syncs `data-particle-mode`
 * & `data-active-stars` on the container only when discrete mode flips.
 */
const WebGLSkillsCoordinator: React.FC<WebGLSkillsCoordinatorProps> = ({
  skillsTrackerRef,
  hostContainerRef,
}) => {
  const lastModeRef = useRef<ParticleRenderMode>('normal');
  const lastActiveCountRef = useRef<number>(TOTAL_STARFIELD_COUNT);

  useFrame((_, delta) => {
    const tracker = skillsTrackerRef.current;
    if (tracker.prefersReducedMotion) {
      tracker.currentMix = tracker.targetMix;
    } else {
      const dt = Math.min(delta, 0.25);
      const damp = 1 - Math.exp(-10.0 * dt);
      tracker.currentMix += (tracker.targetMix - tracker.currentMix) * damp;
      if (Math.abs(tracker.targetMix - tracker.currentMix) < 0.002) {
        tracker.currentMix = tracker.targetMix;
      }
    }

    const isSkills = tracker.currentMix >= SKILLS_CULL_MIX_THRESHOLD;
    const nextMode: ParticleRenderMode = isSkills ? 'skills' : 'normal';
    const nextActiveCount = isSkills
      ? TOTAL_PERIPHERAL_STARFIELD_COUNT
      : TOTAL_STARFIELD_COUNT;

    if (
      lastModeRef.current !== nextMode ||
      lastActiveCountRef.current !== nextActiveCount
    ) {
      lastModeRef.current = nextMode;
      lastActiveCountRef.current = nextActiveCount;
      tracker.mode = nextMode;
      tracker.activeStars = nextActiveCount;

      const host = hostContainerRef.current;
      if (host) {
        host.dataset.particleMode = nextMode;
        host.dataset.activeStars = String(nextActiveCount);
      }
    }
  });

  return null;
};

/**
 * WebGL Delicate Stellar Motion Trails (1–2 concurrent subtle streaks)
 */
const WebGLStellarTrails: React.FC<{
  skillsTrackerRef: React.MutableRefObject<MutableSkillsTrackingState>;
}> = ({ skillsTrackerRef }) => {
  const lineRef = useRef<THREE.LineSegments | null>(null);

  const { geometry, posArray, colArray } = useMemo(() => {
    const maxTrails = STELLAR_TRAIL_SPECS.length;
    const segmentsPerTrail = 8;
    const totalVertices = maxTrails * segmentsPerTrail * 2;
    const positions = new Float32Array(totalVertices * 3);
    const colors = new Float32Array(totalVertices * 3);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geom, posArray: positions, colArray: colors };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    const tracker = skillsTrackerRef.current;
    if (tracker.prefersReducedMotion) {
      geometry.setDrawRange(0, 0);
      return;
    }

    const w = state.size.width || window.innerWidth || 1440;
    const h = state.size.height || window.innerHeight || 900;
    const aspect = w / Math.max(1, h);
    const tanHalfFov = Math.tan((75 * Math.PI) / 360);
    const d = 1.05;
    const halfH = d * tanHalfFov;
    const halfW = halfH * aspect;

    const activeTrails = evaluateStellarTrails(state.clock.elapsedTime, w, h, {
      centerU: tracker.centerU,
      centerV: tracker.centerV,
      radiusU: tracker.radiusU,
      radiusV: tracker.radiusV,
      mix: tracker.currentMix,
    });

    const segmentsPerTrail = 8;
    const activeVerts = activeTrails.length * segmentsPerTrail * 2;
    geometry.setDrawRange(0, activeVerts);
    if (activeVerts === 0) return;

    for (let tIdx = 0; tIdx < activeTrails.length; tIdx++) {
      const tr = activeTrails[tIdx];
      const r = tr.colorRgb[0] / 255;
      const g = tr.colorRgb[1] / 255;
      const b = tr.colorRgb[2] / 255;

      for (let s = 0; s < segmentsPerTrail; s++) {
        const f0 = s / segmentsPerTrail;
        const f1 = (s + 1) / segmentsPerTrail;

        const u0 = tr.tailU + (tr.headU - tr.tailU) * f0;
        const v0 = tr.tailV + (tr.headV - tr.tailV) * f0;
        const u1 = tr.tailU + (tr.headU - tr.tailU) * f1;
        const v1 = tr.tailV + (tr.headV - tr.tailV) * f1;

        const baseVert = (tIdx * segmentsPerTrail + s) * 2;

        posArray[baseVert * 3] = (2 * u0 - 1) * halfW;
        posArray[baseVert * 3 + 1] = (1 - 2 * v0) * halfH;
        posArray[baseVert * 3 + 2] = 1.0 - d;

        posArray[(baseVert + 1) * 3] = (2 * u1 - 1) * halfW;
        posArray[(baseVert + 1) * 3 + 1] = (1 - 2 * v1) * halfH;
        posArray[(baseVert + 1) * 3 + 2] = 1.0 - d;

        const a0 = tr.opacity * Math.pow(f0, 1.6);
        const a1 = tr.opacity * Math.pow(f1, 1.6);

        colArray[baseVert * 3] = r * a0;
        colArray[baseVert * 3 + 1] = g * a0;
        colArray[baseVert * 3 + 2] = b * a0;

        colArray[(baseVert + 1) * 3] = r * a1;
        colArray[(baseVert + 1) * 3 + 1] = g * a1;
        colArray[(baseVert + 1) * 3 + 2] = b * a1;
      }
    }

    if (lineRef.current) {
      const posAttr = lineRef.current.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const colAttr = lineRef.current.geometry.getAttribute(
        'color'
      ) as THREE.BufferAttribute;
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }
  });

  return (
    <lineSegments ref={lineRef} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.95}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
};

const WebGLStaticInvalidator: React.FC<{
  subscribeStaticRedraw: (cb: () => void) => () => void;
  prefersReducedMotion: boolean;
  isPageVisible: boolean;
}> = ({ subscribeStaticRedraw, prefersReducedMotion, isPageVisible }) => {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (isPageVisible) {
      invalidate();
    }
    return subscribeStaticRedraw(() => {
      invalidate();
    });
  }, [invalidate, subscribeStaticRedraw, prefersReducedMotion, isPageVisible]);

  return null;
};

/**
 * StarBackground — Dual-Mode 4-Layer WebGL Starfield
 */
export const StarBackground: React.FC<StarBackgroundProps> = ({
  skillsTrackerRef,
  hostContainerRef,
  subscribeStaticRedraw,
  prefersReducedMotion,
  isPageVisible,
}) => {
  return (
    <group>
      <WebGLStaticInvalidator
        subscribeStaticRedraw={subscribeStaticRedraw}
        prefersReducedMotion={prefersReducedMotion}
        isPageVisible={isPageVisible}
      />
      <WebGLSkillsCoordinator
        skillsTrackerRef={skillsTrackerRef}
        hostContainerRef={hostContainerRef}
      />
      {STARFIELD_LAYER_SPECS.map((spec) => (
        <WebGLStarLayer
          key={spec.id}
          spec={spec}
          skillsTrackerRef={skillsTrackerRef}
        />
      ))}
      <WebGLStellarTrails skillsTrackerRef={skillsTrackerRef} />
    </group>
  );
};

// Keep the complete Three.js path outside the static dependency graph.
export default function WebGLField(props: StarBackgroundProps) {
  const shouldAnimate = props.isPageVisible && !props.prefersReducedMotion && !props.covered;
  const dprMax = props.skillsTrackerRef.current.isLowPerfDevice ? 1 : 2;
  return (
    <Canvas
      frameloop={shouldAnimate ? 'always' : 'demand'}
      dpr={[1, dprMax]}
      style={{ pointerEvents: 'none' }}
      camera={{ position: [0, 0, 1], fov: 75 }}
      gl={{ powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }}
    >
      <Suspense fallback={null}>
        <StarBackground {...props} />
      </Suspense>
    </Canvas>
  );
}
