import { useState } from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import ClipboardPage from "./components/ClipboardPage";
import TasksPage from "./components/TasksPage";
import PrintPage from "./components/PrintPage";
import "./index.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="text-sm font-semibold tracking-wide text-white">
              Rewards System
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <NavLink
                to="/clipboard"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-sm font-normal transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                Clipboard
              </NavLink>
              <NavLink
                to="/tasks"
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-sm font-normal transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                Tasks
              </NavLink>
            </div>
          </div>
        </div>
      </nav>
      <div className="bg-black">
        <Routes>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="/clipboard" element={<ClipboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/print/:token" element={<PrintPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
