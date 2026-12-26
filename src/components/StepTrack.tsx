import { useEffect, useRef } from 'react';
import { StepDef } from '../types/course';
import { ArrowRightIcon, CheckIcon } from './Icons';

interface StepTrackProps<T> {
  steps: StepDef<T>[];
  currentIndex: number;
  onSelectStep: (index: number) => void;
}

export function StepTrack<T>({ steps, currentIndex, onSelectStep }: StepTrackProps<T>) {
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentIndex]);

  return (
    <div className="card step-track-card" aria-label="Lesson steps">
      <div className="step-track">
        {steps.map((step, index) => {
          const isCurrent = index === currentIndex;
          const isDone = index < currentIndex;

          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                ref={isCurrent ? activeRef : undefined}
                type="button"
                className={`step-track-item ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}
                onClick={() => onSelectStep(index)}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="step-dot">{isDone ? <CheckIcon size={12} /> : index + 1}</span>
                <span className="step-track-label">{step.shortLabel}</span>
              </button>
              {index < steps.length - 1 && (
                <span className="step-track-arrow" aria-hidden="true">
                  <ArrowRightIcon size={13} />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
