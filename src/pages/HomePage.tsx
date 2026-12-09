
import {
  Clock3,
  Flame,
  Check,
  Music,
  Music2,
  ChartNoAxesColumnIncreasing,
  Play,
  ChevronRight
} from 'lucide-react';

import ReportCard from '../components/common/ReportCard';
import type { StreakStats } from '../types/music';

interface HomePageProps {
  streakStats: StreakStats;
  monthLabel: string;
  monthlyPracticeMinutes: number;
  songsLearntThisMonth: number;
  songsLearningThisMonth: number;
  techniquesLearntThisMonth: number;
  techniquesLearningThisMonth: number;
  isCurrentMonth: boolean;
  onChangeMonth: (offset: number) => void;
  onLogPractice: () => void;
}

export default function HomePage({
  streakStats,
  monthLabel,
  monthlyPracticeMinutes,
  songsLearntThisMonth,
  songsLearningThisMonth,
  techniquesLearntThisMonth,
  techniquesLearningThisMonth,
  isCurrentMonth,
  onChangeMonth,
  onLogPractice
}: HomePageProps) {
  return (
    <>
      <section className="welcome-section">
        <p className="eyebrow">YOUR MUSIC SPACE</p>
        <h1>Play On</h1>
        <p className="muted">Small steps, better music, everyday.</p>
      </section>

      <section className="streak-card">
        <div className="streak-heading">
          <div>
            <p className="eyebrow">YOUR CONSISTENCY</p>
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

        <div className="streak-week">
          {streakStats.week.map(day => (
            <div className="streak-day" key={day.key}>
              <div className={`streak-day-circle ${day.practiced ? 'practiced' : ''} ${day.isToday ? 'today' : ''}`}>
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
          <ReportCard
            icon={<Music2 />}
            value={songsLearntThisMonth}
            label="Songs mastered"
          />
          <ReportCard
            icon={<Music />}
            value={songsLearningThisMonth}
            label="Songs learning"
          />
          <ReportCard
            icon={<Check />}
            value={techniquesLearntThisMonth}
            label="Techniques mastered"
          />
          <ReportCard
            icon={<ChartNoAxesColumnIncreasing />}
            value={techniquesLearningThisMonth}
            label="Techniques learning"
          />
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
