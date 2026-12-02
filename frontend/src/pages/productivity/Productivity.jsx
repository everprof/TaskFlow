import { useMemo, useState } from "react";
import {
  TrendingUp,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Target,
  CalendarDays,
  Flame,
  RefreshCw,
  BarChart3,
  Trophy,
} from "lucide-react";

import { useTasks } from "../../context/TaskContext";

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (date, options) => date.toLocaleDateString("en-US", options);

function Productivity() {
  const { tasks, tasksLoading, error, refreshTasks } = useTasks();

  const [period, setPeriod] = useState("week");

  const todayKey = getDateKey(new Date());

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === "completed"),
    [tasks],
  );

  const pendingTasks = useMemo(
    () => tasks.filter((task) => task.status !== "completed"),
    [tasks],
  );

  const overdueTasks = useMemo(
    () =>
      pendingTasks.filter((task) => task.dueDate && task.dueDate < todayKey),
    [pendingTasks, todayKey],
  );

  const completionRate = tasks.length
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;

  // Prepare completion chart data.
  const chartData = useMemo(() => {
    const numberOfDays = period === "week" ? 7 : 30;

    return Array.from({ length: numberOfDays }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (numberOfDays - 1 - index));

      const dateKey = getDateKey(date);

      const count = completedTasks.filter((task) => {
        if (!task.completedAt) return false;

        const completedDate = new Date(task.completedAt);

        if (Number.isNaN(completedDate.getTime())) return false;

        return getDateKey(completedDate) === dateKey;
      }).length;

      return {
        date,
        dateKey,
        count,
      };
    });
  }, [completedTasks, period]);

  const periodCompleted = chartData.reduce(
    (total, day) => total + day.count,
    0,
  );

  const highestDay = Math.max(1, ...chartData.map((day) => day.count));

  const activeDays = chartData.filter((day) => day.count > 0).length;

  // Group tasks by priority.
  const priorityData = [
    {
      name: "High",
      color: "bg-rose-500",
      textColor: "text-rose-500",
      count: tasks.filter((task) => task.priority === "high").length,
    },
    {
      name: "Medium",
      color: "bg-amber-500",
      textColor: "text-amber-500",
      count: tasks.filter((task) => task.priority === "medium").length,
    },
    {
      name: "Low",
      color: "bg-indigo-500",
      textColor: "text-indigo-500",
      count: tasks.filter((task) => task.priority === "low").length,
    },
  ];

  // Group tasks by category.
  const categoryData = useMemo(() => {
    const categories = {};

    tasks.forEach((task) => {
      const category = task.category || "Uncategorized";
      categories[category] = (categories[category] || 0) + 1;
    });

    return Object.entries(categories)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [tasks]);

  const recentCompleted = useMemo(() => {
    return [...completedTasks]
      .filter((task) => task.completedAt)
      .sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      )
      .slice(0, 5);
  }, [completedTasks]);

  const formatCompletedDate = (value) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return formatDate(date, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const cardClass =
    "min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] transition-colors duration-200";

  const primaryText = "text-[color:var(--text-primary)]";
  const secondaryText = "text-[color:var(--text-secondary)]";
  const mutedText = "text-[color:var(--text-muted)]";

  const statCards = [
    {
      label: "Total Tasks",
      value: tasks.length,
      description: "Tasks in your workspace",
      icon: CalendarDays,
      color: "text-indigo-500",
      background: "bg-indigo-500/10",
    },
    {
      label: "Completed",
      value: completedTasks.length,
      description: "Successfully finished",
      icon: CheckCircle2,
      color: "text-emerald-500",
      background: "bg-emerald-500/10",
    },
    {
      label: "Pending",
      value: pendingTasks.length,
      description: "Still awaiting completion",
      icon: Clock3,
      color: "text-amber-500",
      background: "bg-amber-500/10",
    },
    {
      label: "Overdue",
      value: overdueTasks.length,
      description: "Past their due date",
      icon: AlertCircle,
      color: "text-rose-500",
      background: "bg-rose-500/10",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] min-w-0 space-y-6 pb-8 sm:space-y-7">
      {/* Page Heading */}
      <section className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1
            className={`font-heading text-2xl font-bold sm:text-3xl ${primaryText}`}
          >
            Productivity
          </h1>

          <p className={`mt-2 max-w-2xl text-sm leading-6 ${secondaryText}`}>
            Understand your progress, measure your performance and stay focused
            on what matters.
          </p>
        </div>

        <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:w-auto sm:shrink-0">
          <TrendingUp size={18} className="text-emerald-500" />
          <span className={`text-sm font-semibold ${primaryText}`}>
            {completionRate}% completion rate
          </span>
        </div>
      </section>

      {/* Loading State */}
      {tasksLoading ? (
        <div
          className={`${cardClass} flex flex-col items-center justify-center px-5 py-20 text-center`}
        >
          <RefreshCw size={25} className="animate-spin text-indigo-500" />

          <p className={`mt-3 text-sm ${secondaryText}`}>
            Loading your productivity data...
          </p>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className={`${cardClass} p-4 sm:p-5`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className={`text-sm ${secondaryText}`}>{stat.label}</p>

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.background}`}
                    >
                      <Icon size={19} className={stat.color} />
                    </div>
                  </div>

                  <p
                    className={`mt-4 font-heading text-3xl font-bold ${primaryText}`}
                  >
                    {stat.value}
                  </p>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Completion Overview and Chart */}
          <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-6">
            {/* Completion Trends */}
            <div className={`${cardClass} min-w-0 p-4 sm:p-6`}>
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2
                    className={`font-heading text-lg font-bold ${primaryText}`}
                  >
                    Task Completion Trends
                  </h2>

                  <p className={`mt-1 text-xs ${mutedText}`}>
                    Tasks completed over time
                  </p>
                </div>

                <div className="flex w-fit shrink-0 rounded-lg border border-[var(--border)] p-1">
                  <button
                    type="button"
                    onClick={() => setPeriod("week")}
                    aria-pressed={period === "week"}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
                      period === "week"
                        ? "bg-indigo-600 text-white"
                        : `${secondaryText} hover:text-indigo-500`
                    }`}
                  >
                    7 Days
                  </button>

                  <button
                    type="button"
                    onClick={() => setPeriod("month")}
                    aria-pressed={period === "month"}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
                      period === "month"
                        ? "bg-indigo-600 text-white"
                        : `${secondaryText} hover:text-indigo-500`
                    }`}
                  >
                    30 Days
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <p className={`text-xs ${mutedText}`}>
                    Completed in this period
                  </p>

                  <p
                    className={`mt-1 font-heading text-2xl font-bold ${primaryText}`}
                  >
                    {periodCompleted}
                  </p>
                </div>

                <div>
                  <p className={`text-xs ${mutedText}`}>
                    Active completion days
                  </p>

                  <p
                    className={`mt-1 font-heading text-2xl font-bold ${primaryText}`}
                  >
                    {activeDays}
                  </p>
                </div>
              </div>

              {/* Completion Chart */}
              <div className="mt-8 flex h-52 min-w-0 items-end gap-1 border-b border-[var(--border)] pb-2 sm:h-56 sm:gap-2">
                {chartData.map((day) => {
                  const barHeight =
                    day.count > 0
                      ? Math.max((day.count / highestDay) * 100, 8)
                      : 3;

                  return (
                    <div
                      key={day.dateKey}
                      className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    >
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        {day.count > 0 && (
                          <span className="absolute bottom-full z-10 mb-2 hidden whitespace-nowrap rounded-md bg-slate-800 px-2 py-1 text-[10px] text-white shadow-lg group-hover:block">
                            {day.count} completed
                          </span>
                        )}

                        <div
                          title={`${formatDate(day.date, {
                            month: "short",
                            day: "numeric",
                          })}: ${day.count} completed`}
                          className={`w-full max-w-8 rounded-t-md transition-all ${
                            day.count > 0
                              ? "bg-indigo-500 hover:bg-indigo-400"
                              : "bg-[var(--surface-hover)]"
                          }`}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>

                      <span
                        className={`mt-3 text-[8px] sm:text-[10px] ${mutedText}`}
                      >
                        {period === "week"
                          ? formatDate(day.date, { weekday: "short" })
                          : formatDate(day.date, { day: "numeric" })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {periodCompleted === 0 && (
                <p className={`mt-4 text-center text-xs ${mutedText}`}>
                  No tasks were recorded as completed during this period.
                </p>
              )}
            </div>

            {/* Completion Rate */}
            <div className={`${cardClass} p-5 sm:p-6`}>
              <h2 className={`font-heading text-lg font-bold ${primaryText}`}>
                Completion Rate
              </h2>

              <p className={`mt-1 text-xs ${mutedText}`}>
                Your overall task performance
              </p>

              <div className="relative mx-auto mt-8 flex h-44 w-44 max-w-full items-center justify-center">
                <svg
                  viewBox="0 0 160 160"
                  className="h-full w-full -rotate-90"
                  role="img"
                  aria-label={`${completionRate}% of tasks completed`}
                >
                  <circle
                    cx="80"
                    cy="80"
                    r="66"
                    fill="none"
                    stroke="currentColor"
                    className="text-[var(--surface-hover)]"
                    strokeWidth="13"
                  />

                  <circle
                    cx="80"
                    cy="80"
                    r="66"
                    fill="none"
                    stroke="currentColor"
                    className="text-indigo-500"
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeDasharray={`${(completionRate / 100) * 414.69} 414.69`}
                  />
                </svg>

                <div className="absolute text-center">
                  <p
                    className={`font-heading text-3xl font-bold ${primaryText}`}
                  >
                    {completionRate}%
                  </p>

                  <p className={`mt-1 text-[10px] ${mutedText}`}>Completed</p>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className={secondaryText}>Completed</span>
                  <span className="font-semibold text-emerald-500">
                    {completedTasks.length}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className={secondaryText}>Remaining</span>
                  <span className="font-semibold text-amber-500">
                    {pendingTasks.length}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Priority and Category Analysis */}
          <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            {/* Priority Breakdown */}
            <div className={`${cardClass} p-5 sm:p-6`}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10">
                  <Target size={19} className="text-rose-500" />
                </div>

                <div className="min-w-0">
                  <h2
                    className={`font-heading text-lg font-bold ${primaryText}`}
                  >
                    Priority Breakdown
                  </h2>

                  <p className={`text-xs ${mutedText}`}>
                    Distribution of your tasks
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-6">
                {priorityData.map((item) => {
                  const percentage = tasks.length
                    ? Math.round((item.count / tasks.length) * 100)
                    : 0;

                  return (
                    <div key={item.name}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span
                          className={`text-sm font-medium ${item.textColor}`}
                        >
                          {item.name} Priority
                        </span>

                        <span className={`text-xs ${mutedText}`}>
                          {item.count} tasks ({percentage}%)
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className={`${cardClass} p-5 sm:p-6`}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
                  <BarChart3 size={19} className="text-indigo-500" />
                </div>

                <div className="min-w-0">
                  <h2
                    className={`font-heading text-lg font-bold ${primaryText}`}
                  >
                    Category Breakdown
                  </h2>

                  <p className={`text-xs ${mutedText}`}>
                    Where your tasks are distributed
                  </p>
                </div>
              </div>

              {categoryData.length > 0 ? (
                <div className="mt-7 space-y-5">
                  {categoryData.map((item, index) => {
                    const percentage = Math.round(
                      (item.count / tasks.length) * 100,
                    );

                    return (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span
                            className={`min-w-0 truncate text-sm ${secondaryText}`}
                          >
                            {item.name}
                          </span>

                          <span className={`shrink-0 text-xs ${mutedText}`}>
                            {item.count} tasks
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
                          <div
                            className={`h-full rounded-full ${
                              [
                                "bg-indigo-500",
                                "bg-emerald-500",
                                "bg-amber-500",
                                "bg-sky-500",
                                "bg-violet-500",
                                "bg-rose-500",
                              ][index % 6]
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={`py-12 text-center text-xs ${mutedText}`}>
                  Your category breakdown will appear when you add tasks.
                </p>
              )}
            </div>
          </section>

          {/* Recently Completed */}
          <section className={`${cardClass} p-5 sm:p-6`}>
            <div className="flex min-w-0 items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Trophy size={19} className="text-emerald-500" />
                </div>

                <div className="min-w-0">
                  <h2
                    className={`font-heading text-lg font-bold ${primaryText}`}
                  >
                    Recently Completed
                  </h2>

                  <p className={`text-xs ${mutedText}`}>
                    Your latest accomplishments
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-full bg-[var(--surface-hover)] px-3 py-1 text-xs text-[color:var(--text-secondary)]">
                {completedTasks.length} total
              </span>
            </div>

            {recentCompleted.length > 0 ? (
              <div className="mt-5 divide-y divide-[var(--border)]">
                {recentCompleted.map((task) => (
                  <div
                    key={task.id}
                    className="flex min-w-0 flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-emerald-500"
                      />

                      <div className="min-w-0">
                        <p
                          className={`break-words text-sm font-medium ${primaryText}`}
                        >
                          {task.title}
                        </p>

                        <p className={`mt-1 text-xs ${mutedText}`}>
                          {task.category || "Uncategorized"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`pl-8 text-xs sm:shrink-0 sm:pl-0 ${mutedText}`}
                    >
                      {formatCompletedDate(task.completedAt)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-hover)]">
                  <Flame size={22} className={mutedText} />
                </div>

                <h3 className={`mt-4 text-sm font-semibold ${primaryText}`}>
                  No completed tasks yet
                </h3>

                <p className={`mt-2 text-xs ${mutedText}`}>
                  Complete a task and your accomplishments will appear here.
                </p>
              </div>
            )}
          </section>
        </>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rose-500">{error}</p>

          <button
            type="button"
            onClick={refreshTasks}
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-rose-500 transition hover:text-rose-400"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

export default Productivity;
