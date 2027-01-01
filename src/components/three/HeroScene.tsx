"use client";

import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

interface HeroSceneProps {
  accentColor: string;
  markUrl: string;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function WebGLFallback({ accentColor, markUrl }: HeroSceneProps) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div
        className="w-64 h-64 sm:w-80 sm:h-80 rounded-full flex items-center justify-center relative animate-float-slow"
        style={{
          background: `radial-gradient(circle, ${accentColor}26 0%, ${accentColor}08 55%, transparent 72%)`,
          border: `1px solid ${accentColor}44`,
          boxShadow: `0 0 80px -20px ${accentColor}88`,
        }}
      >
        <div
          className="absolute inset-5 rounded-full border border-dashed opacity-50"
          style={{ borderColor: accentColor }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={markUrl}
          alt="OD3x Studio"
          className="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover shadow-2xl"
          style={{
            border: `1px solid ${accentColor}66`,
            boxShadow: `0 0 48px -10px ${accentColor}99`,
          }}
        />
      </div>
    </div>
  );
}

function CyberController({
  accentColor,
  scrollRef,
  pointerRef,
}: {
  accentColor: string;
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0b0914",
        metalness: 0.88,
        roughness: 0.18,
      }),
    []
  );

  const gripMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#08060f",
        metalness: 0.65,
        roughness: 0.28,
      }),
    []
  );

  const glowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e879f9",
        emissive: "#d946ef",
        emissiveIntensity: 2.6,
        roughness: 0.15,
        metalness: 0.1,
      }),
    []
  );

  const purpleGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c084fc",
        emissive: "#a855f7",
        emissiveIntensity: 2.0,
        roughness: 0.2,
        metalness: 0.2,
      }),
    []
  );

  const blueGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        emissive: "#2563eb",
        emissiveIntensity: 2.2,
        roughness: 0.2,
        metalness: 0.15,
      }),
    []
  );

  const buttonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#161126",
        metalness: 0.72,
        roughness: 0.22,
      }),
    []
  );

  useEffect(() => {
    return () => {
      bodyMat.dispose();
      gripMat.dispose();
      glowMat.dispose();
      purpleGlowMat.dispose();
      blueGlowMat.dispose();
      buttonMat.dispose();
    };
  }, [bodyMat, gripMat, glowMat, purpleGlowMat, blueGlowMat, buttonMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scroll = scrollRef.current;

    if (groupRef.current) {
      const targetY = pointerRef.current.x * 0.45 + Math.sin(t * 0.45) * 0.12 + scroll * 0.85;
      const targetX = -pointerRef.current.y * 0.28 + 0.18 + scroll * 0.35;
      const targetZ = Math.sin(t * 0.3) * 0.06 - pointerRef.current.x * 0.08;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        1 - Math.exp(-dt * 4.5)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        1 - Math.exp(-dt * 4.5)
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        targetZ,
        1 - Math.exp(-dt * 4.5)
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -scroll * 0.45,
        1 - Math.exp(-dt * 4)
      );
    }

    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z = t * 0.16 + scroll * 1.1;
      ringOuterRef.current.rotation.x = Math.PI * 0.38 + pointerRef.current.y * 0.15;
    }

    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.z = -t * 0.24 - scroll * 0.8;
      ringInnerRef.current.rotation.y = Math.PI * 0.14 + pointerRef.current.x * 0.2;
    }
  });

  return (
    <group>
      {/* حلقات HUD المدارية */}
      <mesh ref={ringOuterRef}>
        <torusGeometry args={[2.35, 0.018, 12, 96]} />
        <meshBasicMaterial color="#d946ef" transparent opacity={0.45} />
      </mesh>
      <mesh ref={ringInnerRef}>
        <torusGeometry args={[1.92, 0.012, 12, 72]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.35} />
      </mesh>

      <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.38}>
        <group ref={groupRef} scale={1.18}>
          {/* الجسم الرئيسي ليد التحكم */}
          <mesh material={bodyMat} position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[2.35, 0.92, 0.46]} />
          </mesh>
          {/* شطبة علوية مضيئة */}
          <mesh material={bodyMat} position={[0, 0.56, 0]}>
            <boxGeometry args={[1.45, 0.18, 0.36]} />
          </mesh>
          {/* شريط الإضاءة المركزي */}
          <mesh material={glowMat} position={[0, 0.34, 0.24]}>
            <boxGeometry args={[0.88, 0.065, 0.03]} />
          </mesh>
          {/* لوحة اللمس */}
          <mesh material={gripMat} position={[0, 0.18, 0.235]}>
            <boxGeometry args={[0.78, 0.32, 0.04]} />
          </mesh>

          {/* المقبض الأيسر */}
          <group position={[-1.08, -0.45, -0.02]} rotation={[0.12, 0, -0.34]}>
            <mesh material={gripMat}>
              <capsuleGeometry args={[0.31, 0.85, 14, 24]} />
            </mesh>
            <mesh material={glowMat} position={[-0.22, -0.1, 0.18]}>
              <boxGeometry args={[0.04, 0.55, 0.03]} />
            </mesh>
          </group>

          {/* المقبض الأيمن */}
          <group position={[1.08, -0.45, -0.02]} rotation={[0.12, 0, 0.34]}>
            <mesh material={gripMat}>
              <capsuleGeometry args={[0.31, 0.85, 14, 24]} />
            </mesh>
            <mesh material={glowMat} position={[0.22, -0.1, 0.18]}>
              <boxGeometry args={[0.04, 0.55, 0.03]} />
            </mesh>
          </group>

          {/* أكتاف L1 / R1 */}
          <mesh material={buttonMat} position={[-0.86, 0.58, -0.05]}>
            <boxGeometry args={[0.52, 0.12, 0.28]} />
          </mesh>
          <mesh material={buttonMat} position={[0.86, 0.58, -0.05]}>
            <boxGeometry args={[0.52, 0.12, 0.28]} />
          </mesh>

          {/* D-Pad يسار مضيء بنفسجي */}
          <group position={[-0.78, 0.14, 0.25]}>
            <mesh material={purpleGlowMat}>
              <boxGeometry args={[0.36, 0.11, 0.09]} />
            </mesh>
            <mesh material={purpleGlowMat}>
              <boxGeometry args={[0.11, 0.36, 0.09]} />
            </mesh>
          </group>

          {/* أزرار الوجه يمين بألوان النيون الكلاسيكية */}
          <group position={[0.78, 0.14, 0.25]}>
            {[
              { pos: [0, 0.16] as [number, number], color: "#2dd4bf" }, // △
              { pos: [0.16, 0] as [number, number], color: "#fb7185" }, // ○
              { pos: [0, -0.16] as [number, number], color: "#818cf8" }, // ✕
              { pos: [-0.16, 0] as [number, number], color: "#e879f9" }, // □
            ].map(({ pos: [bx, by], color }, i) => (
              <group key={i} position={[bx, by, 0]}>
                <mesh material={buttonMat} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.068, 0.072, 0.07, 20]} />
                </mesh>
                <mesh position={[0, 0, 0.036]}>
                  <torusGeometry args={[0.048, 0.009, 10, 24]} />
                  <meshBasicMaterial color={color} />
                </mesh>
              </group>
            ))}
          </group>

          {/* عصا التحكم اليسرى */}
          <group position={[-0.4, -0.22, 0.25]}>
            <mesh material={glowMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
              <torusGeometry args={[0.17, 0.015, 10, 28]} />
            </mesh>
            <mesh material={gripMat} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.1, 0.16, 24]} />
            </mesh>
            <mesh material={bodyMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]}>
              <cylinderGeometry args={[0.16, 0.15, 0.04, 24]} />
            </mesh>
          </group>

          {/* عصا التحكم اليمنى */}
          <group position={[0.4, -0.22, 0.25]}>
            <mesh material={glowMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
              <torusGeometry args={[0.17, 0.015, 10, 28]} />
            </mesh>
            <mesh material={gripMat} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.1, 0.16, 24]} />
            </mesh>
            <mesh material={bodyMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]}>
              <cylinderGeometry args={[0.16, 0.15, 0.04, 24]} />
            </mesh>
          </group>

          {/* زر شعار OD3x الوسطي */}
          <mesh material={glowMat} position={[0, -0.18, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.04, 6]} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function ParticleField({ accentColor }: { accentColor: string }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // توزيع كروي مستقر
      const r = 3.2 + ((i * 73) % 100) / 30;
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - 2 * (((i + 0.5) / count)));
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.5;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += Math.min(delta, 0.05) * 0.045;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={accentColor}
        size={0.045}
        transparent
        opacity={0.55}
        sizeAttenuation
      />
    </points>
  );
}

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function HeroScene({ accentColor, markUrl }: HeroSceneProps) {
  const [canRender, setCanRender] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    setCanRender(checkWebGLSupport());

    const onScroll = () => {
      const ratio = Math.min(1, window.scrollY / Math.max(window.innerHeight, 600));
      scrollRef.current = ratio;
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const fallback = <WebGLFallback accentColor={accentColor} markUrl={markUrl} />;

  if (!canRender || reducedMotion) {
    return fallback;
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-pan-y select-none"
      aria-label="مجسم ثلاثي الأبعاد تفاعلي ليد تحكم ألعاب"
    >
      <CanvasErrorBoundary fallback={fallback}>
        <Canvas
          dpr={[1, 1.8]}
          camera={{ position: [0, 0.25, 6.2], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.4} />
          <directionalLight position={[4, 5, 5]} intensity={1.3} color="#e9d5ff" />
          {/* إضاءة نيون بنفسجية / ماجينتا + زرقاء كهربائية + ذهبية جانبية */}
          <pointLight position={[0, 1.8, -1.5]} intensity={24} distance={12} color="#2563eb" />
          <pointLight position={[0, -1.8, 2.8]} intensity={22} distance={11} color="#d946ef" />
          <pointLight position={[-3.2, -0.5, 2.4]} intensity={14} distance={10} color="#f59e0b" />
          <pointLight position={[3.2, -0.5, 2.4]} intensity={14} distance={10} color="#f59e0b" />

          <Environment resolution={128} frames={1}>
            <Lightformer
              form="ring"
              intensity={2.0}
              color="#d946ef"
              position={[0, 4, 2]}
              scale={6}
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              color="#f59e0b"
              position={[-4, 1, 3]}
              scale={[3, 2, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              color="#3b82f6"
              position={[4, 2, -2]}
              scale={[4, 2, 1]}
            />
          </Environment>

          <ParticleField accentColor="#c084fc" />
          <CyberController
            accentColor={accentColor}
            scrollRef={scrollRef}
            pointerRef={pointerRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
