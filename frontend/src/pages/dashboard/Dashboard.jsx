import { useEffect, useRef, useState } from "react";
import {
  Plus,
  CheckCircle2,
  Clock3,
  ListTodo,
  AlertCircle,
  CalendarDays,
  MoreHorizontal,
  Check,
  Flame,
  Target,
  ArrowRight,
} from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

function Dashboard() {
  const { openTaskModal } = useOutletContext();
  const navigate = useNavigate();

  const [openStatMenu, setOpenStatMenu] = useState(null);
  const statMenuRef = useRef(null);

  const { tasks, toggleTask } = useTasks();
  const { showToast } = useToast();

  // Close the statistics menu when clicking outside it.
  useEffect(() => {
    if (!openStatMenu) return;

    const handleClickOutside = (event) => {
      if (statMenuRef.current && !statMenuRef.current.contains(event.target)) {
        setOpenStatMenu(null);
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        setOpenStatMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [openStatMenu]);

  // Keep the dashboard date and greeting current.
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const currentHour = currentDate.getHours();

  const greeting =
    currentHour < 12
      ? "Good morning!"
      : currentHour <= 16
        ? "Good afternoon!"
        : "Good evening!";

  const today = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, "0"),
    String(currentDate.getDate()).padStart(2, "0"),
  ].join("-");

  // Calculate task completions for each day of the current week.
  const weeklyProgress = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(currentDate);
    const dayOfWeek = date.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    date.setDate(date.getDate() + mondayOffset + index);

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const completedCount = tasks.filter((task) => {
      if (task.status !== "completed" || !task.completedAt) return false;

      const completedDate = new Date(task.completedAt);

      const completedDateKey = [
        completedDate.getFullYear(),
        String(completedDate.getMonth() + 1).padStart(2, "0"),
        String(completedDate.getDate()).padStart(2, "0"),
      ].join("-");

      return completedDateKey === dateKey;
    }).length;

    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      value: completedCount,
    };
  });

  const maximumWeeklyValue = Math.max(
    ...weeklyProgress.map((day) => day.value),
    1,
  );

  const handleToggleTask = async (task) => {
    const wasCompleted = task.status === "completed";

    try {
      await toggleTask(task.id);

      showToast(
        wasCompleted ? "Task marked as pending!" : "Task marked as completed!",
        "success",
      );
    } catch (error) {
      console.error("Task status update failed:", error);
      showToast("Unable to update task. Please try again.", "error");
    }
  };

  // Calculate task statistics.
  const completedTasks = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== "completed",
  ).length;

  const todayTasks = tasks.filter((task) => task.dueDate === today);

  const upcomingTasks = tasks
    .filter(
      (task) =>
        task.status !== "completed" && task.dueDate && task.dueDate >= today,
    )
    .sort((a, b) => {
      const dateComparison = a.dueDate.localeCompare(b.dueDate);

      if (dateComparison !== 0) return dateComparison;

      return (a.dueTime || "").localeCompare(b.dueTime || "");
    })
    .slice(0, 3)
    .map((task) => {
      const dueDate = new Date(`${task.dueDate}T00:00:00`);

      let dateLabel = dueDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      if (task.dueDate === today) {
        dateLabel = "Today";
      } else {
        const tomorrow = new Date(currentDate);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const tomorrowKey = [
          tomorrow.getFullYear(),
          String(tomorrow.getMonth() + 1).padStart(2, "0"),
          String(tomorrow.getDate()).padStart(2, "0"),
        ].join("-");

        if (task.dueDate === tomorrowKey) {
          dateLabel = "Tomorrow";
        }
      }

      return {
        id: task.id,
        title: task.title,
        date: dateLabel,
        category: task.category,
      };
    });

  const overdueTasks = tasks.filter(
    (task) =>
      task.status !== "completed" && task.dueDate && task.dueDate < today,
  ).length;

  const completionRate =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const statistics = [
    {
      title: "Total Tasks",
      filter: "all",
      value: tasks.length,
      description: "Tasks in your workspace",
      icon: ListTodo,
      color: "text-indigo-500",
      background: "bg-indigo-500/10",
    },
    {
      title: "Completed",
      filter: "completed",
      value: completedTasks,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "text-emerald-500",
      background: "bg-emerald-500/10",
    },
    {
      title: "Pending",
      filter: "pending",
      value: pendingTasks,
      description: "Awaiting completion",
      icon: Clock3,
      color: "text-amber-500",
      background: "bg-amber-500/10",
    },
    {
      title: "Overdue",
      filter: "overdue",
      value: overdueTasks,
      description: "Require your attention",
      icon: AlertCircle,
      color: "text-rose-500",
      background: "bg-rose-500/10",
    },
  ];

  const cardClass =
    "min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] transition-colors duration-200 sm:p-6";

  const headingClass =
    "font-heading text-base font-bold text-[color:var(--text-primary)]";

  const secondaryTextClass = "text-[color:var(--text-secondary)]";
  const mutedTextClass = "text-[color:var(--text-muted)]";

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8 sm:space-y-8">
      {/* Welcome Section */}
      <section className="flex min-w-0 flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={`text-sm ${secondaryTextClass}`}>
              {currentDate.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>

            <span className="text-amber-500">✦</span>
          </div>

          <h1 className="font-heading text-2xl font-bold text-[color:var(--text-primary)] sm:text-3xl">
            {greeting}
          </h1>

          <p className={`mt-2 text-sm ${secondaryTextClass}`}>
            Stay focused, stay productive. Let's make today count.
          </p>
        </div>

        <button
          type="button"
          onClick={openTaskModal}
          className="flex w-full items-center justify-center gap-2 self-start rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 sm:w-auto sm:self-center"
        >
          <Plus size={18} />
          Create New Task
        </button>
      </section>

      {/* Statistics */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[color:var(--text-primary)]">
            Overview
          </h2>

          <p className={`mt-1 text-sm ${secondaryTextClass}`}>
            Here's a summary of your productivity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => {
            const Icon = stat.icon;
            const isMenuOpen = openStatMenu === stat.title;

            return (
              <div
                key={stat.title}
                className={`${cardClass} hover:border-[var(--border-strong)]`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.background}`}
                  >
                    <Icon size={21} className={stat.color} />
                  </div>

                  <div
                    ref={isMenuOpen ? statMenuRef : null}
                    className="relative"
                  >
                    <button
                      type="button"
                      aria-label={`More options for ${stat.title}`}
                      aria-expanded={isMenuOpen}
                      onClick={() =>
                        setOpenStatMenu((current) =>
                          current === stat.title ? null : stat.title,
                        )
                      }
                      className={`rounded-lg p-1.5 transition hover:bg-[var(--surface-hover)] ${
                        isMenuOpen
                          ? "text-[color:var(--text-primary)]"
                          : mutedTextClass
                      }`}
                    >
                      <MoreHorizontal size={20} />
                    </button>

                    {isMenuOpen && (
                      <div className="absolute right-0 top-full z-30 mt-2 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2 shadow-xl">
                        <button
                          type="button"
                          onClick={() => {
                            navigate(`/tasks?filter=${stat.filter}`);
                            setOpenStatMenu(null);
                          }}
                          className="w-full rounded-lg px-3 py-2 text-left text-sm text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[color:var(--text-primary)]"
                        >
                          View {stat.title}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <p className={`text-sm ${secondaryTextClass}`}>
                    {stat.title}
                  </p>

                  <div className="mt-2 flex items-end justify-between gap-2">
                    <h3 className="font-heading text-3xl font-bold text-[color:var(--text-primary)]">
                      {stat.value}
                    </h3>

                    <span
                      className={`mb-1 text-[10px] font-semibold uppercase tracking-wider ${mutedTextClass}`}
                    >
                      Live
                    </span>
                  </div>

                  <p className={`mt-2 text-xs ${mutedTextClass}`}>
                    {stat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Productivity and Weekly Activity */}
      <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Completion Progress */}
        <div className={cardClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className={headingClass}>Productivity</h2>
              <p className={`mt-1 text-xs ${mutedTextClass}`}>
                Your completion rate
              </p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
              <Target size={20} className="text-indigo-500" />
            </div>
          </div>

          <div className="mt-7 flex flex-col items-center">
            <div className="relative flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44">
              <svg
                viewBox="0 0 160 160"
                className="absolute inset-0 h-full w-full -rotate-90"
                role="img"
                aria-label={`Task completion rate: ${completionRate}%`}
              >
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="12"
                />

                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 68 * (completionRate / 100)} ${2 * Math.PI * 68}`}
                />
              </svg>

              <div className="text-center">
                <h3 className="font-heading text-4xl font-bold text-[color:var(--text-primary)]">
                  {completionRate}%
                </h3>

                <p className={`mt-1 text-xs ${mutedTextClass}`}>Completed</p>
              </div>
            </div>

            <div className="mt-6 grid w-full grid-cols-3 gap-2 border-t border-[var(--border)] pt-5">
              <div className="min-w-0">
                <p className={`text-xs ${mutedTextClass}`}>Completed</p>
                <p className="mt-1 text-lg font-bold text-emerald-500">
                  {completedTasks}
                </p>
              </div>

              <div className="min-w-0">
                <p className={`text-xs ${mutedTextClass}`}>Remaining</p>
                <p className="mt-1 text-lg font-bold text-amber-500">
                  {pendingTasks}
                </p>
              </div>

              <div className="min-w-0">
                <p className={`text-xs ${mutedTextClass}`}>Total</p>
                <p className="mt-1 text-lg font-bold text-[color:var(--text-primary)]">
                  {tasks.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Activity */}
        <div className={`${cardClass} xl:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={headingClass}>Weekly Activity</h2>
              <p className={`mt-1 text-xs ${mutedTextClass}`}>
                Your task completion throughout the week
              </p>
            </div>

            <span className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[color:var(--text-secondary)]">
              This week
            </span>
          </div>

          <div className="mt-8 flex h-44 items-end justify-between gap-2 sm:h-52 sm:gap-3">
            {weeklyProgress.map((item) => (
              <div
                key={item.day}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end justify-center">
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-indigo-500/80 transition hover:bg-indigo-400"
                    style={{
                      height:
                        item.value === 0
                          ? "0%"
                          : `${(item.value / maximumWeeklyValue) * 100}%`,
                    }}
                    title={`${item.value} task${item.value === 1 ? "" : "s"} completed`}
                  />
                </div>

                <span className={`text-xs ${mutedTextClass}`}>{item.day}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-2 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              className={`flex items-center gap-2 text-xs ${secondaryTextClass}`}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              Task activity
            </div>

            <span className="text-xs font-medium text-emerald-500">
              Keep up the great work!
            </span>
          </div>
        </div>
      </section>

      {/* Today's Tasks and Upcoming Tasks */}
      <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Today's Tasks */}
        <div className={`${cardClass} xl:col-span-2`}>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className={headingClass}>Today's Tasks</h2>

              <p className={`mt-1 text-xs ${mutedTextClass}`}>
                {completedTasks} of {tasks.length} tasks completed
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/tasks")}
              className="flex shrink-0 items-center gap-2 text-xs font-semibold text-indigo-500 transition hover:text-indigo-400"
            >
              View all
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="mt-6 space-y-2">
            {todayTasks.length > 0 ? (
              todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--border)] p-3 transition hover:bg-[var(--surface-hover)] sm:flex-row sm:items-center sm:justify-between sm:p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task)}
                      aria-label={
                        task.status === "completed"
                          ? "Mark task as pending"
                          : "Mark task as completed"
                      }
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition ${
                        task.status === "completed"
                          ? "bg-emerald-500 text-white"
                          : "border border-[var(--border-strong)] text-transparent hover:border-indigo-500"
                      }`}
                    >
                      {task.status === "completed" && <Check size={13} />}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-medium ${
                          task.status === "completed"
                            ? "text-[color:var(--text-muted)] line-through"
                            : "text-[color:var(--text-primary)]"
                        }`}
                      >
                        {task.title}
                      </p>

                      <p className={`mt-1 text-xs ${mutedTextClass}`}>
                        {task.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pl-8 sm:shrink-0 sm:pl-0">
                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                        task.priority === "high"
                          ? "bg-rose-500/10 text-rose-500"
                          : task.priority === "medium"
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-emerald-500/10 text-emerald-500"
                      }`}
                    >
                      {task.priority}
                    </span>

                    <span
                      className={`flex items-center gap-1 text-xs ${mutedTextClass}`}
                    >
                      <Clock3 size={13} />
                      {task.dueTime || "No time set"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] px-4 py-8 text-center">
                <CheckCircle2
                  size={25}
                  className={`mx-auto ${mutedTextClass}`}
                />

                <p className={`mt-3 text-sm font-medium ${secondaryTextClass}`}>
                  No tasks scheduled for today
                </p>

                <p className={`mt-1 text-xs ${mutedTextClass}`}>
                  Create a task and set today's date to see it here.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={openTaskModal}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] py-3 text-sm font-medium ${secondaryTextClass} transition hover:border-indigo-500 hover:text-indigo-500`}
            >
              <Plus size={17} />
              Add another task
            </button>
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className={cardClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className={headingClass}>Upcoming</h2>
              <p className={`mt-1 text-xs ${mutedTextClass}`}>
                Your next deadlines
              </p>
            </div>

            <CalendarDays size={19} className="shrink-0 text-indigo-500" />
          </div>

          <div className="mt-6 space-y-5">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((task, index) => (
                <div key={task.id} className="flex min-w-0 gap-3">
                  <div className="flex shrink-0 flex-col items-center">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                      <CalendarDays size={17} />
                    </div>

                    {index !== upcomingTasks.length - 1 && (
                      <div className="mt-2 h-7 w-px bg-[var(--border)]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[color:var(--text-primary)]">
                      {task.title}
                    </p>

                    <p className={`mt-1 text-xs ${mutedTextClass}`}>
                      {task.category}
                    </p>

                    <p className="mt-2 text-xs font-semibold text-indigo-500">
                      {task.date}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] px-4 py-8 text-center">
                <CalendarDays
                  size={25}
                  className={`mx-auto ${mutedTextClass}`}
                />

                <p className={`mt-3 text-sm font-medium ${secondaryTextClass}`}>
                  No upcoming deadlines
                </p>

                <p className={`mt-1 text-xs ${mutedTextClass}`}>
                  Tasks with future due dates will appear here.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-xl bg-indigo-500/10 p-4">
            <div className="flex items-center gap-2">
              <Flame size={17} className="text-amber-500" />

              <p className="text-xs font-semibold text-indigo-500">
                Stay consistent!
              </p>
            </div>

            <p className={`mt-2 text-xs leading-5 ${secondaryTextClass}`}>
              Small daily progress leads to remarkable results. Keep completing
              your tasks.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
