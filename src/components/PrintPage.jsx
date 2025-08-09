import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

function PrintPage() {
  const { token } = useParams();
  const [shareData, setShareData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Try to decode the shared data from the URL token
    try {
      // The token is actually the base64 encoded data
      const decodedData = atob(token);
      const parsed = JSON.parse(decodedData);
      setShareData(parsed);
    } catch (err) {
      console.error('Failed to decode shared data:', err);
      setError("Invalid or corrupted shared link");
    }
    setLoading(false);
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white/60">Loading shared tasks...</p>
        </div>
      </div>
    );
  }

  if (error || !shareData) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-semibold mb-2">Invalid Link</h1>
          <p className="text-white/60 mb-4">
            {error || "This shared link is not valid or corrupted."}
          </p>
          <a
            href="/"
            className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-full transition-colors"
          >
            Go to Tasks
          </a>
        </div>
      </div>
    );
  }

  const { tasks, rewards, timestamp, priorityFilter } = shareData;

  // Separate incomplete and completed tasks
  const taskRewardPairs = tasks.map((task, idx) => ({
    task,
    reward: rewards[idx] || { name: "", accepted: false },
    originalIndex: idx,
    isCompleted:
      task.done &&
      (rewards[idx]?.accepted || rewards[idx]?.name === "No reward"),
  }));

  const incompleteTasks = taskRewardPairs
    .filter((pair) => !pair.isCompleted)
    .sort((a, b) => {
      const priorityA = a.task.priority || 1;
      const priorityB = b.task.priority || 1;
      if (priorityA !== priorityB) return priorityB - priorityA;
      return a.originalIndex - b.originalIndex;
    });

  const completedTasks = taskRewardPairs
    .filter((pair) => pair.isCompleted)
    .sort((a, b) => a.originalIndex - b.originalIndex);

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPriorityColor = (priority) => {
    if (priority >= 8) return "text-red-400";
    if (priority >= 5) return "text-yellow-400";
    return "text-green-400";
  };

  const getPriorityLabel = (priority) => {
    if (priority >= 8) return "Critical";
    if (priority >= 5) return "High";
    if (priority >= 3) return "Medium";
    return "Low";
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold mb-4">
            <span className="bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
              Shared Task List
            </span>
          </h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-white/60">
            <span>Shared on {formatDate(timestamp)}</span>
            {priorityFilter && (
              <span className="bg-white/10 px-3 py-1 rounded-full text-sm">
                Priority {priorityFilter}+ tasks only
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => window.print()}
            className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-full transition-colors"
          >
            🖨️ Print Tasks
          </button>
          <a
            href="/"
            className="bg-white/10 hover:bg-white/15 text-white px-6 py-3 rounded-full transition-colors"
          >
            📝 Create Your Own Tasks
          </a>
        </div>

        {/* Tasks Display */}
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-white/60 text-lg">No tasks to display</p>
          </div>
        ) : (
          <div className="bg-black rounded-xl border border-white/10 overflow-hidden shadow-[0_10px_40px_-20px_rgba(255,255,255,0.15)]">
            {/* Header Row */}
            <div className="grid grid-cols-12 bg-white/[0.03] border-b border-white/10">
              <div className="col-span-1 px-3 py-4 text-sm font-light text-center text-white/80">
                Priority
              </div>
              <div className="col-span-6 px-6 py-4 text-lg font-light text-center text-white/80 border-l border-white/10">
                Task
              </div>
              <div className="col-span-5 px-6 py-4 text-lg font-light text-center text-white/80 border-l border-white/10">
                Reward
              </div>
            </div>

            {/* Incomplete Tasks */}
            {incompleteTasks.map((pair, index) => (
              <div
                key={`incomplete-${pair.originalIndex}`}
                className="grid grid-cols-12 border-b border-white/5 hover:bg-white/[0.02] transition-colors"
              >
                {/* Priority */}
                <div className="col-span-1 px-3 py-4 flex items-center justify-center">
                  <div className="text-center">
                    <div
                      className={`text-xl font-bold ${getPriorityColor(
                        pair.task.priority || 1
                      )}`}
                    >
                      {pair.task.priority || 1}
                    </div>
                    <div
                      className={`text-xs ${getPriorityColor(
                        pair.task.priority || 1
                      )} opacity-70`}
                    >
                      {getPriorityLabel(pair.task.priority || 1)}
                    </div>
                  </div>
                </div>

                {/* Task */}
                <div className="col-span-6 px-6 py-4 flex items-center border-l border-white/10">
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-5 h-5 rounded border-2 border-white/30 flex-shrink-0"></div>
                    <span className="text-white break-words flex-1">
                      {pair.task.confidential ? "[REDACTED]" : pair.task.name}
                      {pair.task.confidential && (
                        <span className="ml-2 text-red-400">🔒</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Reward */}
                <div className="col-span-5 px-6 py-4 flex items-center border-l border-white/10">
                  <span className="text-white/80 break-words">
                    {pair.task.confidential
                      ? "[REDACTED]"
                      : pair.reward.name || "No reward"}
                  </span>
                </div>
              </div>
            ))}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="border-t-2 border-white/20">
                <div className="bg-white/[0.02] px-6 py-3 border-b border-white/10">
                  <h3 className="text-sm font-medium text-white/70">
                    ✅ Completed Tasks ({completedTasks.length})
                  </h3>
                </div>
                {completedTasks.map((pair, index) => (
                  <div
                    key={`completed-${pair.originalIndex}`}
                    className="grid grid-cols-12 border-b border-white/5 opacity-60"
                  >
                    {/* Priority */}
                    <div className="col-span-1 px-3 py-4 flex items-center justify-center">
                      <div className="text-center">
                        <div
                          className={`text-xl font-bold ${getPriorityColor(
                            pair.task.priority || 1
                          )}`}
                        >
                          {pair.task.priority || 1}
                        </div>
                        <div
                          className={`text-xs ${getPriorityColor(
                            pair.task.priority || 1
                          )} opacity-70`}
                        >
                          {getPriorityLabel(pair.task.priority || 1)}
                        </div>
                      </div>
                    </div>

                    {/* Task */}
                    <div className="col-span-6 px-6 py-4 flex items-center border-l border-white/10">
                      <div className="flex items-center gap-3 w-full">
                        <div className="w-5 h-5 rounded border-2 border-green-400 bg-green-400 flex-shrink-0 flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-black"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <span className="text-white line-through break-words flex-1">
                          {pair.task.confidential
                            ? "[REDACTED]"
                            : pair.task.name}
                          {pair.task.confidential && (
                            <span className="ml-2 text-red-400">🔒</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Reward */}
                    <div className="col-span-5 px-6 py-4 flex items-center border-l border-white/10">
                      <span className="text-white/60 break-words">
                        {pair.task.confidential
                          ? "[REDACTED]"
                          : pair.reward.name || "No reward"}
                        {!pair.task.confidential &&
                          pair.reward.accepted &&
                          " ✅"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics Dashboard */}
        <div className="mt-12 space-y-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-semibold mb-2">
              <span className="bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                📊 Analytics Dashboard
              </span>
            </h2>
            <p className="text-white/60">
              Performance insights and task statistics
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/5 rounded-xl p-4 text-center border border-white/10">
              <div className="text-2xl font-bold text-blue-400">
                {tasks.length}
              </div>
              <div className="text-sm text-white/60">Total Tasks</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center border border-white/10">
              <div className="text-2xl font-bold text-green-400">
                {completedTasks.length}
              </div>
              <div className="text-sm text-white/60">Completed</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center border border-white/10">
              <div className="text-2xl font-bold text-yellow-400">
                {incompleteTasks.length}
              </div>
              <div className="text-sm text-white/60">Pending</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center border border-white/10">
              <div className="text-2xl font-bold text-purple-400">
                {tasks.filter((t) => t.confidential).length}
              </div>
              <div className="text-sm text-white/60">Confidential</div>
            </div>
          </div>

          {/* Progress Charts */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* Completion Rate Chart */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-medium text-white mb-4">
                📈 Completion Rate
              </h3>
              <div className="space-y-4">
                {/* Overall Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-white/70">Overall Progress</span>
                    <span className="text-white">
                      {tasks.length > 0
                        ? Math.round(
                            (completedTasks.length / tasks.length) * 100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-green-400 to-green-500 h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          tasks.length > 0
                            ? (completedTasks.length / tasks.length) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Priority Breakdown */}
                {[
                  {
                    label: "Critical (8-10)",
                    color: "from-red-400 to-red-500",
                    filter: (t) => (t.priority || 1) >= 8,
                  },
                  {
                    label: "High (5-7)",
                    color: "from-yellow-400 to-yellow-500",
                    filter: (t) =>
                      (t.priority || 1) >= 5 && (t.priority || 1) < 8,
                  },
                  {
                    label: "Low (1-4)",
                    color: "from-green-400 to-green-500",
                    filter: (t) => (t.priority || 1) < 5,
                  },
                ].map((category) => {
                  const categoryTasks = tasks.filter(category.filter);
                  const categoryCompleted = completedTasks.filter((pair) =>
                    category.filter(pair.task)
                  );
                  const percentage =
                    categoryTasks.length > 0
                      ? Math.round(
                          (categoryCompleted.length / categoryTasks.length) *
                            100
                        )
                      : 0;

                  return (
                    <div key={category.label}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-white/70">{category.label}</span>
                        <span className="text-white">
                          {percentage}% ({categoryCompleted.length}/
                          {categoryTasks.length})
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className={`bg-gradient-to-r ${category.color} h-2 rounded-full transition-all duration-300`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Priority Distribution */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-medium text-white mb-4">
                🎯 Priority Distribution
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 10 }, (_, i) => i + 1)
                  .reverse()
                  .map((priority) => {
                    const count = tasks.filter(
                      (t) => (t.priority || 1) === priority
                    ).length;
                    const maxCount = Math.max(
                      ...Array.from(
                        { length: 10 },
                        (_, i) =>
                          tasks.filter((t) => (t.priority || 1) === i + 1)
                            .length
                      )
                    );
                    const width = maxCount > 0 ? (count / maxCount) * 100 : 0;
                    const color =
                      priority >= 8
                        ? "bg-red-400"
                        : priority >= 5
                        ? "bg-yellow-400"
                        : "bg-green-400";

                    return count > 0 ? (
                      <div key={priority} className="flex items-center gap-3">
                        <div className="w-8 text-sm text-white/70 text-right">
                          P{priority}
                        </div>
                        <div className="flex-1 bg-white/10 rounded-full h-6 overflow-hidden">
                          <div
                            className={`${color} h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-300`}
                            style={{ width: `${Math.max(width, 15)}%` }}
                          >
                            <span className="text-xs font-medium text-black">
                              {count}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })}
              </div>
            </div>
          </div>

          {/* Task Timeline */}
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <h3 className="text-lg font-medium text-white mb-4">
              ⏱️ Task Status Overview
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {/* Pending Tasks */}
              <div>
                <h4 className="text-yellow-400 font-medium mb-3">
                  🔄 Pending ({incompleteTasks.length})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {incompleteTasks.slice(0, 5).map((pair, idx) => (
                    <div
                      key={idx}
                      className="text-sm p-2 bg-white/5 rounded border-l-2 border-yellow-400"
                    >
                      <div className="font-medium text-white/90">
                        {pair.task.confidential ? "[REDACTED]" : pair.task.name}
                        {pair.task.confidential && (
                          <span className="ml-1 text-red-400">🔒</span>
                        )}
                      </div>
                      <div className="text-xs text-white/60">
                        Priority: {pair.task.priority || 1}
                      </div>
                    </div>
                  ))}
                  {incompleteTasks.length > 5 && (
                    <div className="text-xs text-white/40 text-center py-2">
                      ... and {incompleteTasks.length - 5} more
                    </div>
                  )}
                </div>
              </div>

              {/* Completed Tasks */}
              <div>
                <h4 className="text-green-400 font-medium mb-3">
                  ✅ Completed ({completedTasks.length})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {completedTasks.slice(0, 5).map((pair, idx) => (
                    <div
                      key={idx}
                      className="text-sm p-2 bg-white/5 rounded border-l-2 border-green-400"
                    >
                      <div className="font-medium text-white/70 line-through">
                        {pair.task.confidential ? "[REDACTED]" : pair.task.name}
                        {pair.task.confidential && (
                          <span className="ml-1 text-red-400">🔒</span>
                        )}
                      </div>
                      <div className="text-xs text-white/50">
                        Priority: {pair.task.priority || 1} • Reward:{" "}
                        {pair.task.confidential
                          ? "[REDACTED]"
                          : pair.reward.name || "None"}
                      </div>
                    </div>
                  ))}
                  {completedTasks.length > 5 && (
                    <div className="text-xs text-white/40 text-center py-2">
                      ... and {completedTasks.length - 5} more
                    </div>
                  )}
                </div>
              </div>

              {/* Statistics */}
              <div>
                <h4 className="text-blue-400 font-medium mb-3">
                  📊 Quick Stats
                </h4>
                <div className="space-y-3">
                  <div className="text-sm">
                    <div className="text-white/70">Average Priority:</div>
                    <div className="text-lg font-bold text-white">
                      {tasks.length > 0
                        ? (
                            tasks.reduce(
                              (sum, t) => sum + (t.priority || 1),
                              0
                            ) / tasks.length
                          ).toFixed(1)
                        : 0}
                    </div>
                  </div>

                  <div className="text-sm">
                    <div className="text-white/70">Completion Rate:</div>
                    <div className="text-lg font-bold text-green-400">
                      {tasks.length > 0
                        ? Math.round(
                            (completedTasks.length / tasks.length) * 100
                          )
                        : 0}
                      %
                    </div>
                  </div>

                  <div className="text-sm">
                    <div className="text-white/70">Reward Claims:</div>
                    <div className="text-lg font-bold text-purple-400">
                      {
                        rewards.filter(
                          (r) => r.accepted && r.name !== "No reward"
                        ).length
                      }
                    </div>
                  </div>

                  <div className="text-sm">
                    <div className="text-white/70">Confidential Tasks:</div>
                    <div className="text-lg font-bold text-red-400">
                      {tasks.filter((t) => t.confidential).length}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Insights */}
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-6 border border-blue-500/20">
            <h3 className="text-lg font-medium text-white mb-4">
              🎯 Performance Insights
            </h3>
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div>
                <h4 className="text-blue-400 font-medium mb-2">
                  🏆 Achievements
                </h4>
                <ul className="space-y-1 text-white/70">
                  {completedTasks.length >= 5 && (
                    <li>• ⭐ Completed 5+ tasks</li>
                  )}
                  {completedTasks.length >= 10 && (
                    <li>• 🌟 Completed 10+ tasks</li>
                  )}
                  {tasks.filter((t) => (t.priority || 1) >= 8).length > 0 &&
                    completedTasks.some((p) => (p.task.priority || 1) >= 8) && (
                      <li>• 🔥 Completed critical priority tasks</li>
                    )}
                  {tasks.length >= 10 && <li>• 📈 Created 10+ tasks</li>}
                  {rewards.filter((r) => r.accepted && r.name !== "No reward")
                    .length >= 3 && <li>• 🎁 Claimed 3+ rewards</li>}
                </ul>
              </div>
              <div>
                <h4 className="text-yellow-400 font-medium mb-2">
                  💡 Recommendations
                </h4>
                <ul className="space-y-1 text-white/70">
                  {incompleteTasks.length > completedTasks.length && (
                    <li>• Focus on completing existing tasks</li>
                  )}
                  {tasks.filter((t) => (t.priority || 1) >= 8).length > 0 &&
                    !completedTasks.some(
                      (p) => (p.task.priority || 1) >= 8
                    ) && <li>• Prioritize high-priority tasks first</li>}
                  {rewards.filter((r) => !r.accepted && r.name !== "No reward")
                    .length > 2 && (
                    <li>• Don't forget to claim your rewards!</li>
                  )}
                  {tasks.filter((t) => t.confidential).length === 0 && (
                    <li>• Consider marking sensitive tasks as confidential</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-white/40 text-sm">
          <p>Generated by Task & Reward Monitor</p>
        </div>
      </div>
    </div>
  );
}

export default PrintPage;
