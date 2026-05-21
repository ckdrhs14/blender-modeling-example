"use client";

import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  useGLTF,
  Center,
  Lightformer,
} from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  N8AO,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";

/**
 * 머티리얼 오버라이드 설정
 * - color: 해당 파츠의 색상 변경
 * - roughness / metalness: PBR 속성
 * - texturePath: 이미지 텍스처 적용 (화면 캡쳐 등)
 * - emissive / emissiveIntensity: 자체 발광 (디스플레이용)
 */
interface MaterialOverride {
  color?: string;
  roughness?: number;
  metalness?: number;
  texturePath?: string;
  emissive?: string;
  emissiveIntensity?: number;
}

function useTextureMap(materialOverrides: Record<string, MaterialOverride>) {
  const texturePaths = useMemo(() => {
    const paths: string[] = [];
    Object.values(materialOverrides).forEach((ov) => {
      if (ov.texturePath) paths.push(ov.texturePath);
    });
    return paths;
  }, [materialOverrides]);

  const [textureMap, setTextureMap] = useState<Record<string, THREE.Texture>>(
    {},
  );

  useEffect(() => {
    if (texturePaths.length === 0) return;

    const loader = new THREE.TextureLoader();
    const map: Record<string, THREE.Texture> = {};
    let cancelled = false;

    Promise.all(
      texturePaths.map(
        (p) =>
          new Promise<[string, THREE.Texture]>((resolve, reject) => {
            loader.load(p, (tex) => resolve([p, tex]), undefined, reject);
          }),
      ),
    ).then((results) => {
      if (cancelled) return;
      results.forEach(([p, tex]) => {
        map[p] = tex;
      });
      setTextureMap(map);
    });

    return () => {
      cancelled = true;
    };
  }, [texturePaths]);

  return textureMap;
}

function Model({
  path,
  scale = 1,
  materialOverrides = {},
}: {
  path: string;
  scale?: number;
  materialOverrides?: Record<string, MaterialOverride>;
}) {
  const { scene } = useGLTF(path);
  const textureMap = useTextureMap(materialOverrides);

  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          const matName = child.material.name || child.name;
          const override = materialOverrides[matName];

          if (override) {
            const mat = child.material as THREE.MeshStandardMaterial;

            if (override.color) {
              mat.color.set(override.color);
            }
            if (override.roughness !== undefined) {
              mat.roughness = override.roughness;
            }
            if (override.metalness !== undefined) {
              mat.metalness = override.metalness;
            }
            if (override.emissive) {
              mat.emissive.set(override.emissive);
              mat.emissiveIntensity = override.emissiveIntensity ?? 1;
            }
            if (override.texturePath && textureMap[override.texturePath]) {
              const tex = textureMap[override.texturePath];
              tex.flipY = false;
              tex.colorSpace = THREE.SRGBColorSpace;
              mat.map = tex;
            }

            mat.side = THREE.DoubleSide;
            mat.envMapIntensity = 1.2;
            mat.needsUpdate = true;
          } else {
            const mat = child.material as THREE.MeshStandardMaterial;
            mat.side = THREE.DoubleSide;
            mat.envMapIntensity = 1.2;
            mat.needsUpdate = true;
          }
        }
      }
    });
  }, [scene, materialOverrides, textureMap]);

  return (
    <Center>
      <primitive object={scene} scale={scale} />
    </Center>
  );
}

function LoadingBox() {
  return (
    <mesh rotation={[0, Math.PI / 4, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ccc" wireframe />
    </mesh>
  );
}

type EnvPreset =
  | "studio"
  | "city"
  | "sunset"
  | "dawn"
  | "night"
  | "forest"
  | "apartment"
  | "warehouse"
  | "lobby"
  | "park";

interface SceneViewerProps {
  title: string;
  description?: string;
  modelPath: string;
  scale?: number;
  bgColor?: string;
  envPreset?: EnvPreset;
  autoRotate?: boolean;
  enablePostProcessing?: boolean;
  materialOverrides?: Record<string, MaterialOverride>;
}

export default function SceneViewer({
  title,
  description,
  modelPath,
  scale = 1,
  bgColor = "#f0f0f0",
  envPreset = "studio",
  autoRotate = true,
  enablePostProcessing = true,
  materialOverrides = {},
}: SceneViewerProps) {
  return (
    <div className="group flex flex-col rounded-2xl overflow-hidden border border-zinc-200 bg-white transition-all hover:shadow-xl">
      <div
        className="relative aspect-[4/3] w-full"
        style={{ background: bgColor }}
      >
        <Canvas
          camera={{ position: [0, 1.2, 3], fov: 40 }}
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: true,
            toneMapping: THREE.NoToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
            powerPreference: "high-performance",
          }}
        >
          <color attach="background" args={[bgColor]} />

          <ambientLight intensity={0.2} />

          <directionalLight
            position={[4, 6, 4]}
            intensity={1.8}
            castShadow
            shadow-mapSize={2048}
            shadow-bias={-0.0001}
            shadow-camera-near={0.1}
            shadow-camera-far={20}
            shadow-camera-left={-3}
            shadow-camera-right={3}
            shadow-camera-top={3}
            shadow-camera-bottom={-3}
          />

          <directionalLight
            position={[-3, 3, 2]}
            intensity={0.6}
            color="#e0e4ef"
          />

          <directionalLight
            position={[0, 4, -5]}
            intensity={0.5}
            color="#dde0e8"
          />

          <directionalLight
            position={[0, -2, 2]}
            intensity={0.15}
            color="#f5f5f5"
          />

          <Suspense fallback={<LoadingBox />}>
            <Model
              path={modelPath}
              scale={scale}
              materialOverrides={materialOverrides}
            />

            <Environment preset={envPreset} environmentIntensity={0.6}>
              <Lightformer
                intensity={0.8}
                rotation-x={Math.PI / 2}
                position={[0, 4, 0]}
                scale={[10, 1, 1]}
                color="#ffffff"
              />
              <Lightformer
                intensity={0.4}
                rotation-y={Math.PI / 2}
                position={[-5, 1, 0]}
                scale={[10, 2, 1]}
                color="#eef0f5"
              />
              <Lightformer
                intensity={0.4}
                rotation-y={-Math.PI / 2}
                position={[5, 1, 0]}
                scale={[10, 2, 1]}
                color="#eef0f5"
              />
              <Lightformer
                intensity={0.3}
                position={[0, 1, -5]}
                scale={[10, 3, 1]}
                color="#d0d5e0"
              />
            </Environment>
          </Suspense>

          {enablePostProcessing && (
            <EffectComposer>
              <N8AO
                aoRadius={0.3}
                intensity={0.4}
                distanceFalloff={0.3}
              />
              <Bloom
                luminanceThreshold={0.9}
                luminanceSmoothing={0.4}
                intensity={0.3}
                mipmapBlur
              />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
              <Vignette offset={0.3} darkness={0.25} />
            </EffectComposer>
          )}

          <OrbitControls
            enablePan={false}
            minDistance={1.5}
            maxDistance={8}
            autoRotate={autoRotate}
            autoRotateSpeed={1}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 6}
          />
        </Canvas>

        <div className="absolute top-3 right-3 rounded-full bg-white/70 px-3 py-1 text-xs text-zinc-500 backdrop-blur">
          drag to rotate
        </div>
      </div>

      <div className="p-5 border-t border-zinc-100">
        <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-zinc-500">{description}</p>
        )}
      </div>
    </div>
  );
}
