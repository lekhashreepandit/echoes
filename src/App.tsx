import { useEffect, useMemo, useState } from 'react';
import {
  Home,
  Music2,
  Users,
  UserRound,
  Plus,
  Play,
  X,
  Bell
} from 'lucide-react';

import { supabase } from './lib/supabase';
import { useAuth } from './contexts/AuthContext';
import AuthScreen from './components/AuthScreen';

import HomePage from './pages/HomePage';
import SongsPage from './pages/SongsPage';
import TogetherPage from './pages/TogetherPage';
import ProfilePage from './pages/ProfilePage';

import Modal from './components/common/Modal';
import NavItem from './components/common/NavItem';
import AddFriendsPage from './pages/AddFriendsPage';
import NotificationsPage from './pages/NotificationsPage';
import FriendActivityPage from './pages/FriendActivityPage';

import type {
  Tab,
  Song,
  Instrument,
  PracticeSession,
  PracticeItem,
  MonthlySong
} from './types/music';

import './App.css';

type LibraryTab = 'songs' | 'techniques';

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getStreakStats(sessions: PracticeSession[]) {
  const dates = [...new Set(
    sessions.map(session =>
      localDateKey(new Date(session.practiced_at))
    )
  )].sort().reverse();

  const today = new Date();
  const todayKey = localDateKey(today);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const yesterdayKey = localDateKey(yesterday);

  let currentStreak = 0;

  if (dates[0] === todayKey || dates[0] === yesterdayKey) {
    const expected = new Date(`${dates[0]}T12:00:00`);

    for (const date of dates) {
      if (date !== localDateKey(expected)) break;

      currentStreak++;
      expected.setDate(expected.getDate() - 1);
    }
  }

  let bestStreak = 0;
  let runningStreak = 0;
  let previousDate: Date | null = null;

  [...dates].reverse().forEach(date => {
    const current = new Date(`${date}T12:00:00`);

    if (
      previousDate &&
      Math.round(
        (current.getTime() - previousDate.getTime()) / 86400000
      ) === 1
    ) {
      runningStreak++;
    } else {
      runningStreak = 1;
    }

    bestStreak = Math.max(bestStreak, runningStreak);
    previousDate = current;
  });

  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());

  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sunday);
    date.setDate(sunday.getDate() + index);

    const key = localDateKey(date);

    return {
      key,
      label: date.toLocaleDateString('en-US', {
        weekday: 'short'
      }),
      practiced: dates.includes(key),
      isToday: key === todayKey
    };
  });

  return { currentStreak, bestStreak, week };
}

