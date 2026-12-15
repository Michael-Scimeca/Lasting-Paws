"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { WRAP_PAPERS, type WrapPaperId } from "@/data/wrap-papers";
import { WAX_SEAL_OPTIONS, OFFICIAL_WAX_SEAL_ID } from "@/data/wax-seals";
import { drawKeepsakeFrameOnly, type WrapRenderAssets } from "@/lib/wrap-styles-engine";
import styles from "./wrap-paper-3d.module.css";

type FoldPattern = "workshop-ref" | "sync-4" | "vertical-first" | "diamond";
type SealFinish = "matte-tape" | "wax-paw" | "satin-ribbon" | "jute-twine";
type CameraPreset = "overhead" | "studio" | "low";
type LabelMode = "pet" | "person";

interface WrapPaper3DStudioProps {
  petName: string;
  selectedPaper: "auto" | WrapPaperId;
  onSelectPaper?: (id: WrapPaperId) => void;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function seg(p: number, a: number, b: number) {
  return clamp01((p - a) / (b - a));
}

function easeInOut(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOut(t: number) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Generates a realistic 512x512 procedural matte cotton paper micro-fiber bump & roughness map
 * so Three.js PBR lighting catches authentic tactile paper grain and crease valleys.
 */
function createPaperFiberTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  // Deterministic soft cotton paper noise + subtle horizontal/vertical woven fibers
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const rowFiber = Math.sin(y * 0.42) * 5 + Math.cos(y * 1.15) * 3;
    for (let x = 0; x < size; x++) {
      const colFiber = Math.sin(x * 0.37) * 4;
      const grain = (rand() - 0.5) * 44;
      const fine = Math.sin(x * 0.11 + y * 0.08) * 6;
      const val = Math.max(0, Math.min(255, Math.round(132 + grain + rowFiber + colFiber + fine)));
      const idx = (y * size + x) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle organic paper pulp flecks
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 650; i++) {
    const fx = rand() * size;
    const fy = rand() * size;
    const fl = 3 + rand() * 9;
    const fa = rand() * Math.PI * 2;
    ctx.strokeStyle = rand() > 0.5 ? "#ffffff" : "#222222";
    ctx.lineWidth = 0.6 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  return tex;
}

/**
 * Generates a high-res canvas texture of the handcrafted walnut + birch keepsake frame
 * with clay paw print, fur vial, pet portrait, engraving, and leather collar.
 */
function buildKeepsakeCanvasTexture(
  petName: string,
  imgs: {
    walnut: HTMLImageElement | null;
    birch: HTMLImageElement | null;
    clay: HTMLImageElement | null;
    vial: HTMLImageElement | null;
    portrait: HTMLImageElement | null;
    collar: HTMLImageElement | null;
  }
): THREE.CanvasTexture {
  const cw = 800;
  const ch = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d")!;
  const assets: WrapRenderAssets = {
    paperImg: null,
    paperColor: "#1F2321",
    paperDark: true,
    walnutImg: imgs.walnut,
    birchImg: imgs.birch,
    clayImg: imgs.clay,
    vialImg: imgs.vial,
    portraitImg: imgs.portrait,
    collarImg: imgs.collar,
  };
  drawKeepsakeFrameOnly(ctx, { x: 0, y: 0, w: cw, h: ch }, assets, petName);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Composites personalized pet or recipient typography cleanly onto the Nano Banana
 * archival cotton-paper & antique-gold double-hairline presentation label.
 */
function buildParcelLabelTexture(
  labelBg: HTMLImageElement | null,
  mode: LabelMode,
  petName: string,
  personName: string
): THREE.CanvasTexture {
  const cw = 1024;
  const ch = 634;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d")!;

  if (labelBg && labelBg.complete && labelBg.naturalWidth > 0) {
    ctx.drawImage(labelBg, 0, 0, cw, ch);
  } else {
    ctx.fillStyle = "#F3ECE0";
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = "#B8924A";
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, cw - 64, ch - 64);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 46, cw - 92, ch - 92);
  }

  const primaryText = (
    mode === "person"
      ? personName.trim() || "Sarah Mitchell"
      : petName.trim() || "Cody"
  ).toUpperCase();
  const eyebrow = mode === "person" ? "HANDCRAFTED FOR" : "IN LOVING MEMORY OF";
  const subNote =
    mode === "person" && petName.trim()
      ? `IN MEMORY OF ${petName.trim().toUpperCase()}  ·  LASTING PAWS`
      : "LASTING PAWS  ·  SCHAUMBURG, IL";

  // Resolve the actual next/font/google Barlow Condensed family used for the Lasting Paws logo & headlines
  const displayFamily =
    typeof window !== "undefined"
      ? getComputedStyle(document.documentElement)
          .getPropertyValue("--font-barlow-condensed")
          .trim() || '"Barlow Condensed", sans-serif'
      : '"Barlow Condensed", sans-serif';

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Subtle eyebrow beneath the Nano Banana debossed gold paw mark
  ctx.fillStyle = "#8C6D34";
  ctx.font = `800 24px ${displayFamily}`;
  ctx.fillText(eyebrow.split("").join(" "), cw / 2, ch * 0.36);

  // Main personalized hero name in bold Lasting Paws logo/headline Barlow Condensed 900
  const maxTextW = cw * 0.78;
  let fontSize = primaryText.length > 14 ? 96 : primaryText.length > 9 ? 118 : 146;
  ctx.fillStyle = "#1F2321";
  while (fontSize > 48) {
    ctx.font = `900 ${fontSize}px ${displayFamily}`;
    if (ctx.measureText(primaryText).width <= maxTextW) break;
    fontSize -= 4;
  }
  ctx.fillText(primaryText, cw / 2, ch * 0.56);

  // Thin antique-gold separator rule
  ctx.strokeStyle = "rgba(184, 146, 74, 0.58)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cw * 0.34, ch * 0.72);
  ctx.lineTo(cw * 0.66, ch * 0.72);
  ctx.stroke();

  // Workshop footer mark
  ctx.fillStyle = "#6E5D49";
  ctx.font = `800 22px ${displayFamily}`;
  ctx.fillText(subNote.split("").join(" "), cw / 2, ch * 0.81);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

interface WingGrid {
  mesh: THREE.Mesh;
  geom: THREE.BufferGeometry;
  segU: number;
  segV: number;
}

function createWingGrid(segU: number, segV: number, mat: THREE.Material): WingGrid {
  const vertCount = (segU + 1) * (segV + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);

  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, geom, segU, segV };
}

/**
 * Updates a subdivided 3D paper wing mesh that physically lies flat on the wooden bench
 * behind the keepsake frame at fold=0, climbs UP the frame's 3D side wall (height D),
 * and folds OVER the front face of the frame at fold=1 with real elastic paper curl/flex
 * and continuous world-space UVs so the wrapping paper pattern bends naturally in 3D!
 */
function updateWingMesh(
  grid: WingGrid,
  opts: {
    side: "left" | "right" | "top" | "bottom";
    W: number;
    H: number;
    D: number;
    wingLen: number;
    sheetHalfW: number;
    sheetHalfH: number;
    fold: number;
    /** Span of outer edge along the perpendicular axis at fold=0 vs fold=1 */
    outerSpanStart: [number, number];
    outerSpanEnd: [number, number];
    /** Base thickness stack layer (so folded flaps never z-fight) */
    layerY: number;
    /** Outward wall clearance outside the keepsake frame edges (prevents z-fighting with walnut sides) */
    wallPad?: number;
    /** Elastic paper curl / bow strength while airborne */
    flex: number;
    /** Extra pinch toward center tip for diamond style (0 = trapezoid, 1 = triangle point) */
    diamondPoint?: boolean;
  }
) {
  const {
    side,
    W,
    H,
    D,
    wingLen,
    sheetHalfW,
    sheetHalfH,
    fold,
    outerSpanStart,
    outerSpanEnd,
    layerY,
    wallPad = 0.014,
    flex,
    diamondPoint = false,
  } = opts;

  const { segU, segV, geom } = grid;
  const posAttr = geom.getAttribute("position") as THREE.BufferAttribute;
  const uvAttr = geom.getAttribute("uv") as THREE.BufferAttribute;

  const f = clamp01(fold);
  // Segment 1 (0..wallH) bends from 0 -> 90deg climbing the frame side wall;
  // Segment 2 (wallH..wingLen) bends from 0 -> 90deg (total 180deg) laying across the frame face!
  const wallBaseY = 0.003;
  const wallH = D + 0.014;
  const wallSegs = Math.min(3, Math.max(1, segU - 2));
  const topSegs = Math.max(1, segU - wallSegs);
  const topLen = Math.max(0.001, wingLen - wallH);

  const wallAngle = easeInOut(clamp01(f * 2.05)) * (Math.PI / 2);
  const topAngle = easeInOut(clamp01((f - 0.36) / 0.64)) * (Math.PI / 2);
  const totalAngle = wallAngle + topAngle;
  const airborne = Math.sin(f * Math.PI);
  const layerOffset = layerY * clamp01((f - 0.4) / 0.45);

  const isHoriz = side === "left" || side === "right";
  const sign = side === "left" || side === "top" ? -1 : 1;
  const hingeCoord = isHoriz ? (W / 2 + wallPad) * sign : (H / 2 + wallPad) * sign;
  const baseHalfSpan = (isHoriz ? H / 2 : W / 2) + wallPad;

  const tuckT = easeInOut(clamp01((f - 0.08) / 0.72));
  const spanMin = outerSpanStart[0] + (outerSpanEnd[0] - outerSpanStart[0]) * tuckT;
  const spanMax = outerSpanStart[1] + (outerSpanEnd[1] - outerSpanStart[1]) * tuckT;
  const uWall = wallH / Math.max(0.001, wingLen);

  let idx = 0;
  for (let j = 0; j <= segV; j++) {
    const vNorm = j / segV; // 0..1 across width of flap
    const vCentered = vNorm * 2 - 1; // -1..1

    const edgeCoord = vCentered * baseHalfSpan;
    const flatOuter = outerSpanStart[0] + (outerSpanStart[1] - outerSpanStart[0]) * vNorm;
    const outerCoord = diamondPoint ? 0 : spanMin + (spanMax - spanMin) * vNorm;
    const wallTopCross =
      (edgeCoord + (flatOuter - edgeCoord) * uWall) * (1 - tuckT) + edgeCoord * tuckT;

    for (let i = 0; i <= segU; i++) {
      // Dedicate i = 0..wallSegs to the vertical side wall so a vertex row lands
      // EXACTLY on the top crease (dist = wallH) instead of chamfering across the frame corner.
      const isWall = i <= wallSegs;
      const t1 = isWall ? i / wallSegs : 1;
      const t2 = isWall ? 0 : (i - wallSegs) / topSegs;
      const dist = isWall ? t1 * wallH : wallH + t2 * topLen;
      const uNorm = dist / Math.max(0.001, wingLen);

      // For UVs, ALWAYS use the flat unfolded sheet coordinates so the texture stays glued to the paper!
      const flatCross = edgeCoord + (flatOuter - edgeCoord) * uNorm;
      const flatOut = hingeCoord + sign * dist;
      const flatX = isHoriz ? flatOut : flatCross;
      const flatZ = isHoriz ? flatCross : flatOut;
      const uTex = clamp01((flatX + sheetHalfW) / (sheetHalfW * 2));
      const vTex = clamp01(1 - (flatZ + sheetHalfH) / (sheetHalfH * 2));
      uvAttr.setXY(idx, uTex, vTex);

      // Keep the entire side wall at full box width once tucked so corner edges never expose walnut wood;
      // taper into the trapezoid only along the top flap (i > wallSegs).
      const curCross = isWall
        ? flatCross + (edgeCoord - flatCross) * tuckT
        : wallTopCross + (outerCoord - wallTopCross) * t2;

      // Actual 3D (outAxis, y) along the 2-segment hinged paper path
      let outAxis: number;
      let yPos: number;

      if (isWall) {
        // Side wall segment climbing from bottom sheet up past the frame top edge
        outAxis = hingeCoord + sign * dist * Math.cos(wallAngle);
        yPos = wallBaseY + dist * Math.sin(wallAngle) + layerOffset * t1;
      } else {
        // Top flap segment starting from the crisp 90° top lip of the side wall
        const s2 = dist - wallH;
        const cornerOut = hingeCoord + sign * wallH * Math.cos(wallAngle);
        const cornerY = wallBaseY + wallH * Math.sin(wallAngle) + layerOffset;

        // Elastic paper bow/curl: paper gently arches upward & lags at the free outer tip while moving!
        const bow = airborne * flex * (t2 * t2) * 0.42;
        const subtleFlutter = airborne * flex * Math.sin(vNorm * Math.PI) * t2 * 0.09;
        const localAngle = totalAngle - bow * 0.55;

        outAxis = cornerOut + sign * s2 * Math.cos(localAngle);
        yPos = cornerY + s2 * Math.sin(localAngle) + subtleFlutter + (1 - airborne) * layerY * 0.25 * t2;
      }

      // Soft paper resting height on table when flat (f ~ 0) with micro-crease ripple
      if (f < 0.04) {
        const ripple = Math.sin(uNorm * Math.PI) * Math.cos(vCentered * Math.PI) * 0.012 * (1 - f / 0.04);
        yPos = Math.max(wallBaseY, yPos + ripple);
      }

      const px = isHoriz ? outAxis : curCross;
      const pz = isHoriz ? curCross : outAxis;
      posAttr.setXYZ(idx, px, yPos, pz);
      idx++;
    }
  }

  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  geom.computeVertexNormals();
}

export function WrapPaper3DStudio({
  petName,
  selectedPaper,
  onSelectPaper,
}: WrapPaper3DStudioProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [pattern, setPattern] = useState<FoldPattern>("workshop-ref");
  const [finish, setFinish] = useState<SealFinish>("wax-paw");
  const [labelMode, setLabelMode] = useState<LabelMode>("pet");
  const [personName, setPersonName] = useState<string>("Sarah Mitchell");
  /** Which of the ten designed seals is pressed into the wax. Defaults to the
      official brand seal, so the studio opens exactly as it did before. */
  const [sealId, setSealId] = useState<string>(OFFICIAL_WAX_SEAL_ID);
  const sealIdRef = useRef<string>(OFFICIAL_WAX_SEAL_ID);
  const [paperId, setPaperId] = useState<WrapPaperId>(
    selectedPaper === "auto" ? "charcoal-woodgrain" : selectedPaper
  );
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("studio");
  const [progress, setProgress] = useState<number>(0.24);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [paperFlex, setPaperFlex] = useState<number>(0.65);
  const [fiberBump, setFiberBump] = useState<number>(0.022);
  const [lightAngle, setLightAngle] = useState<number>(38);
  const [lightIntensity, setLightIntensity] = useState<number>(2.1);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [webglRetry, setWebglRetry] = useState<number>(0);

  const stateRef = useRef({
    pattern,
    finish,
    paperId,
    progress,
    paperFlex,
    fiberBump,
    lightAngle,
    lightIntensity,
    orbitYaw: 0,
    orbitPitch: 0.36, // radians off straight-down overhead (0.01 = 90° flat, 0.36 = 21° studio tilt)
  });

  stateRef.current.pattern = pattern;
  stateRef.current.finish = finish;
  stateRef.current.paperId = paperId;
  stateRef.current.progress = progress;
  stateRef.current.paperFlex = paperFlex;
  stateRef.current.fiberBump = fiberBump;
  stateRef.current.lightAngle = lightAngle;
  stateRef.current.lightIntensity = lightIntensity;

  // Sync external paper picker if user picks a specific paper in gallery toolbar
  useEffect(() => {
    if (selectedPaper !== "auto") {
      setPaperId(selectedPaper);
    }
  }, [selectedPaper]);

  const animRef = useRef<{ playing: boolean; from: number; to: number; start: number; dur: number } | null>(null);
  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    keyLight: THREE.DirectionalLight;
    paperMat: THREE.MeshPhysicalMaterial;
    frameFaceMat: THREE.MeshStandardMaterial;
    redrawScene: () => void;
    loadPaperTexture: (id: WrapPaperId) => void;
    loadSealTexture: (id: string) => void;
    refreshKeepsakeFace: (name: string) => void;
    refreshParcelLabel: (mode: LabelMode, pet: string, person: string) => void;
  } | null>(null);

