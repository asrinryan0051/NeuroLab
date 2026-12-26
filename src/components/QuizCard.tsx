import { useState } from 'react';
import { QuizDef } from '../types/course';

interface QuizCardProps {
  quiz: QuizDef;
  alreadyPassed: boolean;
  onPass: () => void;
}

export function QuizCard({ quiz, alreadyPassed, onPass }: QuizCardProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    alreadyPassed ? quiz.correctIndex : null
  );

  const isCorrect = selectedIndex === quiz.correctIndex;

  const handleChoose = (idx: number) => {
    setSelectedIndex(idx);
    if (idx === quiz.correctIndex) {
      onPass();
    }
  };

  return (
    <div className="quiz-box" role="group" aria-label="Quick check">
      <p className="quiz-question">{quiz.question}</p>
      <div className="quiz-options">
        {quiz.options.map((opt, idx) => {
          const isPicked = selectedIndex === idx;
          let cls = 'quiz-option';
          if (isPicked && idx === quiz.correctIndex) cls += ' is-correct';
          else if (isPicked && idx !== quiz.correctIndex) cls += ' is-wrong';
          else if (alreadyPassed && idx === quiz.correctIndex) cls += ' is-correct';

          return (
            <button
              key={opt}
              type="button"
              className={cls}
              onClick={() => handleChoose(idx)}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {selectedIndex !== null && (
        <div className={`quiz-feedback ${isCorrect ? 'is-pass' : 'is-fail'}`}>
          {isCorrect ? quiz.passFeedback : quiz.failFeedback}
        </div>
      )}
    </div>
  );
}
