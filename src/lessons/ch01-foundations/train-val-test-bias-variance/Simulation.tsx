import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { SplitSimState } from './content';
import {
  FIT_DEGREES,
  FitDegree,
  SPLIT_DATA,
  buildDegreeTrace,
  evalPoly,
  evaluateDegree,
  fmt,
} from './math';

type SpeedOption = 0.5 | 1 | 2;

const PLOT = { x: 26, y: 38, w: 408, h: 136, xMin: -1.1, xMax: 1.1, yMin: -1.15, yMax: 1.25 };

export function SplitBiasVarianceSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<SplitSimState>) {
  const [degree, setDegree] = useState<FitDegree>(stepState.degree);
  const [showVal, setShowVal] = useState(stepState.showVal);
  const [showTest, setShowTest] = useState(stepState.showTest);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  const timerRef = useRef<number | null>(null);
  const degRef = useRef(degree);
  const speedRef = useRef(speed);
  degRef.current = degree;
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
    setDegree(stepState.degree);
    setShowVal(stepState.showVal);
    setShowTest(stepState.showTest);
  }, [stepIndex, stepState, stopPlay]);

  useEffect(() => () => stopPlay(), [stopPlay]);

  const report = useMemo(() => evaluateDegree(degree), [degree]);

  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round(1150 / speedRef.current);
    timerRef.current = window.setInterval(() => {
      const idx = FIT_DEGREES.indexOf(degRef.current);
      const next = FIT_DEGREES[(idx + 1) % FIT_DEGREES.length];
      setDegree(next);
      onTraceHighlight(buildDegreeTrace(next));
    }, ms);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, speed, onTraceHighlight]);

  const toX = (xv: number) => PLOT.x + ((xv - PLOT.xMin) / (PLOT.xMax - PLOT.xMin)) * PLOT.w;
  const toY = (yv: number) => {
    const clamped = Math.max(PLOT.yMin, Math.min(PLOT.yMax, yv));
    return PLOT.y + PLOT.h - ((clamped - PLOT.yMin) / (PLOT.yMax - PLOT.yMin)) * PLOT.h;
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 110; i++) {
      const xv = -1.04 + (i / 110) * 2.08;
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(xv).toFixed(1)},${toY(evalPoly(report.coeffs, xv)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [report.coeffs]);

  const handleReset = () => {
    stopPlay();
    setDegree(stepState.degree);
    setShowVal(stepState.showVal);
    setShowTest(stepState.showTest);
    onTraceHighlight(null);
  };

  return (
    <section className="card sim-panel" aria-label="Train, validation, test, and bias-variance simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">Degree {degree} fit</span>
          <span className={`sim-status-pill ${report.diagnosisShort !== 'Balanced' ? 'is-changing' : ''}`}>
            {report.diagnosisShort}
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 198" role="img" aria-label="Data split bar and polynomial fit chart">
          {/* Top split proportion bar */}
          <g>
            <rect x="26" y="12" width="233" height="14" rx="4" fill="var(--accent)" />
            <rect x="262" y="12" width="84" height="14" rx="4" fill="var(--amber)" opacity={showVal ? 1 : 0.25} />
            <rect x="349" y="12" width="85" height="14" rx="4" fill="var(--wire-neg)" opacity={showTest ? 1 : 0.25} />
            <text x="142" y="22.5" textAnchor="middle" fontSize="8.2" fontFamily="var(--font-mono)" fontWeight="700" fill="#0c1522">
              TRAIN (8)
            </text>
            <text x="304" y="22.5" textAnchor="middle" fontSize="8.2" fontFamily="var(--font-mono)" fontWeight="700" fill="#0c1522">
              VAL (3)
            </text>
            <text x="391" y="22.5" textAnchor="middle" fontSize="8.2" fontFamily="var(--font-mono)" fontWeight="700" fill="#ffffff">
              TEST (3)
            </text>
          </g>

          {/* Main plot area */}
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <line x1={PLOT.x} y1={toY(0)} x2={PLOT.x + PLOT.w} y2={toY(0)} stroke="var(--border)" strokeWidth="1" />

          {/* Fitted polynomial curve */}
          <path
            d={curvePath}
            fill="none"
            stroke={report.diagnosisShort === 'Balanced' ? 'var(--accent)' : 'var(--amber)'}
            strokeWidth="2.6"
            strokeLinecap="round"
            style={{ transition: 'all 260ms ease' }}
          />

          {/* Data points */}
          {SPLIT_DATA.map((pt, i) => {
            if (pt.role === 'val' && !showVal) return null;
            if (pt.role === 'test' && !showTest) return null;
            const cx = toX(pt.x);
            const cy = toY(pt.y);

            if (pt.role === 'train') {
              return <circle key={i} cx={cx} cy={cy} r="5" fill="var(--accent)" stroke="var(--ink)" strokeWidth="1.2" />;
            }
            if (pt.role === 'val') {
              return <circle key={i} cx={cx} cy={cy} r="5.5" fill="var(--bg-elevated)" stroke="var(--amber)" strokeWidth="2.4" />;
            }
            return (
              <rect
                key={i}
                x={cx - 4.5}
                y={cy - 4.5}
                width="9"
                height="9"
                transform={`rotate(45 ${cx} ${cy})`}
                fill="var(--wire-neg)"
                stroke="var(--ink)"
                strokeWidth="1"
              />
            );
          })}

          {/* Mini legend */}
          <text x="26" y="190" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--accent)">● Train</text>
          <text x="84" y="190" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--amber)">○ Val</text>
          <text x="132" y="190" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--wire-neg)">◆ Test</text>
          <text x="434" y="190" textAnchor="end" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            {report.diagnosis}
          </text>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className="metric-chip">
          <span className="metric-label">Train MSE</span>
          <span className="metric-value">{fmt(report.trainMse, 3)}</span>
        </div>
        <div className={`metric-chip ${report.valMse > 0.12 ? 'is-active' : ''}`}>
          <span className="metric-label">Val MSE</span>
          <span className="metric-value">{showVal ? fmt(report.valMse, 3) : 'hidden'}</span>
        </div>
        <div className="metric-chip">
          <span className="metric-label">Test MSE</span>
          <span className="metric-value">{showTest ? fmt(report.testMse, 3) : 'hidden'}</span>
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
              <span>{isPlaying ? 'Pause' : 'Sweep'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => {
                const idx = FIT_DEGREES.indexOf(degree);
                const next = FIT_DEGREES[(idx + 1) % FIT_DEGREES.length];
                setDegree(next);
                onTraceHighlight(buildDegreeTrace(next));
              }}
            >
              <StepForwardIcon />
              <span>Next deg</span>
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
          {FIT_DEGREES.map((d) => (
            <button
              key={d}
              type="button"
              className={`ctrl-btn ${degree === d ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11, padding: '0 9px' }}
              onClick={() => {
                stopPlay();
                setDegree(d);
                onTraceHighlight(buildDegreeTrace(d));
              }}
            >
              Degree {d}
            </button>
          ))}
          <button
            type="button"
            className={`ctrl-btn ${showVal ? 'is-active' : ''}`}
            style={{ height: 26, fontSize: 11, padding: '0 8px' }}
            onClick={() => setShowVal((v) => !v)}
          >
            Val
          </button>
          <button
            type="button"
            className={`ctrl-btn ${showTest ? 'is-active' : ''}`}
            style={{ height: 26, fontSize: 11, padding: '0 8px' }}
            onClick={() => setShowTest((v) => !v)}
          >
            Test
          </button>
        </div>
      </div>
    </section>
  );
}
