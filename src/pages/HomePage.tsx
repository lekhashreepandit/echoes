
import { useState } from 'react';

import {
  Clock3,
  Flame,
  Check,
  Music,
  Music2,
  ChartNoAxesColumnIncreasing,
  Play,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  CalendarDays
} from 'lucide-react';

import ReportCard from '../components/common/ReportCard';
import type { StreakStats } from '../types/music';

type LibraryTab = 'songs' | 'techniques';

interface HomePageProps {
  streakStats: StreakStats;
  practiceDates: string[];
  monthLabel: string;
  monthlyPracticeMinutes: number;
  songsLearntThisMonth: number;
  songsLearningThisMonth: number;
  techniquesLearntThisMonth: number;
  techniquesLearningThisMonth: number;
  isCurrentMonth: boolean;
  onChangeMonth: (offset: number) => void;
  onLogPractice: () => void;
  onNavigateToLibrary: (
    tab: LibraryTab,
    showFinished: boolean
  ) => void;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function MonthlyStreakPage({
  streakStats,
  practiceDates,
  onBack
}: {
  streakStats: StreakStats;
  practiceDates: string[];
  onBack: () => void;
}) {
  const [selectedMonth, setSelectedMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const today = new Date();
  const todayKey = getDateKey(today);

  const year = selectedMonth.getFullYear();
  const month = selectedMonth.getMonth();

  const monthLabel = selectedMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];

  const isCurrentMonth =
    year === today.getFullYear() &&
    month === today.getMonth();

  function changeMonth(offset: number) {
    setSelectedMonth(
      new Date(year, month + offset, 1)
    );
  }

  const practicedCount = calendarDays.filter(day =>
    day !== null &&
    practiceDates.includes(
      getDateKey(new Date(year, month, day))
    )
  ).length;

  return (
    <div className="monthly-streak-page">
      <button
        type="button"
        className="streak-back-button"
        onClick={onBack}
      >
        <ArrowLeft size={20} />
        <span>Back to Home</span>
      </button>

      <section className="monthly-streak-intro">
        <p className="eyebrow">YOUR CONSISTENCY</p>
        <h1>Practice history</h1>
        <p className="muted">
          Every practice session is a step forward.
        </p>
      </section>

      <section className="streak-card monthly-streak-summary">
        <div className="streak-heading">
          <div>
            <p className="eyebrow">YOUR JOURNEY</p>
            <h2>Practice streak</h2>
          </div>
          <Flame size={25} className="streak-flame" />
        </div>

        <div className="streak-numbers">
          <div>
            <strong>{streakStats.currentStreak}</strong>
            <span>Current streak</span>
          </div>
          <div>
            <strong>{streakStats.bestStreak}</strong>
            <span>Best streak</span>
          </div>
        </div>
      </section>

      <section className="monthly-calendar-card">
        <div className="monthly-calendar-heading">
          <div>
            <p className="eyebrow">YOUR ACTIVITY</p>
            <h2>Monthly streak</h2>
          </div>
          <CalendarDays size={23} className="streak-flame" />
        </div>

        <div className="monthly-calendar-navigation">
          <button
            type="button"
            className="month-arrow"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>

          <strong>{monthLabel}</strong>

          <button
            type="button"
            className="month-arrow"
            onClick={() => changeMonth(1)}
            disabled={isCurrentMonth}
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="calendar-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="monthly-calendar-grid">
          {calendarDays.map((day, index) => {
            if (day === null) {
              return (
                <div
                  key={`empty-${index}`}
                  className="calendar-empty"
                />
              );
            }

            const date = new Date(year, month, day);
            const dateKey = getDateKey(date);
            const practiced = practiceDates.includes(dateKey);
            const isToday = dateKey === todayKey;
            const isFuture = date > new Date(
              today.getFullYear(),
              today.getMonth(),
              today.getDate()
            );

            return (
              <div
                key={dateKey}
                className={`calendar-day ${
                  practiced ? 'practiced' : ''
                } ${isToday ? 'today' : ''} ${
                  isFuture ? 'future' : ''
                }`}
                aria-label={`${date.toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric'
                })}${practiced ? ', practiced' : ''}`}
              >
                {practiced ? (
                  <Check size={17} />
                ) : (
                  day
                )}
              </div>
            );
          })}
        </div>

        <div className="calendar-legend">
          <div>
            <span className="legend-dot practiced-dot" />
            <span>Practised</span>
          </div>
          <div>
            <span className="legend-dot missed-dot" />
            <span>No practice</span>
          </div>
          <div>
            <span className="legend-dot today-dot" />
            <span>Today</span>
          </div>
        </div>

        <div className="calendar-month-summary">
          <div>
            <strong>{practicedCount}</strong>
            <span>Days practised</span>
          </div>
          <div>
            <strong>{daysInMonth}</strong>
            <span>Days in month</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function HomePage({
  streakStats,
  practiceDates,
  monthLabel,
  monthlyPracticeMinutes,
  songsLearntThisMonth,
  songsLearningThisMonth,
  techniquesLearntThisMonth,
  techniquesLearningThisMonth,
  isCurrentMonth,
  onChangeMonth,
  onLogPractice,
  onNavigateToLibrary
}: HomePageProps) {
  const [showMonthlyStreak, setShowMonthlyStreak] = useState(false);

  if (showMonthlyStreak) {
    return (
      <MonthlyStreakPage
        streakStats={streakStats}
        practiceDates={practiceDates}
        onBack={() => setShowMonthlyStreak(false)}
      />
    );
  }

  return (
    <>
      <section className="welcome-section">
        <p className="eyebrow">YOUR MUSIC SPACE</p>
        <h1>Play On</h1>
        <p className="muted">Small steps, better music, everyday.</p>
      </section>

      <section
        className="streak-card streak-card-clickable"
        role="button"
        tabIndex={0}
        aria-label="View monthly practice calendar"
        onClick={() => setShowMonthlyStreak(true)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowMonthlyStreak(true);
          }
        }}
      >
        <div className="streak-heading">
          <div>
            <p className="eyebrow">YOUR CONSISTENCY</p>
            <h2>Practice streak</h2>
          </div>

          <div className="streak-card-action">
            <span>View calendar</span>
            <ChevronRight size={17} />
          </div>
        </div>

        <div className="streak-numbers">
          <div>
            <strong>{streakStats.currentStreak}</strong>
            <span>Current streak</span>
          </div>
          <div>
            <strong>{streakStats.bestStreak}</strong>
            <span>Best streak</span>
          </div>
        </div>

        <div className="streak-week">
          {streakStats.week.map(day => (
            <div className="streak-day" key={day.key}>
              <div className={`streak-day-circle ${
                day.practiced ? 'practiced' : ''
              } ${day.isToday ? 'today' : ''}`}>
                {day.practiced && <Check size={15} />}
              </div>
              <span>{day.label}</span>
            </div>
          ))}
        </div>

        <p className="streak-caption">
          {streakStats.currentStreak > 0
            ? "You're building a great habit. Keep it going!"
            : 'Log a practice session today to start your streak.'}
        </p>

        <p className="streak-calendar-hint">
          <CalendarDays size={14} />
          Explore your monthly practice history
          <ChevronRight size={15} />
        </p>
      </section>

      <section className="monthly-report">
        <div className="monthly-heading">
          <div>
            <p className="eyebrow">YOUR ACHIEVEMENTS</p>
            <h2>Monthly progress</h2>
          </div>
        </div>

        <div className="month-selector">
          <button
            type="button"
            className="month-arrow"
            onClick={() => onChangeMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronRight size={19} className="previous-month-icon" />
          </button>

          <strong>{monthLabel}</strong>

          <button
            type="button"
            className="month-arrow"
            onClick={() => onChangeMonth(1)}
            disabled={isCurrentMonth}
            aria-label="Next month"
          >
            <ChevronRight size={19} />
          </button>
        </div>

        <div className="monthly-hours">
          <div className="monthly-hours-icon">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Total practice time</span>
            <strong>
              {Math.floor(monthlyPracticeMinutes / 60)}h{' '}
              {monthlyPracticeMinutes % 60}m
            </strong>
          </div>
        </div>

        <div className="monthly-metrics">
          <button
            type="button"
            className="monthly-metric-link"
            onClick={() => onNavigateToLibrary('songs', true)}
          >
            <ReportCard
              icon={<Music2 />}
              value={songsLearntThisMonth}
              label="Songs mastered"
            />
          </button>

          <button
            type="button"
            className="monthly-metric-link"
            onClick={() => onNavigateToLibrary('songs', false)}
          >
            <ReportCard
              icon={<Music />}
              value={songsLearningThisMonth}
              label="Songs learning"
            />
          </button>

          <button
            type="button"
            className="monthly-metric-link"
            onClick={() => onNavigateToLibrary('techniques', true)}
          >
            <ReportCard
              icon={<Check />}
              value={techniquesLearntThisMonth}
              label="Techniques mastered"
            />
          </button>

          <button
            type="button"
            className="monthly-metric-link"
            onClick={() => onNavigateToLibrary('techniques', false)}
          >
            <ReportCard
              icon={<ChartNoAxesColumnIncreasing />}
              value={techniquesLearningThisMonth}
              label="Techniques learning"
            />
          </button>
        </div>
      </section>

      <button className="start-practice-card" onClick={onLogPractice}>
        <div className="start-icon">
          <Play size={22} fill="currentColor" />
        </div>
        <div className="start-copy">
          <strong>Log a practice session</strong>
          <span>Record the time you practised</span>
        </div>
        <ChevronRight size={21} />
      </button>
    </>
  );
}
