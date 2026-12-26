import { useState } from 'react';
import { TOTAL_LESSONS } from '../data/courseCatalog';
import { Footer } from './Footer';
import { ArrowRightIcon } from './Icons';

interface HomeScreenProps {
  hasSavedProgress: boolean;
  passedCount: number;
  onStartOrContinue: () => void;
  onBrowseChapters: () => void;
  onOpenFoundations: () => void;
}

const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Watch it think',
    text: 'See values flow through a neural network step by step.',
  },
  {
    num: '02',
    title: 'Change it yourself',
    text: 'Move sliders and watch the output and highlighted code change.',
  },
  {
    num: '03',
    title: 'Check your understanding',
    text: 'Pass the quiz to move forward.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Who is this for?',
    answer: 'NeuroLab is for students and beginners who want to understand deep learning, not just memorise it. It also helps developers who use AI libraries and want to see  what happens inside.',
  },
  {
    question: 'Do I need to know AI already?',
    answer: 'No. You can begin with chapter 01, which covers the basics such as tensors, vectors and gradients. Knowing a little Python and school maths will help, especially with the code tabs.',
  },
  {
    question: 'Is it free, and do I need an account?',
    answer: 'Yes, NeuroLab is free to use. There is no sign-up or login. Just open it and start.',
  },
  {
    question: 'Is my progress saved?',
    answer: 'Yes. It is saved in this browser on this device. It will not appear on another device or browser, and clearing your browser data will erase it.',
  },
];

export function HomeScreen({
  hasSavedProgress,
  passedCount,
  onStartOrContinue,
  onBrowseChapters,
  onOpenFoundations,
}: HomeScreenProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="page-with-footer home-page-shell">
      <main className="home-main">
        {/* Full-bleed hero with soft background image and bottom fade */}
        <section className="home-hero-full" aria-label="Welcome to NeuroLab">
          <div className="home-hero-overlay" aria-hidden="true" />
          <div className="home-hero-fade" aria-hidden="true" />

          <div className="home-hero-content">
            <h1 className="home-hero-title">NeuroLab</h1>
            <p className="home-hero-welcome">Learn deep learning by watching it think</p>

            <div className="home-hero-actions">
              <button
                type="button"
                className="nav-btn nav-btn-next home-btn-primary"
                onClick={onStartOrContinue}
              >
                <span>{hasSavedProgress ? 'Continue learning' : 'Start course'}</span>
                <ArrowRightIcon size={16} />
              </button>
              <button
                type="button"
                className="nav-btn home-btn-outline"
                onClick={onBrowseChapters}
              >
                Browse chapters
              </button>
              <button type="button" className="nav-btn home-btn-outline" onClick={onOpenFoundations}>
                Neural Foundations
              </button>
            </div>

            {hasSavedProgress && (
              <div className="home-hero-progress">
                <span className="home-progress-dot" aria-hidden="true" />
                <span>
                  {passedCount} of {TOTAL_LESSONS} lessons completed
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Below-the-fold sections */}
        <div className="home-sections-wrap">
          <section className="home-section" aria-labelledby="how-it-works-heading">
            <div className="home-section-head">
              <span className="home-section-kicker">Step by step</span>
              <h2 id="how-it-works-heading" className="home-section-title">
                How it works
              </h2>
            </div>

            <div className="how-grid">
              {HOW_IT_WORKS.map((item) => (
                <article key={item.num} className="how-card">
                  <span className="how-card-num" aria-hidden="true">
                    {item.num}
                  </span>
                  <h3 className="how-card-title">{item.title}</h3>
                  <p className="how-card-text">{item.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="home-section home-faq-section" aria-labelledby="faq-heading">
            <div className="home-section-head">
              <span className="home-section-kicker">FAQ</span>
              <h2 id="faq-heading" className="home-section-title">
                Frequently asked questions
              </h2>
            </div>

            <div className="faq-list">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `faq-panel-${idx}`;
                const btnId = `faq-btn-${idx}`;

                return (
                  <div key={item.question} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                    <h3 className="faq-heading">
                      <button
                        id={btnId}
                        type="button"
                        className="faq-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(idx)}
                      >
                        <span>{item.question}</span>
                        <span className="faq-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path
                              d="M12 5v14M5 12h14"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className="faq-panel"
                      hidden={!isOpen}
                    >
                      <p className="faq-answer">{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
