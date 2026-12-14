"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useLoader } from "@react-three/fiber";
import { Suspense, useMemo } from "react";
import * as THREE from "three";

/**
 * The Keepsake Case as real geometry, lit like a studio photograph.
 *
 * Every dimension is the product's own millimetre, divided by ten so one scene unit is a
 * centimetre. That is deliberate: a 3D view modelled by eye becomes a second, prettier
 * description of the product that can drift from the one the laser actually cuts.
 *
 * The clay print is a genuine recess, not a disc pushed backwards. An earlier attempt did
 * exactly that and the disc vanished, because you cannot sink something into a solid box —
 * the board swallows it. Here the board is extruded from a shape with a hole in it, so the
 * recess has real walls and a real floor, and the clay sits down inside it.
 *
 * Lighting comes from Lightformers rather than a downloaded HDRI: it gives the glass vial
 * something to reflect and the wood a soft falloff, with nothing fetched over the network.
 */

const MM = 0.1; // one scene unit = 10 mm

const W = 203 * MM;
const H = 254 * MM;
const FRAME_D = 18 * MM;
const BOARD_D = 7 * MM;
const BORDER = 15 * MM;

const CLAY_R = 38 * MM;
const CLAY_X = -42 * MM;
const CLAY_Y = 72 * MM;
const RECESS_DEPTH = 4 * MM;

/** The engraved name, drawn to a transparent texture so no web font has to load. */
function useEngravingTexture(name: string, line: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#4a3016";
    ctx.font = "600 150px Georgia, 'Times New Roman', serif";
    ctx.fillText(name, c.width / 2, 210);
    ctx.font = "500 52px Georgia, 'Times New Roman', serif";
    ctx.fillStyle = "#5e442c";
    ctx.fillText(line, c.width / 2, 300);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [name, line]);
}

/** A rounded rectangle with a circular hole where the clay print is set. */
function useBoardGeometry() {
  return useMemo(() => {
    const w = W - BORDER * 2;
    const h = H - BORDER * 2;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -h / 2);
    shape.lineTo(w / 2, -h / 2);
    shape.lineTo(w / 2, h / 2);
    shape.lineTo(-w / 2, h / 2);
    shape.closePath();

    const hole = new THREE.Path();
    hole.absarc(CLAY_X, CLAY_Y, CLAY_R, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: BOARD_D,
      bevelEnabled: false,
      curveSegments: 64,
    });
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function Piece({ photoUrl, name, line }: { photoUrl: string; name: string; line: string }) {
  const engraving = useEngravingTexture(name, line);
  const boardGeo = useBoardGeometry();

  const [birch, walnut, leather, photo] = useLoader(THREE.TextureLoader, [
    "/images/engraving-blanks/grain-birch.jpg",
    "/images/engraving-blanks/grain-walnut.jpg",
    "/images/engraving-blanks/grain-leather.jpg",
    photoUrl,
  ]);
  for (const t of [birch, walnut, leather, photo]) t.colorSpace = THREE.SRGBColorSpace;
  birch.wrapS = birch.wrapT = THREE.RepeatWrapping;
  birch.repeat.set(0.06, 0.06);
  walnut.wrapS = walnut.wrapT = THREE.RepeatWrapping;
  walnut.repeat.set(0.05, 0.05);

  const FACE = BOARD_D; // front surface of the board, in local z

  return (
    // Laid flat on the table, face up.
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, FRAME_D, 0]}>
      {/* Walnut frame slab */}
      <mesh castShadow receiveShadow position={[0, 0, -FRAME_D / 2]}>
        <boxGeometry args={[W, H, FRAME_D]} />
        <meshStandardMaterial map={walnut} color="#8a6038" roughness={0.5} />
      </mesh>

      {/* Birch board with a real hole for the clay print */}
      <mesh castShadow receiveShadow geometry={boardGeo}>
        <meshStandardMaterial map={birch} color="#f0dcb4" roughness={0.78} />
      </mesh>

      {/* Floor of the recess, set below the board face */}
      <mesh receiveShadow position={[CLAY_X, CLAY_Y, 0.4 * MM]}>
        <circleGeometry args={[CLAY_R, 64]} />
        <meshStandardMaterial map={birch} color="#9c835c" roughness={0.95} />
      </mesh>

      {/* The clay print itself, sunk inside the recess */}
      <mesh receiveShadow position={[CLAY_X, CLAY_Y, FACE - RECESS_DEPTH - 1 * MM]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[CLAY_R - 2 * MM, CLAY_R - 2 * MM, 3.5 * MM, 64]} />
        <meshStandardMaterial color="#e6dccd" roughness={1} />
      </mesh>

      {/* Engraved name, sitting on the board face */}
      <mesh position={[0, -14 * MM, FACE + 0.02]}>
        <planeGeometry args={[150 * MM, 75 * MM]} />
        <meshStandardMaterial map={engraving} transparent roughness={0.9} />
      </mesh>

      {/* Fur vial: glass, so it needs the environment to read as glass */}
      <mesh castShadow position={[4 * MM, 72 * MM, FACE + 13 * MM]}>
        <cylinderGeometry args={[11 * MM, 11 * MM, 50 * MM, 40]} />
        <meshPhysicalMaterial
          color="#d8c49f"
          roughness={0.05}
          transmission={0.78}
          thickness={14 * MM}
          ior={1.5}
          attenuationColor={"#9a7442"}
          attenuationDistance={2.2}
        />
      </mesh>
      <mesh castShadow position={[4 * MM, 97 * MM, FACE + 13 * MM]}>
        <cylinderGeometry args={[8 * MM, 9 * MM, 9 * MM, 24]} />
        <meshStandardMaterial color="#b58a52" roughness={0.85} />
      </mesh>

      {/* Framed photo, proud of the board */}
      <mesh castShadow position={[56 * MM, 72 * MM, FACE + 4 * MM]}>
        <boxGeometry args={[68 * MM, 62 * MM, 8 * MM]} />
        <meshStandardMaterial map={walnut} color="#7a5230" roughness={0.55} />
      </mesh>
      <mesh position={[56 * MM, 72 * MM, FACE + 8.2 * MM]}>
        <planeGeometry args={[55 * MM, 49 * MM]} />
        <meshStandardMaterial map={photo} roughness={0.42} />
      </mesh>

      {/* Collar strap through its slots, with a brass buckle */}
      <mesh castShadow position={[0, -62 * MM, FACE + 3 * MM]}>
        <boxGeometry args={[150 * MM, 18 * MM, 5 * MM]} />
        <meshStandardMaterial map={leather} color="#c08a5c" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[16 * MM, -62 * MM, FACE + 6.5 * MM]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[8 * MM, 1.8 * MM, 16, 32]} />
        <meshStandardMaterial color="#c49a4e" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
}

