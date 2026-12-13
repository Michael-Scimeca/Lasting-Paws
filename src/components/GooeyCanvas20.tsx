"use client";

import { forwardRef, useId, useImperativeHandle, useRef } from "react";
import { drawGooeyVariantLayer } from "@/lib/gooeyVariants";

export interface Gooey20RenderOpts {
  variantId: number;
  color: string;
  echoColor: string;
  twoTone: boolean;
  echoDelay: number; // 2..24 (% timeline shift)
  blur: number; // 6..36 (px gooeyness)
  hold: number; // 0..28 (%)
  intensity?: number; // 0.3..1.8
}

export interface GooeyCanvas20Handle {
  renderAt: (progress: number, opts: Gooey20RenderOpts) => void;
  clear: () => void;
}

interface GooeyCanvas20Props {
  zIndex?: number;
  className?: string;
}

export const GooeyCanvas20 = forwardRef<GooeyCanvas20Handle, GooeyCanvas20Props>(
  function GooeyCanvas20({ zIndex = 9996, className = "" }, ref) {
    const rawId = useId();
    const filterId = `hm-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const echoCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const blurNodeRef = useRef<SVGFEGaussianBlurElement | null>(null);

    const ensureSize = (canvas: HTMLCanvasElement) => {
      const w = Math.max(1, Math.floor(window.innerWidth));
      const h = Math.max(1, Math.floor(window.innerHeight));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { w, h };
    };

    useImperativeHandle(ref, () => ({
      clear() {
        const echoC = echoCanvasRef.current;
        const mainC = mainCanvasRef.current;
        if (echoC) echoC.getContext("2d")?.clearRect(0, 0, echoC.width, echoC.height);
        if (mainC) mainC.getContext("2d")?.clearRect(0, 0, mainC.width, mainC.height);
        if (wrapRef.current) wrapRef.current.style.visibility = "hidden";
      },
      renderAt(progress: number, opts: Gooey20RenderOpts) {
        const wrap = wrapRef.current;
        const echoC = echoCanvasRef.current;
        const mainC = mainCanvasRef.current;
        if (!wrap || !echoC || !mainC) return;

        const t = Math.max(0, Math.min(1, progress));
        if (t <= 0.002 || t >= 0.998) {
          echoC.getContext("2d")?.clearRect(0, 0, echoC.width, echoC.height);
          mainC.getContext("2d")?.clearRect(0, 0, mainC.width, mainC.height);
          wrap.style.visibility = "hidden";
          return;
        }

        wrap.style.visibility = "visible";

        const blurPx = Math.max(4, Math.min(40, opts.blur));
        blurNodeRef.current?.setAttribute("stdDeviation", String(blurPx));

        const { w, h } = ensureSize(mainC);
        ensureSize(echoC);

        const mainCtx = mainC.getContext("2d");
        const echoCtx = echoC.getContext("2d");
        if (!mainCtx || !echoCtx) return;

        const intensity = opts.intensity ?? 1;

        // Primary gooey liquid layer
        drawGooeyVariantLayer(
          mainCtx,
          w,
          h,
          opts.variantId,
          t,
          opts.color,
          opts.hold,
          intensity
        );

        // Two-tone leading/trailing echo liquid ribbon
        if (opts.twoTone) {
          const shift = (opts.echoDelay / 100) * 0.65;
          // Echo leads during enter (< 0.5) and trails during exit (> 0.5)
          const tEcho =
            t < 0.5 ? Math.min(0.5, t + shift) : Math.max(0.5, t - shift);
          drawGooeyVariantLayer(
            echoCtx,
            w,
            h,
            opts.variantId,
            tEcho,
            opts.echoColor,
            opts.hold,
            intensity
          );
        } else {
          echoCtx.clearRect(0, 0, w, h);
        }
      },
    }));

    return (
      <>
        <svg
          width="0"
          height="0"
          style={{ position: "absolute", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur
                ref={blurNodeRef}
                in="SourceGraphic"
                stdDeviation="20"
                result="blur"
              />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>

        <div
          ref={wrapRef}
          className={className}
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            zIndex,
            visibility: "hidden",
            overflow: "hidden",
          }}
        >
          <canvas
            ref={echoCanvasRef}
            style={{
              position: "absolute",
              inset: 0,
              width: "100vw",
              height: "100vh",
              filter: `url(#${filterId})`,
            }}
          />
          <canvas
            ref={mainCanvasRef}
            style={{
              position: "absolute",
              inset: 0,
              width: "100vw",
              height: "100vh",
              filter: `url(#${filterId})`,
            }}
          />
        </div>
      </>
    );
  }
);

