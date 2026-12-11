
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  UserPlus,
  Users,
  Music2,
  ChevronRight,
  Check,
  X,
  Clock
} from 'lucide-react';

import { supabase } from '../lib/supabase';

interface TogetherPageProps {
  onAddFriends: () => void;
  onSelectFriend: (friend: {
    user_id: string;
    display_name: string;
  }) => void;
}

interface FriendConnection {
  request_id: string;
  user_id: string;
  display_name: string;
  status: 'pending' | 'accepted' | 'declined';
  direction: 'incoming' | 'outgoing' | 'friend';
}

interface PracticeSession {
  user_id: string;
  instrument: string;
  practiced_at: string;
}

interface PracticeActivity {
  label: string;
}

type RequestTab = 'incoming' | 'sent';

function getLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function getPracticeActivityLabel(practicedAt: string): string {
  const practicedDate = new Date(practicedAt);
  const today = new Date();

  const practicedDay = Date.UTC(
    practicedDate.getFullYear(),
    practicedDate.getMonth(),
    practicedDate.getDate()
  );

  const todayDay = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const daysAgo = Math.floor(
    (todayDay - practicedDay) / (24 * 60 * 60 * 1000)
  );

  if (daysAgo <= 0) {
    return 'Practised today';
  }

  if (daysAgo === 1) {
    return 'Practised yesterday';
  }

  if (daysAgo <= 6) {
    return `Practised ${daysAgo} days ago`;
  }

  const dateLabel = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    ...(daysAgo >= 30 ? { year: 'numeric' } : {})
  }).format(practicedDate);

  return `Last practised ${dateLabel}`;
}

