import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepForwardIcon } from '../../../components/Icons';
import { SimulationProps } from '../../../types/course';
import { EvolutionSimState } from './content';
import { ERAS, buildEraTrace, evaluateXor, sameLines } from './math';

type SpeedOption = 0.5 | 1 | 2;

export function EvolutionSimulation({
  stepIndex,
  stepState,
  onOpenInfo,
  onTraceHighlight,
}: SimulationProps<EvolutionSimState>) {
  const [eraIndex, setEraIndex] = useState(stepState.eraIndex);
  const [x1, setX1] = useState<0 | 1>(stepState.x1);
  const [x2, setX2] = useState<0 | 1>(stepState.x2);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [pulseKey, setPulseKey] = useState(0);

  const playTimerRef = useRef<number | null>(null);
  const eraRef = useRef(eraIndex);
  const speedRef = useRef(speed);
  eraRef.current = eraIndex;
  speedRef.current = speed;

  const stopPlay = useCallback(() => {
    setIsPlaying(false);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    stopPlay();
    setEraIndex(stepState.eraIndex);
    setX1(stepState.x1);
    setX2(stepState.x2);
    if (stepState.animatePulse) setPulseKey((k) => k + 1);
  }, [stepIndex, stepState, stopPlay]);

  useEffect(() => () => stopPlay(), [stopPlay]);

  const selectEra = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(ERAS.length - 1, idx));
      setEraIndex(clamped);
      setPulseKey((k) => k + 1);
      onTraceHighlight(buildEraTrace(clamped));
    },
    [onTraceHighlight]
  );

  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const next = (eraRef.current + 1) % ERAS.length;
      selectEra(next);
      playTimerRef.current = window.setTimeout(tick, Math.round(1350 / speedRef.current));
    };
    playTimerRef.current = window.setTimeout(tick, Math.round(1100 / speedRef.current));
    return () => {
      cancelled = true;
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, selectEra]);

  const era = ERAS[eraIndex];
  const xor = useMemo(() => evaluateXor(eraIndex, x1, x2), [eraIndex, x1, x2]);

  const handleReset = () => {
    stopPlay();
    setEraIndex(stepState.eraIndex);
    setX1(stepState.x1);
    setX2(stepState.x2);
    onTraceHighlight(null);
  };

  return (
    <section className="card sim-panel" aria-label="Evolution of neural networks simulation">
      <div className="sim-header">
        <div className="sim-header-left">
          <span className="sim-title">
            {era.year} · {era.name}
          </span>
          <span className={`sim-status-pill ${era.solvesXor ? '' : 'is-changing'}`}>
            XOR {Math.round(xor.accuracy * 100)}%
          </span>
        </div>
        <button type="button" className="sim-info-btn" onClick={onOpenInfo} aria-label="About this simulation">
          i
        </button>
      </div>

      {/* SVG Architecture Morph + XOR Status */}
      <div className="sim-canvas-wrap sim-dot-grid">
        <svg className="sim-svg" viewBox="0 0 460 198" role="img" aria-label="Timeline architecture diagram and XOR check">
          {/* Timeline bar at top */}
          <line x1="36" y1="22" x2="424" y2="22" stroke="var(--border-strong)" strokeWidth="2" />
          {ERAS.map((item, idx) => {
            const cx = 36 + idx * 97;
            const active = idx === eraIndex;
            return (
              <g
                key={item.id}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  stopPlay();
                  selectEra(idx);
                }}
              >
                <circle
                  cx={cx}
                  cy="22"
                  r={active ? 8 : 5.5}
                  fill={active ? 'var(--amber)' : idx < eraIndex ? 'var(--accent)' : 'var(--bg-elevated)'}
                  stroke={active ? 'var(--ink)' : 'var(--border-strong)'}
                  strokeWidth="1.8"
                  style={{ transition: 'all 220ms ease' }}
                />
                <text
                  x={cx}
                  y="39"
                  textAnchor="middle"
                  fontSize="8.8"
                  fontFamily="var(--font-mono)"
                  fontWeight={active ? '700' : '500'}
                  fill={active ? 'var(--amber)' : 'var(--ink-muted)'}
                >
                  {item.year}
                </text>
              </g>
            );
          })}

          {/* Left: Era Architecture Diagram */}
          <g key={`${era.id}-${pulseKey}`}>
            {eraIndex <= 1 && (
              <>
                <line x1="68" y1="88" x2="188" y2="112" stroke={eraIndex === 1 ? 'var(--amber)' : 'var(--wire-neg)'} strokeWidth="2.5" />
                <line x1="68" y1="138" x2="188" y2="112" stroke={eraIndex === 1 ? 'var(--amber)' : 'var(--wire-neg)'} strokeWidth="2.5" />
                <line x1="208" y1="112" x2="278" y2="112" stroke="var(--ink-muted)" strokeWidth="2" />
                <circle cx="52" cy="88" r="16" fill="var(--node-fill)" stroke="var(--node-stroke)" strokeWidth="1.8" />
                <text x="52" y="92" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">x₁={x1}</text>
                <circle cx="52" cy="138" r="16" fill="var(--node-fill)" stroke="var(--node-stroke)" strokeWidth="1.8" />
                <text x="52" y="142" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">x₂={x2}</text>
                <circle cx="192" cy="112" r="22" fill={eraIndex === 1 ? 'var(--amber-soft)' : 'var(--bg-subtle)'} stroke={eraIndex === 1 ? 'var(--amber)' : 'var(--border-strong)'} strokeWidth="2.4" />
                <text x="192" y="110" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{eraIndex === 0 ? 'FIX' : 'LEARN'}</text>
                <text x="192" y="122" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="var(--ink-muted)">1 line</text>
                <circle cx="290" cy="112" r="16" fill={xor.current.ok ? 'var(--accent-soft)' : 'var(--danger-soft)'} stroke={xor.current.ok ? 'var(--accent)' : 'var(--danger)'} strokeWidth="2.2" />
                <text x="290" y="116" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{xor.current.predicted}</text>
              </>
            )}

            {eraIndex === 2 && (
              <>
                <line x1="66" y1="88" x2="152" y2="82" stroke="var(--wire-pos)" strokeWidth="2" />
                <line x1="66" y1="88" x2="152" y2="142" stroke="var(--wire-neg)" strokeWidth="2" />
                <line x1="66" y1="138" x2="152" y2="82" stroke="var(--wire-pos)" strokeWidth="2" />
                <line x1="66" y1="138" x2="152" y2="142" stroke="var(--wire-neg)" strokeWidth="2" />
                <line x1="184" y1="82" x2="274" y2="112" stroke="var(--amber)" strokeWidth="2.4" />
                <line x1="184" y1="142" x2="274" y2="112" stroke="var(--amber)" strokeWidth="2.4" />
                <circle r="3.6" fill="var(--amber)">
                  <animateMotion dur="0.8s" repeatCount="1" fill="freeze" path="M184,82 L274,112" />
                </circle>
                <circle cx="52" cy="88" r="15" fill="var(--node-fill)" stroke="var(--node-stroke)" strokeWidth="1.8" />
                <text x="52" y="92" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">x₁={x1}</text>
                <circle cx="52" cy="138" r="15" fill="var(--node-fill)" stroke="var(--node-stroke)" strokeWidth="1.8" />
                <text x="52" y="142" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">x₂={x2}</text>
                <circle cx="168" cy="82" r="18" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="2.2" />
                <text x="168" y="80" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">OR</text>
                <text x="168" y="91" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{xor.h1}</text>
                <circle cx="168" cy="142" r="18" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="2.2" />
                <text x="168" y="140" textAnchor="middle" fontSize="8" fontFamily="var(--font-mono)" fill="var(--ink-muted)">NAND</text>
                <text x="168" y="151" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{xor.h2}</text>
                <circle cx="288" cy="112" r="17" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.4" />
                <text x="288" y="116" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">{xor.current.predicted}</text>
              </>
            )}

            {eraIndex === 3 && (
              <>
                {[0, 1, 2, 3].map((col) => {
                  const x = 52 + col * 62;
                  const h = 84 - col * 10;
                  const y = 112 - h / 2;
                  return (
                    <g key={col}>
                      <rect
                        x={x}
                        y={y}
                        width={36 - col * 3}
                        height={h}
                        rx="6"
                        fill={col === 1 || col === 2 ? 'var(--accent-soft)' : 'var(--bg-elevated)'}
                        stroke={col === 2 ? 'var(--amber)' : 'var(--accent)'}
                        strokeWidth="2"
                      />
                      <rect
                        x={x + 5}
                        y={y + 5}
                        width={36 - col * 3}
                        height={h}
                        rx="6"
                        fill="none"
                        stroke="var(--wire-neg)"
                        strokeOpacity="0.55"
                        strokeWidth="1.2"
                      />
                      {col < 3 && (
                        <line x1={x + 41 - col * 3} y1="112" x2={x + 60} y2="112" stroke="var(--amber)" strokeWidth="1.8" />
                      )}
                    </g>
                  );
                })}
                <text x="166" y="176" textAnchor="middle" fontSize="9.2" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
                  Stacked conv filters · ~60M weights
                </text>
              </>
            )}

            {eraIndex === 4 && (
              <>
                {[0, 1, 2, 3].map((i) => {
                  const x = 58 + i * 68;
                  return (
                    <g key={i}>
                      {[0, 1, 2, 3].map((j) =>
                        j > i ? (
                          <path
                            key={`${i}-${j}`}
                            d={`M ${x} 118 Q ${(x + 58 + j * 68) / 2} ${62 - (j - i) * 10} ${58 + j * 68} 118`}
                            fill="none"
                            stroke={(i === 0 && j === 3) || (i === 1 && j === 2) ? 'var(--amber)' : 'var(--accent)'}
                            strokeWidth={(i === 0 && j === 3) ? 2.4 : 1.5}
                            strokeOpacity="0.82"
                          />
                        ) : null
                      )}
                      <rect x={x - 18} y="118" width="36" height="28" rx="7" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="2" />
                      <text x={x} y="136" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
                        tok {i + 1}
                      </text>
                    </g>
                  );
                })}
                <text x="160" y="176" textAnchor="middle" fontSize="9.2" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
                  Every token attends to every other token
                </text>
              </>
            )}
          </g>

          {/* Right: XOR truth table card */}
          <g>
            <rect x="330" y="54" width="114" height="126" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.2" />
            <text x="387" y="72" textAnchor="middle" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--ink)">
              XOR test
            </text>
            {xor.all.map((row, idx) => {
              const y = 92 + idx * 22;
              const isCur = row.x1 === x1 && row.x2 === x2;
              return (
                <g
                  key={idx}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setX1(row.x1);
                    setX2(row.x2);
                    onTraceHighlight({
                      id: 'xor-pick',
                      label: `XOR(${row.x1}, ${row.x2}) → pred ${row.predicted}`,
                      activePart: 'xor',
                      highlights: sameLines(era.highlightLines),
                    });
                  }}
                >
                  {isCur && <rect x="338" y={y - 12} width="98" height="18" rx="5" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1" />}
                  <text x="344" y={y + 1} fontSize="9.2" fontFamily="var(--font-mono)" fill="var(--ink)">
                    {row.x1},{row.x2} → {row.target}
                  </text>
                  <text
                    x="430"
                    y={y + 1}
                    textAnchor="end"
                    fontSize="9.2"
                    fontFamily="var(--font-mono)"
                    fontWeight="700"
                    fill={row.ok ? 'var(--accent)' : 'var(--danger)'}
                  >
                    {row.predicted} {row.ok ? '✓' : '✗'}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="sim-values-panel" aria-live="polite">
        <div className="metric-chip">
          <span className="metric-label">Structure</span>
          <span className="metric-value">{era.layers}</span>
        </div>
        <div className="metric-chip">
          <span className="metric-label">Parameters</span>
          <span className="metric-value">{era.paramsApprox}</span>
        </div>
        <div className={`metric-chip ${!era.solvesXor ? 'is-active' : ''}`}>
          <span className="metric-label">Solves XOR?</span>
          <span className="metric-value">{era.solvesXor ? 'Yes (4/4)' : 'No (3/4)'}</span>
        </div>
      </div>

      <div className="sim-trace-banner" style={{ background: 'var(--bg-subtle)', color: 'var(--ink-secondary)', borderTopColor: 'var(--border)' }}>
        <span>{era.breakthrough}</span>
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
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              disabled={isPlaying}
              onClick={() => selectEra((eraIndex + 1) % ERAS.length)}
            >
              <StepForwardIcon />
              <span>Next era</span>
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
          {ERAS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`ctrl-btn ${idx === eraIndex ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={() => {
                stopPlay();
                selectEra(idx);
              }}
            >
              {item.shortName}
            </button>
          ))}
        </div>

        {stepState.showControls && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
              Test XOR input:
            </span>
            <button
              type="button"
              className={`ctrl-btn ${x1 === 1 ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11.5 }}
              onClick={() => setX1(x1 === 1 ? 0 : 1)}
            >
              x₁ = {x1}
            </button>
            <button
              type="button"
              className={`ctrl-btn ${x2 === 1 ? 'is-active' : ''}`}
              style={{ height: 26, fontSize: 11.5 }}
              onClick={() => setX2(x2 === 1 ? 0 : 1)}
            >
              x₂ = {x2}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
