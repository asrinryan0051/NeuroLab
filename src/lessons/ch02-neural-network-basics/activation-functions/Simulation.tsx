import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { ActivationSimState } from './content';
import {
  ACTIVATIONS,
  ActivationId,
  buildActivationTrace,
  evalActivation,
  fmt,
  fmtSigned,
  getActivationMeta,
} from './math';

type SpeedOption = 0.5 | 1 | 2;

const CHART = { x: 148, y: 20, w: 288, h: 158, zMin: -4, zMax: 4 };

export function ActivationFunctionsSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<ActivationSimState>) {
  const [fnId, setFnId] = useState<ActivationId>(stepState.fnId);
  const [z, setZ] = useState(stepState.z);
  const [showDeriv, setShowDeriv] = useState(stepState.showDerivative);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  const timerRef = useRef<number | null>(null);
  const dirRef = useRef(1);
  const zRef = useRef(z);
  const fnRef = useRef(fnId);
  const speedRef = useRef(speed);
  zRef.current = z;
  fnRef.current = fnId;
  speedRef.current = speed;

  const stopPlay = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    stopPlay();
    setFnId(stepState.fnId);
    setZ(stepState.z);
    setShowDeriv(stepState.showDerivative);
  }, [stepIndex, stepState, stopPlay]);

  useEffect(() => () => stopPlay(), [stopPlay]);

  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round(110 / speedRef.current);
    timerRef.current = window.setInterval(() => {
      let next = zRef.current + dirRef.current * 0.2;
      if (next >= 4) {
        next = 4;
        dirRef.current = -1;
      } else if (next <= -4) {
        next = -4;
        dirRef.current = 1;
      }
      const rounded = Math.round(next * 10) / 10;
      setZ(rounded);
      onTraceHighlight(buildActivationTrace(fnRef.current, rounded));
    }, ms);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, speed, onTraceHighlight]);

  const meta = useMemo(() => getActivationMeta(fnId), [fnId]);
  const cur = useMemo(() => evalActivation(fnId, z), [fnId, z]);

  const toX = (zv: number) => CHART.x + ((zv - CHART.zMin) / (CHART.zMax - CHART.zMin)) * CHART.w;
  const toY = (yv: number) => {
    const clamped = Math.max(meta.yMin, Math.min(meta.yMax, yv));
    return CHART.y + CHART.h - ((clamped - meta.yMin) / (meta.yMax - meta.yMin)) * CHART.h;
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const samples = 120;
    for (let i = 0; i <= samples; i++) {
      const zv = CHART.zMin + (i / samples) * (CHART.zMax - CHART.zMin);
      const { y } = evalActivation(fnId, zv);
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(zv).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [fnId, meta]);

  const derivPath = useMemo(() => {
    const pts: string[] = [];
    const samples = 120;
    for (let i = 0; i <= samples; i++) {
      const zv = CHART.zMin + (i / samples) * (CHART.zMax - CHART.zMin);
      const { dy } = evalActivation(fnId, zv);
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(zv).toFixed(1)},${toY(dy).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [fnId, meta]);

  const dotX = toX(z);
  const dotY = toY(cur.y);
  const slopeZero = Math.abs(cur.dy) < 0.05;

  const handleReset = () => {
    stopPlay();
    setFnId(stepState.fnId);
    setZ(stepState.z);
    setShowDeriv(stepState.showDerivative);
    onTraceHighlight(null);
  };

  return (
    <section className="card sim-panel" aria-label="Activation functions simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">
            {meta.label} · {meta.formula}
          </span>
          <span className={`sim-status-pill ${slopeZero ? 'is-changing' : ''}`}>
            slope {fmt(cur.dy)}
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 202" role="img" aria-label="Neuron feeding into activation function plot">
          {/* Left: mini neuron pipeline */}
          <g>
            <line x1="48" y1="98" x2="108" y2="98" stroke="var(--amber)" strokeWidth="2.5" />
            <line x1="126" y1="98" x2={CHART.x} y2={dotY} stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="4 3" />

            <circle cx="38" cy="98" r="20" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="2.2" />
            <text x="38" y="95" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">z in</text>
            <text x="38" y="107" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmtSigned(z, 1)}</text>

            <rect x="82" y="76" width="50" height="44" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="2" />
            <text x="107" y="94" textAnchor="middle" fontSize="8.2" fontFamily="var(--font-mono)" fill="var(--ink-muted)">a=f(z)</text>
            <text x="107" y="109" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--accent)">{fmt(cur.y)}</text>

            <text x="76" y="142" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              range {meta.range}
            </text>
          </g>

          {/* Right: Activation Curve Plot */}
          <g>
            <rect x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.2" />

            {/* Axes */}
            <line x1={CHART.x} y1={toY(0)} x2={CHART.x + CHART.w} y2={toY(0)} stroke="var(--border-strong)" strokeWidth="1" />
            <line x1={toX(0)} y1={CHART.y} x2={toX(0)} y2={CHART.y + CHART.h} stroke="var(--border-strong)" strokeWidth="1" />

            {/* Derivative dashed curve */}
            {showDeriv && (
              <path d={derivPath} fill="none" stroke="var(--wire-neg)" strokeWidth="1.9" strokeDasharray="5 3" strokeOpacity="0.9" />
            )}

            {/* Main activation curve */}
            <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

            {/* Vertical guide to amber dot */}
            <line x1={dotX} y1={toY(0)} x2={dotX} y2={dotY} stroke="var(--amber)" strokeWidth="1.4" strokeDasharray="3 2" />

            {/* Active amber point */}
            <circle cx={dotX} cy={dotY} r="7" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="2.4" />
            <circle cx={dotX} cy={dotY} r="3" fill="var(--amber)" />

            {/* Labels */}
            <text x={CHART.x + 6} y={CHART.y + 13} fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--accent)">
              — f(z)
            </text>
            {showDeriv && (
              <text x={CHART.x + 54} y={CHART.y + 13} fontSize="8.8" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--wire-neg)">
                -- f′(z)
              </text>
            )}
            <text x={CHART.x + 2} y={CHART.y + CHART.h + 13} fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">−4</text>
            <text x={toX(0)} y={CHART.y + CHART.h + 13} textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">0</text>
            <text x={CHART.x + CHART.w - 2} y={CHART.y + CHART.h + 13} textAnchor="end" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">+4</text>
          </g>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className="metric-chip is-active">
          <span className="metric-label">Input z</span>
          <span className="metric-value">{fmtSigned(z, 1)}</span>
        </div>
        <div className="metric-chip">
          <span className="metric-label">Output a = f(z)</span>
          <span className="metric-value">{fmt(cur.y, 3)}</span>
        </div>
        <div className={`metric-chip ${slopeZero ? 'is-active' : ''}`}>
          <span className="metric-label">Slope f′(z)</span>
          <span className="metric-value">{fmt(cur.dy, 3)}</span>
        </div>
      </div>

      <div className="sim-controls">
        <div className="transport-row">
          <div className="transport-btns">
            <button
              type="button"
              className={`ctrl-btn ${isPlaying ? 'is-active' : 'is-primary'}`}
              onClick={() => (isPlaying ? stopPlay() : setIsPlaying(true))}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
              <span>{isPlaying ? 'Pause' : 'Sweep z'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => {
                const next = z >= 4 ? -4 : Math.round((z + 0.5) * 10) / 10;
                setZ(next);
                onTraceHighlight(buildActivationTrace(fnId, next));
              }}
            >
              <StepForwardIcon />
              <span>+0.5</span>
            </button>
            <button type="button" className="ctrl-btn" onClick={handleReset}>
              <ResetIcon />
              <span>Reset</span>
            </button>
          </div>

          <div className="speed-control">
            <span>Speed</span>
            {([0.5, 1, 2] as SpeedOption[]).map((sp) => (
              <button
                key={sp}
                type="button"
                className={`speed-btn ${speed === sp ? 'is-active' : ''}`}
                onClick={() => setSpeed(sp)}
              >
                {sp}x
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`ctrl-btn ${showDeriv ? 'is-active' : ''}`}
            style={{ height: 26, fontSize: 11 }}
            onClick={() => setShowDeriv((v) => !v)}
          >
            f′(z) slope
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {ACTIVATIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`ctrl-btn ${a.id === fnId ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={() => {
                stopPlay();
                setFnId(a.id);
                onTraceHighlight(buildActivationTrace(a.id, z));
              }}
            >
              {a.label}
            </button>
          ))}
        </div>

        <label className="param-field">
          <span className="param-head">
            <span>Input z ({meta.note})</span>
            <strong>{fmtSigned(z, 1)}</strong>
          </span>
          <input
            type="range"
            min="-4"
            max="4"
            step="0.1"
            value={z}
            className="param-slider is-active"
            onChange={(e) => {
              stopPlay();
              const next = parseFloat(e.target.value);
              setZ(next);
              onTraceHighlight(buildActivationTrace(fnId, next));
            }}
          />
        </label>
      </div>
    </section>
  );
}
