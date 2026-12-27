import { useReducedMotion } from 'framer-motion';
import ActivePill from '../motion/ActivePill.jsx';
import CountUp from '../motion/CountUp.jsx';
import Modal from './Modal.jsx';
import { Flame } from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEffect, useMemo, useState } from 'react';
import { getDateKey, TASK_CATEGORIES } from '../../config/constants.js';

const RANGES = [
  { value: 'today', label: 'Today', days: 1 },
  { value: '7-days', label: '7 Days', days: 7 },
  { value: '30-days', label: '30 Days', days: 30 },
];

const CATEGORY_COLORS = ['#A5B4FC', '#818CF8', '#C4B5FD', '#6366F1', '#64748B'];
const ALL_CATEGORIES = [...TASK_CATEGORIES, 'Other'];

function getDayKey(offset) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return getDateKey(date);
}

function formatMinutes(minutes) {
  const value = Math.round(minutes);
  if (value < 60) return `${value}m`;
  const hours = Math.floor(value / 60);
  const remainder = value % 60;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}

export default function StatsModal({
  stats,
  pendingCount,
  dailyGoalMinutes,
  onClose,
  onDailyGoalChange,
}) {
  const reducedMotion = useReducedMotion();
  const [range, setRange] = useState('today');
  const [goalDraft, setGoalDraft] = useState(String(dailyGoalMinutes));
  const selectedRange = RANGES.find((item) => item.value === range) || RANGES[0];
  useEffect(() => {
    setGoalDraft(String(dailyGoalMinutes));
  }, [dailyGoalMinutes]);
  const historyByDate = useMemo(
    () => new Map((stats.history || []).map((entry) => [entry.date, entry])),
    [stats.history],
  );
  const chartData = useMemo(() => (
    Array.from({ length: selectedRange.days }, (_, index) => {
      const offset = selectedRange.days - index - 1;
      const date = getDayKey(offset);
      const entry = historyByDate.get(date);
      const dateObject = new Date(`${date}T12:00:00`);
      return {
        date,
        label: selectedRange.days === 1
          ? 'Today'
          : dateObject.toLocaleDateString(undefined, {
            month: selectedRange.days > 7 ? 'numeric' : 'short',
            day: 'numeric',
          }),
        minutes: entry?.minutes || 0,
      };
    })
  ), [historyByDate, selectedRange.days]);
  const categoryTotals = useMemo(() => {
    const totals = Object.fromEntries(ALL_CATEGORIES.map((category) => [category, 0]));
    chartData.forEach(({ date }) => {
      const categories = historyByDate.get(date)?.categories || {};
      Object.entries(categories).forEach(([category, minutes]) => {
        totals[category] = (totals[category] || 0) + Number(minutes || 0);
      });
    });
    return totals;
  }, [chartData, historyByDate]);
  const rangeTotal = chartData.reduce((sum, item) => sum + item.minutes, 0);
  const categoryTotal = Object.values(categoryTotals).reduce((sum, minutes) => sum + minutes, 0);
  const todayMinutes = stats.date === getDateKey() ? stats.totalFocusMinutes : 0;
  const goalProgress = Math.min(100, (todayMinutes / dailyGoalMinutes) * 100);
  const yesterday = getDayKey(1);
  const currentStreak = stats.lastFocusDate === getDateKey() || stats.lastFocusDate === yesterday
    ? stats.currentStreak || 0
    : 0;
  const commitGoal = () => {
    const minutes = Number.parseInt(goalDraft, 10);
    if (Number.isFinite(minutes) && minutes >= 15 && minutes <= 1440) {
      onDailyGoalChange(minutes);
    } else {
      setGoalDraft(String(dailyGoalMinutes));
    }
  };

  return (
    <Modal title="Focus analytics" onClose={onClose} className="stats-modal">
      <div className="stats-streak-card">
        <span className="stats-streak-icon"><Flame size={18} aria-hidden="true" /></span>
        <div>
          <strong>{currentStreak} day{currentStreak === 1 ? '' : 's'}</strong>
          <span>Current focus streak</span>
        </div>
        <strong className="stats-today-total"><CountUp value={todayMinutes} format={formatMinutes} /> today</strong>
      </div>

      {pendingCount > 0 && (
        <p role="status">{pendingCount} session{pendingCount === 1 ? '' : 's'} saved locally. Sync pending.</p>
      )}

      <section className="stats-goal" aria-label="Daily focus goal">
        <div className="stats-section-heading">
          <div>
            <h3>Daily focus goal</h3>
            <span>{formatMinutes(todayMinutes)} of {formatMinutes(dailyGoalMinutes)}</span>
          </div>
          <label className="stats-goal-input">
            <span className="sr-only">Daily focus goal in minutes</span>
            <input
              type="number"
              min="15"
              max="1440"
              step="15"
              value={goalDraft}
              onChange={(event) => setGoalDraft(event.target.value)}
              onBlur={commitGoal}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur();
              }}
            />
            <span>min</span>
          </label>
        </div>
        <div className="stats-goal-track" aria-hidden="true">
          <span style={{ transform: `scaleX(${goalProgress / 100})` }} />
        </div>
      </section>

      <div className="stats-range-tabs" role="group" aria-label="Focus history range">
        {RANGES.map(({ value, label }) => (
          <button
            type="button"
            aria-pressed={range === value}
            className={range === value ? 'active' : ''}
            key={value}
            onClick={() => setRange(value)}
          >
            {range === value && <ActivePill group="stats-range" />}
            {label}
          </button>
        ))}
      </div>

      <section className="stats-chart-section" aria-label={`${selectedRange.label} focus minutes`}>
        <div className="stats-section-heading">
          <div>
            <h3>Focus minutes</h3>
            <span>{selectedRange.days === 1 ? 'Your progress today' : 'Time spent in deep work'}</span>
          </div>
          <strong><CountUp value={rangeTotal} format={formatMinutes} /></strong>
        </div>
        <div className="stats-chart">
          {rangeTotal === 0 ? (
            <p className="chart-empty">No focus time here yet. Finish a session and it will show up.</p>
          ) : (
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="var(--glass-border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: 'color-mix(in srgb, var(--text-primary) 5%, transparent)' }}
                  contentStyle={{
                    border: '1px solid var(--glass-border)',
                    borderRadius: 12,
                    background: 'var(--glass-bg)',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(value) => [`${value} min`, 'Focus']}
                />
                <Bar dataKey="minutes" fill="var(--accent-primary)" radius={[5, 5, 0, 0]} maxBarSize={28}
                  isAnimationActive={!reducedMotion} animationDuration={500}>
                  {chartData.map(({ date }) => (
                    <Cell key={date} fill={date === getDateKey() ? 'var(--ember)' : 'var(--accent-primary)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="stats-category-section" aria-label="Focus by category">
        <div className="stats-section-heading">
          <div>
            <h3>Focus by category</h3>
            <span>{selectedRange.label}</span>
          </div>
          <strong>{formatMinutes(categoryTotal)}</strong>
        </div>
        <div className="stats-category-list">
          {ALL_CATEGORIES.filter((category) => categoryTotals[category] > 0).length === 0 && (
            <p className="stats-empty">Pin a task to a focus session to see your breakdown.</p>
          )}
          {ALL_CATEGORIES.map((category, index) => {
            const minutes = categoryTotals[category];
            if (!minutes) return null;
            return (
              <div className="stats-category-row" key={category}>
                <span className="stats-category-swatch" style={{ background: CATEGORY_COLORS[index] }} />
                <span>{category}</span>
                <div className="stats-category-track">
                  <span
                    style={{
                      width: `${categoryTotal ? (minutes / categoryTotal) * 100 : 0}%`,
                      background: CATEGORY_COLORS[index],
                    }}
                  />
                </div>
                <strong>{formatMinutes(minutes)}</strong>
              </div>
            );
          })}
        </div>
      </section>
    </Modal>
  );
}
