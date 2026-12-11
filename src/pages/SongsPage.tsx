
import { useState } from 'react';
import {
  Plus,
  Search,
  Music2,
  Trash2,
} from 'lucide-react';

import SongCard from '../components/songs/SongCard';
import type {
  Song,
  Instrument,
  PracticeItem
} from '../types/music';

interface SongsPageProps {
  songs: Song[];
  songsLoading: boolean;
  instruments: Instrument[];
  search: string;
  filter: string;
  practiceItems: PracticeItem[];
  onSearchChange: (value: string) => void;
  onFilterChange: (value: string) => void;
  onAddSong: () => void;
  onUpdateProgress: (id: string, progress: number) => void;
  onDeleteSong: (id: string) => void;
  onAddPracticeItem: () => void;
  onUpdatePracticeItemProgress: (id: string, progress: number) => void;
  onDeletePracticeItem: (id: string) => void;
}

type LibraryTab = 'songs' | 'techniques';

export default function SongsPage(props: SongsPageProps) {
  const {
    songs,
    songsLoading,
    instruments,
    search,
    filter,
    practiceItems,
    onSearchChange,
    onFilterChange,
    onAddSong,
    onUpdateProgress,
    onDeleteSong,
    onAddPracticeItem,
    onUpdatePracticeItemProgress,
    onDeletePracticeItem
  } = props;

  const [activeLibraryTab, setActiveLibraryTab] =
    useState<LibraryTab>('songs');

  const filteredSongs = songs.filter(song => {
    const matchesSearch =
      `${song.title} ${song.artist}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || song.instrument === filter;

    return matchesSearch && matchesFilter;
  });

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

  const handleDeletePracticeItem = (item: PracticeItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (confirmed) {
      onDeletePracticeItem(item.id);
    }
  };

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
          onClick={() => setActiveLibraryTab('songs')}
        >
          Songs
        </button>

        <button
          className={activeLibraryTab === 'techniques' ? 'active' : ''}
          onClick={() => setActiveLibraryTab('techniques')}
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
                className={`filter-chip ${filter === item ? 'selected' : ''}`}
                onClick={() => onFilterChange(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="song-list full-list">
            {songsLoading ? (
              <div className="empty-state">
                <span>Loading your songs...</span>
              </div>
            ) : (
              <>
                {filteredSongs.map(song => (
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
                ))}

                {filteredSongs.length === 0 && (
                  <div className="empty-state">
                    <Music2 size={30} />
                    <strong>No songs found</strong>
                    <span>
                      Try another search or add a new song.
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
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

          <div className="song-list full-list">
            {filteredPracticeItems.map(item => (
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
            ))}

            {filteredPracticeItems.length === 0 && (
              <div className="empty-state">
                <Music2 size={30} />
                <strong>No techniques found</strong>
                <span>
                  Try another search or add a new technique.
                </span>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
