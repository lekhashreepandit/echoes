export type Tab = 'home' | 'library' | 'collaborate' | 'profile';
export type Instrument = string;

export interface Song {
  id: string;
  title: string;
  artist: string;
  instrument: Instrument;
  progress: number;
  status: string;
}

export interface PracticeSession {
  practiced_at: string;
  duration_minutes: number;
}

export interface PracticeItem {
  id: string;
  title: string;
  item_type: 'exercise' | 'technique';
  status: 'learning' | 'completed';
  progress: number;
  created_at: string;
  completed_at: string | null;
}

export interface MonthlySong {
  id: string;
  created_at: string;
  song_progress: {
    status: string;
    completed_at: string | null;
  }[];
}


export interface StreakDay {
  key: string;
  label: string;
  practiced: boolean;
  isToday: boolean;
}

export interface StreakStats {
  currentStreak: number;
  bestStreak: number;
  week: StreakDay[];
}

export interface PracticeItem {
  id: string;
  title: string;
  item_type: 'exercise' | 'technique';
  instrument: Instrument;
  status: 'learning' | 'completed';
  progress: number;
  created_at: string;
  completed_at: string | null;
}