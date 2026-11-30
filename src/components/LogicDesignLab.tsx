import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Download, Play, Pause, RotateCcw, Activity } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

interface Preset {
  name: string;
  desc: string;
  freqA: number;
  freqB: number;
  phase: number;
  damping: number;
  symmetry: number;
  formula: string;
}

const PRESETS: Preset[] = [
  {
    name: 'Harmonic Resonance',
    desc: 'Ratio 3:4 Lissajous knot with harmonic phase interference',
    freqA: 3,
    freqB: 4,
    phase: 0.785,
    damping: 0.0003,
    symmetry: 1,
    formula: 'x(t) = A·sin(3t + π/4)·e⁻ᵈᵗ,  y(t) = B·sin(4t)',
  },
  {
    name: 'Dhaka Midnight',
    desc: 'Hypotrochoid petal orbit echoing architectural symmetry',
    freqA: 5,
    freqB: 6,
    phase: 1.57,
    damping: 0.0001,
    symmetry: 4,
    formula: 'r(θ) = R₀ + R₁·cos(5θ)·sin(6θ + π/2)',
  },
  {
    name: 'Euler Waveform',
    desc: 'Complex frequency modulation creating high-density moiré patterns',
    freqA: 7,
    freqB: 8,
    phase: 0.523,
    damping: 0.0002,
    symmetry: 2,
    formula: 'z(t) = e^(i·7t) + 0.6·e^(-i·8t + δ)',
  },
  {
    name: 'Golden Ratio Spiral',
    desc: 'Logarithmic growth curve governed by φ ≈ 1.618',
    freqA: 2,
    freqB: 3,
    phase: 2.399,
    damping: 0.0004,
    symmetry: 3,
    formula: 'r(θ) = a·e^(0.306θ),  θ ∈ [0, 8π]',
  },
];

const PALETTES = [
  { name: 'Vermilion', primary: '#FF5A36', secondary: '#FF8866', glow: 'rgba(255, 90, 54, 0.35)' },
  { name: 'Amber Glow', primary: '#F59E0B', secondary: '#FCD34D', glow: 'rgba(245, 158, 11, 0.35)' },
  { name: 'Cyber Cyan', primary: '#06B6D4', secondary: '#67E8F9', glow: 'rgba(6, 182, 212, 0.35)' },
  { name: 'Aurora Emerald', primary: '#10B981', secondary: '#6EE7B7', glow: 'rgba(16, 185, 129, 0.35)' },
];

