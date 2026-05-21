"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, useGLTF, Center } from "@react-three/drei";
import { Suspense } from "react";

function Model({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

function Fallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#888" wireframe />
    </mesh>
  );
}

interface ModelViewerProps {
  title: string;
  modelPath: string;
  bgColor?: string;
}

export default function ModelViewer({
  title,
  modelPath,
  bgColor = "#1a1a2e",
}: ModelViewerProps) {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden border border-white/10 bg-zinc-900">
      <div className="aspect-square w-full" style={{ background: bgColor }}>
        <Canvas camera={{ position: [0, 1.5, 3], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <Suspense fallback={<Fallback />}>
            <Model path={modelPath} />
            <Environment preset="studio" />
          </Suspense>
          <OrbitControls
            enablePan={false}
            minDistance={1}
            maxDistance={10}
            autoRotate
            autoRotateSpeed={2}
          />
        </Canvas>
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-white">{title}</h3>
      </div>
    </div>
  );
}
