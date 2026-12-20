
import { useEffect, useRef, useState } from 'react';

import {
  Plus,
  Search,
  Music2,
  Trash2,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

import SongCard from '../components/songs/SongCard';

import type {
  Song,
  Instrument,
  PracticeItem
} from '../types/music';

type LibraryTab = 'songs' | 'techniques';

interface SongsPageProps {
  songs: Song[];
  songsLoading: boolean;
  instruments: Instrument[];
  search: string;
  filter: string;
  practiceItems: PracticeItem[];

  activeLibraryTab: LibraryTab;
  showFinishedSongs: boolean;
  showFinishedTechniques: boolean;

  onLibraryTabChange: (tab: LibraryTab) => void;
  onFinishedSongsChange: (show: boolean) => void;
  onFinishedTechniquesChange: (show: boolean) => void;

  onSearchChange: (value: string) => void;
  onFilterChange: (value: string) => void;
  onAddSong: () => void;
  onUpdateProgress: (id: string, progress: number) => void;
  onDeleteSong: (id: string) => void;
  onAddPracticeItem: () => void;
  onUpdatePracticeItemProgress: (id: string, progress: number) => void;
  onDeletePracticeItem: (id: string) => void;
}

export default function SongsPage(props: SongsPageProps) {
  const {
    songs,
    songsLoading,
    instruments,
    search,
    filter,
    practiceItems,

    activeLibraryTab,
    showFinishedSongs,
    showFinishedTechniques,

    onLibraryTabChange,
    onFinishedSongsChange,
    onFinishedTechniquesChange,

    onSearchChange,
    onFilterChange,
    onAddSong,
    onUpdateProgress,
    onDeleteSong,
    onAddPracticeItem,
    onUpdatePracticeItemProgress,
    onDeletePracticeItem
  } = props;

  // Refs for finished sections
  const finishedSongsRef = useRef<HTMLDivElement>(null);
  const finishedTechniquesRef = useRef<HTMLDivElement>(null);

  // Scroll to finished songs when opened through Home page navigation
  useEffect(() => {
    if (
      activeLibraryTab === 'songs' &&
      showFinishedSongs
    ) {
      const timeout = window.setTimeout(() => {
        finishedSongsRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 150);

      return () => window.clearTimeout(timeout);
    }
  }, [activeLibraryTab, showFinishedSongs]);

  // Scroll to finished techniques when opened through Home page navigation
  useEffect(() => {
    if (
      activeLibraryTab === 'techniques' &&
      showFinishedTechniques
    ) {
      const timeout = window.setTimeout(() => {
        finishedTechniquesRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 150);

      return () => window.clearTimeout(timeout);
    }
  }, [activeLibraryTab, showFinishedTechniques]);

  // Filter songs by search and instrument
  const filteredSongs = songs.filter(song => {
    const matchesSearch =
      `${song.title} ${song.artist}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || song.instrument === filter;

    return matchesSearch && matchesFilter;
  });

  // Separate learning and finished songs
  const learningSongs = filteredSongs.filter(
    song => song.progress < 100
  );

  const masteredSongs = filteredSongs.filter(
    song => song.progress >= 100
  );

  // Technique filters
  const [techniqueFilter, setTechniqueFilter] = useState('All');
  const [techniqueSearch, setTechniqueSearch] = useState('');

  const filteredPracticeItems = practiceItems.filter(item => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(techniqueSearch.toLowerCase());

    const matchesFilter =
      techniqueFilter === 'All' ||
      item.instrument === techniqueFilter;

    return matchesSearch && matchesFilter;
  });

  // Separate learning and finished techniques
  const learningTechniques = filteredPracticeItems.filter(
    item => item.progress < 100
  );

  const finishedTechniques = filteredPracticeItems.filter(
    item => item.progress >= 100
  );

  // Confirm technique deletion
  const handleDeletePracticeItem = (item: PracticeItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (confirmed) {
      onDeletePracticeItem(item.id);
    }
  };

  // Reusable song card
  const renderSongCard = (song: Song) => (
    <div className="song-card" key={song.id}>
      <div className="song-card-main">
        <SongCard song={song} />

        <button
          type="button"
          className="song-delete-button"
          onClick={() => onDeleteSong(song.id)}
          aria-label={`Delete ${song.title}`}
        >
          <Trash2 size={17} />
        </button>
      </div>

      <div className="song-progress-control">
        <div className="song-progress-heading">
          <span>Progress</span>
          <strong>{song.progress}%</strong>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={song.progress}
          onChange={e =>
            onUpdateProgress(song.id, Number(e.target.value))
          }
        />
      </div>
    </div>
  );

  // Reusable technique card
  const renderTechniqueCard = (item: PracticeItem) => (
    <div className="song-card" key={item.id}>
      <div className="song-card-main">
        <div className="song-item">
          <div className="song-art">
            <Music2 size={24} />
          </div>

          <div className="song-info">
            <strong>{item.title}</strong>
            <span>{item.instrument || 'No instrument'}</span>
          </div>
        </div>

        <button
          type="button"
          className="song-delete-button"
          onClick={() => handleDeletePracticeItem(item)}
          aria-label={`Delete ${item.title}`}
        >
          <Trash2 size={17} />
        </button>
      </div>

      <div className="song-progress-control">
        <div className="song-progress-heading">
          <span>Progress</span>
          <strong>{item.progress}%</strong>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={item.progress}
          onChange={e =>
            onUpdatePracticeItemProgress(
              item.id,
              Number(e.target.value)
            )
          }
        />
      </div>
    </div>
  );

  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">YOUR MUSIC COLLECTION</p>

        <div className="heading-row">
          <h1>Library</h1>
        </div>

        <p className="muted">
          Track the songs and techniques you're learning.
        </p>
      </section>

      {/* Library tabs */}
      <div className="library-tabs">
        <button
          className={activeLibraryTab === 'songs' ? 'active' : ''}
          onClick={() => onLibraryTabChange('songs')}
        >
          Songs
        </button>

        <button
          className={activeLibraryTab === 'techniques' ? 'active' : ''}
          onClick={() => onLibraryTabChange('techniques')}
        >
          Techniques
        </button>
      </div>

      {/* Songs tab */}
      {activeLibraryTab === 'songs' && (
        <section className="library-section">
          <div className="section-header">
            <h2>Your Songs</h2>

            <button className="add-button" onClick={onAddSong}>
              <Plus size={17} /> Add song
            </button>
          </div>

          <div className="search-box">
            <Search size={19} />
            <input
              placeholder="Search songs or artists"
              value={search}
              onChange={e => onSearchChange(e.target.value)}
            />
          </div>

          <div className="filter-row">
            {['All', ...instruments].map(item => (
              <button
                key={item}
                className={`filter-chip ${
                  filter === item ? 'selected' : ''
                }`}
                onClick={() => onFilterChange(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Learning songs */}
          <div className="song-list full-list">
            {songsLoading ? (
              <div className="empty-state">
                <span>Loading your songs...</span>
              </div>
            ) : (
              <>
                {learningSongs.map(renderSongCard)}

                {learningSongs.length === 0 && (
                  <div className="empty-state">
                    <Music2 size={30} />
                    <strong>No songs being learned</strong>
                    <span>
                      Add a song to start tracking your progress.
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Finished songs */}
          {!songsLoading && masteredSongs.length > 0 && (
            <>
              <button
                type="button"
                className="finished-songs-toggle"
                onClick={() =>
                  onFinishedSongsChange(!showFinishedSongs)
                }
                aria-expanded={showFinishedSongs}
              >
                <CheckCircle2 size={15} />

                {showFinishedSongs
                  ? 'Hide finished songs'
                  : `Show finished songs (${masteredSongs.length})`}

                <ChevronRight
                  size={16}
                  className={
                    showFinishedSongs
                      ? 'finished-songs-chevron-open'
                      : ''
                  }
                />
              </button>

              {showFinishedSongs && (
                <div
                  className="finished-songs-section"
                  ref={finishedSongsRef}
                >
                  <div className="finished-songs-heading">
                    <h3>Finished songs</h3>
                    <span>{masteredSongs.length}</span>
                  </div>

                  <div className="song-list full-list">
                    {masteredSongs.map(renderSongCard)}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Techniques tab */}
      {activeLibraryTab === 'techniques' && (
        <section className="library-section">
          <div className="section-header">
            <h2>Your Techniques</h2>

            <button className="add-button" onClick={onAddPracticeItem}>
              <Plus size={17} /> Add technique
            </button>
          </div>

          <div className="search-box">
            <Search size={19} />
            <input
              placeholder="Search techniques"
              value={techniqueSearch}
              onChange={e => setTechniqueSearch(e.target.value)}
            />
          </div>

          <div className="filter-row">
            {['All', ...instruments].map(item => (
              <button
                key={item}
                className={`filter-chip ${
                  techniqueFilter === item ? 'selected' : ''
                }`}
                onClick={() => setTechniqueFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Learning techniques */}
          <div className="song-list full-list">
            {learningTechniques.map(renderTechniqueCard)}

            {learningTechniques.length === 0 && (
              <div className="empty-state">
                <Music2 size={30} />
                <strong>No techniques being learned</strong>
                <span>
                  Add a technique to start tracking your progress.
                </span>
              </div>
            )}
          </div>

          {/* Finished techniques */}
          {finishedTechniques.length > 0 && (
            <>
              <button
                type="button"
                className="finished-songs-toggle"
                onClick={() =>
                  onFinishedTechniquesChange(!showFinishedTechniques)
                }
                aria-expanded={showFinishedTechniques}
              >
                <CheckCircle2 size={15} />

                {showFinishedTechniques
                  ? 'Hide finished techniques'
                  : `Show finished techniques (${finishedTechniques.length})`}

                <ChevronRight
                  size={16}
                  className={
                    showFinishedTechniques
                      ? 'finished-songs-chevron-open'
                      : ''
                  }
                />
              </button>

              {showFinishedTechniques && (
                <div
                  className="finished-songs-section"
                  ref={finishedTechniquesRef}
                >
                  <div className="finished-songs-heading">
                    <h3>Finished techniques</h3>
                    <span>{finishedTechniques.length}</span>
                  </div>

                  <div className="song-list full-list">
                    {finishedTechniques.map(renderTechniqueCard)}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </>
  );
}
