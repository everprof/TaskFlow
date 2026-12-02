import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Check,
  CheckCheck,
  Trash2,
  LoaderCircle,
  CheckCircle2,
  BellRing,
  Menu,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../../services/notificationService";

function formatNotificationDate(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function Topbar({
  title = "Dashboard",
  subtitle = "Here is what is happening with your tasks today.",
  onMenuClick,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationError, setNotificationError] = useState("");

  const userName = user?.name || "My Account";
  const userEmail = user?.email || "";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // Retrieve notifications from Laravel.
  const loadNotifications = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setNotificationsLoading(true);
      }

      setNotificationError("");

      const response = await getNotifications();

      setNotifications(response.notifications || []);
      setUnreadCount(response.unread_count || 0);
    } catch (error) {
      console.error("Unable to load notifications:", error);
      setNotificationError("Unable to load notifications.");
    } finally {
      if (!silent) {
        setNotificationsLoading(false);
      }
    }
  }, []);

  // Load notifications and check for updates every 15 seconds.
  useEffect(() => {
    loadNotifications();

    const intervalId = setInterval(() => {
      loadNotifications(true);
    }, 15000);

    return () => clearInterval(intervalId);
  }, [loadNotifications]);

  const handleNotificationsToggle = () => {
    const willOpen = !notificationsOpen;

    setNotificationsOpen(willOpen);
    setProfileOpen(false);

    if (willOpen) {
      loadNotifications();
    }
  };

  const handleMarkAsRead = async (notification) => {
    if (notification.read_at) return;

    try {
      await markNotificationAsRead(notification.id);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, read_at: new Date().toISOString() }
            : item,
        ),
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
      setNotificationError("Unable to update notification.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      const readTime = new Date().toISOString();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          read_at: item.read_at || readTime,
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
      setNotificationError("Unable to update notifications.");
    }
  };

  const handleDeleteNotification = async (notification) => {
    try {
      await deleteNotification(notification.id);

      setNotifications((current) =>
        current.filter((item) => item.id !== notification.id),
      );

      if (!notification.read_at) {
        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (error) {
      console.error("Unable to delete notification:", error);
      setNotificationError("Unable to delete notification.");
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  const closeDropdowns = () => {
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  useEffect(() => {
    if (!profileOpen && !notificationsOpen) return;

    const handleOutsideClick = (event) => {
      if (!notificationRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }

      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeDropdowns();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen, notificationsOpen]);

  return (
    <header className="relative z-30 flex min-h-[88px] w-full items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--header-background)] px-4 py-4 transition-colors duration-200 sm:gap-5 sm:px-6 lg:px-8">
      {/* Page Heading and Mobile Menu */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] md:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate font-heading text-lg font-bold text-[color:var(--text-primary)] sm:text-xl">
            {title}
          </h2>

          <p className="mt-1 hidden max-w-xl truncate text-sm text-[color:var(--text-secondary)] sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4 lg:gap-5">
        {/* Search */}
        <div className="relative hidden w-64 lg:block">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--text-muted)]"
          />

          <input
            type="search"
            placeholder="Search anything..."
            aria-label="Search tasks"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-background)] py-2.5 pl-10 pr-4 text-sm text-[color:var(--text-primary)] outline-none transition placeholder:text-[color:var(--text-muted)] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
          />
        </div>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={handleNotificationsToggle}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={notificationsOpen}
            title="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[color:var(--text-primary)]"
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--header-background)] bg-indigo-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-[380px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl shadow-black/20">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-4">
                <div>
                  <h3 className="text-sm font-bold text-[color:var(--text-primary)]">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-[color:var(--text-secondary)]">
                    {unreadCount} unread notification
                    {unreadCount !== 1 ? "s" : ""}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-indigo-500 transition hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CheckCheck size={15} />
                  Mark all read
                </button>
              </div>

              <div className="max-h-[420px] overflow-y-auto">
                {notificationsLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <LoaderCircle
                      size={25}
                      className="animate-spin text-indigo-500"
                    />

                    <p className="mt-3 text-xs text-[color:var(--text-secondary)]">
                      Loading notifications...
                    </p>
                  </div>
                ) : notificationError ? (
                  <div className="px-5 py-10 text-center">
                    <p className="text-sm text-red-500">{notificationError}</p>

                    <button
                      type="button"
                      onClick={() => loadNotifications()}
                      className="mt-3 text-xs font-medium text-indigo-500 hover:text-indigo-400"
                    >
                      Try again
                    </button>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-hover)]">
                      <BellRing
                        size={22}
                        className="text-[color:var(--text-muted)]"
                      />
                    </div>

                    <h4 className="mt-4 text-sm font-semibold text-[color:var(--text-primary)]">
                      You're all caught up!
                    </h4>

                    <p className="mt-1 max-w-[230px] text-xs leading-5 text-[color:var(--text-secondary)]">
                      You don't have any notifications right now.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`group flex gap-3 border-b border-[var(--border)] px-4 py-4 transition ${
                        notification.read_at
                          ? "bg-transparent"
                          : "bg-indigo-500/[0.06]"
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                        <CheckCircle2 size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[color:var(--text-primary)]">
                            {notification.data?.title || "Notification"}
                          </p>

                          {!notification.read_at && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-5 text-[color:var(--text-secondary)]">
                          {notification.data?.message || ""}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-[color:var(--text-muted)]">
                            {formatNotificationDate(notification.created_at)}
                          </span>

                          <div className="flex items-center gap-1">
                            {!notification.read_at && (
                              <button
                                type="button"
                                onClick={() => handleMarkAsRead(notification)}
                                title="Mark as read"
                                aria-label="Mark notification as read"
                                className="rounded-md p-1.5 text-[color:var(--text-muted)] transition hover:bg-indigo-500/10 hover:text-indigo-500"
                              >
                                <Check size={15} />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteNotification(notification)
                              }
                              title="Delete notification"
                              aria-label="Delete notification"
                              className="rounded-md p-1.5 text-[color:var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-[var(--border)] px-4 py-3">
                <p className="text-center text-[11px] text-[color:var(--text-muted)]">
                  You're viewing your latest notifications.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden h-9 w-px bg-[var(--border)] sm:block" />

        {/* User Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((current) => !current);
              setNotificationsOpen(false);
            }}
            aria-label="Open account menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 text-left transition hover:bg-[var(--surface-hover)] sm:gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 font-heading text-sm font-bold text-indigo-500">
              {initials || "U"}
            </div>

            <div className="hidden max-w-[150px] sm:block">
              <p className="truncate text-sm font-semibold text-[color:var(--text-primary)]">
                {userName}
              </p>

              <p className="mt-0.5 truncate text-xs text-[color:var(--text-muted)]">
                {userEmail}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-[color:var(--text-muted)] transition sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl shadow-black/20">
              <div className="border-b border-[var(--border)] px-4 py-4">
                <p className="truncate text-sm font-semibold text-[color:var(--text-primary)]">
                  {userName}
                </p>

                <p className="mt-1 truncate text-xs text-[color:var(--text-secondary)]">
                  {userEmail}
                </p>
              </div>

              <div className="p-2">
                <button
                  type="button"
                  onClick={() => {
                    closeDropdowns();
                    navigate("/settings");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[color:var(--text-primary)]"
                >
                  <UserRound size={17} />
                  My Account
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeDropdowns();
                    navigate("/settings");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[color:var(--text-primary)]"
                >
                  <Settings size={17} />
                  Settings
                </button>
              </div>

              <div className="border-t border-[var(--border)] p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut size={17} />
                  {loggingOut ? "Signing out..." : "Logout"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
