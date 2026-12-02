import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import TaskModal from "../components/dashboard/TaskModal";

const pageDetails = {
  "/": {
    title: "Dashboard",
    subtitle: "Welcome back! Here's what's happening with your tasks.",
  },
  "/tasks": {
    title: "My Tasks",
    subtitle: "Manage and organize all your tasks.",
  },
  "/calendar": {
    title: "Calendar",
    subtitle: "Keep track of your upcoming deadlines.",
  },
  "/productivity": {
    title: "Productivity",
    subtitle: "Monitor your progress and productivity.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Manage your account and preferences.",
  },
};

function DashboardLayout() {
  const location = useLocation();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskDueDate, setTaskDueDate] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const currentPage = pageDetails[location.pathname] || pageDetails["/"];

  const openTaskModal = (task = null, dueDate = "") => {
    const selectedTask =
      task && typeof task === "object" && "id" in task ? task : null;

    setTaskToEdit(selectedTask);
    setTaskDueDate(selectedTask ? "" : dueDate);
    setIsTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setIsTaskModalOpen(false);
    setTaskToEdit(null);
    setTaskDueDate("");
  };

  return (
    <div className="min-h-screen w-full bg-[var(--background)] text-[color:var(--text-primary)] transition-colors duration-200">
      <Sidebar
        onCreateTask={openTaskModal}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <div className="min-h-screen md:pl-[260px]">
        <Topbar
          title={currentPage.title}
          subtitle={currentPage.subtitle}
          onMenuClick={() => setMobileSidebarOpen(true)}
        />

        <main className="min-h-[calc(100vh-88px)] p-4 sm:p-6">
          <Outlet context={{ openTaskModal }} />
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={closeTaskModal}
        taskToEdit={taskToEdit}
        initialDueDate={taskDueDate}
      />
    </div>
  );
}

export default DashboardLayout;
