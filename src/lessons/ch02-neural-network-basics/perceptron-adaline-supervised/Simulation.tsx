import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PauseIcon,
  PlayIcon,
  ResetIcon,
  StepForwardIcon,
} from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { PerceptronSimState } from './content';
import {
  AND_DATASET,
  NeuronModel,
  buildUpdateTrace,
  clamp,
  computeStep,
  fmt,
  fmtSigned,
  getBoundarySegment,
  sameLines,
} from './math';

type SpeedOption = 0.5 | 1 | 2;
type SelectedElement = null | 'x1' | 'x2' | 'w1' | 'w2' | 'b';

const PLOT = { x: 318, y: 24, size: 124, lim: 1.6 };

function toPlotX(v: number): number {
  return PLOT.x + ((v + PLOT.lim) / (2 * PLOT.lim)) * PLOT.size;
}

function toPlotY(v: number): number {
  return PLOT.y + PLOT.size - ((v + PLOT.lim) / (2 * PLOT.lim)) * PLOT.size;
}

function wireWidth(w: number): number {
  return clamp(1.6 + Math.abs(w) * 2.6, 1.6, 7.2);
}

function wireColor(w: number, active: boolean): string {
  if (active) return 'var(--amber)';
  if (Math.abs(w) < 0.03) return 'var(--wire-neutral)';
  return w > 0 ? 'var(--wire-pos)' : 'var(--wire-neg)';
}

