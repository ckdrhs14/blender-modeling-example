"use client";

import dynamic from "next/dynamic";

const SceneViewer = dynamic(() => import("@/components/SceneViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-zinc-200 bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-zinc-100" />
      <div className="p-5 border-t border-zinc-100">
        <div className="h-4 w-24 rounded bg-zinc-200" />
      </div>
    </div>
  ),
});

type MaterialOverrideMap = Record<string, {
  color?: string;
  roughness?: number;
  metalness?: number;
  texturePath?: string;
  emissive?: string;
  emissiveIntensity?: number;
}>;

// ─────────────────────────────────────────
// Equipment — 원본 장비 모델
// ─────────────────────────────────────────
const equipment = [
  {
    title: "CIRUS 500",
    description: "CIRUS 500",
    modelPath: "/models/cirus500.glb",
  },
  {
    title: "CT-800A",
    description: "CT-800A",
    modelPath: "/models/CT-800A.glb",
  },
  {
    title: "HLM-7000P",
    description: "HLM-7000P",
    modelPath: "/models/hlm-7000p.glb",
  },
];

// ─────────────────────────────────────────
// Modeling After — v1 ~ v7 후작업 모델
// ─────────────────────────────────────────
const modelingAfter: {
  title: string;
  description: string;
  modelPath: string;
  materialOverrides: MaterialOverrideMap;
}[] = [
  // ── V1: robot_head_v3_bisect (머티리얼 6개, 최초 분리) ──
  {
    title: "V1 — Bisect",
    description: "머티리얼 6개 분리, 노멀 보정",
    modelPath: "/models/robot_head_v3_bisect.glb",
    materialOverrides: {
      body_main: { color: "#e0e0e0", roughness: 0.35, metalness: 0 },
      screen: { color: "#050510", roughness: 0.1, metalness: 0, emissive: "#00e5ff", emissiveIntensity: 1.2 },
      screen_frame: { color: "#111111", roughness: 0.1, metalness: 0.5 },
      top_head: { color: "#d8d8d8", roughness: 0.3, metalness: 0 },
      side_panel: { color: "#2a2a2a", roughness: 0.35, metalness: 0.7 },
      chin_base: { color: "#b0b0b0", roughness: 0.45, metalness: 0.1 },
    },
  },

  // ── V2: robot_head_v4_detail (머티리얼 15개, 좌우 분리) ──
  {
    title: "V2 — Detail",
    description: "머티리얼 15개, 좌우 분리 + 세부 파츠",
    modelPath: "/models/robot_head_v4_detail.glb",
    materialOverrides: {
      body_main: { color: "#e0e0e0", roughness: 0.35, metalness: 0 },
      screen: { color: "#050510", roughness: 0.05, metalness: 0, emissive: "#00e5ff", emissiveIntensity: 1.2 },
      screen_frame: { color: "#111111", roughness: 0.08, metalness: 0.6 },
      top_head: { color: "#d8d8d8", roughness: 0.3, metalness: 0 },
      ear_left: { color: "#333333", roughness: 0.3, metalness: 0.9 },
      ear_right: { color: "#333333", roughness: 0.3, metalness: 0.9 },
      eye_left: { color: "#0a0a0a", roughness: 0.02, metalness: 0.2, emissive: "#4fc3f7", emissiveIntensity: 0.9 },
      eye_right: { color: "#0a0a0a", roughness: 0.02, metalness: 0.2, emissive: "#4fc3f7", emissiveIntensity: 0.9 },
      vent_left: { color: "#1a1a1a", roughness: 0.4, metalness: 0.85 },
      vent_right: { color: "#1a1a1a", roughness: 0.4, metalness: 0.85 },
      mouth_area: { color: "#0a0a0a", roughness: 0.5, metalness: 0 },
      chin_base: { color: "#b0b0b0", roughness: 0.45, metalness: 0.1 },
      back_panel: { color: "#222222", roughness: 0.35, metalness: 0.7 },
      side_left: { color: "#2a2a2a", roughness: 0.35, metalness: 0.6 },
      side_right: { color: "#2a2a2a", roughness: 0.35, metalness: 0.6 },
    },
  },

  // ── V3: robot_head_v5_clean (머티리얼 13개, 독립 메시) ──
  {
    title: "V3 — Clean",
    description: "머티리얼 13개, 독립 메시 분리, 노멀 클린",
    modelPath: "/models/robot_head_v5_clean.glb",
    materialOverrides: {
      body_main: { color: "#f0f0f3", roughness: 0.32, metalness: 0.02 },
      screen: { color: "#0a0e14", roughness: 0.03, metalness: 0, emissive: "#00d4ff", emissiveIntensity: 1.5 },
      screen_frame: { color: "#1a1a1e", roughness: 0.15, metalness: 0.4 },
      top_head: { color: "#d5d5da", roughness: 0.25, metalness: 0.03 },
      eye_left: { color: "#0a0a10", roughness: 0.02, metalness: 0.15, emissive: "#42a5f5", emissiveIntensity: 1.0 },
      eye_right: { color: "#0a0a10", roughness: 0.02, metalness: 0.15, emissive: "#42a5f5", emissiveIntensity: 1.0 },
      vent_left: { color: "#3a3a40", roughness: 0.45, metalness: 0.75 },
      vent_right: { color: "#3a3a40", roughness: 0.45, metalness: 0.75 },
      mouth_area: { color: "#141418", roughness: 0.5, metalness: 0.05 },
      chin_base: { color: "#dcdce0", roughness: 0.42, metalness: 0.02 },
      back_panel: { color: "#b0b0b5", roughness: 0.4, metalness: 0.15 },
      side_left: { color: "#c0c0c5", roughness: 0.38, metalness: 0.08 },
      side_right: { color: "#c0c0c5", roughness: 0.38, metalness: 0.08 },
    },
  },

  // ── V4: robot_head_v6_final (머티리얼 13개, PBR 강화) ──
  {
    title: "V4 — Final",
    description: "머티리얼 13개, PBR 강화",
    modelPath: "/models/robot_head_v6_final.glb",
    materialOverrides: {
      body_main: { color: "#f2f2f5", roughness: 0.28, metalness: 0.03 },
      screen: { color: "#060810", roughness: 0.02, metalness: 0, emissive: "#00d4ff", emissiveIntensity: 1.8 },
      screen_frame: { color: "#0e0e12", roughness: 0.06, metalness: 0.5 },
      top_head: { color: "#d8d8dd", roughness: 0.22, metalness: 0.03 },
      eye_left: { color: "#08080e", roughness: 0.01, metalness: 0.1, emissive: "#29b6f6", emissiveIntensity: 1.2 },
      eye_right: { color: "#08080e", roughness: 0.01, metalness: 0.1, emissive: "#29b6f6", emissiveIntensity: 1.2 },
      vent_left: { color: "#38383e", roughness: 0.42, metalness: 0.8 },
      vent_right: { color: "#38383e", roughness: 0.42, metalness: 0.8 },
      mouth_area: { color: "#101014", roughness: 0.45, metalness: 0.08 },
      chin_base: { color: "#e0dfe2", roughness: 0.4, metalness: 0.02 },
      back_panel: { color: "#aaabb0", roughness: 0.38, metalness: 0.2 },
      side_left: { color: "#c2c3c8", roughness: 0.35, metalness: 0.1 },
      side_right: { color: "#c2c3c8", roughness: 0.35, metalness: 0.1 },
    },
  },

  // ── V5: robot_head_final (머티리얼 15개, 프레임 3분할) ──
  {
    title: "V5 — Final (Frame Split)",
    description: "머티리얼 15개, 프레임 3분할, 최종",
    modelPath: "/models/robot_head_final.glb",
    materialOverrides: {
      body_main: { color: "#f3f3f6", roughness: 0.26, metalness: 0.02 },
      screen: { color: "#040608", roughness: 0.02, metalness: 0, emissive: "#00d4ff", emissiveIntensity: 2.0 },
      frame_top: { color: "#0c0c10", roughness: 0.05, metalness: 0.55 },
      frame_bottom_left: { color: "#0e0e12", roughness: 0.06, metalness: 0.5 },
      frame_bottom_right: { color: "#0e0e12", roughness: 0.06, metalness: 0.5 },
      top_head: { color: "#dcdce0", roughness: 0.2, metalness: 0.03 },
      eye_left: { color: "#06060c", roughness: 0.01, metalness: 0.1, emissive: "#29b6f6", emissiveIntensity: 1.4 },
      eye_right: { color: "#06060c", roughness: 0.01, metalness: 0.1, emissive: "#29b6f6", emissiveIntensity: 1.4 },
      vent_left: { color: "#353540", roughness: 0.4, metalness: 0.85 },
      vent_right: { color: "#353540", roughness: 0.4, metalness: 0.85 },
      mouth_area: { color: "#0c0c10", roughness: 0.5, metalness: 0.06 },
      chin_base: { color: "#e2e1e4", roughness: 0.38, metalness: 0.02 },
      back_panel: { color: "#a8a9ae", roughness: 0.36, metalness: 0.22 },
      side_left: { color: "#c4c5ca", roughness: 0.32, metalness: 0.1 },
      side_right: { color: "#c4c5ca", roughness: 0.32, metalness: 0.1 },
    },
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 px-8 py-6 bg-white">
        <h1 className="text-2xl font-bold tracking-tight">
          Equipment 3D References
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          장비 모델 레퍼런스 뷰어
        </p>
      </header>

      <main className="p-8 max-w-5xl mx-auto space-y-12">
        {/* Equipment */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Equipment</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {equipment.map((item) => (
              <SceneViewer
                key={item.modelPath}
                title={item.title}
                description={item.description}
                modelPath={item.modelPath}
                bgColor="#f5f5f5"
                envPreset="studio"
              />
            ))}
          </div>
        </section>

        {/* Modeling After */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Modeling After</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {modelingAfter.map((item) => (
              <SceneViewer
                key={item.modelPath}
                title={item.title}
                description={item.description}
                modelPath={item.modelPath}
                bgColor="#f5f5f5"
                envPreset="studio"
                materialOverrides={item.materialOverrides}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
