
import { useState, type FormEvent } from 'react';

import {
  Guitar,
  Music2,
  Plus,
  Trash2,
  LogOut,
  LockKeyhole,
  Eye,
  EyeOff,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Settings,
  ArrowLeft
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import type { Instrument } from '../types/music';

interface ProfilePageProps {
  name: string;
  email: string | undefined;
  instruments: Instrument[];
  newInstrumentName: string;
  onInstrumentNameChange: (value: string) => void;
  onAddInstrument: (e: FormEvent) => void;
  onDeleteInstrument: (name: string) => void;
  onSignOut: () => void;
}

type SettingsView = 'main' | 'instruments' | 'password';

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

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<SettingsView>('main');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const resetPasswordForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    setPasswordMessage('');
    setPasswordError('');

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();

    setPasswordMessage('');
    setPasswordError('');

    if (!email) {
      setPasswordError('Unable to identify your account email.');
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        'Your new password must contain at least 8 characters.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        'New password and confirmation do not match.'
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        'Your new password must be different from your current password.'
      );
      return;
    }

    setPasswordLoading(true);

    try {
      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email,
          password: currentPassword
        });

      if (verifyError) {
        throw new Error('Your current password is incorrect.');
      }

      const { error: updateError } =
        await supabase.auth.updateUser({
          password: newPassword
        });

      if (updateError) {
        throw updateError;
      }

      setPasswordMessage(
        'Your password has been updated successfully.'
      );

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : 'Unable to update your password. Please try again.'
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const openSettings = () => {
    setSettingsOpen(true);
    setSettingsView('main');
  };

  const closeSettings = () => {
    setSettingsOpen(false);
    setSettingsView('main');
    resetPasswordForm();
  };

  const goBackToSettings = () => {
    resetPasswordForm();
    setSettingsView('main');
  };

  const openPasswordPage = () => {
    resetPasswordForm();
    setSettingsView('password');
  };

  return (
    <div className="profile-page">

      <div className="profile-scroll-content">

        {!settingsOpen ? (
          <>
            {/* Profile heading */}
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

            {/* Settings entry */}
            <section className="content-section profile-settings-entry">
              <button
                type="button"
                className="profile-settings-button"
                onClick={openSettings}
              >
                <div className="profile-settings-icon">
                  <Settings size={21} />
                </div>

                <div className="profile-settings-info">
                  <strong>Settings</strong>
                  <span>
                    Manage your instruments and account settings
                  </span>
                </div>

                <ChevronRight size={20} />
              </button>
            </section>
          </>
        ) : (
          <>
            {/* Settings heading */}
            <section className="page-heading settings-page-heading">
              <button
                type="button"
                className="settings-back-button"
                onClick={
                  settingsView === 'main'
                    ? closeSettings
                    : goBackToSettings
                }
              >
                <ArrowLeft size={19} />
                <span>
                  {settingsView === 'main' ? 'Profile' : 'Settings'}
                </span>
              </button>

              <p className="eyebrow">YOUR ACCOUNT</p>

              <h1>
                {settingsView === 'main' && 'Settings'}
                {settingsView === 'instruments' && 'Instruments'}
                {settingsView === 'password' && 'Change Password'}
              </h1>

              <p className="muted">
                {settingsView === 'main' &&
                  'Manage your Echoes account settings.'}

                {settingsView === 'instruments' &&
                  'Manage the instruments you want to learn and practice.'}

                {settingsView === 'password' &&
                  'Update your account password.'}
              </p>
            </section>

            {/* Main settings menu */}
            {settingsView === 'main' && (
              <section className="content-section settings-menu">

                <button
                  type="button"
                  className="settings-menu-item"
                  onClick={() => setSettingsView('instruments')}
                >
                  <div className="settings-menu-icon">
                    <Music2 size={21} />
                  </div>

                  <div className="settings-menu-info">
                    <strong>Instruments</strong>
                    <span>
                      Add or remove your instruments
                    </span>
                  </div>

                  <ChevronRight size={19} />
                </button>

                <button
                  type="button"
                  className="settings-menu-item"
                  onClick={openPasswordPage}
                >
                  <div className="settings-menu-icon">
                    <LockKeyhole size={21} />
                  </div>

                  <div className="settings-menu-info">
                    <strong>Change Password</strong>
                    <span>
                      Update your account password
                    </span>
                  </div>

                  <ChevronRight size={19} />
                </button>

              </section>
            )}

            {/* Instruments */}
            {settingsView === 'instruments' && (
              <section className="content-section">

                <div className="instrument-list">
                  {instruments.length > 0 ? (
                    instruments.map(instrument => (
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
                    ))
                  ) : (
                    <div className="empty-state">
                      <Music2 size={30} />
                      <strong>No instruments added</strong>
                      <span>
                        Add an instrument to start tracking your practice.
                      </span>
                    </div>
                  )}
                </div>

                <form
                  className="instrument-add-form"
                  onSubmit={onAddInstrument}
                >
                  <input
                    type="text"
                    placeholder="Enter instrument name"
                    value={newInstrumentName}
                    onChange={e =>
                      onInstrumentNameChange(e.target.value)
                    }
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
            )}

            {/* Change Password */}
            {settingsView === 'password' && (
              <section className="content-section profile-security-section">

                <form
                  className="change-password-form"
                  onSubmit={handleChangePassword}
                >

                  {/* Current password */}
                  <div className="password-field">
                    <div className="password-input-wrapper">
                      <input
                        id="current-password"
                        type={
                          showCurrentPassword ? 'text' : 'password'
                        }
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={e =>
                          setCurrentPassword(e.target.value)
                        }
                        autoComplete="current-password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        aria-label={
                          showCurrentPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        {showCurrentPassword
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* New password */}
                  <div className="password-field">
                    <div className="password-input-wrapper">
                      <input
                        id="new-password"
                        type={
                          showNewPassword ? 'text' : 'password'
                        }
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={e =>
                          setNewPassword(e.target.value)
                        }
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowNewPassword(!showNewPassword)
                        }
                        aria-label={
                          showNewPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        {showNewPassword
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </div>

                    <span className="muted small">
                      Use at least 8 characters.
                    </span>
                  </div>

                  {/* Confirm password */}
                  <div className="password-field">
                    <div className="password-input-wrapper">
                      <input
                        id="confirm-password"
                        type={
                          showConfirmPassword ? 'text' : 'password'
                        }
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={e =>
                          setConfirmPassword(e.target.value)
                        }
                        autoComplete="new-password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        {showConfirmPassword
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Error message */}
                  {passwordError && (
                    <div className="password-feedback password-error">
                      <AlertCircle size={17} />
                      <span>{passwordError}</span>
                    </div>
                  )}

                  {/* Success message */}
                  {passwordMessage && (
                    <div className="password-feedback password-success">
                      <CheckCircle2 size={17} />
                      <span>{passwordMessage}</span>
                    </div>
                  )}

                  <div className="password-form-actions">
                    <button
                      type="button"
                      className="password-cancel-button"
                      onClick={goBackToSettings}
                      disabled={passwordLoading}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="add-button"
                      disabled={passwordLoading}
                    >
                      {passwordLoading
                        ? 'Updating...'
                        : 'Update password'}
                    </button>
                  </div>

                </form>
              </section>
            )}

          </>
        )}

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
