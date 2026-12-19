import {
  AudioLines,
  CheckCircle2,
  Flame,
  Image,
  MonitorDown,
  Repeat2,
  Timer,
} from 'lucide-react';
import CreatorFooter from '../brand/CreatorFooter.jsx';

const FEATURES = [
  {
    icon: Timer,
    title: 'Pomodoro cycles',
    description: 'Gentle focus and break intervals that make it easier to begin and keep going.',
  },
  {
    icon: CheckCircle2,
    title: 'Tasks that ride along',
    description: 'Keep a small to-do list nearby and pin one clear priority to your timer.',
  },
  {
    icon: Flame,
    title: 'Daily streaks',
    description: 'Build a steady rhythm, celebrate completed sessions, and track your progress.',
  },
  {
    icon: AudioLines,
    title: 'Ambient sound',
    description: 'Blend soft rain, brown noise, and lofi layers to find your focus.',
  },
  {
    icon: Image,
    title: 'Living backgrounds',
    description: 'Choose a calming scene or bring your own image to make the space yours.',
  },
];

const STEPS = [
  ['01', 'Pick a task', 'Choose one thing to focus on next.'],
  ['02', 'Focus 25 min', 'Settle in for one intentional sprint.'],
  ['03', 'Short break', 'Step away, stretch, and take a breath.'],
  ['04', 'Repeat ×4', 'Return refreshed, then take a longer break.'],
];

const FAQS = [
  {
    question: 'What is the Pomodoro Technique?',
    answer: 'It is a simple time-management method: work in focused intervals, take short breaks, and enjoy a longer rest after a few rounds.',
  },
  {
    question: 'Will my timer keep running in another tab?',
    answer: 'Yes. FocusFlow measures time against a wall-clock deadline, so browser tab throttling will not make your session drift.',
  },
  {
    question: 'Where are my tasks and settings stored?',
    answer: 'Your tasks, preferences, and focus history stay in local browser storage on this device.',
  },
  {
    question: 'Can I use my own background?',
    answer: 'Yes. Open Backgrounds in the top bar to choose a curated scene or add a photo saved locally on this device.',
  },
];

export default function FocusEditorial() {
  return (
    <div className="editorial-content">
      <section className="editorial-intro" aria-labelledby="editorial-title">
        <p className="editorial-eyebrow">A calmer way to get things done</p>
        <h1 id="editorial-title">Small sprints. Meaningful progress.</h1>
        <p>
          FocusFlow brings a thoughtful timer, simple tasks, ambient sound, and
          gentle progress tracking into one quiet workspace.
        </p>
      </section>

      <section className="editorial-section" aria-labelledby="features-title">
        <div className="editorial-section-heading">
          <p className="editorial-eyebrow">Made for your flow</p>
          <h2 id="features-title">Everything you need, nothing you don’t.</h2>
        </div>
        <div className="editorial-feature-grid">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <article className="editorial-feature-card" key={title}>
              <span className="editorial-feature-icon"><Icon size={19} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="editorial-section editorial-method" aria-labelledby="method-title">
        <div className="editorial-section-heading">
          <p className="editorial-eyebrow">How it works</p>
          <h2 id="method-title">Four focused sprints, then a real break.</h2>
          <p>Start small and let a little structure make room for deeper work.</p>
        </div>
        <ol className="editorial-steps">
          {STEPS.map(([number, title, description]) => (
            <li className="editorial-step" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-install" aria-labelledby="install-title">
        <span className="editorial-feature-icon"><MonitorDown size={20} aria-hidden="true" /></span>
        <div>
          <p className="editorial-eyebrow">Keep focus close</p>
          <h2 id="install-title">A quiet workspace, wherever you work.</h2>
          <p>
            Add FocusFlow to your home screen or install it from your browser
            menu when your browser offers that option.
          </p>
        </div>
        <a className="editorial-install-link" href="#top">
          <Repeat2 size={16} aria-hidden="true" />
          <span>Back to timer</span>
        </a>
      </section>

      <section className="editorial-section editorial-faq" aria-labelledby="faq-title">
        <div className="editorial-section-heading">
          <p className="editorial-eyebrow">A few helpful details</p>
          <h2 id="faq-title">Frequently asked questions</h2>
        </div>
        <div className="editorial-faq-list">
          {FAQS.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <CreatorFooter />
    </div>
  );
}
