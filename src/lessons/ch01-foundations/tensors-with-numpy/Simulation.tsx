import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { TensorSimState } from './content';
import { TensorOp, TensorRank, buildOpTrace, computeTensorSnapshot, fmtShape, sameLines } from './math';

type SpeedOption = 0.5 | 1 | 2;

const OPS_CYCLE: TensorOp[] = ['none', 'scale', 'transpose', 'reshape', 'sum0'];

export function TensorsSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<TensorSimState>) {
  const [rank, setRank] = useState<TensorRank>(stepState.rank);
  const [op, setOp] = useState<TensorOp>(stepState.op);
  const [scale, setScale] = useState(stepState.scale);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);

  const timerRef = useRef<number | null>(null);
  const opRef = useRef(op);
  const rankRef = useRef(rank);
  const speedRef = useRef(speed);
  opRef.current = op;
  rankRef.current = rank;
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
    setRank(stepState.rank);
    setOp(stepState.op);
    setScale(stepState.scale);
    setSelectedCell(null);
  }, [stepIndex, stepState, stopPlay]);

  useEffect(() => () => stopPlay(), [stopPlay]);

  const snap = useMemo(() => computeTensorSnapshot(rank, op, scale), [rank, op, scale]);

  const applyOp = useCallback(
    (nextOp: TensorOp) => {
      setOp(nextOp);
      setSelectedCell(null);
      onTraceHighlight(buildOpTrace(nextOp, rankRef.current));
    },
    [onTraceHighlight]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round(1150 / speedRef.current);
    timerRef.current = window.setInterval(() => {
      const idx = OPS_CYCLE.indexOf(opRef.current);
      const next = OPS_CYCLE[(idx + 1) % OPS_CYCLE.length];
      applyOp(next);
    }, ms);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, speed, applyOp]);

  const handleReset = () => {
    stopPlay();
    setRank(stepState.rank);
    setOp(stepState.op);
    setScale(stepState.scale);
    setSelectedCell(null);
    onTraceHighlight(null);
  };

  // Layout cell dimensions inside 460x196 viewBox
  const cellW = snap.cols >= 4 ? 54 : 58;
  const cellH = snap.rows >= 3 ? 34 : 40;
  const gap = 5;
  const gridW = snap.cols * cellW + (snap.cols - 1) * gap;
  const gridH = snap.rows * cellH + (snap.rows - 1) * gap;
  const originX = snap.depth === 2 ? 120 : (460 - gridW) / 2;
  const originY = snap.depth === 2 ? 64 : (192 - gridH) / 2;

  return (
    <section className="card sim-panel" aria-label="Tensors and shapes simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">{snap.opLabel}</span>
          <span className={`sim-status-pill ${op !== 'none' ? 'is-changing' : ''}`}>
            shape {fmtShape(snap.shape)}
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 198" role="img" aria-label="Interactive tensor grid visualization">
          <text x="230" y="20" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600" fill="var(--ink-secondary)">
            {snap.formula} · ndim = {snap.rank} · size = {snap.size}
          </text>

          {/* Back slice for 3D tensor */}
          {snap.depth === 2 && (
            <g transform={`translate(${originX + 44}, ${originY - 22})`} opacity="0.9">
              <text x={gridW / 2} y="-8" textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--wire-neg)">
                slice [1]
              </text>
              {snap.values.slice(6, 12).map((val, i) => {
                const r = Math.floor(i / snap.cols);
                const c = i % snap.cols;
                const active = selectedCell === i + 6 || op === 'scale';
                return (
                  <g
                    key={`b-${i}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedCell(i + 6);
                      onTraceHighlight({
                        id: `cell-${i + 6}`,
                        label: `t[1, ${r}, ${c}] = ${val}`,
                        activePart: 'cells',
                        highlights: sameLines([5]),
                      });
                    }}
                  >
                    <rect
                      x={c * (cellW + gap)}
                      y={r * (cellH + gap)}
                      width={cellW}
                      height={cellH}
                      rx="7"
                      fill={active ? 'var(--amber-soft)' : 'var(--bg-elevated)'}
                      stroke={active ? 'var(--amber)' : 'var(--wire-neg)'}
                      strokeWidth="1.6"
                    />
                    <text
                      x={c * (cellW + gap) + cellW / 2}
                      y={r * (cellH + gap) + cellH / 2 + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontFamily="var(--font-mono)"
                      fontWeight="700"
                      fill="var(--ink)"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Front slice / main grid */}
          <g transform={`translate(${originX}, ${originY})`}>
            {snap.depth === 2 && (
              <text x={gridW / 2} y={gridH + 16} textAnchor="middle" fontSize="8.8" fontFamily="var(--font-mono)" fill="var(--accent)">
                slice [0]
              </text>
            )}

            {/* Shape axis brackets */}
            {snap.rows > 1 && (
              <text x="-12" y={gridH / 2 + 3} textAnchor="end" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                {snap.rows}
              </text>
            )}
            {snap.cols > 1 && snap.depth === 1 && (
              <text x={gridW / 2} y={gridH + 16} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="var(--ink-muted)">
                axis 1 ({snap.cols} cols)
              </text>
            )}

            {snap.values.slice(0, snap.rows * snap.cols).map((val, i) => {
              const r = Math.floor(i / snap.cols);
              const c = i % snap.cols;
              const isHighlighted =
                selectedCell === i || op === 'sum0' || op === 'transpose' || op === 'reshape' || op === 'scale';
              return (
                <g
                  key={`f-${i}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setSelectedCell(i);
                    onTraceHighlight({
                      id: `cell-${i}`,
                      label: `cell[${r}, ${c}] = ${val}`,
                      activePart: 'cells',
                      highlights: sameLines(snap.rank === 0 ? [1] : snap.rank === 1 ? [2] : [3, 4]),
                    });
                  }}
                >
                  <rect
                    x={c * (cellW + gap)}
                    y={r * (cellH + gap)}
                    width={cellW}
                    height={cellH}
                    rx="8"
                    fill={isHighlighted ? 'var(--amber-soft)' : 'var(--accent-soft)'}
                    stroke={isHighlighted ? 'var(--amber)' : 'var(--accent)'}
                    strokeWidth={selectedCell === i ? 2.6 : 1.8}
                    style={{ transition: 'all 220ms ease' }}
                  />
                  <text
                    x={c * (cellW + gap) + cellW / 2}
                    y={r * (cellH + gap) + cellH / 2 + 4}
                    textAnchor="middle"
                    fontSize="13"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                    fill="var(--ink)"
                  >
                    {val}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className="metric-chip">
          <span className="metric-label">ndim / shape</span>
          <span className="metric-value">
            {snap.rank}D · {fmtShape(snap.shape)}
          </span>
        </div>
        <div className="metric-chip">
          <span className="metric-label">size</span>
          <span className="metric-value">{snap.size} items</span>
        </div>
        <div className={`metric-chip ${op === 'sum0' ? 'is-active' : ''}`}>
          <span className="metric-label">sum(all)</span>
          <span className="metric-value">{Math.round(snap.sum * 10) / 10}</span>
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
              <span>{isPlaying ? 'Pause' : 'Play ops'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => {
                const idx = OPS_CYCLE.indexOf(op);
                applyOp(OPS_CYCLE[(idx + 1) % OPS_CYCLE.length]);
              }}
            >
              <StepForwardIcon />
              <span>Next op</span>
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {([0, 1, 2, 3] as TensorRank[]).map((r) => (
            <button
              key={r}
              type="button"
              className={`ctrl-btn ${rank === r ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={() => {
                stopPlay();
                setRank(r);
                setOp('none');
                onTraceHighlight(buildOpTrace('none', r));
              }}
            >
              {r === 0 ? '0D Scalar' : r === 1 ? '1D Vector' : r === 2 ? '2D Matrix' : '3D Tensor'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {([
            ['none', 'Original'],
            ['scale', `× ${scale}`],
            ['transpose', 'Transpose .T'],
            ['reshape', 'Reshape'],
            ['sum0', 'Sum axis=0'],
          ] as Array<[TensorOp, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`ctrl-btn ${op === id ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={() => {
                stopPlay();
                applyOp(id);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {op === 'scale' && (
          <label className="param-field">
            <span className="param-head">
              <span>Broadcast scalar k</span>
              <strong>{scale}</strong>
            </span>
            <input
              type="range"
              min="0.5"
              max="4"
              step="0.5"
              value={scale}
              className="param-slider is-active"
              onChange={(e) => setScale(parseFloat(e.target.value))}
            />
          </label>
        )}
      </div>
    </section>
  );
}
