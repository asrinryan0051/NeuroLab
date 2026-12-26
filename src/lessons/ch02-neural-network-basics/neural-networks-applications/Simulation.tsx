import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { AppSimState } from './content';
import {
  AppDomainId,
  DOMAIN_PRESETS,
  W_HO,
  W_IH,
  buildAppTrace,
  clamp,
  fmt,
  runAppNetwork,
  sameLines,
} from './math';

type SpeedOption = 0.5 | 1 | 2;

const IN_POS = [
  { x: 58, y: 44 },
  { x: 58, y: 102 },
  { x: 58, y: 160 },
];
const H_POS = [
  { x: 186, y: 44 },
  { x: 186, y: 102 },
  { x: 186, y: 160 },
];
const O_POS = [
  { x: 314, y: 44 },
  { x: 314, y: 102 },
  { x: 314, y: 160 },
];

export function ApplicationsSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<AppSimState>) {
  const [domain, setDomain] = useState<AppDomainId>(stepState.domain);
  const [inputs, setInputs] = useState<[number, number, number]>(stepState.inputs);
  const [activePart, setActivePart] = useState<string>(stepState.focusPart);
  const [traceLabel, setTraceLabel] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [showSliders, setShowSliders] = useState(
    () => stepState.showControls && (typeof window === 'undefined' || window.innerWidth > 480)
  );
  const [pulseKey, setPulseKey] = useState(0);

  const timersRef = useRef<number[]>([]);
  const playTimerRef = useRef<number | null>(null);
  const domainRef = useRef(domain);
  const speedRef = useRef(speed);
  domainRef.current = domain;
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
    setDomain(stepState.domain);
    setInputs(stepState.inputs);
    setActivePart(stepState.focusPart);
    setTraceLabel(null);
    setShowSliders(
      stepState.showControls && (typeof window === 'undefined' || window.innerWidth > 480)
    );
    if (stepState.animatePulse) setPulseKey((k) => k + 1);
  }, [stepIndex, stepState, clearTimers, stopPlay]);

  useEffect(() => () => {
    clearTimers();
    stopPlay();
  }, [clearTimers, stopPlay]);

  const preset = DOMAIN_PRESETS.find((d) => d.id === domain) ?? DOMAIN_PRESETS[0];
  const result = useMemo(() => runAppNetwork(inputs), [inputs]);

  const flashTrace = useCallback(
    (part: string, label: string, lines: number[]) => {
      clearTimers();
      setActivePart(part);
      setTraceLabel(label);
      setPulseKey((k) => k + 1);
      onTraceHighlight({ id: `app-${part}`, label, activePart: part, highlights: sameLines(lines) });
      const id = window.setTimeout(() => {
        setActivePart(stepState.focusPart);
        setTraceLabel(null);
        onTraceHighlight(null);
      }, 900);
      timersRef.current.push(id);
    },
    [clearTimers, onTraceHighlight, stepState.focusPart]
  );

  const runTraceCycle = useCallback(
    (switchDomain: boolean, onDone?: () => void) => {
      clearTimers();
      const trace = buildAppTrace();
      const stepMs = Math.round(320 / speedRef.current);

      if (switchDomain) {
        const curIdx = DOMAIN_PRESETS.findIndex((d) => d.id === domainRef.current);
        const nextPreset = DOMAIN_PRESETS[(curIdx + 1) % DOMAIN_PRESETS.length];
        setDomain(nextPreset.id);
        setInputs(nextPreset.inputs);
      }
      setPulseKey((k) => k + 1);

      trace.forEach((evt, idx) => {
        const id = window.setTimeout(() => {
          setActivePart(evt.activePart);
          setTraceLabel(evt.label);
          onTraceHighlight(evt);
        }, idx * stepMs);
        timersRef.current.push(id);
      });

      const endId = window.setTimeout(() => {
        setActivePart('none');
        setTraceLabel(null);
        onTraceHighlight(null);
        onDone?.();
      }, trace.length * stepMs + 150);
      timersRef.current.push(endId);
    },
    [clearTimers, onTraceHighlight]
  );

  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    const loop = () => {
      if (cancelled) return;
      runTraceCycle(true, () => {
        if (cancelled) return;
        playTimerRef.current = window.setTimeout(loop, Math.round(340 / speedRef.current));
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
  }, [isPlaying, runTraceCycle]);

  const handleReset = () => {
    clearTimers();
    stopPlay();
    setDomain(stepState.domain);
    setInputs(stepState.inputs);
    setActivePart(stepState.focusPart);
    setTraceLabel(null);
    onTraceHighlight(null);
  };

  const inputsOn = activePart === 'inputs';
  const hiddenOn = activePart === 'hidden';
  const outputOn = activePart === 'output' || activePart === 'probs';

  return (
    <section className="card sim-panel" aria-label="Neural network applications simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">{preset.label} · {preset.exampleDesc}</span>
          <span className={`sim-status-pill ${activePart !== 'none' ? 'is-changing' : ''}`}>
            {preset.outputLabels[result.topIndex]} {Math.round(result.probs[result.topIndex] * 100)}%
          </span>
        </div>
        <button
          type="button"
          className="sim-info-btn"
          onClick={onOpenInfo}
          aria-label="About this simulation"
        >
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 202" role="img" aria-label="3-3-3 neural network routing clues to probabilities">
          {/* Input -> Hidden wires */}
          {H_POS.map((hp, hi) =>
            IN_POS.map((ip, ii) => {
              const w = W_IH[hi][ii];
              return (
                <line
                  key={`ih-${hi}-${ii}`}
                  x1={ip.x + 17}
                  y1={ip.y}
                  x2={hp.x - 17}
                  y2={hp.y}
                  className="sim-wire"
                  stroke={hiddenOn && Math.abs(w) > 0.5 ? 'var(--amber)' : w >= 0 ? 'var(--wire-pos)' : 'var(--wire-neg)'}
                  strokeWidth={clamp(1 + Math.abs(w) * 2.4, 1, 3.8)}
                  strokeOpacity={hiddenOn ? 0.9 : 0.45}
                />
              );
            })
          )}

          {/* Hidden -> Output wires */}
          {O_POS.map((op, oi) =>
            H_POS.map((hp, hi) => {
              const w = W_HO[oi][hi];
              return (
                <line
                  key={`ho-${oi}-${hi}`}
                  x1={hp.x + 17}
                  y1={hp.y}
                  x2={op.x - 17}
                  y2={op.y}
                  className="sim-wire"
                  stroke={outputOn && oi === result.topIndex ? 'var(--amber)' : w >= 0 ? 'var(--wire-pos)' : 'var(--wire-neg)'}
                  strokeWidth={clamp(1 + Math.abs(w) * 1.9, 1, 3.8)}
                  strokeOpacity={outputOn && oi === result.topIndex ? 0.95 : 0.42}
                />
              );
            })
          )}

          {/* Traveling signal dots */}
          {(inputsOn || hiddenOn || outputOn || stepState.animatePulse) && (
            <g key={pulseKey}>
              <circle r="3.6" fill="var(--amber)">
                <animateMotion dur="0.7s" repeatCount="1" fill="freeze" path="M75,44 L169,44" />
                <animate attributeName="opacity" values="1;1;0" dur="0.75s" fill="freeze" />
              </circle>
              <circle r="3.6" fill="var(--amber)">
                <animateMotion dur="0.7s" repeatCount="1" fill="freeze" path="M75,102 L169,102" />
                <animate attributeName="opacity" values="1;1;0" dur="0.75s" fill="freeze" />
              </circle>
              <circle r="3.6" fill="var(--amber)">
                <animateMotion dur="0.7s" begin="0.18s" repeatCount="1" fill="freeze" path={`M203,102 L297,${O_POS[result.topIndex].y}`} />
                <animate attributeName="opacity" values="0;1;1;0" dur="0.9s" fill="freeze" />
              </circle>
            </g>
          )}

          {/* Layer headers */}
          <text x="58" y="16" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            INPUT CLUES
          </text>
          <text x="186" y="16" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            HIDDEN (ReLU)
          </text>
          <text x="314" y="16" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
            SOFTMAX
          </text>

          {/* Input nodes */}
          {IN_POS.map((p, idx) => (
            <g
              key={`in-${idx}`}
              style={{ cursor: 'pointer' }}
              onClick={() => flashTrace('inputs', `${preset.inputLabels[idx]} = ${fmt(inputs[idx])}`, [2, 3])}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r="17"
                className="sim-node"
                fill={inputsOn ? 'var(--amber-soft)' : 'var(--node-fill)'}
                stroke={inputsOn ? 'var(--amber)' : 'var(--node-stroke)'}
                strokeWidth={inputsOn ? 2.6 : 1.8}
              />
              <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                {fmt(inputs[idx], 2)}
              </text>
              <text x={p.x} y={p.y + 29} textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                {preset.inputLabels[idx]}
              </text>
            </g>
          ))}

          {/* Hidden nodes */}
          {H_POS.map((p, idx) => {
            const val = result.hidden[idx];
            return (
              <g
                key={`h-${idx}`}
                style={{ cursor: 'pointer' }}
                onClick={() => flashTrace('hidden', `${preset.hiddenLabels[idx]} = ReLU(${fmt(result.hiddenPre[idx])}) = ${fmt(val)}`, [4, 6])}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="17"
                  className="sim-node"
                  fill={hiddenOn ? 'var(--amber-soft)' : val > 0 ? 'var(--accent-soft)' : 'var(--bg-subtle)'}
                  stroke={hiddenOn ? 'var(--amber)' : val > 0 ? 'var(--accent)' : 'var(--border-strong)'}
                  strokeWidth={hiddenOn ? 2.6 : 2}
                />
                <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                  {fmt(val, 2)}
                </text>
                <text x={p.x} y={p.y + 29} textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                  {preset.hiddenLabels[idx]}
                </text>
              </g>
            );
          })}

          {/* Output nodes + Probability bars */}
          {O_POS.map((p, idx) => {
            const prob = result.probs[idx];
            const isTop = idx === result.topIndex;
            const barW = Math.round(prob * 96);
            return (
              <g
                key={`o-${idx}`}
                style={{ cursor: 'pointer' }}
                onClick={() => flashTrace('probs', `${preset.outputLabels[idx]}: ${Math.round(prob * 100)}% (logit ${fmt(result.logits[idx])})`, [8, 9, 10])}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="17"
                  className="sim-node"
                  fill={outputOn && isTop ? 'var(--amber-soft)' : isTop ? 'var(--accent-soft)' : 'var(--node-fill)'}
                  stroke={outputOn && isTop ? 'var(--amber)' : isTop ? 'var(--accent)' : 'var(--node-stroke)'}
                  strokeWidth={isTop ? 2.5 : 1.7}
                />
                <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                  {Math.round(prob * 100)}%
                </text>

                {/* Horizontal probability bar */}
                <text x="342" y={p.y - 4} fontSize="9.5" fontFamily="var(--font-mono)" fontWeight={isTop ? '700' : '500'} fill={isTop ? 'var(--ink)' : 'var(--ink-muted)'}>
                  {preset.outputLabels[idx]}
                </text>
                <rect x="342" y={p.y + 1} width="96" height="9" rx="4.5" fill="var(--bg-subtle)" />
                <rect
                  x="342"
                  y={p.y + 1}
                  width={Math.max(4, barW)}
                  height="9"
                  rx="4.5"
                  fill={outputOn && isTop ? 'var(--amber)' : isTop ? 'var(--accent)' : 'var(--wire-neg)'}
                  style={{ transition: 'width 260ms ease, fill 200ms ease' }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Values */}
      <div className="sim-values-panel" aria-live="polite">
        <div className={`metric-chip ${inputsOn ? 'is-active' : ''}`}>
          <span className="metric-label">Inputs</span>
          <span className="metric-value">{inputs.map((v) => fmt(v, 1)).join(', ')}</span>
        </div>
        <div className={`metric-chip ${hiddenOn ? 'is-active' : ''}`}>
          <span className="metric-label">Hidden (ReLU)</span>
          <span className="metric-value">{result.hidden.map((v) => fmt(v, 1)).join(', ')}</span>
        </div>
        <div className={`metric-chip ${outputOn ? 'is-active' : ''}`}>
          <span className="metric-label">Winner</span>
          <span className="metric-value">
            {preset.outputLabels[result.topIndex]} ({Math.round(result.probs[result.topIndex] * 100)}%)
          </span>
        </div>
      </div>

      {traceLabel && (
        <div className="sim-trace-banner">
          <span>Active: {traceLabel}</span>
          <span>sum = 100%</span>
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
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => runTraceCycle(true)}
            >
              <StepForwardIcon />
              <span>Next task</span>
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
            className="sim-collapsible-toggle"
            onClick={() => setShowSliders((v) => !v)}
          >
            {showSliders ? 'Hide sliders' : 'Edit values'}
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {DOMAIN_PRESETS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`ctrl-btn ${d.id === domain ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11.5, padding: '0 9px' }}
              onClick={() => {
                stopPlay();
                setDomain(d.id);
                setInputs(d.inputs);
                flashTrace('inputs', `Switched to ${d.label}`, [2, 4, 6, 8, 9]);
              }}
            >
              {d.label}
            </button>
          ))}
        </div>

        {showSliders && (
          <div className="sim-param-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {([0, 1, 2] as const).map((idx) => (
              <label key={idx} className="param-field">
                <span className="param-head">
                  <span>{preset.inputLabels[idx]}</span>
                  <strong>{fmt(inputs[idx], 2)}</strong>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={inputs[idx]}
                  className="param-slider"
                  onChange={(e) => {
                    stopPlay();
                    const v = parseFloat(e.target.value);
                    const next: [number, number, number] = [...inputs] as [number, number, number];
                    next[idx] = v;
                    setInputs(next);
                    flashTrace('hidden', `${preset.inputLabels[idx]} = ${fmt(v)}`, [2, 4, 6, 9]);
                  }}
                />
              </label>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
