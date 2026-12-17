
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
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle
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

  const [showPasswordForm, setShowPasswordForm] = useState(false);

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
      setPasswordError('Your new password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError('Your new password must be different from your current password.');
      return;
    }

    setPasswordLoading(true);

    try {
      // Verify the current password.
      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email,
          password: currentPassword
        });

      if (verifyError) {
        throw new Error('Your current password is incorrect.');
      }

      // Update the password.
      const { error: updateError } =
        await supabase.auth.updateUser({
          password: newPassword
        });

      if (updateError) {
        throw updateError;
      }

      setPasswordMessage('Your password has been updated successfully.');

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

  const togglePasswordForm = () => {
    if (showPasswordForm) {
      resetPasswordForm();
    }

    setShowPasswordForm(!showPasswordForm);
  };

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

        {/* Security and password management */}
        <section className="content-section profile-security-section">

          <h2>Security</h2>
          <p className="muted small">
            Manage your Echoes account security.
          </p>

          <button
            type="button"
            className="profile-option profile-security-toggle"
            onClick={togglePasswordForm}
            aria-expanded={showPasswordForm}
          >
            <div className="instrument-info">
              <LockKeyhole size={21} />
              <div>
                <strong>Change password</strong>
                <span className="muted small">
                  Update your account password.
                </span>
              </div>
            </div>

            {showPasswordForm
              ? <ChevronUp size={19} />
              : <ChevronDown size={19} />}
          </button>

          {showPasswordForm && (
            <form
              className="change-password-form"
              onSubmit={handleChangePassword}
            >

              {/* Current password */}
              <div className="password-field">
                <label htmlFor="current-password">
                  Current password
                </label>

                <div className="password-input-wrapper">
                  <input
                    id="current-password"
                    type={showCurrentPassword ? 'text' : 'password'}
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div className="password-field">
                <label htmlFor="new-password">
                  New password
                </label>

                <div className="password-input-wrapper">
                  <input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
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
                <label htmlFor="confirm-password">
                  Confirm new password
                </label>

                <div className="password-input-wrapper">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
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
                  onClick={togglePasswordForm}
                  disabled={passwordLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-button"
                  disabled={passwordLoading}
                >
                  {passwordLoading ? 'Updating...' : 'Update password'}
                </button>
              </div>

            </form>
          )}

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
