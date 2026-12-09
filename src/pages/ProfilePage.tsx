
import { Guitar, Music2, Plus, Trash2, LogOut } from 'lucide-react';
import type { Instrument } from '../types/music';

interface ProfilePageProps {
  email: string | undefined;
  instruments: Instrument[];
  newInstrumentName: string;
  onInstrumentNameChange: (value: string) => void;
  onAddInstrument: (e: React.FormEvent) => void;
  onDeleteInstrument: (name: string) => void;
  onSignOut: () => void;
}

export default function ProfilePage({
  email,
  instruments,
  newInstrumentName,
  onInstrumentNameChange,
  onAddInstrument,
  onDeleteInstrument,
  onSignOut
}: ProfilePageProps) {
  return (
    <>
      <section className="page-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>Profile</h1>
        <p className="muted">Your Echoes account.</p>
      </section>

      <div className="profile-card">
        <div className="profile-avatar">
          {email?.charAt(0).toUpperCase() || 'U'}
        </div>
        <strong>{email}</strong>
        <span className="muted small">Echoes member</span>
      </div>

      <section className="content-section">
        <h2>Your instruments</h2>
        <p className="muted small">
          Manage the instruments you want to learn and practice.
        </p>

        <div className="instrument-list">
          {instruments.map(instrument => (
            <div className="profile-option" key={instrument}>
              <div className="instrument-info">
                {instrument.toLowerCase() === 'guitar'
                  ? <Guitar size={21} />
                  : <Music2 size={21} />}
                <span>{instrument}</span>
              </div>

              <button
                type="button"
                className="instrument-delete-button"
                onClick={() => onDeleteInstrument(instrument)}
                aria-label={`Delete ${instrument}`}
                title={`Delete ${instrument}`}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>

        <form className="instrument-add-form" onSubmit={onAddInstrument}>
          <input
            type="text"
            placeholder="Enter instrument name"
            value={newInstrumentName}
            onChange={e => onInstrumentNameChange(e.target.value)}
            required
          />

          <button
            type="submit"
            className="add-button"
            disabled={!newInstrumentName.trim()}
          >
            <Plus size={18} />
            Add
          </button>
        </form>
      </section>

      <button className="logout-button" onClick={onSignOut}>
        <LogOut size={19} /> Sign out
      </button>
    </>
  );
}
