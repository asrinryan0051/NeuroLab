import { CodeHighlights, CodeTab } from '../types/course';

interface CodeCardProps {
  code: Record<CodeTab, string[]>;
  activeTab: CodeTab;
  onTabChange: (tab: CodeTab) => void;
  stepHighlights: CodeHighlights;
  traceHighlights: CodeHighlights | null;
  traceLabel: string | null;
}

const TAB_LABELS: Array<{ id: CodeTab; label: string }> = [
  { id: 'pseudocode', label: 'Pseudocode' },
  { id: 'tensorflow', label: 'TensorFlow' },
  { id: 'pytorch', label: 'PyTorch' },
];

export function CodeCard({
  code,
  activeTab,
  onTabChange,
  stepHighlights,
  traceHighlights,
  traceLabel,
}: CodeCardProps) {
  const lines = code[activeTab];
  const stepSet = new Set(stepHighlights[activeTab] ?? []);
  const activeSet = new Set(traceHighlights?.[activeTab] ?? []);

  return (
    <section className="card code-card" aria-label="Synchronized code">
      <div className="code-tabs">
        <div className="code-tab-list" role="tablist" aria-label="Code language">
          {TAB_LABELS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`code-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {traceLabel && <span className="code-sync-note">{traceLabel}</span>}
      </div>

      <div className="code-scroll">
        <table className="code-table">
          <tbody>
            {lines.map((text, idx) => {
              const lineNumber = idx + 1;
              const isTrace = activeSet.has(lineNumber);
              const isStep = stepSet.has(lineNumber);
              const rowClass = isTrace
                ? 'code-line is-active-line'
                : isStep
                  ? 'code-line is-step-line'
                  : 'code-line';

              return (
                <tr key={lineNumber} className={rowClass}>
                  <td className="code-line-num">{lineNumber}</td>
                  <td className="code-line-text">{text || ' '}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
