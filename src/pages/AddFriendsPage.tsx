
import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Search,
  UserPlus,
  Users,
  Check,
  X,
  Clock
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface SearchProfile {
  user_id: string;
  display_name: string;
}

type ConnectionDirection = 'incoming' | 'outgoing' | 'friend';

interface FriendConnection {
  request_id: string;
  user_id: string;
  display_name: string;
  status: 'pending' | 'accepted' | 'declined';
  direction: ConnectionDirection;
}

interface AddFriendsPageProps {
  onBack: () => void;
}

export default function AddFriendsPage({ onBack }: AddFriendsPageProps) {
  const { user } = useAuth();

  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<SearchProfile[]>([]);
  const [connections, setConnections] = useState<FriendConnection[]>([]);

  const [searching, setSearching] = useState(false);
  const [loadingConnections, setLoadingConnections] = useState(true);
  const [sendingTo, setSendingTo] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Load existing connections to determine each search result's status.
  const loadConnections = useCallback(async () => {
    if (!user) {
      setLoadingConnections(false);
      return;
    }

    setLoadingConnections(true);

    const { data, error } = await supabase.rpc('get_friend_connections');

    if (error) {
      console.error('Error loading friend connections:', error);
      setErrorMessage('Unable to check connection status. Please try again.');
      setLoadingConnections(false);
      return;
    }

    setConnections((data ?? []) as FriendConnection[]);
    setLoadingConnections(false);
  }, [user]);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  // Search registered Echoes members.
  useEffect(() => {
    const query = searchText.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setSearching(true);
      setErrorMessage('');

      const { data, error } = await supabase.rpc('search_profiles', {
        search_text: query
      });

      if (cancelled) return;

      if (error) {
        console.error('Error searching profiles:', error);
        setErrorMessage('Unable to search right now. Please try again.');
        setSearchResults([]);
      } else {
        setSearchResults((data ?? []) as SearchProfile[]);
      }

      setSearching(false);
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchText]);

  const getConnectionForUser = (userId: string) =>
    connections.find(connection => connection.user_id === userId);

  const sendFriendRequest = async (recipientId: string) => {
    if (!user || sendingTo) return;

    setSendingTo(recipientId);
    setErrorMessage('');
    setSuccessMessage('');

    const { error } = await supabase
      .from('friend_requests')
      .insert({
        requester_id: user.id,
        recipient_id: recipientId,
        status: 'pending'
      });

    if (error) {
      console.error('Error sending friend request:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      });

      if (error.code === '23505') {
        setErrorMessage('A pending request or friendship already exists.');
      } else {
        setErrorMessage(`Unable to send request: ${error.message}`);
      }

      setSendingTo(null);
      return;
    }

    setSuccessMessage('Connection request sent.');

    await loadConnections();
    setSendingTo(null);
  };

  const renderAvatar = (name: string) => {
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');

    return (
      <div className="friend-avatar">
        {initials || <Users size={19} />}
      </div>
    );
  };

  const renderSearchAction = (profile: SearchProfile) => {
    const connection = getConnectionForUser(profile.user_id);

    if (loadingConnections) {
      return (
        <span className="friend-status friend-status-pending">
          Checking...
        </span>
      );
    }

    if (
      connection?.status === 'accepted' ||
      connection?.direction === 'friend'
    ) {
      return (
        <span className="friend-status friend-status-connected">
          <Check size={14} />
          Friends
        </span>
      );
    }

    if (
      connection?.direction === 'outgoing' &&
      connection.status === 'pending'
    ) {
      return (
        <span className="friend-status friend-status-pending">
          <Clock size={14} />
          Pending
        </span>
      );
    }

    if (
      connection?.direction === 'incoming' &&
      connection.status === 'pending'
    ) {
      return (
        <span className="friend-status friend-status-pending">
          <Clock size={14} />
          Request received
        </span>
      );
    }

    return (
      <button
        type="button"
        className="friend-action-button"
        onClick={() => sendFriendRequest(profile.user_id)}
        disabled={sendingTo !== null}
      >
        <UserPlus size={15} />
        {sendingTo === profile.user_id ? 'Sending...' : 'Add'}
      </button>
    );
  };

  return (
    <>
      <header className="add-friends-header">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <p className="eyebrow">GROW YOUR MUSIC CIRCLE</p>
          <h1>Add Connections</h1>
          <p className="muted">
            Find people and make music together.
          </p>
        </div>
      </header>

      {errorMessage && (
        <div className="friend-feedback friend-feedback-error">
          {errorMessage}
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="friend-feedback friend-feedback-success">
          {successMessage}
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className="find-people-section">
        <div className="friend-section-heading">
          <div className="friend-section-icon">
            <UserPlus size={19} />
          </div>

          <div>
            <h2>Find People</h2>
            <p>Search for Echoes members and connect with them.</p>
          </div>
        </div>

        <div className="search-box">
          <Search size={19} />

          <input
            type="text"
            value={searchText}
            onChange={event => setSearchText(event.target.value)}
            placeholder="Search people by name..."
            aria-label="Search people by name"
          />
        </div>

        {!searchText.trim() && (
          <div className="friend-empty-state">
            <Users size={30} />
            <h3>Discover your music circle</h3>
            <p>
              Search for people on Echoes by entering at least 2 characters.
            </p>
          </div>
        )}

        {searchText.trim().length === 1 && (
          <p className="friend-search-hint">
            Enter one more character to search.
          </p>
        )}

        {searchText.trim().length >= 2 && (
          <div className="friend-search-results">
            {searching ? (
              <div className="friend-search-message">
                <div className="friend-loading-spinner" />
                Searching...
              </div>
            ) : searchResults.length > 0 ? (
              <>
                <div className="friend-results-heading">
                  <span>SEARCH RESULTS</span>
                  <span>{searchResults.length}</span>
                </div>

                <div className="friend-list">
                  {searchResults.map(profile => (
                    <div className="friend-row" key={profile.user_id}>
                      {renderAvatar(profile.display_name)}

                      <div className="friend-details">
                        <span className="friend-name">
                          {profile.display_name}
                        </span>
                        <span className="friend-subtitle">
                          Echoes member
                        </span>
                      </div>

                      {renderSearchAction(profile)}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="friend-search-message">
                No people found matching "{searchText.trim()}".
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
