
import { Music2 } from 'lucide-react';
import type { Song } from '../../types/music';

export default function SongCard({ song }: { song: Song }) {
  return (
    <div className="song-item">
      <div className="song-art">
        <Music2 size={24} />
      </div>

      <div className="song-info">
        <strong>{song.title}</strong>
        <span>{song.artist} · {song.instrument}</span>

      </div>

    </div>
  );
}
