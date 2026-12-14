"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { PawTransitionConfig, easeGooey } from "@/lib/pawTransitionConfig";

export interface GooeyCanvasHandle {
  renderAt: (progress: number, cfg: PawTransitionConfig) => void;
  clear: () => void;
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Analytical SDF + polynomial smooth-union (smin) metaballs for razor-sharp,
// 60fps Hello Monday-style sticky liquid curtain + trailing 2-tone echo ribbon.
const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_enter;       // 0..1 advancing front
uniform float u_exit;        // 0..1 receding back
uniform float u_enterEcho;   // 0..1 leading echo front
uniform float u_exitEcho;    // 0..1 trailing echo back
uniform float u_phaseTime;   // 0..1 raw progress for organic wobble
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_twoTone;
uniform float u_viscosity;   // 0.04..0.28 smooth union k
uniform float u_waveAmp;     // 0.0..0.22
uniform float u_waveFreq;    // 1..8
uniform float u_droplets;    // 0..14
uniform float u_dir;         // 0=bottomUp, 1=topDown, 2=leftRight, 3=rightLeft, 4=radial

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.0001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// Compute signed distance to a wavy liquid edge + sticky detaching metaball droplets
// Returns negative inside liquid, positive outside.
float edgeField(vec2 uv, float edgeProgress, float signSide, float timeSeed) {
  float aspect = u_res.x / max(u_res.y, 1.0);
  float k = u_viscosity;

  // Radial ink-splash mode
  if (u_dir > 3.5) {
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float ang = atan(p.y, p.x);
    float dist = length(p);
    float maxR = length(vec2(aspect * 0.5, 0.5)) + 0.35;
    float rFront = mix(-0.18, maxR, edgeProgress);
    float wave =
      sin(ang * floor(u_waveFreq + 1.5) + timeSeed * 4.0) * (u_waveAmp * 0.55) +
      cos(ang * floor(u_waveFreq * 2.0 + 1.0) - timeSeed * 3.1) * (u_waveAmp * 0.28);
    float activeAmp = sin(clamp(edgeProgress, 0.0, 1.0) * 3.14159265);
    float d = dist - (rFront + wave * activeAmp);

    // Orbiting splash droplets that pull gooey necks from the expanding/receding blob
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      if (fi >= u_droplets) break;
      float a = fi * 2.39996 + timeSeed * 0.65;
      float jitter = 0.5 + 0.5 * sin(fi * 7.13);
      float drift = (0.06 + 0.16 * jitter) * activeAmp;
      float br = max(0.01, (0.045 + 0.045 * jitter) * activeAmp);
      vec2 bc = vec2(cos(a), sin(a)) * (rFront + drift * signSide);
      float db = length(p - bc) - br;
      d = smin(d, db, k);
    }
    return d * signSide;
  }

  // Linear directional coordinate: axis = travel direction (0..1), cross = perpendicular (0..1)
  float axis;
  float cross;
  float crossScale;
  if (u_dir < 0.5) {
    // bottomUp (v_uv.y = 0 at bottom, 1 at top)
    axis = uv.y;
    cross = uv.x;
    crossScale = aspect;
  } else if (u_dir < 1.5) {
    // topDown
    axis = 1.0 - uv.y;
    cross = uv.x;
    crossScale = aspect;
  } else if (u_dir < 2.5) {
    // leftRight
    axis = uv.x;
    cross = uv.y;
    crossScale = 1.0 / max(aspect, 0.001);
  } else {
    // rightLeft
    axis = 1.0 - uv.x;
    cross = uv.y;
    crossScale = 1.0 / max(aspect, 0.001);
  }

  float activeAmp = sin(clamp(edgeProgress, 0.0, 1.0) * 3.14159265);
  float front = mix(-0.34, 1.34, edgeProgress);

  // Multi-harmonic organic wave crest
  float w1 = sin(cross * 3.14159265 * u_waveFreq + timeSeed * 3.8 + signSide * 1.4);
  float w2 = cos(cross * 3.14159265 * (u_waveFreq * 1.7 + 1.0) - timeSeed * 2.6) * 0.45;
  float w3 = sin(cross * 3.14159265 * (u_waveFreq * 0.5 + 0.7) + timeSeed * 1.9) * 0.55;
  float waveOffset = (w1 + w2 + w3) * (u_waveAmp * 0.52) * activeAmp;

  float d = axis - (front + waveOffset);

  // Sticky metaball droplets pulling ahead/behind the liquid edge
  vec2 pMetric = vec2(cross * crossScale, axis);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    if (fi >= u_droplets) break;
    float h1 = fract(sin(fi * 12.9898 + 78.233) * 43758.5453);
    float h2 = fract(sin(fi * 39.3468 + 11.135) * 24634.6345);
    float bx = (fi + 0.5) / max(u_droplets, 1.0) + (h1 - 0.5) * 0.07;
    // Droplet leads the advancing front or clings behind the receding edge
    float stretch = (0.04 + 0.17 * h2) * pow(activeAmp, 0.85);
    float by = front + waveOffset * 0.55 + stretch * signSide;
    float br = (0.032 + 0.048 * h1) * activeAmp;
    float db = length(pMetric - vec2(bx * crossScale, by)) - br;
    d = smin(d, db, k * 0.85);
  }

  return d * signSide;
}

