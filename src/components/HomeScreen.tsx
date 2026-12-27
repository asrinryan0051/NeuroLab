import { useState, type ReactNode } from 'react';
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
    title: 'Explore the Fundamentals',
    text: 'Start with Neural Foundations to refresh essential AI and deep-learning concepts through visual explanations and interactive demonstrations.',
  },
  {
    num: '02',
    title: 'Follow the Learning Path',
    text: 'Explore the core curriculum containing 60 lessons across 11 chapters, progressing from foundational concepts to advanced topics.',
  },
  {
    num: '03',
    title: 'Track Your Understanding',
    text: 'Complete lessons, attempt knowledge checks and use assessments to evaluate your learning progress.',
  },
];

const LEARNING_FEATURES = [
  {
    num: '01',
    icon: 'simulation',
    title: 'Interactive Simulations',
    text: 'Visualize neural networks, mathematical operations and deep-learning processes. Experiment with parameters and observe how changing values affects computational behaviour.',
  },
  {
    num: '02',
    icon: 'visualization',
    title: 'Step-by-Step Visualizations',
    text: 'Watch concepts unfold through animated diagrams, computational flows and mathematical representations. Understand what happens behind the scenes rather than simply memorizing definitions.',
  },
  {
    num: '03',
    icon: 'code',
    title: 'Pseudocode & Code Insights',
    text: 'Explore the logic behind deep-learning algorithms through structured pseudocode and code explanations. Connect theoretical concepts with their practical implementation.',
  },
  {
    num: '04',
    icon: 'assessment',
    title: 'Knowledge Checks & Assessments',
    text: 'Test your understanding through quizzes and concept-based questions. Identify knowledge gaps and strengthen your understanding as you progress.',
  },
];

function FeatureIcon({ name }: { name: string }) {
  const shared = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const paths: Record<string, ReactNode> = {
    simulation: <><circle cx="12" cy="12" r="2.4" /><circle cx="5" cy="6" r="1.5" /><circle cx="19" cy="6" r="1.5" /><circle cx="5" cy="18" r="1.5" /><circle cx="19" cy="18" r="1.5" /><path d="M7 7.5 10 10m4 0 3-2.5M10 14l-3 2.5m7-2.5 3 2.5" /></>,
    visualization: <><path d="M3.5 17.5 9 12l3.5 3.5L20.5 7.5" /><path d="M15.5 7.5h5v5" /><path d="M4 20h16" /></>,
    code: <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-12-4 14" /></>,
    assessment: <><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="m8.5 12 2.2 2.2 4.8-5m-7-2.7h7" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" {...shared}>{paths[name]}</svg>;
}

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
              <span className="home-section-kicker">Getting started</span>
              <h2 id="how-it-works-heading" className="home-section-title">
                How to Use NeuroLab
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

          <section className="home-section" aria-labelledby="learning-experience-heading">
            <div className="home-section-head">
              <span className="home-section-kicker">Learning features</span>
              <h2 id="learning-experience-heading" className="home-section-title">
                Explore the Learning Experience
              </h2>
            </div>

            <div className="learning-feature-grid">
              {LEARNING_FEATURES.map((feature) => (
                <article key={feature.num} className="learning-feature-card">
                  <div className="learning-feature-top">
                    <span className="how-card-num" aria-hidden="true">{feature.num}</span>
                    <span className="learning-feature-icon">
                      <FeatureIcon name={feature.icon} />
                    </span>
                  </div>
                  <h3 className="how-card-title">{feature.title}</h3>
                  <p className="how-card-text">{feature.text}</p>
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
