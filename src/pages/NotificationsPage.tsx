
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ThumbsUp,
  Check
} from 'lucide-react';

import { supabase } from '../lib/supabase';

interface NotificationsPageProps {
  onBack: () => void;
}

interface Notification {
  id: string;
  actor_id: string;
  actor_name: string;
  type: string;
  created_at: string;
  read_at: string | null;
}

export default function NotificationsPage({
  onBack
}: NotificationsPageProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadNotifications = async () => {
      setLoading(true);
      setError(false);

      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser();

      if (cancelled) return;

      if (authError || !user) {
        setError(true);
        setLoading(false);
        return;
      }

      const { data, error: loadError } = await supabase
        .from('notifications')
        .select('id, actor_id, actor_name, type, created_at, read_at')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false });

      if (cancelled) return;

      if (loadError) {
        console.error('Failed to load notifications:', loadError);
        setError(true);
        setLoading(false);
        return;
      }

      const notificationList = (data || []) as Notification[];

      setNotifications(notificationList);

      // Mark unread notifications as read.
      const unreadIds = notificationList
        .filter(notification => !notification.read_at)
        .map(notification => notification.id);

      if (unreadIds.length > 0) {
        const readAt = new Date().toISOString();

        const { error: updateError } = await supabase
          .from('notifications')
          .update({ read_at: readAt })
          .in('id', unreadIds);

        if (updateError) {
          console.error('Failed to mark notifications as read:', updateError);
        } else if (!cancelled) {
          setNotifications(current =>
            current.map(notification =>
              unreadIds.includes(notification.id)
                ? { ...notification, read_at: readAt }
                : notification
            )
          );
        }
      }

      if (!cancelled) {
        setLoading(false);
      }
    };

    loadNotifications();

    return () => {
      cancelled = true;
    };
  }, []);

  const formatNotificationDate = (date: string) => {
    const notificationDate = new Date(date);
    const now = new Date();

    const difference = now.getTime() - notificationDate.getTime();
    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;

    return notificationDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: notificationDate.getFullYear() !== now.getFullYear()
        ? 'numeric'
        : undefined
    });
  };

  return (
    <section className="notifications-page">
      <button
        className="notifications-back-button"
        onClick={onBack}
        aria-label="Go back"
      >
        <ArrowLeft size={19} />
        <span>Back</span>
      </button>

      <div className="notifications-heading">
        <h1>Notifications</h1>
        <p>Your latest activity on Echoes.</p>
      </div>

      {loading ? (
        <div className="together-loading">
          <div className="together-loader" />
          <p>Loading notifications...</p>
        </div>
      ) : error ? (
        <div className="notifications-empty-state">
          <div className="notifications-empty-icon">
            <Bell size={28} />
          </div>
          <h3>Unable to load notifications</h3>
          <p>Please try again later.</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="notifications-empty-state">
          <div className="notifications-empty-icon">
            <Bell size={28} />
          </div>

          <h3>You're all caught up!</h3>

          <p>
            When someone gives you kudos for your practice,
            you'll see it here.
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(notification => (
            <div
              className={`notification-item ${
                notification.read_at ? 'is-read' : 'is-unread'
              }`}
              key={notification.id}
            >
              <div className="notification-icon">
                <ThumbsUp size={20} />
              </div>

              <div className="notification-details">
                <p>
                  <strong>{notification.actor_name}</strong>
                  {' gave you kudos for your practice!'}
                </p>

                <span>
                  {formatNotificationDate(notification.created_at)}
                </span>
              </div>

              {notification.read_at && (
                <Check
                  className="notification-read-check"
                  size={16}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
