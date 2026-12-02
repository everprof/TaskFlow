import api from "./api";

// Convert Laravel task data into the format used by React.
const formatTask = (task) => ({
  id: task.id,
  title: task.title,
  description: task.description ?? "",
  category: task.category ?? "Personal",
  priority: task.priority,
  dueDate: task.due_date ? task.due_date.split("T")[0] : "",
  dueTime: task.due_time ? task.due_time.substring(0, 5) : "",
  status: task.status,
  completedAt: task.completed_at,
});

// Convert React task data into the format Laravel expects.
const formatTaskData = (data) => ({
  title: data.title,
  description: data.description || null,
  category: data.category || null,
  priority: data.priority,
  status: data.status,
  due_date: data.dueDate || null,
  due_time: data.dueTime || null,
});

// Fetch all tasks belonging to the authenticated user.
export const fetchTasks = async () => {
  const response = await api.get("/tasks");

  return response.data.tasks.map(formatTask);
};

// Create a new task.
export const createTask = async (taskData) => {
  const response = await api.post("/tasks", formatTaskData(taskData));

  return formatTask(response.data.task);
};

// Update an existing task.
export const updateTaskRequest = async (taskId, taskData) => {
  const response = await api.put(`/tasks/${taskId}`, formatTaskData(taskData));

  return formatTask(response.data.task);
};

// Delete a task.
export const deleteTaskRequest = async (taskId) => {
  const response = await api.delete(`/tasks/${taskId}`);

  return response.data;
};
