import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { BasicModelsSimState } from './content';
import {
  KeyTermId,
  ModelArch,
  TERM_TRACE,
  buildTermTour,
  fmt,
  getArchStats,
  runBasicModel,
  sameLines,
} from './math';

type SpeedOption = 0.5 | 1 | 2;

const H_Y = [46, 102, 158];

export function BasicModelsSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<BasicModelsSimState>) {
  const [arch, setArch] = useState<ModelArch>(stepState.arch);
  const [x1, setX1] = useState(stepState.x1);
  const [x2, setX2] = useState(stepState.x2);
  const [bias, setBias] = useState(stepState.bias);
  const [focusTerm, setFocusTerm] = useState<KeyTermId>(stepState.focusTerm);
  const [traceLabel, setTraceLabel] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [showSliders, setShowSliders] = useState(
    () => stepState.showControls && (typeof window === 'undefined' || window.innerWidth > 480)
  );

  const timersRef = useRef<number[]>([]);
  const playTimerRef = useRef<number | null>(null);
  const archRef = useRef(arch);
  const speedRef = useRef(speed);
  archRef.current = arch;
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
    setArch(stepState.arch);
    setX1(stepState.x1);
    setX2(stepState.x2);
    setBias(stepState.bias);
    setFocusTerm(stepState.focusTerm);
    setTraceLabel(null);
    setShowSliders(
      stepState.showControls && (typeof window === 'undefined' || window.innerWidth > 480)
    );
  }, [stepIndex, stepState, clearTimers, stopPlay]);

  useEffect(() => () => {
    clearTimers();
    stopPlay();
  }, [clearTimers, stopPlay]);

  const stats = useMemo(() => getArchStats(arch), [arch]);
  const res = useMemo(() => runBasicModel(arch, x1, x2, bias), [arch, x1, x2, bias]);

  const highlightTerm = useCallback(
    (term: Exclude<KeyTermId, 'none'>) => {
      clearTimers();
      const evt = TERM_TRACE[term];
      setFocusTerm(term);
      setTraceLabel(evt.label);
      onTraceHighlight(evt);
    },
    [clearTimers, onTraceHighlight]
  );

  const runTour = useCallback(
    (onDone?: () => void) => {
      clearTimers();
      const tour = buildTermTour(archRef.current);
      const stepMs = Math.round(520 / speedRef.current);
      tour.forEach((evt, idx) => {
        const id = window.setTimeout(() => {
          setFocusTerm(evt.activePart as KeyTermId);
          setTraceLabel(evt.label);
          onTraceHighlight(evt);
        }, idx * stepMs);
        timersRef.current.push(id);
      });
      const endId = window.setTimeout(() => {
        setTraceLabel(null);
        setFocusTerm('none');
        onTraceHighlight(null);
        onDone?.();
      }, tour.length * stepMs + 220);
      timersRef.current.push(endId);
    },
    [clearTimers, onTraceHighlight]
  );

  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    const loop = () => {
      if (cancelled) return;
      runTour(() => {
        if (cancelled) return;
        playTimerRef.current = window.setTimeout(loop, Math.round(280 / speedRef.current));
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
  }, [isPlaying, runTour]);

  const handleReset = () => {
    clearTimers();
    stopPlay();
    setArch(stepState.arch);
    setX1(stepState.x1);
    setX2(stepState.x2);
    setBias(stepState.bias);
    setFocusTerm(stepState.focusTerm);
    setTraceLabel(null);
    onTraceHighlight(null);
  };

  const isIn = focusTerm === 'input';
  const isW = focusTerm === 'weight';
  const isB = focusTerm === 'bias';
  const isAct = focusTerm === 'activation';
  const isOut = focusTerm === 'output';
  const isLoss = focusTerm === 'loss';
  const isLoop = focusTerm === 'loop';

  return (
    <section className="card sim-panel" aria-label="Basic neural network models simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">{stats.label}</span>
          <span className={`sim-status-pill ${focusTerm !== 'none' ? 'is-changing' : ''}`}>
            {stats.totalParams} params
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 206" role="img" aria-label="Interactive model anatomy diagram">
          {/* Connections */}
          {arch === 'single' ? (
            <>
              <line x1="68" y1="68" x2="278" y2="102" stroke={isW ? 'var(--amber)' : 'var(--wire-pos)'} strokeWidth={isW ? 4 : 2.6} style={{ cursor: 'pointer' }} onClick={() => highlightTerm('weight')} />
              <line x1="68" y1="136" x2="278" y2="102" stroke={isW ? 'var(--amber)' : 'var(--wire-neg)'} strokeWidth={isW ? 4 : 2.2} style={{ cursor: 'pointer' }} onClick={() => highlightTerm('weight')} />
            </>
          ) : (
            <>
              {H_Y.map((hy, hi) => (
                <g key={hi}>
                  <line x1="68" y1="68" x2="174" y2={hy} stroke={isW ? 'var(--amber)' : hi === 1 ? 'var(--wire-neg)' : 'var(--wire-pos)'} strokeWidth={isW ? 3.2 : 2} style={{ cursor: 'pointer' }} onClick={() => highlightTerm('weight')} />
                  <line x1="68" y1="136" x2={174} y2={hy} stroke={isW ? 'var(--amber)' : hi === 2 ? 'var(--wire-neg)' : 'var(--wire-pos)'} strokeWidth={isW ? 3.2 : 2} style={{ cursor: 'pointer' }} onClick={() => highlightTerm('weight')} />
                  <line x1="208" y1={hy} x2="278" y2="102" stroke={isW ? 'var(--amber)' : hi === 2 ? 'var(--wire-neg)' : 'var(--wire-pos)'} strokeWidth={isW ? 3.2 : 2} style={{ cursor: 'pointer' }} onClick={() => highlightTerm('weight')} />
                </g>
              ))}
              {/* Recurrent self-loop */}
              {arch === 'recurrent' &&
                H_Y.map((hy, hi) => (
                  <path
                    key={`loop-${hi}`}
                    d={`M 183 ${hy - 16} C 166 ${hy - 36}, 214 ${hy - 36}, 199 ${hy - 16}`}
                    fill="none"
                    stroke={isLoop ? 'var(--amber)' : 'var(--accent)'}
                    strokeWidth={isLoop ? 3 : 2}
                    strokeDasharray="3 2"
                    style={{ cursor: 'pointer' }}
                    onClick={() => highlightTerm('loop')}
                  />
                ))}
            </>
          )}

          {/* Bias wire */}
          <line
            x1="68"
            y1="176"
            x2={arch === 'single' ? 278 : 174}
            y2={arch === 'single' ? 102 : 158}
            stroke={isB ? 'var(--amber)' : 'var(--wire-neutral)'}
            strokeWidth={isB ? 3.2 : 1.8}
            strokeDasharray="4 3"
            style={{ cursor: 'pointer' }}
            onClick={() => highlightTerm('bias')}
          />

          {/* Output -> Loss wire */}
          <line x1="312" y1="102" x2="366" y2="102" stroke={isLoss ? 'var(--amber)' : 'var(--accent)'} strokeWidth={isLoss ? 3 : 2} strokeDasharray="4 3" />

          {/* Input nodes */}
          <g style={{ cursor: 'pointer' }} onClick={() => highlightTerm('input')}>
            <circle cx="52" cy="68" r="17" fill={isIn ? 'var(--amber-soft)' : 'var(--node-fill)'} stroke={isIn ? 'var(--amber)' : 'var(--node-stroke)'} strokeWidth={isIn ? 2.6 : 1.8} />
            <text x="52" y="66" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">x₁</text>
            <text x="52" y="77" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmt(x1, 1)}</text>

            <circle cx="52" cy="136" r="17" fill={isIn ? 'var(--amber-soft)' : 'var(--node-fill)'} stroke={isIn ? 'var(--amber)' : 'var(--node-stroke)'} strokeWidth={isIn ? 2.6 : 1.8} />
            <text x="52" y="134" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">x₂</text>
            <text x="52" y="145" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmt(x2, 1)}</text>
          </g>

          {/* Bias node */}
          <g style={{ cursor: 'pointer' }} onClick={() => highlightTerm('bias')}>
            <circle cx="52" cy="176" r="14" fill={isB ? 'var(--amber-soft)' : 'var(--bg-subtle)'} stroke={isB ? 'var(--amber)' : 'var(--border-strong)'} strokeWidth={isB ? 2.4 : 1.6} />
            <text x="52" y="174" textAnchor="middle" fontSize="7.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">bias</text>
            <text x="52" y="183" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmt(bias, 1)}</text>
          </g>

          {/* Hidden layer */}
          {arch !== 'single' &&
            H_Y.map((hy, hi) => (
              <g key={`hnode-${hi}`} style={{ cursor: 'pointer' }} onClick={() => highlightTerm('activation')}>
                <circle
                  cx="191"
                  cy={hy}
                  r="17"
                  fill={isAct || isLoop ? 'var(--amber-soft)' : 'var(--accent-soft)'}
                  stroke={isAct || isLoop ? 'var(--amber)' : 'var(--accent)'}
                  strokeWidth={isAct || isLoop ? 2.6 : 2}
                />
                <text x="191" y={hy + 3.5} textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                  {fmt(res.hidden[hi], 1)}
                </text>
              </g>
            ))}

          {/* Output node */}
          <g style={{ cursor: 'pointer' }} onClick={() => highlightTerm('output')}>
            <circle cx="294" cy="102" r="19" fill={isOut ? 'var(--amber-soft)' : 'var(--node-fill)'} stroke={isOut ? 'var(--amber)' : 'var(--node-stroke)'} strokeWidth={isOut ? 2.8 : 2} />
            <text x="294" y="99" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">ŷ</text>
            <text x="294" y="111" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{fmt(res.yHat)}</text>
          </g>

          {/* Loss box */}
          <g style={{ cursor: 'pointer' }} onClick={() => highlightTerm('loss')}>
            <rect x="366" y="76" width="76" height="52" rx="10" fill={isLoss ? 'var(--amber-soft)' : 'var(--bg-elevated)'} stroke={isLoss ? 'var(--amber)' : 'var(--accent)'} strokeWidth={isLoss ? 2.5 : 1.6} />
            <text x="404" y="95" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">LOSS (t=0.8)</text>
            <text x="404" y="114" textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fontWeight="700" fill={isLoss ? 'var(--amber)' : 'var(--ink)'}>
              {fmt(res.loss, 3)}
            </text>
          </g>

          <text x="52" y="18" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">INPUT</text>
          {arch !== 'single' && (
            <text x="191" y="18" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {arch === 'recurrent' ? 'HIDDEN + LOOP' : 'HIDDEN (tanh)'}
            </text>
          )}
          <text x="294" y="18" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">OUTPUT</text>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className={`metric-chip ${isW || isB ? 'is-active' : ''}`}>
          <span className="metric-label">Weights + Biases</span>
          <span className="metric-value">
            {stats.weights} + {stats.biases} = {stats.totalParams}
          </span>
        </div>
        <div className={`metric-chip ${isOut ? 'is-active' : ''}`}>
          <span className="metric-label">Output ŷ</span>
          <span className="metric-value">{fmt(res.yHat)}</span>
        </div>
        <div className={`metric-chip ${isLoss ? 'is-active' : ''}`}>
          <span className="metric-label">Loss ½(t−ŷ)²</span>
          <span className="metric-value">{fmt(res.loss, 3)}</span>
        </div>
      </div>

      {traceLabel && (
        <div className="sim-trace-banner">
          <span>Active: {traceLabel}</span>
          <span>{stats.description}</span>
        </div>
      )}

      <div className="sim-controls">
        <div className="transport-row">
          <div className="transport-btns">
            <button
              type="button"
              className={`ctrl-btn ${isPlaying ? 'is-active' : 'is-primary'}`}
              onClick={() => (isPlaying ? stopPlay() : setIsPlaying(true))}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
              <span>{isPlaying ? 'Pause' : 'Tour terms'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => runTour()}
            >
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
          <button type="button" className="sim-collapsible-toggle" onClick={() => setShowSliders((v) => !v)}>
            {showSliders ? 'Hide sliders' : 'Edit values'}
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {(['single', 'mlp', 'recurrent'] as ModelArch[]).map((a) => (
            <button
              key={a}
              type="button"
              className={`ctrl-btn ${arch === a ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11.5, padding: '0 9px' }}
              onClick={() => {
                stopPlay();
                setArch(a);
                setFocusTerm(a === 'recurrent' ? 'loop' : 'weight');
                onTraceHighlight({
                  id: `arch-${a}`,
                  label: getArchStats(a).label,
                  activePart: a,
                  highlights: sameLines(a === 'recurrent' ? [6, 7, 12] : [5, 6, 12]),
                });
              }}
            >
              {getArchStats(a).label} ({getArchStats(a).totalParams})
            </button>
          ))}
        </div>

        {showSliders && (
          <div className="sim-param-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <label className="param-field">
              <span className="param-head"><span>x₁</span><strong>{fmt(x1, 1)}</strong></span>
              <input type="range" min="-1" max="1" step="0.1" value={x1} className="param-slider" onChange={(e) => { setX1(parseFloat(e.target.value)); highlightTerm('input'); }} />
            </label>
            <label className="param-field">
              <span className="param-head"><span>x₂</span><strong>{fmt(x2, 1)}</strong></span>
              <input type="range" min="-1" max="1" step="0.1" value={x2} className="param-slider" onChange={(e) => { setX2(parseFloat(e.target.value)); highlightTerm('input'); }} />
            </label>
            <label className="param-field">
              <span className="param-head"><span>bias b</span><strong>{fmt(bias, 1)}</strong></span>
              <input type="range" min="-1" max="1" step="0.1" value={bias} className="param-slider" onChange={(e) => { setBias(parseFloat(e.target.value)); highlightTerm('bias'); }} />
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
