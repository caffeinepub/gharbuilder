import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useMousePosition } from "../../hooks/useMousePosition";

function FloatingCube({
  position,
  scale,
  speed,
  color,
}: {
  position: [number, number, number];
  scale: number;
  speed: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialY = position[1];

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += 0.005 * speed;
    meshRef.current.rotation.y += 0.007 * speed;
    meshRef.current.position.y =
      initialY + Math.sin(state.clock.elapsedTime * speed * 0.5) * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        wireframe
        emissive={color}
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

function BuildingStructure() {
  const groupRef = useRef<THREE.Group>(null);
  const mousePos = useMousePosition();

  useFrame((_state) => {
    if (!groupRef.current) return;
    const targetX = mousePos.current.x * 0.15;
    const targetY = mousePos.current.y * 0.1;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetX,
      0.05,
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetY,
      0.05,
    );
    groupRef.current.rotation.z += 0.001;
  });

  const purpleColor = "#7c3aed";
  const lightPurple = "#a855f7";

  return (
    <group ref={groupRef}>
      {/* Main building structure */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.5, 3, 1.5]} />
        <meshStandardMaterial
          color={purpleColor}
          wireframe
          emissive={purpleColor}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Tower top */}
      <mesh position={[0, 2.2, 0]}>
        <coneGeometry args={[0.8, 1.2, 4]} />
        <meshStandardMaterial
          color={lightPurple}
          wireframe
          emissive={lightPurple}
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Side wings */}
      <mesh position={[-1.5, -0.5, 0]}>
        <boxGeometry args={[1, 2, 1]} />
        <meshStandardMaterial
          color={purpleColor}
          wireframe
          emissive={purpleColor}
          emissiveIntensity={0.3}
        />
      </mesh>
      <mesh position={[1.5, -0.5, 0]}>
        <boxGeometry args={[1, 2, 1]} />
        <meshStandardMaterial
          color={purpleColor}
          wireframe
          emissive={purpleColor}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Base platform */}
      <mesh position={[0, -2, 0]}>
        <boxGeometry args={[4, 0.2, 4]} />
        <meshStandardMaterial
          color={lightPurple}
          wireframe
          emissive={lightPurple}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Grid lines */}
      <gridHelper args={[8, 8, "#4c1d95", "#3b0764"]} position={[0, -2.1, 0]} />
    </group>
  );
}

function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 200;

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    pointsRef.current.rotation.x = state.clock.elapsedTime * 0.01;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#7c3aed" size={0.05} transparent opacity={0.6} />
    </points>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#7c3aed" />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#a855f7" />
      <pointLight position={[0, 10, 0]} intensity={0.3} color="#6d28d9" />

      <BuildingStructure />
      <ParticleField />

      <FloatingCube
        position={[-5, 2, -3]}
        scale={0.4}
        speed={1.2}
        color="#7c3aed"
      />
      <FloatingCube
        position={[5, -1, -2]}
        scale={0.6}
        speed={0.8}
        color="#a855f7"
      />
      <FloatingCube
        position={[-4, -2, 1]}
        scale={0.3}
        speed={1.5}
        color="#6d28d9"
      />
      <FloatingCube
        position={[4, 3, -1]}
        scale={0.5}
        speed={1.0}
        color="#9333ea"
      />
      <FloatingCube
        position={[0, -4, -4]}
        scale={0.7}
        speed={0.6}
        color="#7c3aed"
      />
    </>
  );
}

export default function HeroScene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 60 }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <Scene />
    </Canvas>
  );
}
