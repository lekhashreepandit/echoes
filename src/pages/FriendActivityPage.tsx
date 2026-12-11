
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Music2,
  Flame,
  ThumbsUp,
  Check
} from 'lucide-react';

import { supabase } from '../lib/supabase';

interface FriendActivityPageProps {
  friend: {
    user_id: string;
    display_name: string;
  };
  onBack: () => void;
}

interface PracticeSession {
  user_id: string;
  instrument: string;
  practiced_at: string;
}

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function FriendActivityPage({
  friend,
  onBack
}: FriendActivityPageProps) {
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [kudosSent, setKudosSent] = useState(false);
  const [kudosLoading, setKudosLoading] = useState(true);
  const [sendingKudos, setSendingKudos] = useState(false);
  const [kudosError, setKudosError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadFriendActivity = async () => {
      setLoading(true);
      setError(false);
      setKudosLoading(true);
      setKudosError('');
      setKudosSent(false);

      const { data, error: loadError } = await supabase.rpc(
        'get_friends_practice_activity'
      );

      if (cancelled) return;

      if (loadError) {
        console.error('Failed to load friend practice history:', loadError);
        setError(true);
        setSessions([]);
      } else {
        const friendSessions = ((data || []) as PracticeSession[])
          .filter(session => session.user_id === friend.user_id)
          .sort(
            (a, b) =>
              new Date(b.practiced_at).getTime() -
              new Date(a.practiced_at).getTime()
          );

        setSessions(friendSessions);
      }

      setLoading(false);

      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser();

      if (cancelled) return;

      if (authError || !user) {
        setKudosError('Unable to check kudos status.');
        setKudosLoading(false);
        return;
      }

      const today = getDateKey(new Date());

      const { data: existingKudos, error: kudosLoadError } = await supabase
        .from('friend_kudos')
        .select('id')
        .eq('sender_id', user.id)
        .eq('recipient_id', friend.user_id)
        .eq('kudos_date', today)
        .maybeSingle();

      if (cancelled) return;

      if (kudosLoadError) {
        console.error('Failed to load kudos status:', kudosLoadError);
        setKudosError('Unable to check kudos status.');
      } else {
        setKudosSent(!!existingKudos);
      }

      setKudosLoading(false);
    };

    loadFriendActivity();

    return () => {
      cancelled = true;
    };
  }, [friend.user_id]);

  const formatPracticeDate = (date: string) => {
    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  // Current week's practice days (Monday to Sunday).
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);

  const dayOfWeek = weekStart.getDay();
  const difference = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  weekStart.setDate(weekStart.getDate() + difference);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  // Unique dates on which the friend practised.
  const practicedDays = new Set(
    sessions.map(session =>
      getDateKey(new Date(session.practiced_at))
    )
  );

  let dailyStreak = 0;

  const todayKey = getDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const streakStartDate = practicedDays.has(todayKey)
    ? today
    : yesterday;

  const checkDate = new Date(streakStartDate);

  while (practicedDays.has(getDateKey(checkDate))) {
    dailyStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  const handleGiveKudos = async () => {
    if (sendingKudos || kudosSent) return;

    setSendingKudos(true);
    setKudosError('');

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setKudosError('Please sign in again to give kudos.');
      setSendingKudos(false);
      return;
    }

    const { error: insertError } = await supabase
      .from('friend_kudos')
      .insert({
        sender_id: user.id,
        recipient_id: friend.user_id
      });

    if (insertError) {
      if (insertError.code === '23505') {
        setKudosSent(true);
      } else {
        console.error('Failed to send kudos:', insertError);
        setKudosError('Could not send kudos. Please try again.');
      }
    } else {
      setKudosSent(true);
    }

    setSendingKudos(false);
  };

  return (
    <main className="friend-activity-page">
      <button className="friend-activity-back" onClick={onBack}>
        <ArrowLeft size={18} />
        <span>Back to Together</span>
      </button>

      <div className="friend-activity-heading">
        <div className="together-avatar">
          {friend.display_name.trim().charAt(0).toUpperCase()}
        </div>

        <div>
          <h2>{friend.display_name}</h2>
          <p>Practice activity on Echoes</p>
        </div>
      </div>

 
      {/* Daily practice streak */}
      <section className="streak-card">
        <div className="streak-heading">
          <div>
            <p className="eyebrow">FRIEND'S CONSISTENCY</p>
            <h2>Practice streak</h2>
          </div>
          <Flame size={25} className="streak-flame" />
        </div>

        <div className="streak-numbers">
          <div>
            <strong>{dailyStreak}</strong>
            <span>Current streak</span>
          </div>
          <div>
            <strong>
              {dailyStreak}
            </strong>
            <span>Consecutive days</span>
          </div>
        </div>

        <div className="streak-week">
          {weekDays.map((date, index) => {
            const practiced = practicedDays.has(getDateKey(date));
            const isToday = getDateKey(date) === todayKey;

            return (
              <div className="streak-day" key={index}>
                <div
                  className={`streak-day-circle ${
                    practiced ? 'practiced' : ''
                  } ${isToday ? 'today' : ''}`}
                >
                  {practiced && <Check size={15} />}
                </div>
                <span>
                  {date.toLocaleDateString('en-IN', {
                    weekday: 'short'
                  }).slice(0, 2)}
                </span>
              </div>
            );
          })}
        </div>

        <p className="streak-caption">
          {dailyStreak > 0
            ? `${friend.display_name} is building a great habit. Encourage them with Kudos!`
            : `${friend.display_name} can start a streak with a practice session today.`}
        </p>
      </section>


      {/* Give kudos */}
      <section className="friend-kudos-card">
        <div className="friend-kudos-content">
          <p>
            Celebrate {friend.display_name}'s musical journey 🎉
          </p>
        </div>

        <button
          className={`friend-kudos-button ${
            kudosSent ? 'kudos-sent' : ''
          }`}
          onClick={handleGiveKudos}
          disabled={kudosLoading || sendingKudos || kudosSent}
        >
          {kudosSent ? (
            <>
              <Check size={17} />
              Kudos sent
            </>
          ) : sendingKudos ? (
            'Sending...'
          ) : (
            <>
              <ThumbsUp size={17} />
              Give Kudos
            </>
          )}
        </button>

        {kudosError && (
          <p className="friend-kudos-error">{kudosError}</p>
        )}
      </section>

      {/* Practice history */}
      <h3 className="friend-activity-title">Practice History</h3>

      {loading ? (
        <div className="together-loading">
          <div className="together-loader" />
          <p>Loading practice history...</p>
        </div>
      ) : error ? (
        <div className="together-request-empty">
          <Music2 size={24} />
          <h3>Unable to load practice history</h3>
          <p>Please try again later.</p>
        </div>
      ) : sessions.length > 0 ? (
        <div className="friend-activity-list">
          {sessions.map((session, index) => (
            <div
              className="friend-activity-item"
              key={`${session.practiced_at}-${index}`}
            >
              <div className="friend-activity-icon">
                <Music2 size={19} />
              </div>

              <div className="friend-activity-details">
                <h4>{session.instrument}</h4>
                <p>{formatPracticeDate(session.practiced_at)}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="together-request-empty">
          <Music2 size={24} />
          <h3>No practice sessions yet</h3>
          <p>
            {friend.display_name} hasn't logged any practice sessions yet.
          </p>
        </div>
      )}
    </main>
  );
}
