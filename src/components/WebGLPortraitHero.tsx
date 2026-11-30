import React, { useEffect, useRef, useState } from 'react';
import {
  LiquifiedPortrait,
  ndcToPortraitUv,
} from '../webgl/LiquifiedPortrait';

interface WebGLPortraitHeroProps {
  onOpenProjectModal: () => void;
  onOpenResumeModal: () => void;
  onOpenMobileMenu: () => void;
  onNavigatePage: (pageIndex: number) => void;
  isActive: boolean;
}

export const WebGLPortraitHero: React.FC<WebGLPortraitHeroProps> = ({
  onOpenProjectModal,
  onOpenResumeModal,
  onOpenMobileMenu,
  onNavigatePage,
  isActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<LiquifiedPortrait | null>(null);
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  const [ready, setReady] = useState(false);
  const [hoveringPortrait, setHoveringPortrait] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;

    const hoverTarget = { value: 0 };
    const hoverCurrent = { value: 0 };
    const cursorUv = { u: 0.5, v: 0.55 };
    const prevFrameCursorUv = { u: 0.5, v: 0.55 };
    const cursorVel = { vx: 0, vy: 0 };
    const prevEvent = { u: 0.5, v: 0.55, time: 0, wasOnPortrait: false };
    const clickSplash = { amount: 0, u: 0.5, v: 0.5 };

    const startTime = performance.now();
    let lastFrameTime = startTime;
    const getTimeSec = () => (performance.now() - startTime) / 1000;

    const handleResize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const toUv = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      const aspect = rect.width / Math.max(1, rect.height);
      const texAspect = engineRef.current?.texAspect ?? 0.8;
      return ndcToPortraitUv(nx, ny, aspect, texAspect);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isActiveRef.current) return;
      const engine = engineRef.current;
      if (!engine) return;

      const { u, v } = toUv(e.clientX, e.clientY);
      const onSubject = engine.isPointOnPortrait(u, v);

      hoverTarget.value = onSubject ? 1.0 : 0.0;
      setHoveringPortrait(onSubject);

      const now = getTimeSec();
      const dt = Math.max(0.008, now - prevEvent.time);

      if (onSubject) {
        if (!prevEvent.wasOnPortrait) {
          prevFrameCursorUv.u = u;
          prevFrameCursorUv.v = v;
        }
        const rawVx = (u - prevEvent.u) / dt;
        const rawVy = (v - prevEvent.v) / dt;
        const maxSpeed = 3.0;
        cursorVel.vx = Math.max(-maxSpeed, Math.min(maxSpeed, rawVx));
        cursorVel.vy = Math.max(-maxSpeed, Math.min(maxSpeed, rawVy));
        cursorUv.u = u;
        cursorUv.v = v;
      }

      prevEvent.u = u;
      prevEvent.v = v;
      prevEvent.time = now;
      prevEvent.wasOnPortrait = onSubject;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isActiveRef.current) return;
      const engine = engineRef.current;
      if (!engine) return;
      const { u, v } = toUv(e.clientX, e.clientY);
      if (engine.isPointOnPortrait(u, v)) {
        clickSplash.amount = 1.0;
        clickSplash.u = u;
        clickSplash.v = v;
      }
    };

    const onPointerLeave = () => {
      hoverTarget.value = 0.0;
      prevEvent.wasOnPortrait = false;
      setHoveringPortrait(false);
    };

    window.addEventListener('resize', handleResize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/portrait-tafhimul.jpg';

    img.onload = () => {
      if (disposed) return;
      try {
        handleResize();
        const engine = new LiquifiedPortrait(canvas, img);
        engineRef.current = engine;
        setReady(true);

        lastFrameTime = performance.now();
        const loop = () => {
          if (disposed || !engineRef.current) return;

          const nowMs = performance.now();
          const dt = (nowMs - lastFrameTime) / 1000;
          lastFrameTime = nowMs;
          const elapsed = (nowMs - startTime) / 1000;

          if (isActiveRef.current) {
            handleResize();
            const rate = hoverTarget.value > hoverCurrent.value ? 0.55 : 0.18;
            hoverCurrent.value += (hoverTarget.value - hoverCurrent.value) * rate;

            engineRef.current.render({
              width: canvas.width,
              height: canvas.height,
              time: elapsed,
              dt,
              hover: hoverCurrent.value,
              cursorU: cursorUv.u,
              cursorV: cursorUv.v,
              prevCursorU: prevFrameCursorUv.u,
              prevCursorV: prevFrameCursorUv.v,
              cursorVx: cursorVel.vx,
              cursorVy: cursorVel.vy,
              clickSplash: clickSplash.amount,
              clickU: clickSplash.u,
              clickV: clickSplash.v,
            });

            prevFrameCursorUv.u = cursorUv.u;
            prevFrameCursorUv.v = cursorUv.v;
            cursorVel.vx *= 0.82;
            cursorVel.vy *= 0.82;
            clickSplash.amount = 0;
          }

          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      } catch (err) {
        setWebglError(
          err instanceof Error ? err.message : 'WebGL2 initialization failed'
        );
      }
    };

    img.onerror = () => {
      if (!disposed) {
        setWebglError('Failed to load portrait texture.');
      }
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative h-svh w-full overflow-hidden bg-black select-none"
    >
      {/* Top Navigation Bar */}
      <header className="relative z-30 flex items-center justify-between gap-2 px-3.5 pt-4 sm:px-5 md:px-10 md:pt-7">
        <button
          type="button"
          onClick={() => onNavigatePage(0)}
          className="font-mono-tech flex shrink-0 cursor-pointer items-center gap-2 text-[10px] tracking-[0.11em] whitespace-nowrap uppercase sm:gap-2.5 sm:text-[11px] sm:tracking-[0.14em]"
        >
          <span className="inline-block h-2 w-2 shrink-0 bg-[#F4F2ED] sm:h-2.5 sm:w-2.5" />
          <span className="font-medium text-[#F4F2ED]">TAFHIMUL ISLAM</span>
          <span className="hidden text-[#8A8882] lg:inline">/</span>
          <span className="hidden text-[#9A9790] lg:inline">
            GRAPHIC DESIGNER &amp; VIDEO EDITOR
          </span>
        </button>

        <nav className="font-mono-tech flex items-center gap-1.5 text-[10px] tracking-[0.11em] whitespace-nowrap uppercase sm:gap-4 sm:text-[11px] sm:tracking-[0.14em] md:gap-6">
          <button
            type="button"
            onClick={() => onNavigatePage(1)}
            className="hidden cursor-pointer text-[#D4D1C9] transition-colors hover:text-white sm:inline"
          >
            WORK
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage(2)}
            className="hidden cursor-pointer text-[#D4D1C9] transition-colors hover:text-white sm:inline"
          >
            STORY
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage(3)}
            className="hidden cursor-pointer text-[#D4D1C9] transition-colors hover:text-white md:inline"
          >
            CRAFT
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage(4)}
            className="hidden cursor-pointer text-[#D4D1C9] transition-colors hover:text-white sm:inline"
          >
            ABOUT
          </button>
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="cursor-pointer border border-[#3E3E3E] px-2 py-1 text-[9.5px] text-[#E2DFD7] transition-colors hover:border-[#F4F2ED] hover:text-white sm:hidden"
          >
            MENU
          </button>
          <button
            type="button"
            onClick={onOpenResumeModal}
            className="cursor-pointer border border-[#3E3E3E] px-2 py-1 text-[9.5px] text-[#E2DFD7] transition-colors hover:border-[#F4F2ED] hover:text-white sm:px-2.5 sm:py-1.5 sm:text-[10px]"
          >
            CV
          </button>
          <button
            type="button"
            onClick={onOpenProjectModal}
            className="cursor-pointer bg-[#F4F2ED] px-2.5 py-1 text-[9.5px] font-medium tracking-[0.11em] whitespace-nowrap text-black transition-transform hover:scale-[1.02] active:scale-[0.98] sm:px-3.5 sm:py-2 sm:text-[10.5px] sm:tracking-[0.14em]"
          >
            HIRE ME &#8599;
          </button>
        </nav>
      </header>

      {/* Giant Bodoni Wordmark behind the Portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[8.5%] z-10 flex justify-center overflow-hidden px-2 md:top-[6.5%]"
      >
        <h1
          className="font-bodoni w-full text-center font-extrabold uppercase leading-[0.82] tracking-[-0.045em] text-[#F4F2ED]"
          style={{
            fontSize: 'clamp(5.2rem, 23.5vw, 24rem)',
            transform: 'scaleY(1.06)',
          }}
        >
          TAHABI
        </h1>
      </div>

      {/* Raw WebGL2 Fluid-Diffused Color Portrait Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 z-20 h-full w-full transition-opacity duration-700 ${
          ready ? 'opacity-100' : 'opacity-0'
        } ${hoveringPortrait ? 'cursor-pointer' : 'cursor-default'}`}
        aria-label="Interactive portrait of Tafhimul Islam Tahabi. Stays black and white at rest; hovering creates a liquid color trail."
      />

      {webglError && (
        <div className="font-mono-tech absolute inset-0 z-20 flex items-center justify-center text-xs text-[#8A8A8A]">
          {webglError}
        </div>
      )}
    </section>
  );
};
