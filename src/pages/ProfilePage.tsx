
import {
  Guitar,
  Music2,
  Plus,
  Trash2,
  LogOut
} from 'lucide-react';

import type { Instrument } from '../types/music';

interface ProfilePageProps {
  name: string;
  email: string | undefined;
  instruments: Instrument[];
  newInstrumentName: string;
  onInstrumentNameChange: (value: string) => void;
  onAddInstrument: (e: React.FormEvent) => void;
  onDeleteInstrument: (name: string) => void;
  onSignOut: () => void;
}

export default function ProfilePage({
  name,
  email,
  instruments,
  newInstrumentName,
  onInstrumentNameChange,
  onAddInstrument,
  onDeleteInstrument,
  onSignOut
}: ProfilePageProps) {
  return (
    <div className="profile-page">

      <div className="profile-scroll-content">

        <section className="page-heading">
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>Profile</h1>
          <p className="muted">Your Echoes account.</p>
        </section>

        {/* Profile identity */}
        <section className="profile-card">
          <div className="profile-initial">
            {name?.trim().charAt(0).toUpperCase() || 'U'}
          </div>

          <strong>{name?.trim() || 'Echoes Member'}</strong>
          <span className="profile-email">{email}</span>

          <div className="profile-member-label">
            <span className="profile-member-dot" />
            Echoes Member
          </div>
        </section>

        {/* Instrument management */}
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

          <form
            className="instrument-add-form"
            onSubmit={onAddInstrument}
          >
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
            >
              <Plus size={18} />
              Add Instrument
            </button>
          </form>
        </section>

      </div>

      {/* Fixed sign-out area */}
      <div className="profile-bottom-action">
        <button
          type="button"
          className="logout-button"
          onClick={onSignOut}
        >
          <LogOut size={19} />
          Sign out
        </button>
      </div>

    </div>
  );
}