export default function TogetherPage({
  onAddFriends,
  onSelectFriend
}: TogetherPageProps) {
  const [connections, setConnections] = useState<FriendConnection[]>([]);
  const [practiceActivity, setPracticeActivity] = useState<
    Record<string, PracticeActivity>
  >({});
  const [activityError, setActivityError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState<RequestTab>('incoming');
  const [processingRequest, setProcessingRequest] = useState<string | null>(null);

  const loadConnections = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    setActivityError(false);
    setPracticeActivity({});

    const { data, error } = await supabase.rpc('get_friend_connections');

    if (error) {
      console.error('Error loading connections:', error);
      setErrorMessage('Unable to load your connections. Please try again.');
      setConnections([]);
      setLoading(false);
      return;
    }

    const loadedConnections = (data || []) as FriendConnection[];
    setConnections(loadedConnections);

    const friends = loadedConnections.filter(
      connection =>
        connection.status === 'accepted' ||
        connection.direction === 'friend'
    );

    const friendIds = [...new Set(friends.map(friend => friend.user_id))];

    if (friendIds.length === 0) {
      setLoading(false);
      return;
    }

    const { data: sessions, error: activityLoadError } = await supabase
      .rpc('get_friends_practice_activity');

    if (activityLoadError) {
      console.error(
        'Error loading friends practice activity:',
        activityLoadError
      );
      setActivityError(true);
      setLoading(false);
      return;
    }

    const activity: Record<
      string,
      { dateKey: string; practicedAt: string; instruments: string[] }
    > = {};

    (sessions || []).forEach((session: PracticeSession) => {
      const practicedDate = new Date(session.practiced_at);
      const dateKey = getLocalDateKey(practicedDate);
      const instrument = session.instrument?.trim();

      if (!activity[session.user_id]) {
        activity[session.user_id] = {
          dateKey,
          practicedAt: session.practiced_at,
          instruments: instrument ? [instrument] : []
        };
        return;
      }

      const friendActivity = activity[session.user_id];

      if (
        friendActivity.dateKey === dateKey &&
        instrument &&
        !friendActivity.instruments.includes(instrument)
      ) {
        friendActivity.instruments.push(instrument);
      }
    });

    const formattedActivity: Record<string, PracticeActivity> = {};

    Object.entries(activity).forEach(([userId, details]) => {
      const instruments = details.instruments.join(', ');
      const dateLabel = getPracticeActivityLabel(details.practicedAt);

      formattedActivity[userId] = {
        label: instruments
          ? `${instruments} · ${dateLabel}`
          : dateLabel
      };
    });

    setPracticeActivity(formattedActivity);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const friends = useMemo(
    () => connections.filter(
      connection =>
        connection.status === 'accepted' ||
        connection.direction === 'friend'
    ),
    [connections]
  );

  const incomingRequests = useMemo(
    () => connections.filter(
      connection =>
        connection.direction === 'incoming' &&
        connection.status === 'pending'
    ),
    [connections]
  );

  const sentRequests = useMemo(
    () => connections.filter(
      connection =>
        connection.direction === 'outgoing' &&
        connection.status === 'pending'
    ),
    [connections]
  );

  const handleRequest = async (
    requestId: string,
    status: 'accepted' | 'declined'
  ) => {
    setProcessingRequest(requestId);
    setErrorMessage('');

    const { error } = await supabase
      .from('friend_requests')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', requestId)
      .eq('status', 'pending');

    if (error) {
      console.error('Error responding to connection request:', error);
      setErrorMessage('Could not update the request. Please try again.');
    } else {
      await loadConnections();
    }

    setProcessingRequest(null);
  };

  const displayedRequests =
    activeTab === 'incoming' ? incomingRequests : sentRequests;

  const getInitial = (name: string) =>
    name?.trim().charAt(0).toUpperCase() || '?';

  return (
    <section className="together-page">
      <div className="page-heading">
        <p className="eyebrow">OUR MUSIC SPACE</p>
        <h1>Together</h1>
        <p className="muted">Learn together, play together.</p>
      </div>

      {errorMessage && (
        <div className="together-error">
          <p>{errorMessage}</p>
          <button onClick={loadConnections}>Retry</button>
        </div>
      )}

      {/* Your Connections */}
      <div className="content-section together-section">
        <div className="section-header together-connections-header">
          <div className="together-connections-info">
            <h2>Your Connections</h2>
            <p className="together-section-subtitle">
              Your music community on Echoes.
            </p>
            <span className="together-friend-count">
              {loading ? '...' : `${friends.length} ${friends.length === 1 ? 'friend' : 'friends'}`}
            </span>
          </div>

          <button
            className="together-add-button together-add-compact"
            onClick={onAddFriends}
          >
            <UserPlus size={16} />
            Add
          </button>
        </div>

        {loading ? (
          <div className="together-loading">
            <div className="together-loader" />
            <p>Loading your connections...</p>
          </div>
        ) : friends.length > 0 ? (
          <div className="together-friends-list">
            {friends.map(friend => {
              const activity = practiceActivity[friend.user_id];

              return (
                <button
                  className="together-person-row together-friend-clickable"
                  key={friend.request_id}
                  onClick={() =>
                    onSelectFriend({
                      user_id: friend.user_id,
                      display_name: friend.display_name
                    })
                  }
                  aria-label={`View ${friend.display_name}'s practice activity`}
                >
                  <div className="together-avatar">
                    {getInitial(friend.display_name)}
                  </div>

                  <div className="together-person-details">
                    <h3>{friend.display_name}</h3>
                    <p>
                      {activityError
                        ? 'Practice activity unavailable'
                        : activity?.label || 'No practice sessions yet'}
                    </p>
                  </div>

                  <ChevronRight
                    size={20}
                    className="together-friend-arrow"
                  />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="together-empty-state">
            <div className="together-empty-icon">
              <Users size={27} />
            </div>

            <h3>Your music journey is better with friends.</h3>

            <p>
              Connect with other musicians to follow their practice
              journeys, weekly activity and musical milestones.
            </p>
          </div>
        )}

      </div>

      {/* Incoming / Sent Requests */}
      <div className="content-section together-section together-requests">
        <div className="section-header">
          <div>
            <h2>Incoming / Sent Requests</h2>
            <p className="together-section-subtitle">
              Manage your connection requests.
            </p>
          </div>

          {(incomingRequests.length + sentRequests.length) > 0 && (
            <span className="together-request-count">
              {incomingRequests.length + sentRequests.length} pending
            </span>
          )}
        </div>

        <div className="library-tabs">
          <button
            className={activeTab === 'incoming' ? 'active' : ''}
            onClick={() => setActiveTab('incoming')}
          >
            Incoming
          </button>

          <button
            className={activeTab === 'sent' ? 'active' : ''}
            onClick={() => setActiveTab('sent')}
          >
            Sent
          </button>
        </div>

        {loading ? (
          <div className="together-loading">
            <div className="together-loader" />
            <p>Loading requests...</p>
          </div>
        ) : displayedRequests.length > 0 ? (
          <div className="together-request-list">
            {displayedRequests.map(request => (
              <div className="together-person-row" key={request.request_id}>
                <div className="together-avatar">
                  {getInitial(request.display_name)}
                </div>

                <div className="together-person-details">
                  <h3>{request.display_name}</h3>
                  <p>
                    {activeTab === 'incoming'
                      ? 'Wants to connect with you'
                      : 'Request sent'}
                  </p>
                </div>

                {activeTab === 'incoming' ? (
                  <div className="together-request-actions">
                    <button
                      className="together-accept-button"
                      title="Accept request"
                      aria-label={`Accept ${request.display_name}'s request`}
                      disabled={processingRequest !== null}
                      onClick={() =>
                        handleRequest(request.request_id, 'accepted')
                      }
                    >
                      {processingRequest === request.request_id ? (
                        <span className="together-button-loader" />
                      ) : (
                        <Check size={18} />
                      )}
                    </button>

                    <button
                      className="together-decline-button"
                      title="Decline request"
                      aria-label={`Decline ${request.display_name}'s request`}
                      disabled={processingRequest !== null}
                      onClick={() =>
                        handleRequest(request.request_id, 'declined')
                      }
                    >
                      <X size={18} />
                    </button>
                  </div>
                ) : (
                  <span className="together-pending-label">
                    <Clock size={14} />
                    Pending
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="together-request-empty">
            <div className="together-request-empty-icon">
              {activeTab === 'incoming' ? (
                <Music2 size={23} />
              ) : (
                <Clock size={23} />
              )}
            </div>

            <h3>
              {activeTab === 'incoming'
                ? 'No incoming requests'
                : 'No sent requests'}
            </h3>

            <p>
              {activeTab === 'incoming'
                ? "You're all caught up! New connection requests will appear here."
                : 'Requests you send to other musicians will appear here.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