function Room() {
  const table = useLoader(THREE.TextureLoader, "/images/engraving-blanks/grain-walnut.jpg");
  table.colorSpace = THREE.SRGBColorSpace;
  table.wrapS = table.wrapT = THREE.RepeatWrapping;
  table.repeat.set(0.09, 0.09);

  return (
    <>
      {/* Tabletop */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial map={table} color="#8a6137" roughness={0.72} />
      </mesh>
      {/* Desk mat the piece sits on */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 2]}>
        <planeGeometry args={[62, 50]} />
        <meshStandardMaterial color="#2f332e" roughness={0.95} />
      </mesh>
    </>
  );
}

export default function KeepsakeThree({
  photoUrl = "/images/frame-builder/sample-pet-portrait.jpg",
  name = "Cody",
  line = "FOREVER IN OUR HEARTS · 2008–2025",
}: {
  photoUrl?: string;
  name?: string;
  line?: string;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [-17, 40, 38], fov: 27 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <color attach="background" args={["#1a1c19"]} />
      <ambientLight intensity={0.35} />
      {/* Window light from the left, raking so the engraving picks up shadow. */}
      <directionalLight
        position={[-26, 34, 20]}
        intensity={3.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <directionalLight position={[20, 14, 16]} intensity={0.55} />

      <Suspense fallback={null}>
        <Room />
        <Piece photoUrl={photoUrl} name={name} line={line} />
        <ContactShadows position={[0, 0.05, 2]} opacity={0.5} scale={70} blur={2.4} far={14} />
        {/* Built from lightformers, so nothing is fetched over the network. */}
        <Environment resolution={256}>
          <Lightformer intensity={3} position={[-10, 8, 6]} scale={[14, 14, 1]} />
          <Lightformer intensity={1.2} position={[10, 4, 4]} scale={[10, 10, 1]} />
          <Lightformer intensity={0.8} position={[0, -6, -8]} scale={[18, 18, 1]} />
        </Environment>
      </Suspense>

      <OrbitControls
        enablePan={false}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2.25}
        minDistance={26}
        maxDistance={64}
      />
    </Canvas>
  );
}