export function PerceptronAdalineSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<PerceptronSimState>) {
  const [model, setModel] = useState<NeuronModel>(stepState.model);
  const [x1, setX1] = useState(stepState.x1);
  const [x2, setX2] = useState(stepState.x2);
  const [w1, setW1] = useState(stepState.w1);
  const [w2, setW2] = useState(stepState.w2);
  const [b, setB] = useState(stepState.b);
  const [target, setTarget] = useState<1 | -1>(stepState.target);
  const [lr, setLr] = useState(stepState.lr);
  const [sampleIndex, setSampleIndex] = useState(stepState.sampleIndex);

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [epoch, setEpoch] = useState(1);
  const [activePart, setActivePart] = useState<string>(stepState.focusPart);
  const [traceLabel, setTraceLabel] = useState<string | null>(null);
  const [selectedEl, setSelectedEl] = useState<SelectedElement>(null);
  // Keep sliders open on desktop & non-control-heavy steps; compact on narrow phones unless focused
  const [showSliders, setShowSliders] = useState(
    () => stepState.showControls && (typeof window === 'undefined' || window.innerWidth > 480)
  );
  const [pulseKey, setPulseKey] = useState(0);

  const timersRef = useRef<number[]>([]);
  const playTimerRef = useRef<number | null>(null);
  const stateRef = useRef({ model, x1, x2, w1, w2, b, target, lr, sampleIndex, speed, epoch });

  stateRef.current = { model, x1, x2, w1, w2, b, target, lr, sampleIndex, speed, epoch };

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

  // Sync diagram cleanly whenever lesson step changes
  useEffect(() => {
    clearTimers();
    stopPlay();
    setModel(stepState.model);
    setX1(stepState.x1);
    setX2(stepState.x2);
    setW1(stepState.w1);
    setW2(stepState.w2);
    setB(stepState.b);
    setTarget(stepState.target);
    setLr(stepState.lr);
    setSampleIndex(stepState.sampleIndex);
    setEpoch(1);
    setActivePart(stepState.focusPart);
    setTraceLabel(null);
    setSelectedEl(null);
    setShowSliders(
      stepState.showControls && (typeof window === 'undefined' || window.innerWidth > 480)
    );
    if (stepState.animatePulse) {
      setPulseKey((k) => k + 1);
    }
  }, [stepIndex, stepState, clearTimers, stopPlay]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopPlay();
    };
  }, [clearTimers, stopPlay]);

  const calc = useMemo(
    () => computeStep({ model, x1, x2, w1, w2, b, target, lr, sampleIndex }),
    [model, x1, x2, w1, w2, b, target, lr, sampleIndex]
  );

  // Brief single-event highlight when user tweaks a slider/input/node
  const flashTrace = useCallback(
    (part: string, label: string, lines: number[]) => {
      clearTimers();
      setActivePart(part);
      setTraceLabel(label);
      setPulseKey((k) => k + 1);
      onTraceHighlight({
        id: `flash-${part}`,
        label,
        activePart: part,
        highlights: sameLines(lines),
      });
      const id = window.setTimeout(() => {
        setActivePart(stepState.focusPart);
        setTraceLabel(null);
        onTraceHighlight(null);
      }, 950);
      timersRef.current.push(id);
    },
    [clearTimers, onTraceHighlight, stepState.focusPart]
  );

  // Run one full supervised training step with sequential line-by-line highlights
  const runSingleTrainingStep = useCallback(
    (advanceSample = true, onDone?: () => void) => {
      clearTimers();
      const s = stateRef.current;
      const trace = buildUpdateTrace(s.model);
      const stepDelay = Math.round(320 / s.speed);
      const res = computeStep(s);

      setPulseKey((k) => k + 1);

      trace.forEach((evt, idx) => {
        const id = window.setTimeout(() => {
          setActivePart(evt.activePart);
          setTraceLabel(evt.label);
          onTraceHighlight(evt);

          if (evt.activePart === 'weights') {
            setW1(res.nextW1);
            setW2(res.nextW2);
            setB(res.nextB);
          }
        }, idx * stepDelay);
        timersRef.current.push(id);
      });

      const endId = window.setTimeout(() => {
        if (advanceSample) {
          const nextIdx = (s.sampleIndex + 1) % AND_DATASET.length;
          const nextPt = AND_DATASET[nextIdx];
          setSampleIndex(nextIdx);
          setX1(nextPt.x1);
          setX2(nextPt.x2);
          setTarget(nextPt.target);
          if (nextIdx === 0) {
            setEpoch((e) => e + 1);
          }
        }
        setTraceLabel(null);
        setActivePart('none');
        onTraceHighlight(null);
        onDone?.();
      }, trace.length * stepDelay + 140);
      timersRef.current.push(endId);
    },
    [clearTimers, onTraceHighlight]
  );

  // Play loop
  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      runSingleTrainingStep(true, () => {
        if (cancelled) return;
        playTimerRef.current = window.setTimeout(tick, Math.round(240 / stateRef.current.speed));
      });
    };

    tick();
    return () => {
      cancelled = true;
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, runSingleTrainingStep]);

  const handleReset = () => {
    clearTimers();
    stopPlay();
    setModel(stepState.model);
    setX1(stepState.x1);
    setX2(stepState.x2);
    setW1(stepState.w1);
    setW2(stepState.w2);
    setB(stepState.b);
    setTarget(stepState.target);
    setLr(stepState.lr);
    setSampleIndex(stepState.sampleIndex);
    setEpoch(1);
    setActivePart(stepState.focusPart);
    setTraceLabel(null);
    onTraceHighlight(null);
  };

  const handleModelSwitch = (nextModel: NeuronModel) => {
    stopPlay();
    setModel(nextModel);
    flashTrace(
      'error',
      nextModel === 'perceptron' ? 'Switched to Perceptron' : 'Switched to Adaline',
      nextModel === 'perceptron' ? [1, 6, 7, 8, 9] : [1, 10, 11, 12, 13]
    );
  };

  const handlePickSample = (idx: number) => {
    stopPlay();
    const pt = AND_DATASET[idx];
    setSampleIndex(idx);
    setX1(pt.x1);
    setX2(pt.x2);
    setTarget(pt.target);
    flashTrace('inputs', `Sample ${pt.label} → t=${pt.target > 0 ? '+1' : '-1'}`, [2, 4, 5]);
  };

  const boundary = useMemo(() => getBoundarySegment(w1, w2, b, PLOT.lim), [w1, w2, b]);

  const inputsActive = activePart === 'inputs';
  const sumActive = activePart === 'sum';
  const predictActive = activePart === 'predict';
  const errorActive = activePart === 'error';
  const weightsActive = activePart === 'weights';
  const anyActive = activePart !== 'none';

  const errorLines = model === 'perceptron' ? [6, 7, 8, 9] : [10, 11, 12, 13];
  const isCorrect = calc.yHat === target;

  return (
    <section className="card sim-panel" aria-label="Interactive Perceptron and Adaline simulation">
      {/* Header */}
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">
            {model === 'perceptron' ? 'Perceptron' : 'Adaline'} · Epoch {epoch}
          </span>
          <span className={`sim-status-pill ${anyActive ? 'is-changing' : ''}`}>
            {traceLabel ? 'Updating' : isPlaying ? 'Training' : isCorrect ? 'Match' : 'Error'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {stepState.showModeToggle && (
            <div className="sim-mode-tabs" role="tablist" aria-label="Learning rule">
              <button
                type="button"
                role="tab"
                aria-selected={model === 'perceptron'}
                className={`sim-mode-tab ${model === 'perceptron' ? 'is-active' : ''}`}
                onClick={() => handleModelSwitch('perceptron')}
              >
                Perceptron
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={model === 'adaline'}
                className={`sim-mode-tab ${model === 'adaline' ? 'is-active' : ''}`}
                onClick={() => handleModelSwitch('adaline')}
              >
                Adaline
              </button>
            </div>
          )}

          <button
            type="button"
            className="sim-info-btn"
            onClick={onOpenInfo}
            aria-label="About this simulation"
            title="What am I seeing?"
          >
            i
          </button>
        </div>
      </div>

      {/* SVG Node-and-Wire Diagram + Mini Boundary Plot */}
      <div className="sim-canvas-wrap sim-dot-grid">
        <svg
          className="sim-svg"
          viewBox="0 0 460 206"
          role="img"
          aria-label="Neuron diagram connected to a 2D decision boundary plot"
        >
          <defs>
            <marker id="nl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 1.5L8.5 5L0 8.5Z" fill="var(--ink-muted)" />
            </marker>
            <marker id="nl-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 1.5L8.5 5L0 8.5Z" fill="var(--amber)" />
            </marker>
            <clipPath id="nl-plot-clip">
              <rect x={PLOT.x} y={PLOT.y} width={PLOT.size} height={PLOT.size} rx="8" />
            </clipPath>
          </defs>

          {/* Weight Wires: thickness = |weight| */}
          <line
            x1="54"
            y1="44"
            x2="152"
            y2="100"
            className="sim-wire"
            stroke={wireColor(w1, weightsActive || selectedEl === 'w1')}
            strokeWidth={wireWidth(w1)}
            strokeLinecap="round"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('w1');
              setShowSliders(true);
              flashTrace('weights', `Selected w₁ = ${fmtSigned(w1)}`, [3, 14]);
            }}
          />
          <line
            x1="54"
            y1="108"
            x2="152"
            y2="100"
            className="sim-wire"
            stroke={wireColor(w2, weightsActive || selectedEl === 'w2')}
            strokeWidth={wireWidth(w2)}
            strokeLinecap="round"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('w2');
              setShowSliders(true);
              flashTrace('weights', `Selected w₂ = ${fmtSigned(w2)}`, [3, 15]);
            }}
          />
          <line
            x1="54"
            y1="168"
            x2="152"
            y2="100"
            className="sim-wire"
            stroke={wireColor(b, weightsActive || selectedEl === 'b')}
            strokeWidth={wireWidth(b)}
            strokeLinecap="round"
            strokeDasharray="5 3"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('b');
              setShowSliders(true);
              flashTrace('weights', `Selected bias b = ${fmtSigned(b)}`, [3, 16]);
            }}
          />

          {/* Sum -> Step output wire */}
          <line
            x1="175"
            y1="100"
            x2="232"
            y2="100"
            className="sim-wire"
            stroke={sumActive || predictActive ? 'var(--amber)' : 'var(--ink-muted)'}
            strokeWidth={sumActive || predictActive ? 3 : 2}
            markerEnd={sumActive || predictActive ? 'url(#nl-arrow-amber)' : 'url(#nl-arrow)'}
          />

          {/* Error tap wire: Adaline taps BEFORE step (from Σ); Perceptron taps AFTER step (from ŷ) */}
          {model === 'perceptron' ? (
            <line
              x1="254"
              y1="122"
              x2="254"
              y2="148"
              className="sim-wire"
              stroke={errorActive ? 'var(--amber)' : 'var(--accent)'}
              strokeWidth={errorActive ? 3 : 2}
              strokeDasharray="4 3"
              markerEnd={errorActive ? 'url(#nl-arrow-amber)' : 'url(#nl-arrow)'}
            />
          ) : (
            <path
              d="M 152 124 L 152 169 L 231 169"
              fill="none"
              className="sim-wire"
              stroke={errorActive ? 'var(--amber)' : 'var(--accent)'}
              strokeWidth={errorActive ? 3 : 2.2}
              strokeDasharray="4 3"
              markerEnd={errorActive ? 'url(#nl-arrow-amber)' : 'url(#nl-arrow)'}
            />
          )}

          {/* Animated traveling signal dots */}
          {(sumActive || inputsActive || stepState.animatePulse) && (
            <g key={pulseKey}>
              <circle r="4" fill="var(--amber)">
                <animateMotion dur="0.7s" repeatCount="1" fill="freeze" path="M54,44 L152,100" />
                <animate attributeName="opacity" values="1;1;0" dur="0.72s" fill="freeze" />
              </circle>
              <circle r="4" fill="var(--amber)">
                <animateMotion dur="0.7s" repeatCount="1" fill="freeze" path="M54,108 L152,100" />
                <animate attributeName="opacity" values="1;1;0" dur="0.72s" fill="freeze" />
              </circle>
              <circle r="3.5" fill="var(--amber)">
                <animateMotion dur="0.7s" repeatCount="1" fill="freeze" path="M54,168 L152,100" />
                <animate attributeName="opacity" values="1;1;0" dur="0.72s" fill="freeze" />
              </circle>
            </g>
          )}

          {/* Weight label pills (tappable) */}
          <g
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('w1');
              setShowSliders(true);
              flashTrace('weights', `w₁ = ${fmtSigned(w1)}`, [3, 14]);
            }}
          >
            <rect
              x="76"
              y="50"
              width="50"
              height="18"
              rx="6"
              fill="var(--bg-elevated)"
              stroke={weightsActive || selectedEl === 'w1' ? 'var(--amber)' : 'var(--border-strong)'}
              strokeWidth="1.2"
            />
            <text
              x="101"
              y="62.5"
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              fill={weightsActive || selectedEl === 'w1' ? 'var(--amber)' : 'var(--ink)'}
            >
              w₁ {fmtSigned(w1, 1)}
            </text>
          </g>

          <g
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('w2');
              setShowSliders(true);
              flashTrace('weights', `w₂ = ${fmtSigned(w2)}`, [3, 15]);
            }}
          >
            <rect
              x="74"
              y="95"
              width="50"
              height="18"
              rx="6"
              fill="var(--bg-elevated)"
              stroke={weightsActive || selectedEl === 'w2' ? 'var(--amber)' : 'var(--border-strong)'}
              strokeWidth="1.2"
            />
            <text
              x="99"
              y="107.5"
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              fill={weightsActive || selectedEl === 'w2' ? 'var(--amber)' : 'var(--ink)'}
            >
              w₂ {fmtSigned(w2, 1)}
            </text>
          </g>

          <g
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('b');
              setShowSliders(true);
              flashTrace('weights', `b = ${fmtSigned(b)}`, [3, 16]);
            }}
          >
            <rect
              x="78"
              y="138"
              width="48"
              height="18"
              rx="6"
              fill="var(--bg-elevated)"
              stroke={weightsActive || selectedEl === 'b' ? 'var(--amber)' : 'var(--border-strong)'}
              strokeWidth="1.2"
            />
            <text
              x="102"
              y="150.5"
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              fill={weightsActive || selectedEl === 'b' ? 'var(--amber)' : 'var(--ink)'}
            >
              b {fmtSigned(b, 1)}
            </text>
          </g>

          {/* Input Nodes (tappable) */}
          <g
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('x1');
              setShowSliders(true);
              flashTrace('inputs', `Input x₁ = ${fmtSigned(x1, 1)}`, [2, 4]);
            }}
          >
            <circle
              cx="38"
              cy="44"
              r="18"
              className="sim-node"
              fill={inputsActive || selectedEl === 'x1' ? 'var(--amber-soft)' : 'var(--node-fill)'}
              stroke={inputsActive || selectedEl === 'x1' ? 'var(--amber)' : 'var(--node-stroke)'}
              strokeWidth={inputsActive || selectedEl === 'x1' ? 2.6 : 1.8}
            />
            <text x="38" y="42" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              x₁
            </text>
            <text x="38" y="53" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
              {fmtSigned(x1, 1)}
            </text>
          </g>

          <g
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setSelectedEl('x2');
              setShowSliders(true);
              flashTrace('inputs', `Input x₂ = ${fmtSigned(x2, 1)}`, [2, 4]);
            }}
          >
            <circle
              cx="38"
              cy="108"
              r="18"
              className="sim-node"
              fill={inputsActive || selectedEl === 'x2' ? 'var(--amber-soft)' : 'var(--node-fill)'}
              stroke={inputsActive || selectedEl === 'x2' ? 'var(--amber)' : 'var(--node-stroke)'}
              strokeWidth={inputsActive || selectedEl === 'x2' ? 2.6 : 1.8}
            />
            <text x="38" y="106" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              x₂
            </text>
            <text x="38" y="117" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
              {fmtSigned(x2, 1)}
            </text>
          </g>

          <g>
            <circle
              cx="38"
              cy="168"
              r="15"
              className="sim-node"
              fill="var(--bg-subtle)"
              stroke="var(--border-strong)"
              strokeWidth="1.6"
            />
            <text x="38" y="172" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--ink-secondary)">
              +1
            </text>
          </g>

          {/* Sum Node (Σ) */}
          <g
            style={{ cursor: 'pointer' }}
            onClick={() => flashTrace('sum', `z = w₁x₁ + w₂x₂ + b = ${fmtSigned(calc.z)}`, [4])}
          >
            <circle
              cx="154"
              cy="100"
              r="22"
              className="sim-node"
              fill={sumActive ? 'var(--amber-soft)' : 'var(--node-fill)'}
              stroke={sumActive ? 'var(--amber)' : 'var(--accent)'}
              strokeWidth={sumActive ? 3 : 2.2}
            />
            <text x="154" y="99" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink)">
              Σ
            </text>
            <text x="154" y="112" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fontWeight="600" fill={sumActive ? 'var(--amber)' : 'var(--accent)'}>
              {fmtSigned(calc.z)}
            </text>
            <text x="154" y="69" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              linear z
            </text>
          </g>

          {/* Step / Output Node (ŷ) */}
          <g
            style={{ cursor: 'pointer' }}
            onClick={() => flashTrace('predict', `Step → ŷ = ${calc.yHat > 0 ? '+1' : '-1'}`, [5])}
          >
            <circle
              cx="254"
              cy="100"
              r="20"
              className="sim-node"
              fill={predictActive ? 'var(--amber-soft)' : calc.yHat > 0 ? 'var(--accent-soft)' : 'var(--node-fill)'}
              stroke={predictActive ? 'var(--amber)' : 'var(--node-stroke)'}
              strokeWidth={predictActive ? 3 : 2}
            />
            <text x="254" y="97" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              ŷ step
            </text>
            <text x="254" y="110" textAnchor="middle" fontSize="11.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
              {calc.yHat > 0 ? '+1' : '-1'}
            </text>
            <text x="254" y="72" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              target {target > 0 ? '+1' : '-1'}
            </text>
          </g>

          {/* Error Comparator Box */}
          <g
            style={{ cursor: 'pointer' }}
            onClick={() =>
              flashTrace(
                'error',
                model === 'perceptron' ? `error = t − ŷ = ${fmtSigned(calc.error)}` : `error = t − z = ${fmtSigned(calc.error)}`,
                errorLines
              )
            }
          >
            <rect
              x="232"
              y="150"
              width="66"
              height="38"
              rx="10"
              fill={errorActive ? 'var(--amber-soft)' : 'var(--bg-elevated)'}
              stroke={errorActive ? 'var(--amber)' : 'var(--accent)'}
              strokeWidth={errorActive ? 2.4 : 1.6}
            />
            <text x="265" y="165" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {model === 'perceptron' ? 't − ŷ' : 't − z'}
            </text>
            <text
              x="265"
              y="180"
              textAnchor="middle"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="700"
              fill={errorActive ? 'var(--amber)' : 'var(--ink)'}
            >
              e {fmtSigned(calc.error)}
            </text>
          </g>

          {/* Label pointing out where Adaline taps */}
          <text
            x="191"
            y="183"
            textAnchor="middle"
            fontSize="8.3"
            fontFamily="var(--font-mono)"
            fill={model === 'adaline' ? 'var(--accent)' : 'transparent'}
          >
            tap before step
          </text>

          {/* Miniature 2D Decision Boundary Plot */}
          <g>
            <text x={PLOT.x + PLOT.size / 2} y="16" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--ink-secondary)">
              Boundary (AND)
            </text>
            <rect
              x={PLOT.x}
              y={PLOT.y}
              width={PLOT.size}
              height={PLOT.size}
              rx="8"
              fill="var(--bg-elevated)"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />

            {/* Axes */}
            <g clipPath="url(#nl-plot-clip)">
              <line x1={PLOT.x} y1={toPlotY(0)} x2={PLOT.x + PLOT.size} y2={toPlotY(0)} stroke="var(--border)" strokeWidth="1" />
              <line x1={toPlotX(0)} y1={PLOT.y} x2={toPlotX(0)} y2={PLOT.y + PLOT.size} stroke="var(--border)" strokeWidth="1" />

              {/* Positive region hint polygon or boundary line */}
              {boundary && (
                <line
                  x1={toPlotX(boundary.x1)}
                  y1={toPlotY(boundary.y1)}
                  x2={toPlotX(boundary.x2)}
                  y2={toPlotY(boundary.y2)}
                  stroke={weightsActive ? 'var(--amber)' : 'var(--accent)'}
                  strokeWidth={weightsActive ? 2.8 : 2.2}
                  strokeLinecap="round"
                  style={{ transition: 'all 260ms ease' }}
                />
              )}

              {/* Dataset points (tappable) */}
              {AND_DATASET.map((pt, idx) => {
                const cx = toPlotX(pt.x1);
                const cy = toPlotY(pt.x2);
                const isSelected = idx === sampleIndex;
                return (
                  <g key={pt.id} style={{ cursor: 'pointer' }} onClick={() => handlePickSample(idx)}>
                    {isSelected && (
                      <circle cx={cx} cy={cy} r="9.5" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.8" />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r="5.5"
                      fill={pt.target > 0 ? 'var(--accent)' : 'var(--node-fill)'}
                      stroke={pt.target > 0 ? 'var(--ink)' : 'var(--wire-neg)'}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </g>

            {/* Plot legend */}
            <text x={PLOT.x + 2} y={PLOT.y + PLOT.size + 13} fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--accent)">
              ● +1
            </text>
            <text x={PLOT.x + 36} y={PLOT.y + PLOT.size + 13} fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--wire-neg)">
              ○ -1
            </text>
            <text x={PLOT.x + PLOT.size} y={PLOT.y + PLOT.size + 13} textAnchor="end" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
              {Math.round(calc.datasetAccuracy * 100)}% acc
            </text>
          </g>
        </svg>
      </div>

      {/* Live Values Readout */}
      <div className="sim-values-panel" aria-live="polite">
        <div className={`metric-chip ${inputsActive ? 'is-active' : ''}`}>
          <span className="metric-label">Inputs (x₁, x₂)</span>
          <span className="metric-value">
            {fmt(x1, 1)}, {fmt(x2, 1)}
          </span>
        </div>
        <div className={`metric-chip ${weightsActive ? 'is-active' : ''}`}>
          <span className="metric-label">w₁, w₂, b</span>
          <span className="metric-value">
            {fmt(w1, 1)}, {fmt(w2, 1)}, {fmt(b, 1)}
          </span>
        </div>
        <div className={`metric-chip ${sumActive || predictActive ? 'is-active' : ''}`}>
          <span className="metric-label">z → ŷ (t={target > 0 ? '+1' : '-1'})</span>
          <span className="metric-value">
            {fmtSigned(calc.z)} → {calc.yHat > 0 ? '+1' : '-1'}
          </span>
        </div>
        <div className={`metric-chip ${errorActive ? 'is-active' : ''}`}>
          <span className="metric-label">{model === 'perceptron' ? 'Error (t−ŷ)' : 'Error (t−z)'}</span>
          <span className="metric-value">{fmtSigned(calc.error)}</span>
        </div>
        <div className={`metric-chip ${errorActive ? 'is-active' : ''}`}>
          <span className="metric-label">{model === 'perceptron' ? 'Step loss' : 'MSE loss'}</span>
          <span className="metric-value">{fmt(calc.loss, 2)}</span>
        </div>
        <div className="metric-chip">
          <span className="metric-label">Dataset MSE</span>
          <span className="metric-value">{fmt(calc.datasetMse, 2)}</span>
        </div>
      </div>

      {traceLabel && (
        <div className="sim-trace-banner">
          <span>Active: {traceLabel}</span>
          <span>Δw = ({fmtSigned(calc.dw1)}, {fmtSigned(calc.dw2)})</span>
        </div>
      )}

      {/* Controls */}
      <div className="sim-controls">
        <div className="transport-row">
          <div className="transport-btns">
            <button
              type="button"
              className={`ctrl-btn ${isPlaying ? 'is-active' : 'is-primary'}`}
              onClick={() => (isPlaying ? stopPlay() : setIsPlaying(true))}
              aria-label={isPlaying ? 'Pause training' : 'Play training'}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => runSingleTrainingStep(true)}
              aria-label="Single training step"
            >
              <StepForwardIcon />
              <span>Step</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              onClick={handleReset}
              aria-label="Reset simulation"
            >
              <ResetIcon />
              <span>Reset</span>
            </button>
          </div>

          <div className="speed-control" aria-label="Playback speed">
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

        {showSliders && (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {AND_DATASET.map((pt, idx) => (
                <button
                  key={pt.id}
                  type="button"
                  className={`ctrl-btn ${idx === sampleIndex ? 'is-active' : ''}`}
                  style={{ height: 26, fontSize: 11, padding: '0 8px' }}
                  onClick={() => handlePickSample(idx)}
                >
                  {pt.label} → {pt.target > 0 ? '+1' : '-1'}
                </button>
              ))}
            </div>

            <div className="sim-param-grid">
              <label className="param-field">
                <span className="param-head">
                  <span>w₁</span>
                  <strong>{fmtSigned(w1, 2)}</strong>
                </span>
                <input
                  type="range"
                  min="-2"
                  max="2"
                  step="0.1"
                  value={w1}
                  className={`param-slider ${selectedEl === 'w1' ? 'is-active' : ''}`}
                  onChange={(e) => {
                    stopPlay();
                    setSelectedEl('w1');
                    setW1(parseFloat(e.target.value));
                    flashTrace('weights', `w₁ = ${fmtSigned(parseFloat(e.target.value), 2)}`, [3, 4, 14]);
                  }}
                />
              </label>

              <label className="param-field">
                <span className="param-head">
                  <span>w₂</span>
                  <strong>{fmtSigned(w2, 2)}</strong>
                </span>
                <input
                  type="range"
                  min="-2"
                  max="2"
                  step="0.1"
                  value={w2}
                  className={`param-slider ${selectedEl === 'w2' ? 'is-active' : ''}`}
                  onChange={(e) => {
                    stopPlay();
                    setSelectedEl('w2');
                    setW2(parseFloat(e.target.value));
                    flashTrace('weights', `w₂ = ${fmtSigned(parseFloat(e.target.value), 2)}`, [3, 4, 15]);
                  }}
                />
              </label>

              <label className="param-field">
                <span className="param-head">
                  <span>Bias b</span>
                  <strong>{fmtSigned(b, 2)}</strong>
                </span>
                <input
                  type="range"
                  min="-2"
                  max="2"
                  step="0.1"
                  value={b}
                  className={`param-slider ${selectedEl === 'b' ? 'is-active' : ''}`}
                  onChange={(e) => {
                    stopPlay();
                    setSelectedEl('b');
                    setB(parseFloat(e.target.value));
                    flashTrace('weights', `b = ${fmtSigned(parseFloat(e.target.value), 2)}`, [3, 4, 16]);
                  }}
                />
              </label>

              <label className="param-field">
                <span className="param-head">
                  <span>Learn rate</span>
                  <strong>{fmt(lr, 2)}</strong>
                </span>
                <input
                  type="range"
                  min="0.05"
                  max="0.6"
                  step="0.05"
                  value={lr}
                  className="param-slider"
                  onChange={(e) => {
                    const nextLr = parseFloat(e.target.value);
                    setLr(nextLr);
                    flashTrace('weights', `lr = ${fmt(nextLr, 2)}`, [3, 14, 15, 16]);
                  }}
                />
              </label>

              <label className="param-field">
                <span className="param-head">
                  <span>Input x₁</span>
                </span>
                <input
                  type="number"
                  step="0.5"
                  min="-2"
                  max="2"
                  value={x1}
                  className="param-num-input"
                  onChange={(e) => {
                    stopPlay();
                    const v = parseFloat(e.target.value);
                    if (Number.isFinite(v)) {
                      setX1(clamp(v, -2, 2));
                      flashTrace('inputs', `x₁ = ${fmtSigned(v, 1)}`, [2, 4, 5]);
                    }
                  }}
                />
              </label>

              <label className="param-field">
                <span className="param-head">
                  <span>Input x₂</span>
                </span>
                <input
                  type="number"
                  step="0.5"
                  min="-2"
                  max="2"
                  value={x2}
                  className="param-num-input"
                  onChange={(e) => {
                    stopPlay();
                    const v = parseFloat(e.target.value);
                    if (Number.isFinite(v)) {
                      setX2(clamp(v, -2, 2));
                      flashTrace('inputs', `x₂ = ${fmtSigned(v, 1)}`, [2, 4, 5]);
                    }
                  }}
                />
              </label>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
