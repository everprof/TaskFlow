import { createContext, useContext, useEffect, useState } from "react";

import { useAuth } from "./AuthContext";

import {
  fetchTasks,
  createTask,
  updateTaskRequest,
  deleteTaskRequest,
} from "../services/taskService";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load tasks after authentication has been checked.
  useEffect(() => {
    let cancelled = false;

    const loadTasks = async () => {
      if (authLoading) return;

      if (!user) {
        setTasks([]);
        setError(null);
        setTasksLoading(false);
        return;
      }

      setTasks([]);
      setError(null);
      setTasksLoading(true);

      try {
        const data = await fetchTasks();

        if (!cancelled) {
          setTasks(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Unable to load your tasks. Please try again.");
          console.error("Task loading failed:", err);
        }
      } finally {
        if (!cancelled) {
          setTasksLoading(false);
        }
      }
    };

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id]);

  // Retry loading tasks from Laravel.
  const refreshTasks = async () => {
    setTasksLoading(true);
    setError(null);

    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setError("Unable to load your tasks. Please try again.");
      console.error("Task loading failed:", err);
    } finally {
      setTasksLoading(false);
    }
  };

  // Create a task in Laravel.
  const addTask = async (taskData) => {
    const newTask = await createTask(taskData);

    setTasks((currentTasks) => [newTask, ...currentTasks]);

    return newTask;
  };

  // Update a task in Laravel.
  const updateTask = async (taskId, updatedData) => {
    const updatedTask = await updateTaskRequest(taskId, updatedData);

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? updatedTask : task)),
    );

    return updatedTask;
  };

  // Toggle a task between pending and completed.
  const toggleTask = async (taskId) => {
    const existingTask = tasks.find((task) => task.id === taskId);

    if (!existingTask) {
      throw new Error("Task not found.");
    }

    const updatedTask = await updateTaskRequest(taskId, {
      ...existingTask,
      status: existingTask.status === "completed" ? "pending" : "completed",
    });

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? updatedTask : task)),
    );

    return updatedTask;
  };

  // Delete a task from Laravel.
  const deleteTask = async (taskId) => {
    await deleteTaskRequest(taskId);

    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );
  };

  const value = {
    tasks,
    tasksLoading,
    error,
    refreshTasks,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error("useTasks must be used inside a TaskProvider");
  }

  return context;
}