export function LogicDesignLab() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activePreset, setActivePreset] = useState<number>(0);
  const [paletteIndex, setPaletteIndex] = useState<number>(0);
  const [freqA, setFreqA] = useState<number>(PRESETS[0].freqA);
  const [freqB, setFreqB] = useState<number>(PRESETS[0].freqB);
  const [phase, setPhase] = useState<number>(PRESETS[0].phase);
  const [damping, setDamping] = useState<number>(PRESETS[0].damping);
  const [symmetry, setSymmetry] = useState<number>(PRESETS[0].symmetry);
  const [isRunning, setIsRunning] = useState<boolean>(!prefersReducedMotion);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const animTimeRef = useRef<number>(0);
  const rafIdRef = useRef<number>(0);

  const applyPreset = (idx: number) => {
    const p = PRESETS[idx];
    setActivePreset(idx);
    setFreqA(p.freqA);
    setFreqB(p.freqB);
    setPhase(p.phase);
    setDamping(p.damping);
    setSymmetry(p.symmetry);
    trackEvent('math_lab_preset_changed', { preset: p.name });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 700);
    let height = (canvas.height = Math.min(520, Math.max(380, width * 0.62)));

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = Math.min(520, Math.max(380, width * 0.62));
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      if (isRunning && !prefersReducedMotion) {
        animTimeRef.current += 0.012;
      }

      ctx.fillStyle = '#141415';
      ctx.fillRect(0, 0, width, height);

      // Subtle coordinate grid
      ctx.strokeStyle = 'rgba(237, 237, 237, 0.04)';
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw center axis hairline
      ctx.strokeStyle = 'rgba(255, 90, 54, 0.16)';
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      const cx = width / 2;
      const cy = height / 2;
      const maxRadius = Math.min(width, height) * 0.42;

      const palette = PALETTES[paletteIndex];
      const tOffset = animTimeRef.current;

      const totalSteps = 2400;
      const dt = (Math.PI * 8) / totalSteps;

      ctx.shadowColor = palette.glow;
      ctx.shadowBlur = 12;

      for (let s = 0; s < symmetry; s++) {
        const rotationAngle = (s * 2 * Math.PI) / symmetry;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotationAngle);

        const gradient = ctx.createLinearGradient(-maxRadius, -maxRadius, maxRadius, maxRadius);
        gradient.addColorStop(0, palette.primary);
        gradient.addColorStop(1, palette.secondary);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.5;
        ctx.beginPath();

        for (let i = 0; i < totalSteps; i++) {
          const t = i * dt;
          const decay = Math.exp(-damping * i);

          const curPhase = phase + tOffset * 0.35;
          const x = maxRadius * Math.sin(freqA * t + curPhase) * decay;
          const y = maxRadius * Math.sin(freqB * t) * decay;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.shadowBlur = 0;

      if (isRunning) {
        rafIdRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(rafIdRef.current);
    };
  }, [freqA, freqB, phase, damping, symmetry, paletteIndex, isRunning, prefersReducedMotion]);

  const handlePointerDown = () => {
    setIsDragging(true);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    setPhase(Number((nx * Math.PI * 2).toFixed(3)));
  };

  const exportCanvasImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    trackEvent('math_lab_exported_image', { preset: PRESETS[activePreset].name });
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `tahabi-generative-math-${PRESETS[activePreset].name.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  return (
    <section
      id="logic-design-lab"
      aria-labelledby="lab-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="lab-heading"
              className="font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-4xl"
            >
              Applied Mathematics &amp; Generative Visuals
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#aaa398] sm:text-base">
              Interactive harmonic wave generator powered by parametric differential equations.
              Explore how mathematical frequencies, phase interference, and symmetry synthesize
              tactile visual geometry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#ededed]/10 bg-[#1c1a18] px-3.5 py-1.5 text-xs font-medium text-[#ededed] transition-colors hover:border-[#ededed]/20 sm:text-sm"
              aria-label={isRunning ? 'Pause mathematical simulation' : 'Play simulation'}
            >
              {isRunning ? <Pause className="h-3.5 w-3.5 text-[#FF5A36]" /> : <Play className="h-3.5 w-3.5 text-[#FF5A36]" />}
              <span>{isRunning ? 'Pause' : 'Resume'}</span>
            </button>

            <button
              type="button"
              onClick={exportCanvasImage}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#FF5A36] px-4 py-1.5 text-xs font-medium text-[#141415] transition-colors hover:bg-[#FF7050] sm:text-sm"
              title="Download high-resolution PNG render"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Render</span>
            </button>
          </div>
        </div>

        {/* Presets selector */}
        <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-8">
          <span className="text-xs font-mono text-[#8a847a]">Presets:</span>
          {PRESETS.map((preset, idx) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyPreset(idx)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activePreset === idx
                  ? 'bg-[#FF5A36] text-[#141415]'
                  : 'border border-[#ededed]/8 bg-[#1c1a18] text-[#aaa398] hover:text-[#ededed] hover:border-[#ededed]/16'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Main Canvas and Control Panel Grid */}
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Canvas Viewport */}
          <div className="relative overflow-hidden rounded-xl border border-[#ededed]/8 bg-[#141415] lg:col-span-8">
            <canvas
              ref={canvasRef}
              data-cursor-label="Drag Math"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerMove={handlePointerMove}
              className="h-full w-full cursor-crosshair touch-none"
            />

            {/* Formula Overlay Tag */}
            <div className="pointer-events-none absolute bottom-3 left-3 rounded border border-[#ededed]/8 bg-[#141415]/90 px-3 py-1 font-mono text-[11px] text-[#ededed] backdrop-blur-sm sm:bottom-4 sm:left-4">
              <span className="text-[#8a847a]">Formula: </span>
              <span className="text-[#FF5A36]">{PRESETS[activePreset].formula}</span>
            </div>

            {/* Hint */}
            <div className="pointer-events-none absolute top-3 right-3 rounded bg-[#141415]/80 px-2.5 py-1 text-[11px] text-[#8a847a] backdrop-blur-sm">
              Drag across canvas to modulate phase
            </div>
          </div>

          {/* Controls Column */}
          <div className="flex flex-col justify-between rounded-xl border border-[#ededed]/8 bg-[#1c1a18] p-5 sm:p-6 lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#ededed]/8 pb-3">
                <span className="font-display text-sm font-medium text-[#ededed]">Harmonic Parameters</span>
                <button
                  type="button"
                  onClick={() => applyPreset(activePreset)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#8a847a] hover:text-[#ededed]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Slider 1: Frequency Ratio A */}
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="lab-freq-a" className="text-[#aaa398]">X-Frequency (ωₓ)</label>
                  <span className="font-mono text-[#FF5A36] tabular-nums">{freqA} Hz</span>
                </div>
                <input
                  id="lab-freq-a"
                  type="range"
                  min="1"
                  max="12"
                  step="1"
                  value={freqA}
                  onChange={(e) => setFreqA(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#141415] accent-[#FF5A36]"
                />
              </div>

              {/* Slider 2: Frequency Ratio B */}
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="lab-freq-b" className="text-[#aaa398]">Y-Frequency (ωᵧ)</label>
                  <span className="font-mono text-[#FF5A36] tabular-nums">{freqB} Hz</span>
                </div>
                <input
                  id="lab-freq-b"
                  type="range"
                  min="1"
                  max="12"
                  step="1"
                  value={freqB}
                  onChange={(e) => setFreqB(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#141415] accent-[#FF5A36]"
                />
              </div>

              {/* Slider 3: Phase Shift */}
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="lab-phase" className="text-[#aaa398]">Phase Offset (δ)</label>
                  <span className="font-mono text-[#FF5A36] tabular-nums">{phase.toFixed(2)} rad</span>
                </div>
                <input
                  id="lab-phase"
                  type="range"
                  min="0"
                  max="6.28"
                  step="0.05"
                  value={phase}
                  onChange={(e) => setPhase(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#141415] accent-[#FF5A36]"
                />
              </div>

              {/* Slider 4: Symmetry Order */}
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="lab-symmetry" className="text-[#aaa398]">Rotational Symmetry (Cₙ)</label>
                  <span className="font-mono text-[#FF5A36] tabular-nums">{symmetry}x fold</span>
                </div>
                <input
                  id="lab-symmetry"
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={symmetry}
                  onChange={(e) => setSymmetry(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#141415] accent-[#FF5A36]"
                />
              </div>

              {/* Palette Selector */}
              <div>
                <span className="text-xs text-[#aaa398]">Color Palette</span>
                <div className="mt-2 flex gap-2">
                  {PALETTES.map((pal, idx) => (
                    <button
                      key={pal.name}
                      type="button"
                      onClick={() => setPaletteIndex(idx)}
                      aria-label={`Select ${pal.name} palette`}
                      aria-pressed={paletteIndex === idx}
                      className={`flex h-6 flex-1 items-center justify-center rounded border transition-colors ${
                        paletteIndex === idx
                          ? 'border-[#ededed] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                      style={{ backgroundColor: pal.primary }}
                      title={pal.name}
                    >
                      {paletteIndex === idx && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom note */}
            <div className="mt-6 border-t border-[#ededed]/8 pt-3.5 text-xs text-[#8a847a]">
              <span className="font-medium text-[#ededed]">Department of Applied Mathematics</span>
              <p className="mt-1 text-[11px] leading-relaxed">
                University of Dhaka · Demonstrating numerical modeling applied to generative identity systems.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