  // Apply camera preset smoothly
  useEffect(() => {
    if (cameraPreset === "overhead") {
      stateRef.current.orbitPitch = 0.02;
      stateRef.current.orbitYaw = 0;
    } else if (cameraPreset === "studio") {
      stateRef.current.orbitPitch = 0.34;
      stateRef.current.orbitYaw = 0.08;
    } else {
      stateRef.current.orbitPitch = 0.68;
      stateRef.current.orbitYaw = 0.22;
    }
    threeRef.current?.redrawScene();
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    const width = container.clientWidth || 840;
    const height = container.clientHeight || 520;
    let redrawScene: () => void = () => {};

    // 1. WebGL Renderer with soft shadows + filmic tone mapping (safe fallback if WebGL is unavailable)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
      setWebglError(null);
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : "WebGL 3D context could not be created in this browser."
      );
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) {
        setWebglError("WebGL context was temporarily lost — click Retry to restore the 3D view.");
      }
    };
    const onContextRestored = () => {
      if (!disposed) {
        setWebglError(null);
        redrawScene();
      }
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    // 2. Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#1E1712");

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);

    // 3. Physically-Based Studio Lighting (matches warm side-lit workshop window!)
    const hemi = new THREE.HemisphereLight(0xfff5e4, 0x3b2a1c, 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d6, stateRef.current.lightIntensity);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.012;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbe8ff, 0.42);
    rimLight.position.set(6, 5, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffdfb8, 0.34);
    fillLight.position.set(-4, 3, 6);
    scene.add(fillLight);

    // 4. Rustic Wooden Workshop Bench (real Nano Banana photo!)
    const texLoader = new THREE.TextureLoader();
    const benchTex = texLoader.load("/images/wrap-papers/workshop-bench.jpg", () => {
      redrawScene();
    });
    benchTex.colorSpace = THREE.SRGBColorSpace;
    benchTex.anisotropy = 8;

    const benchMat = new THREE.MeshStandardMaterial({
      map: benchTex,
      roughness: 0.86,
      metalness: 0.02,
    });
    const bench = new THREE.Mesh(new THREE.PlaneGeometry(20, 15), benchMat);
    bench.rotation.x = -Math.PI / 2;
    bench.position.y = 0;
    bench.receiveShadow = true;
    scene.add(bench);

    // 5. Keepsake Frame Dimensions
    const W = 3.2;
    const H = 4.0;
    const D = 0.24;
    const sideW = W * 0.54 + D;
    const endH = H * 0.53 + D;
    const sheetHalfW = W / 2 + sideW;
    const sheetHalfH = H / 2 + endH;

    // 6. Real PBR Matte Cotton Wrapping Paper Material
    const fiberBumpTex = createPaperFiberTexture();
    const paperMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.91,
      metalness: 0.0,
      bumpMap: fiberBumpTex,
      bumpScale: stateRef.current.fiberBump,
      roughnessMap: fiberBumpTex,
      sheen: 0.34,
      sheenColor: new THREE.Color("#f0e6d2"),
      sheenRoughness: 0.85,
      side: THREE.DoubleSide,
    });

    const paperTexCache: Record<string, THREE.Texture> = {};
    const loadPaperTexture = (id: WrapPaperId) => {
      const meta = WRAP_PAPERS.find((wp) => wp.id === id) ?? WRAP_PAPERS[0];
      if (paperTexCache[id]) {
        paperMat.map = paperTexCache[id];
        paperMat.needsUpdate = true;
        redrawScene();
        return;
      }
      const tex = texLoader.load(meta.image, () => {
        paperMat.map = tex;
        paperMat.needsUpdate = true;
        redrawScene();
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      paperTexCache[id] = tex;
    };

    // Unified parcel pivot so the entire wrapped + wax-sealed parcel can lift and flip 180° cleanly
    const parcelPivot = new THREE.Group();
    parcelPivot.position.set(0, D / 2 + 0.005, 0);
    scene.add(parcelPivot);

    const parcelInner = new THREE.Group();
    parcelInner.position.set(0, -(D / 2 + 0.005), 0);
    parcelPivot.add(parcelInner);

    // Center base sheet lying directly under the keepsake frame (becomes seamless top face after 180° flip)
    const centerSheetGeom = new THREE.PlaneGeometry(W + 0.036, H + 0.036);
    const cUv = centerSheetGeom.getAttribute("uv") as THREE.BufferAttribute;
    for (let k = 0; k < cUv.count; k++) {
      const u = cUv.getX(k);
      const v = cUv.getY(k);
      const fx = (u - 0.5) * (W + 0.036);
      const fz = (0.5 - v) * (H + 0.036);
      cUv.setXY(k, (fx + sheetHalfW) / (sheetHalfW * 2), 1 - (fz + sheetHalfH) / (sheetHalfH * 2));
    }
    const centerSheet = new THREE.Mesh(centerSheetGeom, paperMat);
    centerSheet.rotation.x = -Math.PI / 2;
    centerSheet.position.y = 0.003;
    centerSheet.castShadow = true;
    centerSheet.receiveShadow = true;
    parcelInner.add(centerSheet);

    // 7. Real 3D Keepsake Frame resting on the sheet
    const walnutSideMat = new THREE.MeshStandardMaterial({
      color: "#4B2E1B",
      roughness: 0.72,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    });
    const frameFaceMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.65,
      metalness: 0.02,
    });
    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(W, D, H), [
      walnutSideMat,
      walnutSideMat,
      frameFaceMat, // +Y top face
      walnutSideMat,
      walnutSideMat,
      walnutSideMat,
    ]);
    frameMesh.position.set(0, 0.008 + D / 2, 0);
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    parcelInner.add(frameMesh);

    // Load keepsake frame textures and build live face canvas texture
    const keepsakeImgs = {
      walnut: null as HTMLImageElement | null,
      birch: null as HTMLImageElement | null,
      clay: null as HTMLImageElement | null,
      vial: null as HTMLImageElement | null,
      portrait: null as HTMLImageElement | null,
      collar: null as HTMLImageElement | null,
    };
    let currentPetName = petName;
    const refreshKeepsakeFace = (name: string) => {
      currentPetName = name;
      const prev = frameFaceMat.map;
      const next = buildKeepsakeCanvasTexture(name, keepsakeImgs);
      frameFaceMat.map = next;
      frameFaceMat.needsUpdate = true;
      if (prev) prev.dispose();
      redrawScene();
    };
    const loadImg = (src: string, onLoad: (im: HTMLImageElement) => void) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        onLoad(im);
        refreshKeepsakeFace(currentPetName);
      };
      im.src = src;
    };
    loadImg("/images/engraving-blanks/grain-walnut.jpg", (im) => (keepsakeImgs.walnut = im));
    loadImg("/images/engraving-blanks/grain-birch.jpg", (im) => (keepsakeImgs.birch = im));
    loadImg("/images/frame-builder/insert-clay-paw.png", (im) => (keepsakeImgs.clay = im));
    loadImg("/images/frame-builder/insert-fur-vial.png", (im) => (keepsakeImgs.vial = im));
    loadImg("/images/frame-builder/sample-pet-portrait.jpg", (im) => (keepsakeImgs.portrait = im));
    loadImg("/images/frame-builder/insert-collar-leather.png", (im) => (keepsakeImgs.collar = im));

    // 8. Four Subdivided Flexible 3D Paper Wings
    const wingLeft = createWingGrid(18, 14, paperMat);
    const wingRight = createWingGrid(18, 14, paperMat);
    const wingTop = createWingGrid(18, 14, paperMat);
    const wingBottom = createWingGrid(18, 14, paperMat);
    parcelInner.add(wingLeft.mesh, wingRight.mesh, wingTop.mesh, wingBottom.mesh);

    // 9. Real 3D Finishes (Matte Tape, Gold Wax Paw Seal, Satin Ribbon & Bow, Jute Twine)
    const tapeMat = new THREE.MeshPhysicalMaterial({
      color: "#EDEBE4",
      roughness: 0.42,
      metalness: 0.0,
      transparent: true,
      opacity: 0.34,
      clearcoat: 0.18,
      clearcoatRoughness: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tapeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.34), tapeMat);
    tapeMesh.rotation.x = -Math.PI / 2;
    tapeMesh.position.set(0, D + 0.068, -0.05);
    tapeMesh.visible = false;
    parcelInner.add(tapeMesh);

    // Gold Wax Paw Seal group — uses Official Seal #07 (Topographic Wood-Ring Paw) SVG + Bump Map
    const waxGroup = new THREE.Group();
    const waxMat = new THREE.MeshStandardMaterial({
      color: "#B98838",
      roughness: 0.32,
      metalness: 0.54,
    });
    const waxDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.51, 0.056, 48), waxMat);
    waxDisc.castShadow = true;
    waxDisc.receiveShadow = true;
    waxGroup.add(waxDisc);
    const waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.044, 14, 48), waxMat);
    waxRim.rotation.x = Math.PI / 2;
    waxRim.position.y = 0.028;
    waxGroup.add(waxRim);

    const sealTopMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      roughness: 0.3,
      metalness: 0.46,
      transparent: true,
      alphaTest: 0.08,
    });
    const sealTopPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12), sealTopMat);
    sealTopPlane.rotation.x = -Math.PI / 2;
    sealTopPlane.position.y = 0.038;
    waxGroup.add(sealTopPlane);

    /**
     * Each seal ships as a colour SVG (what you see) and a die SVG (the relief
     * the press would leave, used as the bump map). Swapping seals only replaces
     * these two textures, so the wax geometry and lighting never rebuild.
     *
     * A seal id that is not in the catalogue falls back to the official seal
     * rather than leaving the disc blank.
     */
    const loadSealTexture = (id: string) => {
      const meta =
        WAX_SEAL_OPTIONS.find((o) => o.id === id) ??
        WAX_SEAL_OPTIONS.find((o) => o.id === OFFICIAL_WAX_SEAL_ID) ??
        WAX_SEAL_OPTIONS[0];
      if (!meta) return;

      const rasterizeSvgToCanvasTex = (src: string, isColor: boolean, onReady: (tex: THREE.CanvasTexture) => void) => {
        const img = new Image();
        img.onload = () => {
          if (disposed) return;
          const c = document.createElement("canvas");
          c.width = 512;
          c.height = 512;
          const ctx = c.getContext("2d");
          if (!ctx) return;
          ctx.clearRect(0, 0, 512, 512);
          ctx.drawImage(img, 0, 0, 512, 512);
          const tex = new THREE.CanvasTexture(c);
          if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          onReady(tex);
        };
        img.src = src;
      };

      rasterizeSvgToCanvasTex(meta.svgColorSrc, true, (tex) => {
        sealTopMat.map?.dispose();
        sealTopMat.map = tex;
        sealTopMat.needsUpdate = true;
        redrawScene();
      });

      rasterizeSvgToCanvasTex(meta.svgDieSrc, false, (bTex) => {
        sealTopMat.bumpMap?.dispose();
        sealTopMat.bumpMap = bTex;
        sealTopMat.bumpScale = 0.035;
        sealTopMat.needsUpdate = true;
        redrawScene();
      });
    };

    waxGroup.position.set(0, D + 0.078, -0.05);
    waxGroup.visible = false;
    parcelInner.add(waxGroup);

    // 9B. Archival Nano Banana Cotton-Paper Front Presentation Label (mounts on smooth flipped front face!)
    const labelEdgeMat = new THREE.MeshStandardMaterial({
      color: "#E7DEC9",
      roughness: 0.9,
      metalness: 0.0,
    });
    const labelFaceMat = new THREE.MeshPhysicalMaterial({
      color: "#FFFFFF",
      roughness: 0.84,
      metalness: 0.04,
      bumpMap: fiberBumpTex,
      bumpScale: 0.008,
    });
    const labelW = 2.18;
    const labelH = 1.35;
    const labelMesh = new THREE.Mesh(new THREE.BoxGeometry(labelW, 0.016, labelH), [
      labelEdgeMat,
      labelEdgeMat,
      labelFaceMat, // +Y face (rotated so after 180° Z flip it faces straight +Y upright!)
      labelEdgeMat,
      labelEdgeMat,
      labelEdgeMat,
    ]);
    // Rotate 180° around Z so when parcelPivot flips 180° around Z, the label faces straight UP & reads upright!
    labelMesh.rotation.set(0, 0, Math.PI);
    labelMesh.castShadow = true;
    labelMesh.receiveShadow = true;
    labelMesh.visible = false;
    parcelInner.add(labelMesh);

    let labelBgImg: HTMLImageElement | null = null;
    let curLabelMode: LabelMode = labelMode;
    let curLabelPet = petName;
    let curLabelPerson = personName;
    const refreshParcelLabel = (mode: LabelMode, pet: string, person: string) => {
      curLabelMode = mode;
      curLabelPet = pet;
      curLabelPerson = person;
      if (disposed) return;
      const prev = labelFaceMat.map;
      const next = buildParcelLabelTexture(labelBgImg, mode, pet, person);
      labelFaceMat.map = next;
      labelFaceMat.needsUpdate = true;
      if (prev) prev.dispose();
      redrawScene();
    };
    const labelImgLoader = new Image();
    labelImgLoader.crossOrigin = "anonymous";
    labelImgLoader.onload = () => {
      if (disposed) return;
      labelBgImg = labelImgLoader;
      refreshParcelLabel(curLabelMode, curLabelPet, curLabelPerson);
    };
    labelImgLoader.src = "/images/wrap-papers/parcel-label-cream.jpg";
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) refreshParcelLabel(curLabelMode, curLabelPet, curLabelPerson);
      });
    }

    // Satin Ribbon + 3D Bow group
    const ribbonGroup = new THREE.Group();
    const satinMat = new THREE.MeshPhysicalMaterial({
      color: "#C8A054",
      roughness: 0.32,
      metalness: 0.18,
      sheen: 0.85,
      sheenColor: new THREE.Color("#FFE8AE"),
      sheenRoughness: 0.35,
    });
    const ribV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, H + 0.08), satinMat);
    ribV.position.set(0, D + 0.066, 0);
    ribV.castShadow = true;
    const ribH = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, 0.018, 0.28), satinMat);
    ribH.position.set(0, D + 0.072, -0.05);
    ribH.castShadow = true;
    ribbonGroup.add(ribV, ribH);
    const bowCenter = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), satinMat);
    bowCenter.position.set(0, D + 0.099, -0.05);
    bowCenter.castShadow = true;
    ribbonGroup.add(bowCenter);
    for (const [ang, sx] of [[0.4, 1], [-0.4, 1], [0.4, -1], [-0.4, -1]]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 10, 22), satinMat);
      loop.scale.set(1.3, 0.55, 0.65);
      loop.rotation.set(Math.PI / 2 - 0.25, 0, ang);
      loop.position.set(sx * 0.26, D + 0.104, -0.05 + ang * 0.28);
      loop.castShadow = true;
      ribbonGroup.add(loop);
    }
    ribbonGroup.visible = false;
    parcelInner.add(ribbonGroup);

    // Jute Twine group
    const juteGroup = new THREE.Group();
    const juteMat = new THREE.MeshStandardMaterial({
      color: "#A48458",
      roughness: 0.95,
      metalness: 0.0,
    });
    for (const dz of [-0.09, -0.01]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, W + 0.09, 10), juteMat);
      cord.rotation.z = Math.PI / 2;
      cord.position.set(0, D + 0.072, dz);
      cord.castShadow = true;
      juteGroup.add(cord);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), juteMat);
    knot.position.set(0.18, D + 0.086, -0.05);
    knot.castShadow = true;
    juteGroup.add(knot);
    juteGroup.visible = false;
    parcelInner.add(juteGroup);

    redrawScene = () => {
      if (disposed) return;
      const st = stateRef.current;
      const p = st.progress;

      // Update studio window light angle & intensity
      const rad = (st.lightAngle * Math.PI) / 180;
      const lightDist = 9.5;
      keyLight.position.set(-Math.cos(rad) * lightDist, 8.2, -Math.sin(rad) * lightDist * 0.65);
      keyLight.intensity = st.lightIntensity;

      // Update paper bump scale live
      paperMat.bumpScale = st.fiberBump;

      // Update camera from yaw & pitch
      const camRadius = 11.4;
      const pitch = Math.max(0.02, Math.min(1.05, st.orbitPitch));
      const yaw = st.orbitYaw;
      camera.position.set(
        Math.sin(yaw) * Math.sin(pitch) * camRadius,
        Math.cos(pitch) * camRadius,
        Math.cos(yaw) * Math.sin(pitch) * camRadius
      );
      camera.lookAt(0, 0.1, 0);

      // 4-Stage Choreography:
      // 0%–58%  : Paper folds cleanly over walnut keepsake frame
      // 56%–70% : Official Seal #07 gold wax stamp presses onto the back seam
      // 72%–88% : Entire wrapped + sealed parcel lifts & flips 180° onto its seamless front face
      // 88%–100%: Archival Nano Banana cotton-paper label descends onto the front with pet/person name
      const fp = seg(p, 0.0, 0.58);
      const finishP = seg(p, 0.56, 0.7);
      const flipP = seg(p, 0.72, 0.88);
      const labelP = seg(p, 0.88, 1.0);

      let fL = 0, fR = 0, fT = 0, fB = 0;
      const isDiamond = st.pattern === "diamond";
      const isVertFirst = st.pattern === "vertical-first";

      if (st.pattern === "sync-4") {
        fL = easeInOut(seg(fp, 0.0, 0.54));
        fR = fL;
        fT = easeInOut(seg(fp, 0.44, 1.0));
        fB = fT;
      } else if (isVertFirst) {
        fT = easeInOut(seg(fp, 0.0, 0.34));
        fB = easeInOut(seg(fp, 0.16, 0.5));
        fL = easeInOut(seg(fp, 0.46, 0.78));
        fR = easeInOut(seg(fp, 0.66, 1.0));
      } else if (isDiamond) {
        fB = easeInOut(seg(fp, 0.0, 0.34));
        fL = easeInOut(seg(fp, 0.24, 0.58));
        fR = easeInOut(seg(fp, 0.42, 0.76));
        fT = easeInOut(seg(fp, 0.66, 1.0));
      } else {
        // Default Workshop Reference (Photo 1 -> Photo 2 exact sequence!)
        fL = easeInOut(seg(fp, 0.0, 0.34));
        fR = easeInOut(seg(fp, 0.16, 0.5));
        fT = easeInOut(seg(fp, 0.48, 0.78));
        fB = easeInOut(seg(fp, 0.7, 1.0));
      }

      const miterTuck = isVertFirst
        ? [Math.max(fT, fL), Math.max(fB, fR)]
        : [Math.max(fL, fT), Math.max(fR, fB)];

      const fullSpanZ: [number, number] = [-sheetHalfH, sheetHalfH];
      const fullSpanX: [number, number] = [-sheetHalfW, sheetHalfW];
      const sideTuckedZ: [number, number] = [-H / 2 + H * 0.13, H / 2 - H * 0.13];
      const endTrapezoidX: [number, number] = [-W / 2 + W * 0.17, W / 2 - W * 0.17];

      if (isVertFirst) {
        updateWingMesh(wingTop, {
          side: "top", W, H, D, wingLen: endH, sheetHalfW, sheetHalfH, fold: fT,
          outerSpanStart: fullSpanX, outerSpanEnd: [-W / 2 + W * 0.12, W / 2 - W * 0.12],
          layerY: 0.008, wallPad: 0.014, flex: st.paperFlex,
        });
        updateWingMesh(wingBottom, {
          side: "bottom", W, H, D, wingLen: endH, sheetHalfW, sheetHalfH, fold: fB,
          outerSpanStart: fullSpanX, outerSpanEnd: [-W / 2 + W * 0.12, W / 2 - W * 0.12],
          layerY: 0.016, wallPad: 0.014, flex: st.paperFlex,
        });
        const sideMiterTop = -sheetHalfH + (sheetHalfH - H / 2 + H * 0.16) * easeInOut(clamp01(fT * 1.2));
        const sideMiterBot = sheetHalfH - (sheetHalfH - H / 2 + H * 0.16) * easeInOut(clamp01(fB * 1.2));
        updateWingMesh(wingLeft, {
          side: "left", W, H, D, wingLen: sideW, sheetHalfW, sheetHalfH, fold: fL,
          outerSpanStart: [sideMiterTop, sideMiterBot], outerSpanEnd: [-H / 2 + H * 0.17, H / 2 - H * 0.17],
          layerY: 0.025, wallPad: 0.018, flex: st.paperFlex,
        });
        updateWingMesh(wingRight, {
          side: "right", W, H, D, wingLen: sideW, sheetHalfW, sheetHalfH, fold: fR,
          outerSpanStart: [sideMiterTop, sideMiterBot], outerSpanEnd: [-H / 2 + H * 0.17, H / 2 - H * 0.17],
          layerY: 0.034, wallPad: 0.018, flex: st.paperFlex,
        });
      } else {
        updateWingMesh(wingLeft, {
          side: "left", W, H, D, wingLen: isDiamond ? W * 0.68 + D : sideW, sheetHalfW, sheetHalfH, fold: fL,
          outerSpanStart: fullSpanZ, outerSpanEnd: sideTuckedZ,
          layerY: isDiamond ? 0.018 : 0.008, wallPad: 0.014, flex: st.paperFlex, diamondPoint: isDiamond,
        });
        updateWingMesh(wingRight, {
          side: "right", W, H, D, wingLen: isDiamond ? W * 0.68 + D : sideW, sheetHalfW, sheetHalfH, fold: fR,
          outerSpanStart: fullSpanZ, outerSpanEnd: sideTuckedZ,
          layerY: isDiamond ? 0.026 : 0.016, wallPad: 0.014, flex: st.paperFlex, diamondPoint: isDiamond,
        });
        const topStartL = -sheetHalfW + (sheetHalfW - W / 2 + W * 0.17) * easeInOut(clamp01(miterTuck[0] * 1.15));
        const topStartR = sheetHalfW - (sheetHalfW - W / 2 + W * 0.17) * easeInOut(clamp01(miterTuck[1] * 1.15));
        updateWingMesh(wingTop, {
          side: "top", W, H, D, wingLen: isDiamond ? H * 0.62 + D : endH, sheetHalfW, sheetHalfH, fold: fT,
          outerSpanStart: isDiamond ? fullSpanX : [topStartL, topStartR],
          outerSpanEnd: endTrapezoidX,
          layerY: isDiamond ? 0.035 : 0.025, wallPad: 0.018, flex: st.paperFlex, diamondPoint: isDiamond,
        });
        updateWingMesh(wingBottom, {
          side: "bottom", W, H, D, wingLen: isDiamond ? H * 0.62 + D : endH, sheetHalfW, sheetHalfH, fold: fB,
          outerSpanStart: isDiamond ? fullSpanX : [topStartL, topStartR],
          outerSpanEnd: endTrapezoidX,
          layerY: isDiamond ? 0.008 : 0.034, wallPad: 0.018, flex: st.paperFlex, diamondPoint: isDiamond,
        });
      }

      // Finishes
      const eFin = easeOut(finishP);
      tapeMesh.visible = st.finish === "matte-tape" && eFin > 0.01;
      if (tapeMesh.visible) {
        tapeMesh.rotation.z = isVertFirst ? Math.PI / 2 : 0;
        tapeMesh.scale.set(Math.max(0.01, eFin), 1, 1);
      }

      waxGroup.visible = st.finish === "wax-paw" && eFin > 0.01;
      if (waxGroup.visible) {
        const sc = 0.25 + 0.75 * eFin;
        waxGroup.scale.set(sc, sc, sc);
        waxGroup.position.set(0, D + 0.078 + (1 - eFin) * 0.45, isVertFirst ? 0 : -0.05);
      }

      ribbonGroup.visible = st.finish === "satin-ribbon" && eFin > 0.01;
      if (ribbonGroup.visible) {
        ribbonGroup.scale.set(eFin, 1, eFin);
      }

      juteGroup.visible = st.finish === "jute-twine" && eFin > 0.01;
      if (juteGroup.visible) {
        juteGroup.scale.set(eFin, 1, 1);
      }

      // Stage 3: Smooth 180° flip of the entire wrapped & wax-sealed parcel onto its clean front face
      const eFlip = easeInOut(flipP);
      parcelPivot.rotation.z = eFlip * Math.PI;
      parcelPivot.position.y =
        D / 2 + 0.005 + Math.sin(eFlip * Math.PI) * 1.92 + eFlip * 0.068;

      // Stage 4: Press the Nano Banana archival cotton-paper presentation label onto the flipped front face
      const eLabel = easeOut(labelP);
      labelMesh.visible = eLabel > 0.01;
      if (labelMesh.visible) {
        const sc = 0.86 + 0.14 * eLabel;
        labelMesh.scale.set(sc, 1, sc);
        // Local -Y becomes world +Y after parcelPivot.rotation.z = Math.PI
        labelMesh.position.set(0, -0.012 - (1 - eLabel) * 0.65, 0);
      }

      renderer.render(scene, camera);
    };

    threeRef.current = {
      renderer,
      scene,
      camera,
      keyLight,
      paperMat,
      frameFaceMat,
      redrawScene,
      loadPaperTexture,
      loadSealTexture,
      refreshKeepsakeFace,
      refreshParcelLabel,
    };

    loadPaperTexture(stateRef.current.paperId);
    loadSealTexture(sealIdRef.current);
    refreshKeepsakeFace(petName);
    refreshParcelLabel(curLabelMode, curLabelPet, curLabelPerson);
    redrawScene();

    // Pointer drag to orbit/tilt camera smoothly
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = "grabbing";
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      stateRef.current.orbitYaw = Math.max(-0.9, Math.min(0.9, stateRef.current.orbitYaw - dx * 0.006));
      stateRef.current.orbitPitch = Math.max(0.02, Math.min(0.96, stateRef.current.orbitPitch + dy * 0.005));
      redrawScene();
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      dom.style.cursor = "grab";
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {}
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);

    // Resize observer
    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 840;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      redrawScene();
    });
    ro.observe(container);

    // Playback loop
    let rafId = 0;
    const loop = (now: number) => {
      const a = animRef.current;
      if (a && a.playing) {
        const t = Math.min(1, (now - a.start) / a.dur);
        const val = a.from + (a.to - a.from) * t;
        stateRef.current.progress = val;
        setProgress(val);
        redrawScene();
        if (t >= 1) {
          animRef.current = null;
          setIsPlaying(false);
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("webglcontextlost", onContextLost);
      dom.removeEventListener("webglcontextrestored", onContextRestored);
      sealTopMat.map?.dispose();
      sealTopMat.bumpMap?.dispose();
      labelFaceMat.map?.dispose();
      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {}
      if (dom.parentNode === container) container.removeChild(dom);
      threeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglRetry]);

  // Re-render live when sliders/toggles change
  useEffect(() => {
    threeRef.current?.redrawScene();
  }, [pattern, finish, progress, paperFlex, fiberBump, lightAngle, lightIntensity]);

  useEffect(() => {
    threeRef.current?.loadPaperTexture(paperId);
  }, [paperId]);

  useEffect(() => {
    sealIdRef.current = sealId;
    threeRef.current?.loadSealTexture(sealId);
  }, [sealId]);

  useEffect(() => {
    threeRef.current?.refreshKeepsakeFace(petName);
  }, [petName]);

  useEffect(() => {
    threeRef.current?.refreshParcelLabel(labelMode, petName, personName);
  }, [labelMode, petName, personName]);

  const startAnim = (from: number, to: number, dur = 4400) => {
    animRef.current = { playing: true, from, to, start: performance.now(), dur };
    setIsPlaying(true);
  };

  const stopAnim = () => {
    animRef.current = null;
    setIsPlaying(false);
  };

  return (
    <section className={styles.wrap} aria-label="Three.js Real 3D PBR Paper Folding Studio">
      <div className={styles.topBar}>
        <div>
          <span className={styles.badge}>THREE.JS WEBGL · REAL 3D PBR PAPER &amp; SHADOWS</span>
          <h2 className={styles.title}>Interactive 3D Paper-Folding Studio</h2>
          <p className={styles.sub}>
            True subdivided 3D flexible paper mesh with cotton micro-fiber bump map, real 2048px soft
            window shadows, and UV-locked wrapping texture that bends physically over the walnut
            frame. <strong>Drag anywhere on the canvas to tilt the camera.</strong>
          </p>
        </div>
        <div className={styles.camGroup} role="group" aria-label="Camera angle presets">
          {(
            [
              { id: "overhead", label: "90° Overhead" },
              { id: "studio", label: "Studio Tilt" },
              { id: "low", label: "Low 3D Angle" },
            ] as { id: CameraPreset; label: string }[]
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${styles.chip}${cameraPreset === c.id ? ` ${styles.chipActive}` : ""}`}
              onClick={() => setCameraPreset(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.stageCol}>
          {webglError ? (
            <div
              className={styles.stageCanvas}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                padding: 28,
                textAlign: "center",
                background: "#1c1f1e",
                color: "var(--on-bg-soft)",
              }}
            >
              <strong style={{ color: "var(--on-bg)", fontFamily: "var(--display)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                3D WebGL Preview Unavailable
              </strong>
              <span style={{ maxWidth: 420, fontSize: "0.86rem", lineHeight: 1.5 }}>
                Your browser paused WebGL hardware acceleration for this tab. All 38 interactive 2D
                HTML5 Canvas fold animations below still work normally.
              </span>
              <button
                type="button"
                className={styles.playBtn}
                onClick={() => {
                  setWebglError(null);
                  setWebglRetry((n) => n + 1);
                }}
              >
                Retry 3D Studio
              </button>
            </div>
          ) : (
            <div ref={mountRef} className={styles.stageCanvas} />
          )}
          <div className={styles.playbackBar}>
            <button
              type="button"
              className={styles.playBtn}
              onClick={() => {
                if (isPlaying) stopAnim();
                else startAnim(progress >= 0.96 ? 0 : progress, 1);
              }}
            >
              {isPlaying ? "Pause" : progress >= 0.96 ? "Replay 3D Wrap" : "Play 3D Wrap"}
            </button>
            <button
              type="button"
              className={styles.secBtn}
              onClick={() => startAnim(progress, 0, 2200)}
            >
              Unwrap
            </button>
            {[
              { pt: 0, label: "0%" },
              { pt: 0.35, label: "Fold" },
              { pt: 0.71, label: "Wax Seal" },
              { pt: 0.81, label: "Flip" },
              { pt: 1, label: "100% Label" },
            ].map((item) => (
              <button
                key={item.pt}
                type="button"
                className={styles.secBtn}
                onClick={() => {
                  stopAnim();
                  setProgress(item.pt);
                }}
              >
                {item.label}
              </button>
            ))}
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(progress * 100)}
              aria-label="3D Wrap progress"
              className={styles.scrubber}
              onChange={(e) => {
                stopAnim();
                setProgress(Number(e.target.value) / 100);
              }}
            />
            <span className={styles.pct}>{Math.round(progress * 100)}%</span>
          </div>
        </div>

        <aside className={styles.controls}>
          <div className={styles.ctrlGroup}>
            <span className={styles.ctrlLabel}>Fold Style</span>
            <div className={styles.chipGrid}>
              {(
                [
                  { id: "workshop-ref", label: "Reference 3×3" },
                  { id: "sync-4", label: "Sync 4-Side" },
                  { id: "vertical-first", label: "Vertical First" },
                  { id: "diamond", label: "45° Diamond" },
                ] as { id: FoldPattern; label: string }[]
              ).map((fp) => (
                <button
                  key={fp.id}
                  type="button"
                  className={`${styles.chip}${pattern === fp.id ? ` ${styles.chipActive}` : ""}`}
                  onClick={() => setPattern(fp.id)}
                >
                  {fp.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.ctrlGroup}>
            <span className={styles.ctrlLabel}>Center Finish</span>
            <div className={styles.chipGrid}>
              {(
                [
                  { id: "matte-tape", label: "Matte Tape" },
                  { id: "wax-paw", label: "Gold Wax Seal" },
                  { id: "satin-ribbon", label: "Satin Bow" },
                  { id: "jute-twine", label: "Jute Twine" },
                ] as { id: SealFinish; label: string }[]
              ).map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  className={`${styles.chip}${finish === sf.id ? ` ${styles.chipActive}` : ""}`}
                  onClick={() => setFinish(sf.id)}
                >
                  {sf.label}
                </button>
              ))}
            </div>

            {finish === "wax-paw" && (
              <div className={styles.sealPicker}>
                <span className={styles.ctrlSubLabel}>
                  Seal design · {WAX_SEAL_OPTIONS.find((o) => o.id === sealId)?.name ?? "Official"}
                </span>
                <div className={styles.sealRow}>
                  {WAX_SEAL_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`${styles.sealSwatch}${
                        sealId === o.id ? ` ${styles.sealSwatchActive}` : ""
                      }`}
                      title={`${o.num} · ${o.name} — ${o.bestFor}`}
                      aria-label={`${o.name}. ${o.subtitle}`}
                      aria-pressed={sealId === o.id}
                      onClick={() => setSealId(o.id)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={o.svgColorSrc} alt="" aria-hidden="true" />
                      {o.id === OFFICIAL_WAX_SEAL_ID && (
                        <span className={styles.sealOfficial} title="Official brand seal">
                          ★
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={styles.ctrlGroup}>
            <span className={styles.ctrlLabel}>Flipped Front Label (Nano Banana)</span>
            <div className={styles.chipGrid}>
              <button
                type="button"
                className={`${styles.chip}${labelMode === "pet" ? ` ${styles.chipActive}` : ""}`}
                onClick={() => {
                  setLabelMode("pet");
                  if (progress < 0.92) {
                    stopAnim();
                    setProgress(1);
                  }
                }}
              >
                Pet&rsquo;s Name ({petName.trim() || "Cody"})
              </button>
              <button
                type="button"
                className={`${styles.chip}${labelMode === "person" ? ` ${styles.chipActive}` : ""}`}
                onClick={() => {
                  setLabelMode("person");
                  if (progress < 0.92) {
                    stopAnim();
                    setProgress(1);
                  }
                }}
              >
                Person&rsquo;s Name
              </button>
            </div>
            {labelMode === "person" && (
              <input
                type="text"
                className={styles.labelTextInput}
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Recipient name (e.g. Sarah Mitchell)"
                aria-label="Recipient name for front parcel label"
              />
            )}
          </div>

          <div className={styles.ctrlGroup}>
            <span className={styles.ctrlLabel}>Wrapping Paper Stock</span>
            <div className={styles.paperRow}>
              {WRAP_PAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  className={`${styles.paperChip}${paperId === wp.id ? ` ${styles.chipActive}` : ""}`}
                  onClick={() => {
                    setPaperId(wp.id);
                    onSelectPaper?.(wp.id);
                  }}
                >
                  <span
                    className={styles.paperDot}
                    style={{ backgroundImage: `url(${wp.image})` }}
                    aria-hidden="true"
                  />
                  {wp.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.ctrlGroup}>
            <span className={styles.ctrlLabel}>Paper Feel &amp; Studio Lighting</span>

            <label className={styles.sliderRow}>
              <span className={styles.sliderHead}>
                <span>Paper Flex / Curl</span>
                <strong>{Math.round(paperFlex * 100)}%</strong>
              </span>
              <input
                type="range"
                min={0}
                max={120}
                value={Math.round(paperFlex * 100)}
                onChange={(e) => setPaperFlex(Number(e.target.value) / 100)}
              />
            </label>

            <label className={styles.sliderRow}>
              <span className={styles.sliderHead}>
                <span>Cotton Fiber Grain</span>
                <strong>{Math.round(fiberBump * 1000)}</strong>
              </span>
              <input
                type="range"
                min={0}
                max={55}
                value={Math.round(fiberBump * 1000)}
                onChange={(e) => setFiberBump(Number(e.target.value) / 1000)}
              />
            </label>

            <label className={styles.sliderRow}>
              <span className={styles.sliderHead}>
                <span>Window Light Angle</span>
                <strong>{lightAngle}&deg;</strong>
              </span>
              <input
                type="range"
                min={-75}
                max={165}
                value={lightAngle}
                onChange={(e) => setLightAngle(Number(e.target.value))}
              />
            </label>

            <label className={styles.sliderRow}>
              <span className={styles.sliderHead}>
                <span>Window Light Strength</span>
                <strong>{lightIntensity.toFixed(1)}</strong>
              </span>
              <input
                type="range"
                min={8}
                max={34}
                value={Math.round(lightIntensity * 10)}
                onChange={(e) => setLightIntensity(Number(e.target.value) / 10)}
              />
            </label>
          </div>
        </aside>
      </div>
    </section>
  );
}
