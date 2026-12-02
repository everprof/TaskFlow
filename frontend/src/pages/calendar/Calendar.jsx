import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  CheckCircle2,
  AlertCircle,
  Pencil,
  RefreshCw,
} from "lucide-react";

import { useOutletContext } from "react-router-dom";
import { useTasks } from "../../context/TaskContext";

// Convert a Date into a local YYYY-MM-DD string.
const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Get the Monday of a particular week.
const getMonday = (date) => {
  const monday = new Date(date);
  const day = monday.getDay();

  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));
  monday.setHours(0, 0, 0, 0);

  return monday;
};

const formatDate = (date, options) => date.toLocaleDateString("en-US", options);

function Calendar() {
  const { openTaskModal } = useOutletContext();

  const { tasks, tasksLoading, error, refreshTasks } = useTasks();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [visibleDate, setVisibleDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [viewMode, setViewMode] = useState("month");

  const today = new Date();
  const todayKey = getDateKey(today);
  const selectedDateKey = getDateKey(selectedDate);

  // Generate the dates displayed in the calendar.
  const calendarDays = useMemo(() => {
    if (viewMode === "week") {
      const monday = getMonday(selectedDate);

      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);
        return date;
      });
    }

    const firstDay = new Date(
      visibleDate.getFullYear(),
      visibleDate.getMonth(),
      1,
    );

    const mondayOffset = (firstDay.getDay() + 6) % 7;

    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);
      return date;
    });
  }, [viewMode, visibleDate, selectedDate]);

  // Get tasks scheduled for a particular date.
  const getTasksForDate = (date) => {
    const dateKey = getDateKey(date);

    return tasks.filter((task) => task.dueDate === dateKey);
  };

  const selectedTasks = useMemo(() => {
    return tasks
      .filter((task) => task.dueDate === selectedDateKey)
      .sort((a, b) => (a.dueTime || "").localeCompare(b.dueTime || ""));
  }, [tasks, selectedDateKey]);

  // Navigate between months or weeks.
  const changePeriod = (direction) => {
    if (viewMode === "month") {
      const nextMonth = new Date(
        visibleDate.getFullYear(),
        visibleDate.getMonth() + direction,
        1,
      );

      const lastDay = new Date(
        nextMonth.getFullYear(),
        nextMonth.getMonth() + 1,
        0,
      ).getDate();

      const nextSelectedDate = new Date(
        nextMonth.getFullYear(),
        nextMonth.getMonth(),
        Math.min(selectedDate.getDate(), lastDay),
      );

      setVisibleDate(nextMonth);
      setSelectedDate(nextSelectedDate);
    } else {
      const nextWeek = new Date(selectedDate);
      nextWeek.setDate(nextWeek.getDate() + direction * 7);

      setSelectedDate(nextWeek);
      setVisibleDate(new Date(nextWeek.getFullYear(), nextWeek.getMonth(), 1));
    }
  };

  // Return to today's date.
  const goToToday = () => {
    const currentDate = new Date();

    setSelectedDate(currentDate);
    setVisibleDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
    );
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);

    if (
      date.getMonth() !== visibleDate.getMonth() ||
      date.getFullYear() !== visibleDate.getFullYear()
    ) {
      setVisibleDate(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  };

  const periodTitle =
    viewMode === "month"
      ? formatDate(visibleDate, {
          month: "long",
          year: "numeric",
        })
      : `${formatDate(calendarDays[0], {
          month: "short",
          day: "numeric",
        })} – ${formatDate(calendarDays[6], {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`;

  const completedCount = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const pendingCount = tasks.filter(
    (task) => task.status !== "completed",
  ).length;

  const overdueCount = tasks.filter(
    (task) =>
      task.status !== "completed" && task.dueDate && task.dueDate < todayKey,
  ).length;

  const cardClass =
    "min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] transition-colors duration-200";

  const primaryText = "text-[color:var(--text-primary)]";
  const secondaryText = "text-[color:var(--text-secondary)]";
  const mutedText = "text-[color:var(--text-muted)]";

  const getTaskStyle = (task) => {
    if (task.status === "completed") {
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-500";
    }

    if (task.dueDate && task.dueDate < todayKey) {
      return "border-rose-500/20 bg-rose-500/10 text-rose-500";
    }

    if (task.priority === "high") {
      return "border-rose-500/20 bg-rose-500/10 text-rose-500";
    }

    if (task.priority === "medium") {
      return "border-amber-500/20 bg-amber-500/10 text-amber-500";
    }

    return "border-indigo-500/20 bg-indigo-500/10 text-indigo-500";
  };

  const getTaskStatus = (task) => {
    if (task.status === "completed") return "Completed";
    if (task.dueDate && task.dueDate < todayKey) return "Overdue";
    return "Pending";
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] min-w-0 space-y-6 pb-8 sm:space-y-7">
      {/* Page Heading */}
      <section className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1
            className={`font-heading text-2xl font-bold sm:text-3xl ${primaryText}`}
          >
            Calendar
          </h1>

          <p className={`mt-2 text-sm leading-6 ${secondaryText}`}>
            Organize your schedule and keep track of your deadlines.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openTaskModal()}
          className="inline-flex w-full items-center justify-center gap-2 self-start rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 sm:w-auto sm:self-center"
        >
          <Plus size={17} />
          Create Task
        </button>
      </section>

      {/* Calendar Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`${cardClass} p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-3">
            <p className={`text-sm ${secondaryText}`}>Total Tasks</p>
            <CalendarDays size={19} className="shrink-0 text-indigo-500" />
          </div>

          <p className={`mt-3 font-heading text-2xl font-bold ${primaryText}`}>
            {tasks.length}
          </p>

          <p className={`mt-1 text-xs ${mutedText}`}>Tasks in your workspace</p>
        </div>

        <div className={`${cardClass} p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-3">
            <p className={`text-sm ${secondaryText}`}>Completed</p>
            <CheckCircle2 size={19} className="shrink-0 text-emerald-500" />
          </div>

          <p className={`mt-3 font-heading text-2xl font-bold ${primaryText}`}>
            {completedCount}
          </p>

          <p className={`mt-1 text-xs ${mutedText}`}>Successfully completed</p>
        </div>

        <div className={`${cardClass} p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-3">
            <p className={`text-sm ${secondaryText}`}>Pending / Overdue</p>
            <AlertCircle size={19} className="shrink-0 text-amber-500" />
          </div>

          <p className={`mt-3 font-heading text-2xl font-bold ${primaryText}`}>
            {pendingCount} / {overdueCount}
          </p>

          <p className={`mt-1 text-xs ${mutedText}`}>
            Awaiting completion / Past deadline
          </p>
        </div>
      </section>

      {/* Calendar and Selected Date */}
      <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-6">
        {/* Main Calendar */}
        <div className={`${cardClass} min-w-0 p-3 sm:p-5 lg:p-6`}>
          {/* Calendar Toolbar */}
          <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h2
                className={`font-heading text-xl font-bold sm:text-2xl ${primaryText}`}
              >
                {periodTitle}
              </h2>

              <p className={`mt-1 text-xs ${mutedText}`}>
                Select a date to view its scheduled tasks.
              </p>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={goToToday}
                className={`rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:border-indigo-500 hover:text-indigo-500 ${secondaryText}`}
              >
                Today
              </button>

              <div className="flex items-center rounded-lg border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => changePeriod(-1)}
                  aria-label="Previous period"
                  className={`flex h-9 w-9 items-center justify-center transition hover:text-indigo-500 ${secondaryText}`}
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="h-5 w-px bg-[var(--border)]" />

                <button
                  type="button"
                  onClick={() => changePeriod(1)}
                  aria-label="Next period"
                  className={`flex h-9 w-9 items-center justify-center transition hover:text-indigo-500 ${secondaryText}`}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="flex rounded-lg border border-[var(--border)] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("month")}
                  aria-pressed={viewMode === "month"}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === "month"
                      ? "bg-indigo-600 text-white"
                      : `${secondaryText} hover:text-indigo-500`
                  }`}
                >
                  Month
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("week")}
                  aria-pressed={viewMode === "week"}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === "week"
                      ? "bg-indigo-600 text-white"
                      : `${secondaryText} hover:text-indigo-500`
                  }`}
                >
                  Week
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Legend */}
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-y border-[var(--border)] py-4">
            <span
              className={`flex items-center gap-2 text-xs ${secondaryText}`}
            >
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Pending
            </span>

            <span
              className={`flex items-center gap-2 text-xs ${secondaryText}`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Completed
            </span>

            <span
              className={`flex items-center gap-2 text-xs ${secondaryText}`}
            >
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Overdue
            </span>
          </div>

          {/* Calendar Grid */}
          <div className="mt-5 w-full min-w-0">
            {/* Weekday Headings */}
            <div className="grid grid-cols-7 border-b border-[var(--border)] pb-3">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div
                  key={day}
                  className={`text-center text-[10px] font-semibold sm:text-xs ${mutedText}`}
                >
                  <span className="sm:hidden">{day.slice(0, 1)}</span>
                  <span className="hidden sm:inline">{day}</span>
                </div>
              ))}
            </div>

            {/* Calendar Dates */}
            <div className="grid grid-cols-7">
              {calendarDays.map((date) => {
                const dateKey = getDateKey(date);
                const dateTasks = getTasksForDate(date);
                const isToday = dateKey === todayKey;
                const isSelected = dateKey === selectedDateKey;
                const isCurrentMonth =
                  date.getMonth() === visibleDate.getMonth() &&
                  date.getFullYear() === visibleDate.getFullYear();

                const visibleTasks =
                  viewMode === "month"
                    ? dateTasks.slice(0, 2)
                    : dateTasks.slice(0, 5);

                return (
                  <div
                    key={dateKey}
                    className={`min-w-0 overflow-hidden border-b border-r border-[var(--border)] p-1 transition sm:p-2 ${
                      viewMode === "month"
                        ? "min-h-[76px] sm:min-h-[115px] lg:min-h-[125px]"
                        : "min-h-[135px] sm:min-h-[220px] lg:min-h-[280px]"
                    } ${
                      isSelected
                        ? "bg-indigo-500/[0.08]"
                        : "hover:bg-[var(--surface-hover)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleDateSelect(date)}
                      aria-label={`Select ${formatDate(date, {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}`}
                      aria-pressed={isSelected}
                      className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold transition sm:mx-0 sm:h-8 sm:w-8 sm:text-xs ${
                        isToday
                          ? "bg-indigo-600 text-white"
                          : isSelected
                            ? "border border-indigo-500 text-indigo-500"
                            : isCurrentMonth || viewMode === "week"
                              ? `${primaryText} hover:bg-[var(--surface-hover)]`
                              : "text-[color:var(--text-muted)] opacity-50"
                      }`}
                    >
                      {date.getDate()}
                    </button>

                    {/* Compact task indicators for phones */}
                    <div className="mt-1 flex flex-wrap justify-center gap-1 sm:hidden">
                      {dateTasks.slice(0, 3).map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => openTaskModal(task)}
                          title={task.title}
                          aria-label={`Open task: ${task.title}`}
                          className={`h-1.5 w-1.5 rounded-full ${
                            task.status === "completed"
                              ? "bg-emerald-500"
                              : task.dueDate && task.dueDate < todayKey
                                ? "bg-rose-500"
                                : task.priority === "high"
                                  ? "bg-rose-500"
                                  : task.priority === "medium"
                                    ? "bg-amber-500"
                                    : "bg-indigo-500"
                          }`}
                        />
                      ))}

                      {dateTasks.length > 3 && (
                        <button
                          type="button"
                          onClick={() => handleDateSelect(date)}
                          className="text-[8px] font-semibold text-indigo-500"
                          aria-label={`View ${dateTasks.length} tasks`}
                        >
                          +{dateTasks.length - 3}
                        </button>
                      )}
                    </div>

                    {/* Full task labels on tablet and desktop */}
                    <div className="mt-2 hidden space-y-1 sm:block">
                      {visibleTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => openTaskModal(task)}
                          title={`${task.title} — ${getTaskStatus(task)}`}
                          className={`block w-full truncate rounded-md border px-1.5 py-1 text-left text-[10px] font-medium transition hover:brightness-125 ${getTaskStyle(task)}`}
                        >
                          {task.dueTime && (
                            <span className="mr-1 opacity-70">
                              {task.dueTime}
                            </span>
                          )}
                          {task.title}
                        </button>
                      ))}

                      {dateTasks.length > visibleTasks.length && (
                        <button
                          type="button"
                          onClick={() => handleDateSelect(date)}
                          className="px-1 text-[10px] font-semibold text-indigo-500 hover:text-indigo-400"
                        >
                          +{dateTasks.length - visibleTasks.length} more
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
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

        {/* Selected Date Details */}
        <aside className={`${cardClass} min-w-0 p-4 sm:p-6`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-500">
                Selected date
              </p>

              <h2
                className={`mt-2 break-words font-heading text-lg font-bold sm:text-xl ${primaryText}`}
              >
                {formatDate(selectedDate, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </h2>

              <p className={`mt-1 text-xs ${mutedText}`}>
                {formatDate(selectedDate, {
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
              <CalendarDays size={21} className="text-indigo-500" />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <h3 className={`text-sm font-semibold ${primaryText}`}>
              Scheduled tasks
            </h3>

            <span className="rounded-full bg-[var(--surface-hover)] px-2.5 py-1 text-xs font-semibold text-[color:var(--text-secondary)]">
              {selectedTasks.length}
            </span>
          </div>

          {tasksLoading ? (
            <div className="flex flex-col items-center py-12 text-center">
              <RefreshCw size={22} className="animate-spin text-indigo-500" />
              <p className={`mt-3 text-xs ${mutedText}`}>
                Loading your tasks...
              </p>
            </div>
          ) : selectedTasks.length > 0 ? (
            <div className="mt-5 space-y-3">
              {selectedTasks.map((task) => (
                <div
                  key={task.id}
                  className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 sm:p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4
                        className={`break-words text-sm font-semibold ${
                          task.status === "completed"
                            ? "text-[color:var(--text-muted)] line-through"
                            : primaryText
                        }`}
                      >
                        {task.title}
                      </h4>

                      <p className={`mt-1 text-xs ${mutedText}`}>
                        {task.category || "Uncategorized"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openTaskModal(task)}
                      aria-label={`Edit ${task.title}`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition hover:bg-[var(--surface-hover)] hover:text-indigo-500 ${mutedText}`}
                    >
                      <Pencil size={15} />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`flex items-center gap-1.5 text-xs ${mutedText}`}
                    >
                      <Clock3 size={13} />
                      {task.dueTime || "No time set"}
                    </span>

                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                        task.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : task.dueDate && task.dueDate < todayKey
                            ? "bg-rose-500/10 text-rose-500"
                            : "bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      {getTaskStatus(task)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-hover)]">
                <CalendarDays size={22} className={mutedText} />
              </div>

              <h3 className={`mt-4 text-sm font-semibold ${primaryText}`}>
                No tasks scheduled
              </h3>

              <p className={`mt-2 text-xs leading-5 ${mutedText}`}>
                There are no tasks assigned to this date yet.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => openTaskModal(null, selectedDateKey)}
            className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] py-3 text-xs font-semibold transition hover:border-indigo-500 hover:text-indigo-500 ${secondaryText}`}
          >
            <Plus size={15} />
            Add task for this date
          </button>
        </aside>
      </section>
    </div>
  );
}

export default Calendar;
