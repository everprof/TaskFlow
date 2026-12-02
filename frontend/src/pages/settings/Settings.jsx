import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Save,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Monitor,
  BellRing,
  Check,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { updateProfile } from "../../services/profileService";
import { updatePassword } from "../../services/passwordService";
import { useTheme } from "../../context/ThemeContext";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../../services/notificationService";

function Settings() {
  const { user, refreshUser, isEmailVerified } = useAuth();
  const { showToast } = useToast();
  const { theme, setTheme } = useTheme();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  const [passwordErrors, setPasswordErrors] = useState({});
  const [changingPassword, setChangingPassword] = useState(false);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [notificationPreferences, setNotificationPreferences] = useState({
    email_notifications: true,
    deadline_reminders: true,
    upcoming_task_alerts: true,
    task_completion_notifications: false,
  });

  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [savingNotification, setSavingNotification] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  useEffect(() => {
    const loadNotificationPreferences = async () => {
      try {
        setNotificationsLoading(true);

        const response = await getNotificationPreferences();

        setNotificationPreferences(response.preferences);
      } catch (error) {
        console.error("Unable to load notification preferences:", error);

        showToast("Unable to load notification preferences.");
      } finally {
        setNotificationsLoading(false);
      }
    };

    loadNotificationPreferences();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
      general: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrors({});

    if (!formData.name.trim() || !formData.email.trim()) {
      setErrors({
        general: "Name and email address are required.",
      });
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
      });

      await refreshUser();

      showToast(response.message || "Profile updated successfully.");
    } catch (error) {
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors || {};

        setErrors({
          name: validationErrors.name?.[0] || "",
          email: validationErrors.email?.[0] || "",
          general: error.response.data.message || "",
        });
      } else {
        setErrors({
          general:
            error.response?.data?.message ||
            "Unable to update your profile. Please try again.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    setPasswordErrors({});

    if (
      !passwordData.current_password ||
      !passwordData.password ||
      !passwordData.password_confirmation
    ) {
      setPasswordErrors({
        general: "Please complete all password fields.",
      });
      return;
    }

    if (passwordData.password.length < 8) {
      setPasswordErrors({
        password: "Your new password must contain at least 8 characters.",
      });
      return;
    }

    if (passwordData.password !== passwordData.password_confirmation) {
      setPasswordErrors({
        password_confirmation: "Your passwords do not match.",
      });
      return;
    }

    try {
      setChangingPassword(true);

      const response = await updatePassword(passwordData);

      showToast(response.message || "Password updated successfully.");

      setPasswordData({
        current_password: "",
        password: "",
        password_confirmation: "",
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });
    } catch (error) {
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors || {};

        setPasswordErrors({
          current_password: validationErrors.current_password?.[0] || "",
          password: validationErrors.password?.[0] || "",
          password_confirmation:
            validationErrors.password_confirmation?.[0] || "",
          general: "",
        });
      } else {
        setPasswordErrors({
          general:
            error.response?.data?.message ||
            "Unable to update your password. Please try again.",
        });
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handleNotificationChange = async (name, checked) => {
    const previousPreferences = notificationPreferences;

    setNotificationPreferences((current) => ({
      ...current,
      [name]: checked,
    }));

    setSavingNotification(name);

    try {
      const response = await updateNotificationPreferences({
        [name]: checked,
      });

      setNotificationPreferences(response.preferences);

      showToast("Notification preferences saved.");
    } catch (error) {
      setNotificationPreferences(previousPreferences);

      showToast(
        error.response?.data?.message ||
          "Unable to save notification preferences.",
      );
    } finally {
      setSavingNotification("");
    }
  };

  // Shared theme-aware styles.
  const cardClass =
    "w-full max-w-3xl min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] transition-colors duration-200 sm:p-6 lg:p-7";

  const headingClass =
    "font-heading text-lg font-bold text-[var(--text-primary)]";

  const descriptionClass = "text-xs leading-relaxed text-[var(--text-muted)]";

  const labelClass =
    "mb-2 block text-sm font-medium text-[var(--text-secondary)]";

  const inputClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-background)] py-3 pl-11 pr-4 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10";

  const primaryButtonClass =
    "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto";

  const sectionHeader = (Icon, title, description) => (
    <div className="flex items-center gap-3 border-b border-[var(--border)] pb-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
        <Icon size={21} className="text-indigo-500" />
      </div>

      <div className="min-w-0">
        <h2 className={headingClass}>{title}</h2>
        <p className={`mt-1 ${descriptionClass}`}>{description}</p>
      </div>
    </div>
  );

  const themeOptions = [
    {
      value: "light",
      label: "Light Mode",
      description: "Clean and bright appearance",
      icon: Sun,
      iconClass: "bg-amber-500/10 text-amber-500",
    },
    {
      value: "dark",
      label: "Dark Mode",
      description: "Comfortable low-light appearance",
      icon: Moon,
      iconClass: "bg-indigo-500/10 text-indigo-500",
    },
  ];

  const notificationOptions = [
    {
      key: "email_notifications",
      title: "Email Notifications",
      description: "Receive application notifications through email.",
    },
    {
      key: "deadline_reminders",
      title: "Deadline Reminders",
      description: "Receive reminders when task deadlines approach.",
    },
    {
      key: "upcoming_task_alerts",
      title: "Upcoming Task Alerts",
      description: "Stay informed about your upcoming tasks.",
    },
    {
      key: "task_completion_notifications",
      title: "Task Completion Notifications",
      description: "Receive notifications when tasks are completed.",
    },
  ];

  const passwordFields = [
    {
      key: "current_password",
      label: "Current Password",
      visibility: "current",
      placeholder: "Enter your current password",
    },
    {
      key: "password",
      label: "New Password",
      visibility: "new",
      placeholder: "Enter your new password",
    },
    {
      key: "password_confirmation",
      label: "Confirm New Password",
      visibility: "confirm",
      placeholder: "Confirm your new password",
    },
  ];

  return (
    <div className="min-w-0 space-y-6 pb-6">
      {/* Page Heading */}
      <section>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              Settings
            </h1>

            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Manage your account information and preferences.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
            <Monitor size={15} className="text-indigo-500" />
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Account Preferences
            </span>
          </div>
        </div>
      </section>

      {/* Profile Settings */}
      <section className={cardClass}>
        {sectionHeader(
          UserRound,
          "Profile Information",
          "Update your personal account details.",
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="profile-name" className={labelClass}>
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                id="profile-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                className={inputClass}
              />
            </div>

            {errors.name && (
              <p className="mt-2 text-xs text-rose-500">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="profile-email" className={labelClass}>
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                id="profile-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                autoComplete="email"
                className={inputClass}
              />
            </div>

            {errors.email && (
              <p className="mt-2 text-xs text-rose-500">{errors.email}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {isEmailVerified ? (
                <>
                  <ShieldCheck size={15} className="text-emerald-500" />
                  <span className="text-xs font-medium text-emerald-500">
                    Email address verified
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle size={15} className="text-amber-500" />
                  <span className="text-xs font-medium text-amber-500">
                    Email address not verified
                  </span>
                </>
              )}
            </div>
          </div>

          {errors.general && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
              <p className="text-sm text-rose-500">{errors.general}</p>
            </div>
          )}

          <div className="flex justify-end border-t border-[var(--border)] pt-5">
            <button
              type="submit"
              disabled={saving}
              className={primaryButtonClass}
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Password & Security */}
      <section className={cardClass}>
        {sectionHeader(
          LockKeyhole,
          "Password & Security",
          "Keep your account secure by updating your password.",
        )}

        <form onSubmit={handlePasswordChange} className="mt-6 space-y-5">
          {passwordFields.map((field) => (
            <div key={field.key}>
              <label htmlFor={field.key} className={labelClass}>
                {field.label}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                />

                <input
                  id={field.key}
                  type={showPasswords[field.visibility] ? "text" : "password"}
                  name={field.key}
                  value={passwordData[field.key]}
                  onChange={(event) => {
                    setPasswordData((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }));

                    setPasswordErrors((current) => ({
                      ...current,
                      [field.key]: "",
                      general: "",
                    }));
                  }}
                  placeholder={field.placeholder}
                  autoComplete="off"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-background)] py-3 pl-11 pr-12 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords((current) => ({
                      ...current,
                      [field.visibility]: !current[field.visibility],
                    }))
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                  aria-label={
                    showPasswords[field.visibility]
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPasswords[field.visibility] ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>

              {passwordErrors[field.key] && (
                <p className="mt-2 text-xs text-rose-500">
                  {passwordErrors[field.key]}
                </p>
              )}

              {field.key === "password" && (
                <p className={`mt-2 ${descriptionClass}`}>
                  Use at least 8 characters for your new password.
                </p>
              )}
            </div>
          ))}

          {passwordErrors.general && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
              <p className="text-sm text-rose-500">{passwordErrors.general}</p>
            </div>
          )}

          <div className="flex justify-end border-t border-[var(--border)] pt-5">
            <button
              type="submit"
              disabled={changingPassword}
              className={primaryButtonClass}
            >
              {changingPassword ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  <ShieldCheck size={17} />
                  Update Password
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Appearance Settings */}
      <section className={cardClass}>
        {sectionHeader(
          Monitor,
          "Appearance",
          "Customize how TaskFlow looks on your device.",
        )}

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Theme Preference
          </h3>

          <p className={`mt-1 ${descriptionClass}`}>
            Choose the appearance you prefer for TaskFlow.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isActive = theme === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  aria-pressed={isActive}
                  className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 text-left transition ${
                    isActive
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-[var(--border)] bg-[var(--surface-elevated)] hover:border-indigo-500/50"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${option.iconClass}`}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {option.label}
                    </p>

                    <p className={`mt-1 ${descriptionClass}`}>
                      {option.description}
                    </p>
                  </div>

                  {isActive && (
                    <Check size={19} className="shrink-0 text-indigo-500" />
                  )}
                </button>
              );
            })}
          </div>

          <p className={`mt-4 ${descriptionClass}`}>
            Your preference is saved automatically and will remain active when
            you return to TaskFlow.
          </p>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className={cardClass}>
        {sectionHeader(
          BellRing,
          "Notification Preferences",
          "Choose which notifications you want to receive.",
        )}

        <div className="mt-3 divide-y divide-[var(--border)]">
          {notificationOptions.map((item) => {
            const isEnabled = Boolean(notificationPreferences[item.key]);
            const isSaving = savingNotification === item.key;

            return (
              <div
                key={item.key}
                className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>

                  <p className={`mt-1 ${descriptionClass}`}>
                    {item.description}
                  </p>

                  {isSaving && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-indigo-500">
                      <LoaderCircle size={13} className="animate-spin" />
                      Saving...
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isEnabled}
                  aria-label={item.title}
                  disabled={notificationsLoading || Boolean(savingNotification)}
                  onClick={() => handleNotificationChange(item.key, !isEnabled)}
                  className={`relative h-6 w-11 shrink-0 self-start rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:self-center ${
                    isEnabled ? "bg-indigo-600" : "bg-[var(--border-strong)]"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-4 w-4 rounded-full shadow-sm transition-all duration-200 ${
                      isEnabled
                        ? "translate-x-5 bg-white"
                        : "translate-x-0 bg-[var(--text-primary)]"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {notificationsLoading && (
          <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <LoaderCircle size={14} className="animate-spin" />
            Loading your notification preferences...
          </div>
        )}
      </section>
    </div>
  );
}

export default Settings;
