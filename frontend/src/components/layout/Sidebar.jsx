import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  BarChart3,
  Settings,
  Plus,
  ListTodo,
  ChevronLeft,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
      { name: "My Tasks", path: "/tasks", icon: CheckSquare },
      { name: "Calendar", path: "/calendar", icon: CalendarDays },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Productivity", path: "/productivity", icon: BarChart3 },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

function Sidebar({ onCreateTask, isOpen = false, onClose = () => {} }) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[260px] shrink-0 flex-col overflow-y-auto border-r border-[var(--border)] bg-[var(--sidebar-background)] px-5 py-6 shadow-xl transition-all duration-300 md:translate-x-0 md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="mb-10 flex items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/20">
              <ListTodo size={23} className="text-white" />
            </div>

            <div>
              <h1 className="font-brand text-xl font-bold tracking-tight text-[color:var(--text-primary)]">
                TaskFlow
              </h1>
              <p className="text-[11px] tracking-wide text-[color:var(--text-muted)]">
                WORK SMARTER
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-[color:var(--text-secondary)] transition hover:bg-[var(--surface-hover)] md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Create Task */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onCreateTask?.();
          }}
          className="mb-9 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
        >
          <Plus size={18} />
          Create New Task
        </button>

        {/* Navigation */}
        <nav className="flex-1 space-y-8">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[color:var(--text-muted)]">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/"}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-indigo-500/15 text-indigo-500"
                            : "text-[color:var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[color:var(--text-primary)]"
                        }`
                      }
                    >
                      <Icon size={19} strokeWidth={1.8} />
                      {item.name}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-[var(--border)] pt-5">
          <div className="flex items-center justify-between rounded-xl px-2 py-3 text-[color:var(--text-secondary)]">
            <div className="flex items-center gap-2 text-xs">
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
              Your workspace
            </div>
            <ChevronLeft size={16} />
          </div>

          <p className="mt-2 px-2 text-[10px] text-[color:var(--text-muted)]">
            TaskFlow © 2026
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