// Returns alpha (0..1) of a liquid curtain band defined by enter & exit edges
float liquidMask(vec2 uv, float enterP, float exitP) {
  if (enterP <= 0.001 || exitP >= 0.999) return 0.0;
  float px = 1.6 / min(u_res.x, u_res.y);

  // Inside entering curtain when dEnter < 0
  float dEnter = edgeField(uv, enterP, 1.0, u_phaseTime);
  // Outside exiting hole when dExit < 0 (exitP = 0 => full liquid; exitP = 1 => cleared)
  float dExit = (exitP <= 0.001) ? -1.0 : edgeField(uv, exitP, -1.0, u_phaseTime + 1.7);

  // Intersection of entering mass and non-exited mass (smooth max for gooey pinch)
  float d = max(dEnter, dExit);
  return smoothstep(px, -px, d);
}

void main() {
  float aMain = liquidMask(v_uv, u_enter, u_exit);
  float aEcho = (u_twoTone > 0.5) ? liquidMask(v_uv, u_enterEcho, u_exitEcho) : 0.0;

  // Composite main liquid cleanly over the 2-tone leading/trailing echo ribbon
  vec3 col = mix(u_color2, u_color1, aMain);
  float alpha = max(aMain, aEcho);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0.075, 0.184, 0.478];
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function dirToFloat(d: PawTransitionConfig["gooDirection"]): number {
  if (d === "bottomUp") return 0;
  if (d === "topDown") return 1;
  if (d === "leftRight") return 2;
  if (d === "rightLeft") return 3;
  return 4;
}

interface GooeyCanvasProps {
  className?: string;
  zIndex?: number;
}

export const GooeyCanvas = forwardRef<GooeyCanvasHandle, GooeyCanvasProps>(
  function GooeyCanvas({ className = "", zIndex = 9994 }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const glStateRef = useRef<{
      gl: WebGLRenderingContext;
      program: WebGLProgram;
      uniforms: Record<string, WebGLUniformLocation | null>;
    } | null>(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      });
      if (!gl) return;

      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return;

      const program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const posLoc = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.useProgram(program);

      const uNames = [
        "u_res",
        "u_enter",
        "u_exit",
        "u_enterEcho",
        "u_exitEcho",
        "u_phaseTime",
        "u_color1",
        "u_color2",
        "u_twoTone",
        "u_viscosity",
        "u_waveAmp",
        "u_waveFreq",
        "u_droplets",
        "u_dir",
      ];
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      uNames.forEach((n) => {
        uniforms[n] = gl.getUniformLocation(program, n);
      });

      glStateRef.current = { gl, program, uniforms };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(window.innerWidth * dpr));
        const h = Math.max(1, Math.floor(window.innerHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
      };
      resize();
      window.addEventListener("resize", resize);
      return () => {
        window.removeEventListener("resize", resize);
        glStateRef.current = null;
      };
    }, []);

    useImperativeHandle(ref, () => ({
      clear() {
        const state = glStateRef.current;
        if (!state) return;
        const { gl } = state;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      },
      renderAt(progress: number, cfg: PawTransitionConfig) {
        const canvas = canvasRef.current;
        const state = glStateRef.current;
        if (!canvas || !state) return;
        const { gl, uniforms } = state;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(window.innerWidth * dpr));
        const h = Math.max(1, Math.floor(window.innerHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }

        const t = Math.max(0, Math.min(1, progress));
        if (t <= 0.001 || t >= 0.999) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          return;
        }

        const holdHalf = Math.min(0.18, (cfg.gooHold / 100) * 0.5);
        const enterEnd = Math.max(0.25, 0.5 - holdHalf);
        const exitStart = Math.min(0.75, 0.5 + holdHalf);

        const rawEnter = Math.min(1, t / enterEnd);
        const rawExit = t <= exitStart ? 0 : Math.min(1, (t - exitStart) / (1 - exitStart));

        const enter = easeGooey(rawEnter, cfg.gooEasing);
        const exit = easeGooey(rawExit, cfg.gooEasing);

        const echoOffset = (cfg.gooEchoDelay / 100) * 0.7;
        const enterEcho = easeGooey(Math.min(1, rawEnter + echoOffset * (rawEnter > 0 ? 1 : 0)), cfg.gooEasing);
        const exitEcho =
          rawExit <= 0
            ? 0
            : easeGooey(Math.max(0, rawExit - echoOffset), cfg.gooEasing);

        const c1 = hexToRgb01(cfg.gooColor);
        const c2 = hexToRgb01(cfg.gooEchoColor);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uniforms.u_res, w, h);
        gl.uniform1f(uniforms.u_enter, enter);
        gl.uniform1f(uniforms.u_exit, exit);
        gl.uniform1f(uniforms.u_enterEcho, enterEcho);
        gl.uniform1f(uniforms.u_exitEcho, exitEcho);
        gl.uniform1f(uniforms.u_phaseTime, t);
        gl.uniform3f(uniforms.u_color1, c1[0], c1[1], c1[2]);
        gl.uniform3f(uniforms.u_color2, c2[0], c2[1], c2[2]);
        gl.uniform1f(uniforms.u_twoTone, cfg.gooTwoTone ? 1 : 0);
        gl.uniform1f(uniforms.u_viscosity, 0.03 + (cfg.gooViscosity / 100) * 0.22);
        gl.uniform1f(uniforms.u_waveAmp, (cfg.gooWaveAmp / 100) * 0.22);
        gl.uniform1f(uniforms.u_waveFreq, cfg.gooWaveFreq);
        gl.uniform1f(uniforms.u_droplets, cfg.gooDroplets);
        gl.uniform1f(uniforms.u_dir, dirToFloat(cfg.gooDirection));
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        className={className}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex,
        }}
      />
    );
  }
);
