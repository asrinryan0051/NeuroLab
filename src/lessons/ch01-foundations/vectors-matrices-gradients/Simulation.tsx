import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { VmgSimState } from './content';
import {
  MAT_A,
  TARGET_W,
  buildGradTrace,
  computeMatVec,
  fmt,
  fmtSigned,
  gradAt,
  lossAt,
  sameLines,
  stepGradient,
} from './math';

type SpeedOption = 0.5 | 1 | 2;

const PLOT = { x: 244, y: 26, w: 198, h: 146, wMin: -1.5, wMax: 4.2, lMax: 9.5 };

export function VectorsMatricesGradientsSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<VmgSimState>) {
  const [x1, setX1] = useState(stepState.x1);
  const [x2, setX2] = useState(stepState.x2);
  const [w, setW] = useState(stepState.w);
  const [lr, setLr] = useState(stepState.lr);
  const [activeRow, setActiveRow] = useState<0 | 1 | null>(null);
  const [focusPart, setFocusPart] = useState<string>(stepState.focusPart);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  const timersRef = useRef<number[]>([]);
  const playTimerRef = useRef<number | null>(null);
  const wRef = useRef(w);
  const lrRef = useRef(lr);
  const speedRef = useRef(speed);
  wRef.current = w;
  lrRef.current = lr;
  speedRef.current = speed;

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
    setX1(stepState.x1);
    setX2(stepState.x2);
    setW(stepState.w);
    setLr(stepState.lr);
    setActiveRow(null);
    setFocusPart(stepState.focusPart);
  }, [stepIndex, stepState, clearTimers, stopPlay]);

  useEffect(() => () => {
    clearTimers();
    stopPlay();
  }, [clearTimers, stopPlay]);

  const mv = useMemo(() => computeMatVec(x1, x2), [x1, x2]);
  const loss = lossAt(w);
  const grad = gradAt(w);

  const toX = (wv: number) => PLOT.x + ((wv - PLOT.wMin) / (PLOT.wMax - PLOT.wMin)) * PLOT.w;
  const toY = (lv: number) => PLOT.y + PLOT.h - (Math.min(PLOT.lMax, Math.max(0, lv)) / PLOT.lMax) * PLOT.h;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const wv = PLOT.wMin + (i / 80) * (PLOT.wMax - PLOT.wMin);
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(wv).toFixed(1)},${toY(lossAt(wv)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  // Tangent line segment centered at w
  const tangW1 = Math.max(PLOT.wMin, w - 0.65);
  const tangW2 = Math.min(PLOT.wMax, w + 0.65);
  const tangL1 = loss + grad * (tangW1 - w);
  const tangL2 = loss + grad * (tangW2 - w);

  const runGradStep = useCallback(
    (onDone?: () => void) => {
      clearTimers();
      const trace = buildGradTrace();
      const stepMs = Math.round(280 / speedRef.current);
      const next = stepGradient(wRef.current, lrRef.current);

      trace.forEach((evt, idx) => {
        const id = window.setTimeout(() => {
          setFocusPart(evt.activePart);
          onTraceHighlight(evt);
          if (evt.activePart === 'update') {
            setW(next.nextW);
          }
        }, idx * stepMs);
        timersRef.current.push(id);
      });

      const endId = window.setTimeout(() => {
        setFocusPart('none');
        onTraceHighlight(null);
        onDone?.();
      }, trace.length * stepMs + 120);
      timersRef.current.push(endId);
    },
    [clearTimers, onTraceHighlight]
  );

  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    const loop = () => {
      if (cancelled) return;
      if (Math.abs(gradAt(wRef.current)) < 0.04) {
        stopPlay();
        return;
      }
      runGradStep(() => {
        if (cancelled) return;
        playTimerRef.current = window.setTimeout(loop, Math.round(260 / speedRef.current));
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
  }, [isPlaying, runGradStep, stopPlay]);

  const handleReset = () => {
    clearTimers();
    stopPlay();
    setX1(stepState.x1);
    setX2(stepState.x2);
    setW(stepState.w);
    setLr(stepState.lr);
    setActiveRow(null);
    setFocusPart(stepState.focusPart);
    onTraceHighlight(null);
  };

  return (
    <section className="card sim-panel" aria-label="Vectors, matrices, and gradients simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">Matrix A·x &amp; Gradient Descent</span>
          <span className={`sim-status-pill ${Math.abs(grad) > 0.1 ? 'is-changing' : ''}`}>
            {Math.abs(grad) < 0.08 ? 'At minimum' : `slope ${fmtSigned(grad, 1)}`}
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 198" role="img" aria-label="Matrix multiplication beside parabola loss gradient descent">
          {/* Left: Matrix A * x = y */}
          <g>
            <text x="116" y="18" textAnchor="middle" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--ink-secondary)">
              y = A · x
            </text>

            {/* Matrix A box */}
            <rect x="14" y="42" width="90" height="84" rx="8" fill="var(--bg-elevated)" stroke={focusPart === 'mat' ? 'var(--amber)' : 'var(--border-strong)'} strokeWidth="1.5" />
            {[0, 1].map((r) => (
              <g
                key={r}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setActiveRow(r as 0 | 1);
                  setFocusPart('mat');
                  onTraceHighlight({
                    id: `row-${r}`,
                    label: `Row ${r} · x = ${fmt(r === 0 ? mv.y1 : mv.y2)}`,
                    activePart: 'mat',
                    highlights: sameLines(r === 0 ? [3, 5] : [4, 5]),
                  });
                }}
              >
                <rect
                  x="18"
                  y={48 + r * 38}
                  width="82"
                  height="32"
                  rx="6"
                  fill={activeRow === r || focusPart === 'mat' ? 'var(--amber-soft)' : 'var(--accent-soft)'}
                  stroke={activeRow === r ? 'var(--amber)' : 'transparent'}
                  strokeWidth="1.4"
                />
                <text x="38" y={68 + r * 38} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                  {MAT_A[r][0].toFixed(1)}
                </text>
                <text x="79" y={68 + r * 38} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                  {MAT_A[r][1].toFixed(1)}
                </text>
              </g>
            ))}

            <text x="115" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-muted)">×</text>

            {/* Vector x */}
            <rect x="125" y="42" width="42" height="84" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.6" />
            <text x="146" y="68" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmt(x1, 1)}</text>
            <text x="146" y="106" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmt(x2, 1)}</text>

            <text x="176" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-muted)">=</text>

            {/* Output y */}
            <rect x="186" y="42" width="44" height="84" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.8" />
            <text x="208" y="68" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700" fill={activeRow === 0 ? 'var(--amber)' : 'var(--ink)'}>{fmt(mv.y1, 2)}</text>
            <text x="208" y="106" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="700" fill={activeRow === 1 ? 'var(--amber)' : 'var(--ink)'}>{fmt(mv.y2, 2)}</text>

            {/* Row detail caption */}
            <text x="122" y="152" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {activeRow === 0
                ? `1.2(${fmt(x1, 1)})−0.5(${fmt(x2, 1)})=${fmt(mv.y1)}`
                : activeRow === 1
                  ? `0.4(${fmt(x1, 1)})+1.0(${fmt(x2, 1)})=${fmt(mv.y2)}`
                  : 'Tap Row 0 or 1 to inspect'}
            </text>
          </g>

          {/* Right: Loss curve L(w) = (w - 1.5)^2 */}
          <g>
            <text x={PLOT.x + PLOT.w / 2} y="18" textAnchor="middle" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--ink-secondary)">
              L(w) = (w − 1.5)²
            </text>
            <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.2" />

            {/* Minimum guide */}
            <line x1={toX(TARGET_W)} y1={PLOT.y} x2={toX(TARGET_W)} y2={PLOT.y + PLOT.h} stroke="var(--accent)" strokeOpacity="0.4" strokeDasharray="3 3" />

            {/* Curve */}
            <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth="2.4" />

            {/* Tangent slope line */}
            <line
              x1={toX(tangW1)}
              y1={toY(tangL1)}
              x2={toX(tangW2)}
              y2={toY(tangL2)}
              stroke="var(--amber)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Ball */}
            <circle cx={toX(w)} cy={toY(loss)} r="7.5" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="2.4" />
            <circle cx={toX(w)} cy={toY(loss)} r="3.2" fill="var(--amber)" />

            <text x={toX(TARGET_W)} y={PLOT.y + PLOT.h + 13} textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--accent)">
              min w=1.5
            </text>
          </g>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className={`metric-chip ${focusPart === 'update' ? 'is-active' : ''}`}>
          <span className="metric-label">Weight w</span>
          <span className="metric-value">{fmt(w, 2)}</span>
        </div>
        <div className={`metric-chip ${focusPart === 'loss' ? 'is-active' : ''}`}>
          <span className="metric-label">Loss L(w)</span>
          <span className="metric-value">{fmt(loss, 3)}</span>
        </div>
        <div className={`metric-chip ${focusPart === 'grad' ? 'is-active' : ''}`}>
          <span className="metric-label">Slope dL/dw</span>
          <span className="metric-value">{fmtSigned(grad, 2)}</span>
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
              <span>{isPlaying ? 'Pause' : 'Descend'}</span>
            </button>
            <button type="button" className="ctrl-btn" disabled={isPlaying} onClick={() => runGradStep()}>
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
            <span className="param-head"><span>w</span><strong>{fmt(w, 2)}</strong></span>
            <input type="range" min="-1.2" max="4.0" step="0.1" value={w} className="param-slider is-active" onChange={(e) => { stopPlay(); setW(parseFloat(e.target.value)); }} />
          </label>
          <label className="param-field">
            <span className="param-head"><span>Learn rate</span><strong>{fmt(lr, 2)}</strong></span>
            <input type="range" min="0.05" max="1.0" step="0.05" value={lr} className="param-slider" onChange={(e) => setLr(parseFloat(e.target.value))} />
          </label>
          <label className="param-field">
            <span className="param-head"><span>x₁</span><strong>{fmt(x1, 1)}</strong></span>
            <input type="range" min="-2" max="2" step="0.1" value={x1} className="param-slider" onChange={(e) => setX1(parseFloat(e.target.value))} />
          </label>
          <label className="param-field">
            <span className="param-head"><span>x₂</span><strong>{fmt(x2, 1)}</strong></span>
            <input type="range" min="-2" max="2" step="0.1" value={x2} className="param-slider" onChange={(e) => setX2(parseFloat(e.target.value))} />
          </label>
        </div>
      </div>
    </section>
  );
}