function MusicApp() {
  const { user, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>('home');

  // Library navigation state
  const [libraryTab, setLibraryTab] =
    useState<LibraryTab>('songs');

  const [showFinishedSongs, setShowFinishedSongs] =
    useState(false);

  const [showFinishedTechniques, setShowFinishedTechniques] =
    useState(false);

  const [showAddFriends, setShowAddFriends] = useState(false);

  const [selectedFriend, setSelectedFriend] = useState<{
    user_id: string;
    display_name: string;
  } | null>(null);

  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [songs, setSongs] = useState<Song[]>([]);
  const [songsLoading, setSongsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [showPractice, setShowPractice] = useState(false);
  const [showAddSong, setShowAddSong] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newInstrument, setNewInstrument] =
    useState<Instrument>('');

  const [practiceInstrument, setPracticeInstrument] =
    useState<Instrument>('');

  const [practiceDuration, setPracticeDuration] = useState('15');
  const [practiceStarted, setPracticeStarted] = useState(false);

  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [newInstrumentName, setNewInstrumentName] = useState('');

  const [practiceSessions, setPracticeSessions] =
    useState<PracticeSession[]>([]);

  const [streakSessions, setStreakSessions] =
    useState<PracticeSession[]>([]);

  const [practiceItems, setPracticeItems] =
    useState<PracticeItem[]>([]);

  const [monthlySongs, setMonthlySongs] =
    useState<MonthlySong[]>([]);

  const [selectedMonth, setSelectedMonth] = useState(
    () => new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    )
  );

  const [showAddPracticeItem, setShowAddPracticeItem] =
    useState(false);

  const [newPracticeItemTitle, setNewPracticeItemTitle] =
    useState('');

  const [selectedPracticeInstrument, setSelectedPracticeInstrument] =
    useState('');

  const [profileName, setProfileName] = useState('');

  // Navigate from Home metrics to the appropriate Library section.
  function navigateToLibrary(
    tab: LibraryTab,
    showFinished: boolean
  ) {
    setLibraryTab(tab);

    setShowFinishedSongs(
      tab === 'songs' && showFinished
    );

    setShowFinishedTechniques(
      tab === 'techniques' && showFinished
    );

    setShowNotifications(false);
    setShowAddFriends(false);
    setSelectedFriend(null);
    setActiveTab('library');
  }

  // Load songs and instruments
  useEffect(() => {
    async function loadSongs() {
      if (!user) return;

      setSongsLoading(true);
      setErrorMessage('');

      const { data, error } = await supabase
        .from('songs')
        .select(`
          id,
          title,
          artist,
          instrument,
          song_progress (
            progress,
            status
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Failed to load songs:', error);
        setErrorMessage(error.message);
        setSongsLoading(false);
        return;
      }

      const mappedSongs: Song[] = (data ?? []).map((row: any) => {
        const progressRecord = Array.isArray(row.song_progress)
          ? row.song_progress[0]
          : row.song_progress;

        return {
          id: row.id,
          title: row.title,
          artist: row.artist || 'Unknown artist',
          instrument: row.instrument,
          progress: progressRecord?.progress ?? 0,
          status: progressRecord?.status ?? 'learning'
        };
      });

      setSongs(mappedSongs);
      setSongsLoading(false);
    }

    async function loadInstruments() {
      if (!user) return;

      const { data, error } = await supabase
        .from('user_instruments')
        .select('instrument_name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Failed to load instruments:', error);
        setErrorMessage(error.message);
        return;
      }

      if (!data || data.length === 0) {
        setInstruments([]);
        return;
      }

      setInstruments(data.map(item => item.instrument_name));
    }

    loadSongs();
    loadInstruments();
  }, [user?.id]);

  // Load dashboard data
  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;

      const monthStart = new Date(
        selectedMonth.getFullYear(),
        selectedMonth.getMonth(),
        1
      );

      const monthEnd = new Date(
        selectedMonth.getFullYear(),
        selectedMonth.getMonth() + 1,
        1
      );

      const streakStart = new Date();
      streakStart.setDate(streakStart.getDate() - 400);

      // Monthly practice sessions
      const { data: monthSessions, error: monthError } =
        await supabase
          .from('practice_sessions')
          .select('practiced_at, duration_minutes')
          .eq('user_id', user.id)
          .gte('practiced_at', monthStart.toISOString())
          .lt('practiced_at', monthEnd.toISOString());

      if (monthError) {
        console.error(
          'Failed to load monthly practice sessions:',
          monthError
        );
        setErrorMessage(monthError.message);
        return;
      }

      setPracticeSessions(monthSessions ?? []);

      // Recent sessions for streak calculation
      const { data: recentSessions, error: streakError } =
        await supabase
          .from('practice_sessions')
          .select('practiced_at, duration_minutes')
          .eq('user_id', user.id)
          .gte('practiced_at', streakStart.toISOString())
          .order('practiced_at', { ascending: false });

      if (streakError) {
        console.error(
          'Failed to load streak sessions:',
          streakError
        );
        setErrorMessage(streakError.message);
        return;
      }

      setStreakSessions(recentSessions ?? []);

      // Load exercises and techniques, including progress
      const { data: items, error: itemsError } =
        await supabase
          .from('practice_items')
          .select(`
            id,
            title,
            item_type,
            instrument,
            status,
            progress,
            created_at,
            completed_at
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

      if (itemsError) {
        console.error('Failed to load practice items:', itemsError);
        setErrorMessage(itemsError.message);
        return;
      }

      setPracticeItems((items ?? []) as PracticeItem[]);

      // Load songs created before the end of the selected month
      const { data: songsData, error: songsError } =
        await supabase
          .from('songs')
          .select(`
            id,
            created_at,
            song_progress (
              status,
              completed_at
            )
          `)
          .eq('user_id', user.id)
          .lt('created_at', monthEnd.toISOString());

      if (songsError) {
        console.error('Failed to load monthly songs:', songsError);
        setErrorMessage(songsError.message);
        return;
      }

      setMonthlySongs((songsData ?? []) as MonthlySong[]);
    }

    loadDashboardData();
  }, [user?.id, selectedMonth]);

  // Load profile name
  useEffect(() => {
    async function loadProfileName() {
      if (!user) {
        setProfileName('');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Failed to load profile name:', error);
        return;
      }

      setProfileName(data?.display_name ?? '');
    }

    loadProfileName();
  }, [user?.id]);

  // Load and listen for unread notifications
  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;

    const loadUnreadCount = async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('recipient_id', user.id)
        .is('read_at', null);

      if (error) {
        console.error('Failed to load unread count:', error);
        return;
      }

      if (!cancelled) {
        setUnreadCount(count ?? 0);
      }
    };

    loadUnreadCount();

    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('New notification received:', payload);
          loadUnreadCount();
        }
      )
      .subscribe((status, error) => {
        console.log('Notification Realtime status:', status);

        if (error) {
          console.error('Notification Realtime error:', error);
        }
      });

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Add a song
  async function addSong(e: React.FormEvent) {
    e.preventDefault();

    if (!user || !newTitle.trim()) return;

    setErrorMessage('');

    const instrumentToSave =
      newInstrument || instruments[0] || '';

    if (!instrumentToSave) {
      setErrorMessage('Please add an instrument first.');
      return;
    }

    const { data, error } = await supabase
      .from('songs')
      .insert({
        user_id: user.id,
        title: newTitle.trim(),
        artist: newArtist.trim() || null,
        instrument: instrumentToSave
      })
      .select('id, title, artist, instrument')
      .single();

    if (error) {
      console.error('Failed to add song:', error);
      setErrorMessage(error.message);
      return;
    }

    const { error: progressError } = await supabase
      .from('song_progress')
      .insert({
        song_id: data.id,
        user_id: user.id,
        progress: 0,
        status: 'learning'
      });

    if (progressError) {
      console.error('Failed to create song progress:', progressError);
      setErrorMessage(progressError.message);
      return;
    }

    setSongs(current => [
      {
        ...data,
        artist: data.artist || 'Unknown artist',
        progress: 0,
        status: 'learning'
      },
      ...current
    ]);

    setNewTitle('');
    setNewArtist('');
    setNewInstrument(instruments[0] || ('' as Instrument));
    setShowAddSong(false);
  }

  // Update song progress
  async function updateProgress(id: string, progress: number) {
    if (!user) return;

    const status =
      progress === 100
        ? 'completed'
        : progress > 0
          ? 'practicing'
          : 'learning';

    const now = new Date().toISOString();

    const existingMonthlySong = monthlySongs.find(
      song => song.id === id
    );

    const existingCompletedAt =
      existingMonthlySong?.song_progress?.[0]?.completed_at;

    const completedAt =
      status === 'completed'
        ? existingCompletedAt ?? now
        : null;

    setSongs(current =>
      current.map(song =>
        song.id === id
          ? { ...song, progress, status }
          : song
      )
    );

    setMonthlySongs(current =>
      current.map(song =>
        song.id === id
          ? {
              ...song,
              song_progress: [
                {
                  status,
                  completed_at: completedAt
                }
              ]
            }
          : song
      )
    );

    const { error } = await supabase
      .from('song_progress')
      .upsert(
        {
          song_id: id,
          user_id: user.id,
          progress,
          status,
          updated_at: now,
          completed_at: completedAt
        },
        { onConflict: 'song_id,user_id' }
      );

    if (error) {
      console.error('Failed to update progress:', error);
      setErrorMessage(error.message);
    }
  }

  // Delete a song
  async function deleteSong(id: string) {
    const confirmed = window.confirm(
      'Delete this song and its progress?'
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('songs')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Failed to delete song:', error);
      setErrorMessage(error.message);
      return;
    }

    setSongs(current =>
      current.filter(song => song.id !== id)
    );
  }

  // Add instrument
  async function addInstrument(e: React.FormEvent) {
    e.preventDefault();

    if (!user) return;

    const instrumentName = newInstrumentName.trim();

    if (!instrumentName) return;

    const alreadyExists = instruments.some(
      item =>
        item.toLowerCase() === instrumentName.toLowerCase()
    );

    if (alreadyExists) {
      setErrorMessage('This instrument already exists.');
      return;
    }

    setErrorMessage('');

    const { data, error } = await supabase
      .from('user_instruments')
      .insert({
        user_id: user.id,
        instrument_name: instrumentName
      })
      .select('instrument_name')
      .single();

    if (error) {
      console.error('Failed to add instrument:', error);
      setErrorMessage(error.message);
      return;
    }

    setInstruments(current => [
      ...current,
      data.instrument_name
    ]);

    setNewInstrumentName('');
  }

  // Delete instrument
  async function deleteInstrument(instrumentName: string) {
    if (!user) return;

    const { count: songCount, error: songError } =
      await supabase
        .from('songs')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('instrument', instrumentName);

    if (songError) {
      setErrorMessage(songError.message);
      return;
    }

    const { count: sessionCount, error: sessionError } =
      await supabase
        .from('practice_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('instrument', instrumentName);

    if (sessionError) {
      setErrorMessage(sessionError.message);
      return;
    }

    if ((songCount ?? 0) > 0 || (sessionCount ?? 0) > 0) {
      setErrorMessage(
        `${instrumentName} is already used by songs or practice sessions. Remove those records first.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${instrumentName}?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('user_instruments')
      .delete()
      .eq('user_id', user.id)
      .eq('instrument_name', instrumentName);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setInstruments(current =>
      current.filter(item => item !== instrumentName)
    );

    if (newInstrument === instrumentName) {
      setNewInstrument(
        instruments.find(item => item !== instrumentName) || ''
      );
    }

    if (practiceInstrument === instrumentName) {
      setPracticeInstrument(
        instruments.find(item => item !== instrumentName) || ''
      );
    }

    if (filter === instrumentName) {
      setFilter('All');
    }

    setErrorMessage('');
  }

  // Save practice session
  async function startPractice(e: React.FormEvent) {
    e.preventDefault();

    if (!user || !practiceInstrument) {
      setErrorMessage('Please choose an instrument first.');
      return;
    }

    setErrorMessage('');

    const practicedAt = new Date().toISOString();
    const durationMinutes = Number(practiceDuration);

    const { error } = await supabase
      .from('practice_sessions')
      .insert({
        user_id: user.id,
        instrument: practiceInstrument,
        duration_minutes: durationMinutes,
        practiced_at: practicedAt
      });

    if (error) {
      console.error('Failed to save practice session:', error);
      setErrorMessage(error.message);
      return;
    }

    setShowPractice(false);

    const newSession = {
      practiced_at: practicedAt,
      duration_minutes: durationMinutes
    };

    const isSelectedMonthCurrent =
      selectedMonth.getFullYear() === new Date().getFullYear() &&
      selectedMonth.getMonth() === new Date().getMonth();

    if (isSelectedMonthCurrent) {
      setPracticeSessions(current => [
        ...current,
        newSession
      ]);
    }

    setStreakSessions(current => [
      ...current,
      newSession
    ]);
  }

  // Add an exercise or technique
  async function addPracticeItem(e: React.FormEvent) {
    e.preventDefault();

    if (!user || !newPracticeItemTitle.trim()) return;

    setErrorMessage('');

    const instrumentToSave =
      selectedPracticeInstrument || instruments[0] || '';

    if (!instrumentToSave) {
      setErrorMessage('Please add an instrument first.');
      return;
    }

    const { data, error } = await supabase
      .from('practice_items')
      .insert({
        user_id: user.id,
        title: newPracticeItemTitle.trim(),
        item_type: 'technique',
        instrument: instrumentToSave,
        progress: 0,
        status: 'learning',
        completed_at: null
      })
      .select(`
        id,
        title,
        item_type,
        instrument,
        status,
        progress,
        created_at,
        completed_at
      `)
      .single();

    if (error) {
      console.error('Failed to add practice item:', error);
      setErrorMessage(error.message);
      return;
    }

    setPracticeItems(current => [
      data as PracticeItem,
      ...current
    ]);

    setNewPracticeItemTitle('');
    setShowAddPracticeItem(false);
  }

  // Update exercise or technique progress
  async function updatePracticeItemProgress(
    id: string,
    progress: number
  ) {
    if (!user) return;

    const item = practiceItems.find(
      existing => existing.id === id
    );

    if (!item) return;

    const completed = progress === 100;
    const now = new Date().toISOString();

    const completedAt = completed
      ? item.completed_at ?? now
      : null;

    const status = completed ? 'completed' : 'learning';

    setPracticeItems(current =>
      current.map(existing =>
        existing.id === id
          ? {
              ...existing,
              progress,
              status,
              completed_at: completedAt
            }
          : existing
      )
    );

    const { data, error } = await supabase
      .from('practice_items')
      .update({
        progress,
        status,
        completed_at: completedAt,
        updated_at: now
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select(`
        id,
        title,
        item_type,
        instrument,
        status,
        progress,
        created_at,
        completed_at
      `)
      .single();

    if (error) {
      console.error(
        'Failed to update practice item progress:',
        error
      );
      setErrorMessage(error.message);
      return;
    }

    setPracticeItems(current =>
      current.map(existing =>
        existing.id === id
          ? data as PracticeItem
          : existing
      )
    );
  }

  // Delete exercise or technique
  async function deletePracticeItem(id: string) {
    if (!user) return;

    const { error } = await supabase
      .from('practice_items')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setPracticeItems(current =>
      current.filter(item => item.id !== id)
    );
  }

  const streakStats = useMemo(
    () => getStreakStats(streakSessions),
    [streakSessions]
  );

  const monthlyPracticeMinutes = practiceSessions.reduce(
    (total, session) =>
      total + Number(session.duration_minutes || 0),
    0
  );

  const monthEnd = new Date(
    selectedMonth.getFullYear(),
    selectedMonth.getMonth() + 1,
    1
  );

  // Songs completed during the selected month
  const songsLearntThisMonth = monthlySongs.filter(song =>
    song.song_progress.some(progress =>
      progress.completed_at &&
      new Date(progress.completed_at) >= selectedMonth &&
      new Date(progress.completed_at) < monthEnd
    )
  ).length;

  // Songs that had not yet been completed by the end of that month
  const songsLearningThisMonth = monthlySongs.filter(song => {
    const progress = song.song_progress[0];

    return (
      !progress?.completed_at ||
      new Date(progress.completed_at) >= monthEnd
    );
  }).length;

  // Techniques completed during the selected month
  const techniquesLearntThisMonth = practiceItems.filter(item =>
    item.item_type === 'technique' &&
    item.completed_at &&
    new Date(item.completed_at) >= selectedMonth &&
    new Date(item.completed_at) < monthEnd
  ).length;

  // Techniques that had not yet been completed by the end of that month
  const techniquesLearningThisMonth = practiceItems.filter(item =>
    item.item_type === 'technique' &&
    new Date(item.created_at) < monthEnd &&
    (
      !item.completed_at ||
      new Date(item.completed_at) >= monthEnd
    )
  ).length;

  const monthLabel = selectedMonth.toLocaleDateString('en', {
    month: 'long',
    year: 'numeric'
  });

  function changeMonth(offset: number) {
    setSelectedMonth(current =>
      new Date(
        current.getFullYear(),
        current.getMonth() + offset,
        1
      )
    );
  }

  const isCurrentMonth =
    selectedMonth.getFullYear() === new Date().getFullYear() &&
    selectedMonth.getMonth() === new Date().getMonth();

  if (practiceStarted) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <div className="brand">
            <div className="brand-mark">
              <Music2 size={21} />
            </div>
            <span>Echoes</span>
          </div>

          <button
            className="icon-button"
            onClick={() => setPracticeStarted(false)}
          >
            <X size={20} />
          </button>
        </header>

        <main className="active-practice">
          <div className="practice-orb">
            <Music2 size={38} />
          </div>

          <p className="eyebrow">PRACTICE SESSION</p>
          <h1>Enjoy your practice!</h1>

          <p className="muted">
            {practiceInstrument} · Planned duration: {practiceDuration} minutes
          </p>

          <div className="practice-note">
            Your session screen is ready. Session recording and saving will be connected to Supabase next.
          </div>

          <button
            className="primary-button"
            onClick={() => setPracticeStarted(false)}
          >
            Finish session
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Music2 size={21} />
          </div>
          <span>Echoes</span>
        </div>

        <button
          className="icon-button notification-bell"
          onClick={() => {
            setUnreadCount(0);
            setShowNotifications(true);
          }}
          aria-label={`Open notifications${
            unreadCount > 0 ? `, ${unreadCount} unread` : ''
          }`}
        >
          <Bell size={21} />

          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </header>

      <main className="main-content">
        {showNotifications ? (
          <NotificationsPage
            onBack={() => setShowNotifications(false)}
          />
        ) : (
          <>
            {errorMessage && (
              <div className="auth-error">
                {errorMessage}
              </div>
            )}

            {activeTab === 'home' && (
              <HomePage
                streakStats={streakStats}
                practiceDates={streakSessions.map(session =>
                  localDateKey(new Date(session.practiced_at))
                )}
                monthLabel={monthLabel}
                monthlyPracticeMinutes={monthlyPracticeMinutes}
                songsLearntThisMonth={songsLearntThisMonth}
                songsLearningThisMonth={songsLearningThisMonth}
                techniquesLearntThisMonth={techniquesLearntThisMonth}
                techniquesLearningThisMonth={techniquesLearningThisMonth}
                isCurrentMonth={isCurrentMonth}
                onChangeMonth={changeMonth}
                onLogPractice={() => setShowPractice(true)}
                onNavigateToLibrary={navigateToLibrary}
              />
            )}

            {activeTab === 'library' && (
              <SongsPage
                songs={songs}
                songsLoading={songsLoading}
                instruments={instruments}
                search={search}
                filter={filter}
                practiceItems={practiceItems}
                activeLibraryTab={libraryTab}
                showFinishedSongs={showFinishedSongs}
                showFinishedTechniques={showFinishedTechniques}
                onLibraryTabChange={setLibraryTab}
                onFinishedSongsChange={setShowFinishedSongs}
                onFinishedTechniquesChange={setShowFinishedTechniques}
                onSearchChange={setSearch}
                onFilterChange={setFilter}
                onAddSong={() => setShowAddSong(true)}
                onUpdateProgress={updateProgress}
                onDeleteSong={deleteSong}
                onAddPracticeItem={() => setShowAddPracticeItem(true)}
                onUpdatePracticeItemProgress={updatePracticeItemProgress}
                onDeletePracticeItem={deletePracticeItem}
              />
            )}

            {activeTab === 'together' && (
              selectedFriend !== null ? (
                <FriendActivityPage
                  friend={selectedFriend}
                  onBack={() => setSelectedFriend(null)}
                />
              ) : showAddFriends ? (
                <AddFriendsPage
                  onBack={() => setShowAddFriends(false)}
                />
              ) : (
                <TogetherPage
                  onAddFriends={() => setShowAddFriends(true)}
                  onSelectFriend={friend => setSelectedFriend(friend)}
                />
              )
            )}

            {activeTab === 'profile' && (
              <ProfilePage
                name={profileName}
                email={user?.email}
                instruments={instruments}
                newInstrumentName={newInstrumentName}
                onInstrumentNameChange={setNewInstrumentName}
                onAddInstrument={addInstrument}
                onDeleteInstrument={deleteInstrument}
                onSignOut={signOut}
              />
            )}
          </>
        )}
      </main>

      <button
        className="floating-practice"
        onClick={() => setShowPractice(true)}
      >
        <Play size={18} fill="currentColor" />
        Practice
      </button>

      <nav className="bottom-nav">
        <NavItem
          icon={<Home />}
          label="Home"
          active={activeTab === 'home'}
          onClick={() => {
            setShowNotifications(false);
            setActiveTab('home');
          }}
        />

        <NavItem
          icon={<Music2 />}
          label="Library"
          active={activeTab === 'library'}
          onClick={() => {
            setShowNotifications(false);
            setActiveTab('library');
          }}
        />

        <NavItem
          icon={<Users />}
          label="Together"
          active={activeTab === 'together'}
          onClick={() => {
            setShowNotifications(false);
            setActiveTab('together');
          }}
        />

        <NavItem
          icon={<UserRound />}
          label="Profile"
          active={activeTab === 'profile'}
          onClick={() => {
            setShowNotifications(false);
            setActiveTab('profile');
          }}
        />
      </nav>

      {showPractice && (
        <Modal
          title="Log Practice"
          onClose={() => setShowPractice(false)}
        >
          <form onSubmit={startPractice}>
            <label>Choose instrument</label>

            <div className="choice-grid">
              {instruments.map(instrument => (
                <button
                  key={instrument}
                  type="button"
                  className={`choice-card ${
                    practiceInstrument === instrument ? 'chosen' : ''
                  }`}
                  onClick={() => setPracticeInstrument(instrument)}
                >
                  {instrument}
                </button>
              ))}
            </div>

            <label htmlFor="duration">
              Practice duration
            </label>

            <select
              id="duration"
              value={practiceDuration}
              onChange={e => setPracticeDuration(e.target.value)}
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">1 hour</option>
              <option value="90">1 hour 30 minutes</option>
              <option value="120">2 hours</option>
            </select>

            <button className="primary-button" type="submit">
              <Play size={17} fill="currentColor" />
              Save Practice
            </button>
          </form>
        </Modal>
      )}

      {showAddSong && (
        <Modal
          title="Add a song"
          onClose={() => setShowAddSong(false)}
        >
          <form onSubmit={addSong}>
            <label htmlFor="song-title">
              Song title
            </label>

            <input
              id="song-title"
              placeholder="e.g. Hotel California"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              required
            />

            <label htmlFor="song-artist">
              Artist
            </label>

            <input
              id="song-artist"
              placeholder="e.g. Eagles"
              value={newArtist}
              onChange={e => setNewArtist(e.target.value)}
            />

            <label htmlFor="song-instrument">
              Instrument
            </label>

            <select
              id="song-instrument"
              value={newInstrument}
              onChange={e => setNewInstrument(e.target.value)}
              required
            >
              {instruments.map(instrument => (
                <option key={instrument} value={instrument}>
                  {instrument}
                </option>
              ))}
            </select>

            <button className="primary-button" type="submit">
              <Plus size={18} />
              Add to library
            </button>
          </form>
        </Modal>
      )}

      {showAddPracticeItem && (
        <Modal
          title="Add technique"
          onClose={() => setShowAddPracticeItem(false)}
        >
          <form onSubmit={addPracticeItem}>
            <label htmlFor="practice-item-title">
              Name
            </label>

            <input
              id="practice-item-title"
              placeholder="e.g. Alternate picking"
              value={newPracticeItemTitle}
              onChange={e =>
                setNewPracticeItemTitle(e.target.value)
              }
              required
            />

            <label htmlFor="technique-instrument">
              Instrument
            </label>

            <select
              id="technique-instrument"
              value={selectedPracticeInstrument}
              onChange={e =>
                setSelectedPracticeInstrument(e.target.value)
              }
              required
            >
              {instruments.map(instrument => (
                <option key={instrument} value={instrument}>
                  {instrument}
                </option>
              ))}
            </select>

            <button className="primary-button" type="submit">
              <Plus size={18} />
              Add to library
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        Loading Echoes...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <MusicApp />;
}

export default App;