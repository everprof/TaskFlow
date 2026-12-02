import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { X, CalendarDays, Clock3, Flag, Folder, AlignLeft } from "lucide-react";

import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

const taskSchema = yup.object({
  title: yup
    .string()
    .trim()
    .required("Please enter a task title.")
    .max(120, "Task title cannot exceed 120 characters."),

  description: yup
    .string()
    .max(1000, "Description cannot exceed 1000 characters."),

  category: yup
    .string()
    .oneOf(["Work", "Personal", "Business", "Education", "Health", "Other"])
    .required("Please select a category."),

  priority: yup
    .string()
    .oneOf(["low", "medium", "high"])
    .required("Please select a priority."),

  dueDate: yup.string().required("Please select a due date."),

  dueTime: yup.string().required("Please select a due time."),

  status: yup.string().oneOf(["pending", "completed"]).required(),
});

const defaultValues = {
  title: "",
  description: "",
  category: "Personal",
  priority: "medium",
  dueDate: "",
  dueTime: "09:00",
  status: "pending",
};

const categories = [
  "Work",
  "Personal",
  "Business",
  "Education",
  "Health",
  "Other",
];

function TaskModal({
  isOpen,
  onClose,
  taskToEdit = null,
  initialDueDate = "",
}) {
  const { addTask, updateTask } = useTasks();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(taskSchema),
    defaultValues,
  });

  const isEditing = Boolean(taskToEdit);

  useEffect(() => {
    if (isOpen) {
      reset(
        taskToEdit
          ? {
              ...defaultValues,
              ...taskToEdit,
            }
          : {
              ...defaultValues,
              dueDate: initialDueDate || "",
            },
      );
    }
  }, [isOpen, taskToEdit, initialDueDate, reset]);

  if (!isOpen) {
    return null;
  }

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await updateTask(taskToEdit.id, data);
        showToast("Task updated successfully!", "success");
      } else {
        await addTask(data);
        showToast("Task created successfully!", "success");
      }

      reset(defaultValues);
      onClose();
    } catch (error) {
      console.error("Task saving failed:", error);

      showToast(
        error.response?.data?.message ||
          "Unable to save task. Please try again.",
        "error",
      );
    }
  };

  const inputClass =
    "mt-2 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--input-background)] px-4 py-3 text-sm text-[color:var(--text-primary)] outline-none transition placeholder:text-[color:var(--text-muted)] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10";

  const labelClass =
    "flex items-center gap-2 text-sm font-medium text-[color:var(--text-secondary)]";

  const errorClass = "mt-1.5 text-xs text-rose-500";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[var(--overlay)] p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl transition-colors duration-200 sm:max-h-[calc(100dvh-2.5rem)]"
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2
              id="task-modal-title"
              className="font-heading text-lg font-bold text-[color:var(--text-primary)] sm:text-xl"
            >
              {isEditing ? "Edit Task" : "Create New Task"}
            </h2>

            <p className="mt-1 text-xs leading-5 text-[color:var(--text-secondary)] sm:text-sm">
              {isEditing
                ? "Update the details of your task."
                : "Add a new task and keep your day organized."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[color:var(--text-primary)]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">
            {/* Task Title */}
            <div>
              <label htmlFor="task-title" className={labelClass}>
                Task Title <span className="text-rose-500">*</span>
              </label>

              <input
                id="task-title"
                type="text"
                placeholder="What do you need to accomplish?"
                maxLength={120}
                autoFocus
                {...register("title")}
                className={inputClass}
              />

              {errors.title && (
                <p className={errorClass}>{errors.title.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="task-description" className={labelClass}>
                <AlignLeft size={16} />
                Description
              </label>

              <textarea
                id="task-description"
                rows={4}
                maxLength={1000}
                placeholder="Add more details about this task..."
                {...register("description")}
                className={`${inputClass} resize-y`}
              />

              {errors.description && (
                <p className={errorClass}>{errors.description.message}</p>
              )}
            </div>

            {/* Category and Priority */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="task-category" className={labelClass}>
                  <Folder size={16} />
                  Category
                </label>

                <select
                  id="task-category"
                  {...register("category")}
                  className={inputClass}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                {errors.category && (
                  <p className={errorClass}>{errors.category.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="task-priority" className={labelClass}>
                  <Flag size={16} />
                  Priority
                </label>

                <select
                  id="task-priority"
                  {...register("priority")}
                  className={inputClass}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>

                {errors.priority && (
                  <p className={errorClass}>{errors.priority.message}</p>
                )}
              </div>
            </div>

            {/* Due Date and Time */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="task-due-date" className={labelClass}>
                  <CalendarDays size={16} />
                  Due Date <span className="text-rose-500">*</span>
                </label>

                <input
                  id="task-due-date"
                  type="date"
                  {...register("dueDate")}
                  className={inputClass}
                />

                {errors.dueDate && (
                  <p className={errorClass}>{errors.dueDate.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="task-due-time" className={labelClass}>
                  <Clock3 size={16} />
                  Due Time
                </label>

                <input
                  id="task-due-time"
                  type="time"
                  {...register("dueTime")}
                  className={inputClass}
                />

                {errors.dueTime && (
                  <p className={errorClass}>{errors.dueTime.message}</p>
                )}
              </div>
            </div>

            {/* Task Status */}
            <div>
              <label htmlFor="task-status" className={labelClass}>
                Task Status
              </label>

              <select
                id="task-status"
                {...register("status")}
                className={inputClass}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[var(--border)] px-4 py-4 sm:flex-row sm:justify-end sm:px-6 sm:py-5">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskModal;
