import { useMemo, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Check,
  Pencil,
  Trash2,
  CalendarDays,
  Clock3,
  ListTodo,
  CheckCircle2,
  Filter,
} from "lucide-react";

import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

function Tasks() {
  const { openTaskModal } = useOutletContext();
  const [searchParams] = useSearchParams();

  const { tasks, tasksLoading, error, refreshTasks, toggleTask, deleteTask } =
    useTasks();

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [activeFilter, setActiveFilter] = useState(
    () => searchParams.get("filter") || "all",
  );

  const [activePriority, setActivePriority] = useState("all");

  const { showToast } = useToast();

  const currentDate = new Date();

  const today = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, "0"),
    String(currentDate.getDate()).padStart(2, "0"),
  ].join("-");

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

      showToast(
        error.response?.data?.message ||
          "Unable to update task. Please try again.",
        "error",
      );
    }
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete || isDeleting) return;

    setIsDeleting(true);

    try {
      await deleteTask(taskToDelete.id);

      setTaskToDelete(null);
      showToast("Task deleted successfully!", "success");
    } catch (error) {
      console.error("Task deletion failed:", error);

      showToast(
        error.response?.data?.message ||
          "Unable to delete task. Please try again.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredTasks = useMemo(() => {
    const priorityOrder = {
      high: 1,
      medium: 2,
      low: 3,
    };

    return tasks
      .filter((task) => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        const matchesSearch =
          (task.title || "").toLowerCase().includes(normalizedSearch) ||
          (task.category || "").toLowerCase().includes(normalizedSearch);

        const matchesFilter =
          activeFilter === "all" ||
          (activeFilter === "completed" && task.status === "completed") ||
          (activeFilter === "pending" && task.status !== "completed") ||
          (activeFilter === "overdue" &&
            task.status !== "completed" &&
            task.dueDate &&
            task.dueDate < today);

        const matchesPriority =
          activePriority === "all" || task.priority === activePriority;

        return matchesSearch && matchesFilter && matchesPriority;
      })
      .sort(
        (a, b) =>
          (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4),
      );
  }, [tasks, searchTerm, activeFilter, activePriority, today]);

  const completedCount = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const pendingCount = tasks.length - completedCount;

  const cardClass =
    "min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] transition-colors duration-200";

  const headingClass =
    "font-heading text-base font-bold text-[color:var(--text-primary)]";

  const secondaryTextClass = "text-[color:var(--text-secondary)]";
  const mutedTextClass = "text-[color:var(--text-muted)]";

  const inputClass =
    "w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--input-background)] py-3 text-sm text-[color:var(--text-primary)] outline-none transition placeholder:text-[color:var(--text-muted)] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10";

  const filters = [
    { label: "All Tasks", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Completed", value: "completed" },
    { label: "Overdue", value: "overdue" },
  ];

  const summaryCards = [
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ListTodo,
      color: "text-indigo-500",
      background: "bg-indigo-500/10",
    },
    {
      title: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      color: "text-emerald-500",
      background: "bg-emerald-500/10",
    },
    {
      title: "Pending",
      value: pendingCount,
      icon: Clock3,
      color: "text-amber-500",
      background: "bg-amber-500/10",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8 sm:space-y-7">
      {/* Page Heading */}
      <section className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold text-[color:var(--text-primary)] sm:text-3xl">
            My Tasks
          </h1>

          <p
            className={`mt-2 max-w-2xl text-sm leading-6 ${secondaryTextClass}`}
          >
            Organize your work, track progress, and stay on top of your
            priorities.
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

      {/* Task Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.title} className={`${cardClass} p-4 sm:p-5`}>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.background}`}
                >
                  <Icon size={20} className={card.color} />
                </div>

                <div className="min-w-0">
                  <p className={`text-xs ${mutedTextClass}`}>{card.title}</p>

                  <h3 className="mt-1 text-2xl font-bold text-[color:var(--text-primary)]">
                    {card.value}
                  </h3>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Search and Filters */}
      <section className={`${cardClass} p-4 sm:p-5`}>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className={`absolute left-4 top-1/2 -translate-y-1/2 ${mutedTextClass}`}
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search tasks or categories..."
              aria-label="Search tasks or categories"
              className={`${inputClass} pl-11 pr-4`}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Status Filters */}
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Filter size={16} className={`mr-1 shrink-0 ${mutedTextClass}`} />

              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  aria-pressed={activeFilter === filter.value}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                    activeFilter === filter.value
                      ? "bg-indigo-500/15 text-indigo-500"
                      : "bg-[var(--surface-hover)] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)]"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {/* Priority Filter */}
            <select
              value={activePriority}
              onChange={(event) => setActivePriority(event.target.value)}
              aria-label="Filter by priority"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--input-background)] px-3 py-2.5 text-xs font-semibold text-[color:var(--text-primary)] outline-none transition focus:border-indigo-500 sm:w-auto"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </div>
      </section>

      {/* Error State */}
      {!tasksLoading && error && (
        <section className={`${cardClass} px-5 py-12 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10">
            <ListTodo size={24} className="text-rose-500" />
          </div>

          <h3 className="mt-4 text-base font-semibold text-[color:var(--text-primary)]">
            Unable to load your tasks
          </h3>

          <p className={`mt-2 text-sm ${secondaryTextClass}`}>{error}</p>

          <button
            type="button"
            onClick={refreshTasks}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Try Again
          </button>
        </section>
      )}

      {/* Loading State */}
      {tasksLoading && (
        <section
          className={`${cardClass} flex flex-col items-center justify-center px-6 py-16 text-center`}
        >
          <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-500" />

          <h3 className="text-sm font-semibold text-[color:var(--text-primary)]">
            Loading your tasks...
          </h3>

          <p className={`mt-2 text-xs ${mutedTextClass}`}>
            Please wait while we retrieve your tasks.
          </p>
        </section>
      )}

      {/* Task List */}
      {!tasksLoading && !error && (
        <section className={`${cardClass} p-4 sm:p-6`}>
          <div className="mb-5 flex min-w-0 items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className={headingClass}>All Tasks</h2>

              <p className={`mt-1 text-xs ${mutedTextClass}`}>
                {filteredTasks.length}{" "}
                {filteredTasks.length === 1 ? "task" : "tasks"} found
              </p>
            </div>
          </div>

          {filteredTasks.length > 0 ? (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex min-w-0 flex-col gap-4 rounded-xl border border-[var(--border)] p-3 transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] sm:p-4 xl:flex-row xl:items-center xl:justify-between"
                >
                  {/* Task Information */}
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task)}
                      aria-label={
                        task.status === "completed"
                          ? "Mark task as pending"
                          : "Mark task as completed"
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition ${
                        task.status === "completed"
                          ? "bg-emerald-500 text-white"
                          : "border border-[var(--border-strong)] text-transparent hover:border-indigo-500"
                      }`}
                    >
                      {task.status === "completed" && <Check size={13} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`break-words text-sm font-semibold ${
                          task.status === "completed"
                            ? "text-[color:var(--text-muted)] line-through"
                            : "text-[color:var(--text-primary)]"
                        }`}
                      >
                        {task.title}
                      </h3>

                      {task.description && (
                        <p
                          className={`mt-1 line-clamp-2 text-xs leading-5 ${mutedTextClass}`}
                        >
                          {task.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[var(--surface-hover)] px-2 py-1 text-[10px] font-medium text-[color:var(--text-secondary)]">
                          {task.category || "Uncategorized"}
                        </span>

                        <span
                          className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                            task.priority === "high"
                              ? "bg-rose-500/10 text-rose-500"
                              : task.priority === "medium"
                                ? "bg-amber-500/10 text-amber-500"
                                : task.priority === "low"
                                  ? "bg-emerald-500/10 text-emerald-500"
                                  : "bg-[var(--surface-hover)] text-[color:var(--text-secondary)]"
                          }`}
                        >
                          {task.priority
                            ? `${task.priority.charAt(0).toUpperCase()}${task.priority.slice(1)} Priority`
                            : "No priority"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Task Details and Actions */}
                  <div className="flex min-w-0 flex-wrap items-center gap-3 pl-8 sm:gap-4 xl:shrink-0 xl:pl-0">
                    {task.dueDate && (
                      <span
                        className={`flex items-center gap-1.5 text-xs ${mutedTextClass}`}
                      >
                        <CalendarDays size={14} />
                        {task.dueDate}
                      </span>
                    )}

                    {task.dueTime && (
                      <span
                        className={`flex items-center gap-1.5 text-xs ${mutedTextClass}`}
                      >
                        <Clock3 size={14} />
                        {task.dueTime}
                      </span>
                    )}

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        task.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      {task.status === "completed" ? "Completed" : "Pending"}
                    </span>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                      <button
                        type="button"
                        onClick={() => openTaskModal(task)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium text-[color:var(--text-secondary)] transition hover:border-indigo-500 hover:text-indigo-500 sm:flex-none"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setTaskToDelete(task)}
                        aria-label={`Delete ${task.title}`}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium text-[color:var(--text-secondary)] transition hover:border-rose-500 hover:text-rose-500 sm:flex-none"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] px-5 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--surface-hover)]">
                <ListTodo size={25} className={mutedTextClass} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[color:var(--text-primary)]">
                {tasks.length === 0 ? "No tasks yet" : "No tasks found"}
              </h3>

              <p
                className={`mx-auto mt-2 max-w-sm text-xs leading-6 ${mutedTextClass}`}
              >
                {tasks.length === 0
                  ? "You're all caught up! Create your first task to get started."
                  : "There are no tasks matching your current search or filters. Try changing your search or filter settings."}
              </p>

              {tasks.length === 0 && (
                <button
                  type="button"
                  onClick={openTaskModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  <Plus size={15} />
                  Create New Task
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* Delete Confirmation Dialog */}
      {taskToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[var(--overlay)] p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setTaskToDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-task-title"
            className="my-auto w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10">
              <Trash2 size={22} className="text-rose-500" />
            </div>

            <h2
              id="delete-task-title"
              className="mt-5 text-lg font-bold text-[color:var(--text-primary)]"
            >
              Delete this task?
            </h2>

            <p
              className={`mt-2 break-words text-sm leading-6 ${secondaryTextClass}`}
            >
              Are you sure you want to delete "{taskToDelete.title}"? This
              action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setTaskToDelete(null)}
                className="w-full rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteTask}
                className="w-full rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
