import React from "react";

const ClipboardPage = () => {
  return (
    <div className="min-h-screen bg-black p-8 text-white font-body">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-semibold mb-3 bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            Clipboard Workspace
          </h1>
          <p className="text-white/60 text-lg">
            Drag, drop, and organize your ideas
          </p>
        </div>

        {/* Placeholder for draggable items */}
        <div className="border border-dashed border-white/10 h-96 flex items-center justify-center rounded-2xl bg-white/[0.03] shadow-[0_10px_40px_-20px_rgba(255,255,255,0.15)]">
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-black">
              <span className="material-symbols-outlined text-3xl">
                dashboard_customize
              </span>
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">
              Interactive Workspace
            </h3>
            <p className="text-white/70 text-lg mb-2">
              Draggable area coming soon...
            </p>
            <p className="text-white/50 text-sm">
              This will be your creative canvas for organizing tasks and ideas
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClipboardPage;
