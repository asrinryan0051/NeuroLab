import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { LogisticSimState } from './content';
import {
  LOGISTIC_DATA,
  buildLogisticTrace,
  evaluateLogistic,
  fmt,
  fmtSigned,
  sameLines,
  sigmoid,
  stepLogisticGD,
} from './math';

type SpeedOption = 0.5 | 1 | 2;

const PLOT = { x: 34, y: 20, w: 404, h: 146, xMin: 0, xMax: 6 };

export function LogisticRegressionSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<LogisticSimState>) {
  const [w, setW] = useState(stepState.w);
  const [b, setB] = useState(stepState.b);
  const [lr, setLr] = useState(stepState.lr);
  const [queryX, setQueryX] = useState(stepState.queryX);
  const [activePart, setActivePart] = useState<string>('none');
  const [epoch, setEpoch] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  const timersRef = useRef<number[]>([]);
  const playTimerRef = useRef<number | null>(null);
  const stateRef = useRef({ w, b, lr, speed });
  stateRef.current = { w, b, lr, speed };

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stopPlay = useCallback(() => {
    setIsPlaying(false);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimers();
    stopPlay();
    setW(stepState.w);
    setB(stepState.b);
    setLr(stepState.lr);
    setQueryX(stepState.queryX);
    setEpoch(0);
    setActivePart('none');
  }, [stepIndex, stepState, clearTimers, stopPlay]);

  useEffect(() => () => {
    clearTimers();
    stopPlay();
  }, [clearTimers, stopPlay]);

  const evalRes = useMemo(() => evaluateLogistic(w, b), [w, b]);
  const queryZ = w * queryX + b;
  const queryP = sigmoid(queryZ);

  const toX = (xv: number) => PLOT.x + ((xv - PLOT.xMin) / (PLOT.xMax - PLOT.xMin)) * PLOT.w;
  const toY = (pv: number) => PLOT.y + PLOT.h - pv * PLOT.h;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const xv = PLOT.xMin + (i / 100) * (PLOT.xMax - PLOT.xMin);
      const pv = sigmoid(w * xv + b);
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(xv).toFixed(1)},${toY(pv).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [w, b]);

  const runGDStep = useCallback(
    (onDone?: () => void) => {
      clearTimers();
      const s = stateRef.current;
      const trace = buildLogisticTrace();
      const stepMs = Math.round(200 / s.speed);
      const stepped = stepLogisticGD(s.w, s.b, s.lr);

      trace.forEach((evt, idx) => {
        const id = window.setTimeout(() => {
          setActivePart(evt.activePart);
          onTraceHighlight(evt);
          if (evt.activePart === 'update') {
            setW(stepped.nextW);
            setB(stepped.nextB);
            setEpoch((e) => e + 1);
          }
        }, idx * stepMs);
        timersRef.current.push(id);
      });

      const endId = window.setTimeout(() => {
        setActivePart('none');
        onTraceHighlight(null);
        onDone?.();
      }, trace.length * stepMs + 100);
      timersRef.current.push(endId);
    },
    [clearTimers, onTraceHighlight]
  );

  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    const loop = () => {
      if (cancelled) return;
      runGDStep(() => {
        if (cancelled) return;
        playTimerRef.current = window.setTimeout(loop, Math.round(140 / stateRef.current.speed));
      });
    };
    loop();
    return () => {
      cancelled = true;
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, runGDStep]);

  const handleReset = () => {
    clearTimers();
    stopPlay();
    setW(stepState.w);
    setB(stepState.b);
    setLr(stepState.lr);
    setQueryX(stepState.queryX);
    setEpoch(0);
    setActivePart('none');
    onTraceHighlight(null);
  };

  const bX = evalRes.boundaryX;
  const bInView = bX !== null && bX >= PLOT.xMin && bX <= PLOT.xMax;

  return (
    <section className="card sim-panel" aria-label="Logistic regression simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">Sigmoid Classifier · Step {epoch}</span>
          <span className={`sim-status-pill ${activePart !== 'none' ? 'is-changing' : ''}`}>
            {Math.round(evalRes.accuracy * 100)}% acc
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 198" role="img" aria-label="Logistic regression sigmoid curve and binary data points">
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.2" />

          {/* p = 0.5 dashed threshold */}
          <line x1={PLOT.x} y1={toY(0.5)} x2={PLOT.x + PLOT.w} y2={toY(0.5)} stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={PLOT.x - 6} y={toY(0.5) + 3} textAnchor="end" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">0.5</text>
          <text x={PLOT.x - 6} y={toY(1) + 5} textAnchor="end" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">1.0</text>
          <text x={PLOT.x - 6} y={toY(0) + 1} textAnchor="end" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">0.0</text>

          {/* Vertical decision boundary x = -b/w */}
          {bInView && bX !== null && (
            <g>
              <line x1={toX(bX)} y1={PLOT.y} x2={toX(bX)} y2={PLOT.y + PLOT.h} stroke="var(--wire-neg)" strokeOpacity="0.65" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x={toX(bX)} y={PLOT.y + 12} textAnchor="middle" fontSize="8.2" fontFamily="var(--font-mono)" fill="var(--wire-neg)">
                x={fmt(bX, 2)}
              </text>
            </g>
          )}

          {/* Sigmoid curve */}
          <path
            d={curvePath}
            fill="none"
            stroke={activePart === 'curve' || activePart === 'update' ? 'var(--amber)' : 'var(--accent)'}
            strokeWidth="2.8"
            strokeLinecap="round"
            style={{ transition: 'stroke 180ms ease' }}
          />

          {/* Labeled binary points */}
          {LOGISTIC_DATA.map((pt, i) => {
            const cx = toX(pt.x);
            const cy = toY(pt.y);
            const p = evalRes.probs[i];
            return (
              <g
                key={i}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setQueryX(pt.x);
                  onTraceHighlight({
                    id: `pt-${i}`,
                    label: `x=${pt.x} → p=${fmt(p)} (y=${pt.y})`,
                    activePart: 'prob',
                    highlights: sameLines([3, 4, 5]),
                  });
                }}
              >
                <line x1={cx} y1={cy} x2={cx} y2={toY(p)} stroke="var(--amber)" strokeOpacity="0.32" strokeWidth="1.2" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="5.5"
                  fill={pt.y === 1 ? 'var(--accent)' : 'var(--bg-elevated)'}
                  stroke={pt.y === 1 ? 'var(--ink)' : 'var(--wire-neg)'}
                  strokeWidth="2"
                />
              </g>
            );
          })}

          {/* Query probe point */}
          <g>
            <line x1={toX(queryX)} y1={toY(0)} x2={toX(queryX)} y2={toY(queryP)} stroke="var(--amber)" strokeWidth="1.3" strokeDasharray="3 2" />
            <circle cx={toX(queryX)} cy={toY(queryP)} r="7.5" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="2.4" />
            <circle cx={toX(queryX)} cy={toY(queryP)} r="3" fill="var(--amber)" />
          </g>

          <text x={PLOT.x} y={184} fontSize="8.6" fontFamily="var(--font-mono)" fill="var(--wire-neg)">○ y=0</text>
          <text x={PLOT.x + 48} y={184} fontSize="8.6" fontFamily="var(--font-mono)" fill="var(--accent)">● y=1</text>
          <text x={PLOT.x + 96} y={184} fontSize="8.6" fontFamily="var(--font-mono)" fill="var(--amber)">● probe x={fmt(queryX, 1)}</text>
          <text x={PLOT.x + PLOT.w} y={184} textAnchor="end" fontSize="8.6" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            P(y=1) = {Math.round(queryP * 100)}%
          </text>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className={`metric-chip ${activePart === 'update' ? 'is-active' : ''}`}>
          <span className="metric-label">w, b</span>
          <span className="metric-value">
            {fmt(w, 2)}, {fmt(b, 2)}
          </span>
        </div>
        <div className={`metric-chip ${activePart === 'prob' ? 'is-active' : ''}`}>
          <span className="metric-label">p at x={fmt(queryX, 1)}</span>
          <span className="metric-value">
            {fmt(queryP, 2)} (pred {queryP >= 0.5 ? 1 : 0})
          </span>
        </div>
        <div className={`metric-chip ${activePart === 'loss' ? 'is-active' : ''}`}>
          <span className="metric-label">Log loss (BCE)</span>
          <span className="metric-value">{fmt(evalRes.bceLoss, 3)}</span>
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
              <span>{isPlaying ? 'Pause' : 'Train'}</span>
            </button>
            <button type="button" className="ctrl-btn" disabled={isPlaying} onClick={() => runGDStep()}>
              <StepForwardIcon />
              <span>Step</span>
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
        </div>

        <div className="sim-param-grid">
          <label className="param-field">
            <span className="param-head"><span>w (slope)</span><strong>{fmtSigned(w, 2)}</strong></span>
            <input type="range" min="-2" max="4.5" step="0.1" value={w} className="param-slider" onChange={(e) => { stopPlay(); setW(parseFloat(e.target.value)); }} />
          </label>
          <label className="param-field">
            <span className="param-head"><span>b (shift)</span><strong>{fmtSigned(b, 2)}</strong></span>
            <input type="range" min="-9" max="3" step="0.2" value={b} className="param-slider" onChange={(e) => { stopPlay(); setB(parseFloat(e.target.value)); }} />
          </label>
          <label className="param-field">
            <span className="param-head"><span>Probe x</span><strong>{fmt(queryX, 1)}</strong></span>
            <input type="range" min="0.2" max="5.8" step="0.1" value={queryX} className="param-slider is-active" onChange={(e) => setQueryX(parseFloat(e.target.value))} />
          </label>
          <label className="param-field">
            <span className="param-head"><span>Learn rate</span><strong>{fmt(lr, 2)}</strong></span>
            <input type="range" min="0.1" max="1.5" step="0.1" value={lr} className="param-slider" onChange={(e) => setLr(parseFloat(e.target.value))} />
          </label>
        </div>
      </div>
    </section>
  );
}
