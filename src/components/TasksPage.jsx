import React, { useState, useMemo, useEffect } from "react";

function TasksPage() {
  // Load data from localStorage or use default values
  const loadFromStorage = (key, defaultValue) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  const [tasks, setTasks] = useState(() =>
    loadFromStorage("taskRewardApp_tasks", [
      {
        name: "Complete project proposal",
        done: false,
        priority: 1,
        confidential: false,
      },
      {
        name: "Send weekly report",
        done: false,
        priority: 1,
        confidential: false,
      },
      {
        name: "Update portfolio",
        done: false,
        priority: 1,
        confidential: false,
      },
      { name: "Call client", done: false, priority: 1, confidential: false },
      { name: "Refactor code", done: false, priority: 1, confidential: false },
    ])
  );

  const [rewards, setRewards] = useState(() =>
    loadFromStorage("taskRewardApp_rewards", [
      { name: "Coffee break", accepted: false },
      { name: "10 min social media", accepted: false },
      { name: "Watch an episode", accepted: false },
      { name: "Take a walk outside", accepted: false },
      { name: "Favorite snack", accepted: false },
    ])
  );

  const [newTask, setNewTask] = useState("");
  const [newReward, setNewReward] = useState("");
  const [newPriority, setNewPriority] = useState(1);
  const [newConfidential, setNewConfidential] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);

  // Save to localStorage whenever tasks or rewards change
  useEffect(() => {
    localStorage.setItem("taskRewardApp_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("taskRewardApp_rewards", JSON.stringify(rewards));
  }, [rewards]);
  // Calculate progress metrics
  const progressStats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((task) => task.done).length;
    const totalRewards = rewards.filter(
      (reward) => reward.name.trim() !== "" && reward.name !== "No reward"
    ).length;
    const claimedRewards = rewards.filter(
      (reward) =>
        reward.accepted &&
        reward.name.trim() !== "" &&
        reward.name !== "No reward"
    ).length;
    const completedPairs = tasks.filter(
      (task, idx) =>
        task.done &&
        (rewards[idx]?.accepted || rewards[idx]?.name === "No reward")
    ).length;

    const taskProgress =
      totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const rewardProgress =
      totalRewards > 0 ? (claimedRewards / totalRewards) * 100 : 0;
    const overallProgress =
      totalTasks > 0 ? (completedPairs / totalTasks) * 100 : 0;

    return {
      totalTasks,
      completedTasks,
      totalRewards,
      claimedRewards,
      completedPairs,
      taskProgress,
      rewardProgress,
      overallProgress,
    };
  }, [tasks, rewards]);

  const toggleTask = (idx) => {
    const newTasks = [...tasks];
    newTasks[idx].done = !newTasks[idx].done;
    setTasks(newTasks);
  };

  const toggleReward = (idx) => {
    const newRewards = [...rewards];
    newRewards[idx].accepted = !newRewards[idx].accepted;
    setRewards(newRewards);
  };
  const addTaskRewardPair = () => {
    if (!newTask.trim()) return;

    // Check if there's already a reward without a task (prevent adding task if reward exists without task)
    const rewardsWithoutTasks = rewards.slice(tasks.length);
    if (rewardsWithoutTasks.some((reward) => reward.name.trim() !== "")) {
      return; // Don't allow adding task if there's already a reward without a corresponding task
    }

    const rewardName = newReward.trim() || "No reward";

    setTasks([
      ...tasks,
      {
        name: newTask.trim(),
        done: false,
        priority: newPriority || 1,
        confidential: newConfidential,
      },
    ]);
    setRewards([...rewards, { name: rewardName, accepted: false }]);
    setNewTask("");
    setNewReward("");
    setNewPriority(1);
    setNewConfidential(false);
  };
  const clearCompleted = () => {
    const newTasks = tasks.filter(
      (task, idx) =>
        !(
          task.done &&
          (rewards[idx]?.accepted || rewards[idx]?.name === "No reward")
        )
    );
    const newRewards = rewards.filter(
      (reward, idx) =>
        !(tasks[idx]?.done && (reward.accepted || reward.name === "No reward"))
    );
    setTasks(newTasks);
    setRewards(newRewards);
  };

  const clearAllTasks = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all tasks and rewards? This action cannot be undone."
      )
    ) {
      setTasks([]);
      setRewards([]);
    }
  };

  const deleteTask = (idx) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      const newTasks = [...tasks];
      const newRewards = [...rewards];

      newTasks.splice(idx, 1);
      newRewards.splice(idx, 1);

      setTasks(newTasks);
      setRewards(newRewards);
    }
  };

  const updateTask = (idx, field, value) => {
    const newTasks = [...tasks];
    newTasks[idx][field] = value;
    setTasks(newTasks);
  };

  const updateReward = (idx, value) => {
    const newRewards = [...rewards];
    newRewards[idx].name = value;
    setRewards(newRewards);
  };

  const generateShareableLink = (priorityFilter = null) => {
    // Generate a unique token
    const token =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);

    // Filter tasks based on priority if specified
    let filteredTasks = tasks;
    let filteredRewards = rewards;

    if (priorityFilter !== null) {
      const filteredIndices = tasks
        .map((task, idx) => ({ task, idx }))
        .filter(({ task }) => (task.priority || 1) >= priorityFilter)
        .map(({ idx }) => idx);

      filteredTasks = filteredIndices.map((idx) => tasks[idx]);
      filteredRewards = filteredIndices.map((idx) => rewards[idx]);
    }

    // Create share data
    const shareData = {
      tasks: filteredTasks,
      rewards: filteredRewards,
      timestamp: new Date().toISOString(),
      priorityFilter,
    };

    // Store in localStorage with token as key
    localStorage.setItem(`share_${token}`, JSON.stringify(shareData));

    // Generate the shareable URL
    const shareUrl = `${window.location.origin}/print/${token}`;

    // Copy to clipboard and show alert
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        alert(
          `Shareable link copied to clipboard!\n\n${shareUrl}\n\nThis link will show ${
            priorityFilter
              ? `tasks with priority ${priorityFilter}+`
              : "all tasks"
          }.`
        );
      })
      .catch(() => {
        // Fallback if clipboard API is not available
        alert(
          `Shareable link generated:\n\n${shareUrl}\n\nThis link will show ${
            priorityFilter
              ? `tasks with priority ${priorityFilter}+`
              : "all tasks"
          }.`
        );
      });

    return shareUrl;
  };
  // Sort tasks and separate incomplete from completed
  const { incompleteTasks, completedTasks } = useMemo(() => {
    const taskRewardPairs = tasks.map((task, idx) => ({
      task,
      reward: rewards[idx] || { name: "", accepted: false },
      originalIndex: idx,
      isCompleted:
        task.done &&
        (rewards[idx]?.accepted || rewards[idx]?.name === "No reward"),
    }));

    const incomplete = taskRewardPairs
      .filter((pair) => !pair.isCompleted)
      .sort((a, b) => {
        // Sort by priority (higher priority first)
        const priorityA = a.task.priority || 1;
        const priorityB = b.task.priority || 1;
        if (priorityA !== priorityB) return priorityB - priorityA;
        // Then by original index
        return a.originalIndex - b.originalIndex;
      });

    const completed = taskRewardPairs
      .filter((pair) => pair.isCompleted)
      .sort((a, b) => a.originalIndex - b.originalIndex);

    return { incompleteTasks: incomplete, completedTasks: completed };
  }, [tasks, rewards]);
  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Left side - Main content */}
      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <h1 className="text-4xl font-semibold text-center mb-8">
            <span className="bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
              Task & Reward Monitor
            </span>
          </h1>

          {/* Input Section */}
          <div className="bg-black rounded-2xl p-6 mb-6 border border-white/10 shadow-[0_10px_40px_-20px_rgba(255,255,255,0.15)]">
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Add a new task..."
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addTaskRewardPair()}
                  className="w-full bg-white/5 text-white placeholder-white/40 rounded-full px-8 py-3 border border-white/10 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/10"
                />
              </div>

              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Add a reward (optional)..."
                  value={newReward}
                  onChange={(e) => setNewReward(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addTaskRewardPair()}
                  className="w-full bg-white/5 text-white placeholder-white/40 rounded-full px-8 py-3 border border-white/10 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/10"
                />
              </div>

              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="10"
                  placeholder="Priority"
                  onChange={(e) =>
                    setNewPriority(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  onBlur={(e) => {
                    if (e.target.value === "" || Number(e.target.value) < 1) {
                      setNewPriority(1);
                    }
                  }}
                  onKeyPress={(e) => e.key === "Enter" && addTaskRewardPair()}
                  className="w-24 bg-white/5 text-white placeholder-white/40 rounded-full px-4 py-3 border border-white/10 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/10 text-center"
                  title="Priority (1=Low, 10=High)"
                />
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-2 text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newConfidential}
                    onChange={(e) => setNewConfidential(e.target.checked)}
                    className="w-4 h-4 rounded border border-white/30 bg-white/5 checked:bg-red-500 checked:border-red-500 focus:ring-2 focus:ring-red-500/20"
                  />
                  <span className="text-sm">🔒 Confidential</span>
                </label>
              </div>
            </div>{" "}
            <div className="flex justify-center gap-2">
              <button
                onClick={addTaskRewardPair}
                disabled={!newTask.trim()}
                className=" text-white   disabled:text-white/50 disabled:cursor-not-allowed px-6 py-2 rounded-full text-sm font-semibold transition-colors"
              >
                + Add Task
              </button>

              {progressStats.completedPairs > 0 && (
                <button
                  onClick={clearCompleted}
                  className="bg-white/10 hover:bg-white/15 text-white px-4 py-2 rounded-full text-sm font-normal transition-colors"
                >
                  Clear Completed
                </button>
              )}

              {tasks.length > 0 && (
                <button
                  onClick={clearAllTasks}
                  className="hover:text-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Clear All Tasks
                </button>
              )}
            </div>
            {/* Share Buttons */}
            {tasks.length > 0 && (
              <div className="flex justify-center gap-2 mt-4 pt-4 border-t border-white/10">
                <button
                  onClick={() => generateShareableLink()}
                  className="bg-white/10 hover:bg-white/15 text-white px-4 py-2 rounded-full text-sm font-normal transition-colors"
                >
                  📋 Share All Tasks
                </button>

                <button
                  onClick={() => generateShareableLink(5)}
                  className="bg-white/10 hover:bg-white/15 text-white px-4 py-2 rounded-full text-sm font-normal transition-colors"
                >
                  ⭐ Share High Priority (5+)
                </button>

                <button
                  onClick={() => generateShareableLink(8)}
                  className="bg-white/10 hover:bg-white/15 text-white px-4 py-2 rounded-full text-sm font-normal transition-colors"
                >
                  🔥 Share Critical (8+)
                </button>
              </div>
            )}
          </div>

          {/* Task & Reward List */}
          <div className="bg-black rounded-t-xl rounded-b-md border border-white/10 overflow-hidden shadow-[0_10px_40px_-20px_rgba(255,255,255,0.15)]">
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

            {/* Task-Reward Pairs */}
            {incompleteTasks.map(
              ({ task, reward, originalIndex, isCompleted }, displayIdx) => (
                <div
                  key={originalIndex}
                  className="grid grid-cols-12 border-b border-white/10 last:border-b-0 transition-all duration-200 hover:bg-white/[0.04]"
                >
                  {/* Priority Column */}
                  <div className="col-span-1 px-3 py-4 flex items-center justify-center border-r border-white/10">
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={task.priority || ""}
                      onChange={(e) =>
                        updateTask(
                          originalIndex,
                          "priority",
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                      onBlur={(e) => {
                        if (
                          e.target.value === "" ||
                          Number(e.target.value) < 1
                        ) {
                          updateTask(originalIndex, "priority", 1);
                        }
                      }}
                      className="w-12 bg-transparent text-white text-sm text-center border border-white/20 rounded px-2 py-1 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  {/* Task Column */}
                  <div className="col-span-6 px-6 py-4 flex items-center border-r border-white/10">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={(e) => {
                        e.stopPropagation();
                        toggleTask(originalIndex);
                      }}
                      className="w-5 h-5 appearance-none grid place-content-center mr-4 cursor-pointer rounded border border-white/20 bg-white/5 focus:ring-2 focus:ring-white/20 checked:bg-white checked:border-white"
                      style={{ accentColor: "#ffffff" }}
                    />
                    {editingTask === originalIndex ? (
                      <input
                        type="text"
                        value={task.name}
                        onChange={(e) =>
                          updateTask(originalIndex, "name", e.target.value)
                        }
                        onBlur={() => setEditingTask(null)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") setEditingTask(null);
                        }}
                        className="flex-1 bg-transparent border-b border-white/20 text-white focus:outline-none focus:border-white/40 pb-1"
                        autoFocus
                      />
                    ) : (
                      <span
                        className="flex-1 cursor-pointer text-white"
                        onClick={() => setEditingTask(originalIndex)}
                      >
                        {task.name}
                        {task.confidential && (
                          <span className="ml-2 text-red-400">🔒</span>
                        )}
                      </span>
                    )}

                    <label className="flex items-center ml-2 mr-2">
                      <input
                        type="checkbox"
                        checked={task.confidential || false}
                        onChange={(e) => {
                          e.stopPropagation();
                          updateTask(
                            originalIndex,
                            "confidential",
                            e.target.checked
                          );
                        }}
                        className="w-3 h-3 rounded border border-white/30 bg-white/5 checked:bg-red-500 checked:border-red-500 cursor-pointer"
                        title="Mark as confidential"
                      />
                    </label>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTask(originalIndex);
                      }}
                      className="ml-2 text-white/40 hover:text-red-400 transition-colors p-1 rounded"
                      title="Delete task"
                    >
                      ✕
                    </button>
                  </div>{" "}
                  {/* Reward Column */}
                  <div className="col-span-5 px-6 py-4 flex items-center">
                    {reward.name && reward.name !== "No reward" && (
                      <input
                        type="checkbox"
                        checked={reward.accepted}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleReward(originalIndex);
                        }}
                        className="w-5 h-5 appearance-none grid place-content-center mr-4 cursor-pointer rounded border border-white/20 bg-white/5 focus:ring-2 focus:ring-white/20 checked:bg-white checked:border-white"
                        style={{ accentColor: "#ffffff" }}
                      />
                    )}
                    {editingTask === `reward-${originalIndex}` ? (
                      <input
                        type="text"
                        value={reward.name}
                        onChange={(e) =>
                          updateReward(originalIndex, e.target.value)
                        }
                        onBlur={() => setEditingTask(null)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") setEditingTask(null);
                        }}
                        className="flex-1 bg-transparent border-b border-white/20 text-white focus:outline-none focus:border-white/40 pb-1"
                        autoFocus
                      />
                    ) : (
                      <span
                        className={`flex-1 cursor-pointer ${
                          reward.name === "No reward"
                            ? "text-white/40 italic ml-4"
                            : "text-white"
                        }`}
                        onClick={() =>
                          setEditingTask(`reward-${originalIndex}`)
                        }
                      >
                        {reward.name}
                      </span>
                    )}
                  </div>
                </div>
              )
            )}

            {incompleteTasks.length === 0 && tasks.length === 0 && (
              <div className="px-6 py-12 text-center text-white/50">
                <p>No tasks yet. Add your first task above to get started!</p>
              </div>
            )}
          </div>

          {/* Completed Tasks Dropdown */}
          {completedTasks.length > 0 && (
            <div className="mt-4">
              <button
                onClick={() => setShowCompleted(!showCompleted)}
                className="w-full bg-black rounded-2xl border border-white/10 p-4 text-left hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-white/80 font-medium">
                    Completed Tasks ({completedTasks.length})
                  </span>
                  <span
                    className={`text-white/60 transition-transform ${
                      showCompleted ? "rotate-180" : ""
                    }`}
                  >
                    ▼
                  </span>
                </div>
              </button>

              {showCompleted && (
                <div className="mt-2 bg-black rounded-2xl border border-white/10 overflow-hidden">
                  {/* Completed Tasks Header */}
                  <div className="grid grid-cols-12 bg-white/[0.02] border-b border-white/10">
                    <div className="col-span-1 px-3 py-3 text-sm font-light text-center text-white/60">
                      Priority
                    </div>
                    <div className="col-span-6 px-6 py-3 text-sm font-light text-center text-white/60 border-l border-white/10">
                      Task
                    </div>
                    <div className="col-span-5 px-6 py-3 text-sm font-light text-center text-white/60 border-l border-white/10">
                      Reward
                    </div>
                  </div>

                  {/* Completed Task Rows */}
                  {completedTasks.map(
                    (
                      { task, reward, originalIndex, isCompleted },
                      displayIdx
                    ) => (
                      <div
                        key={originalIndex}
                        className="grid grid-cols-12 border-b border-white/10 last:border-b-0 bg-white/[0.02] opacity-75"
                      >
                        {/* Priority Column */}
                        <div className="col-span-1 px-3 py-4 flex items-center justify-center border-r border-white/10">
                          <span className="text-white/50 text-sm">
                            {task.priority || 1}
                          </span>
                        </div>

                        {/* Task Column */}
                        <div className="col-span-6 px-6 py-4 flex items-center border-r border-white/10">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={(e) => {
                              e.stopPropagation();
                              toggleTask(originalIndex);
                            }}
                            className="w-5 h-5 appearance-none grid place-content-center mr-4 cursor-pointer rounded border border-white/20 bg-white/5 focus:ring-2 focus:ring-white/20 checked:bg-white checked:border-white"
                            style={{ accentColor: "#ffffff" }}
                          />
                          <span className="flex-1 line-through text-white/50">
                            {task.name}
                            {task.confidential && (
                              <span className="ml-2 text-red-400">🔒</span>
                            )}
                          </span>

                          <label className="flex items-center ml-2 mr-2">
                            <input
                              type="checkbox"
                              checked={task.confidential || false}
                              onChange={(e) => {
                                e.stopPropagation();
                                updateTask(
                                  originalIndex,
                                  "confidential",
                                  e.target.checked
                                );
                              }}
                              className="w-3 h-3 rounded border border-white/30 bg-white/5 checked:bg-red-500 checked:border-red-500 cursor-pointer opacity-60"
                              title="Mark as confidential"
                            />
                          </label>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTask(originalIndex);
                            }}
                            className="ml-2 text-white/30 hover:text-red-400 transition-colors p-1 rounded"
                            title="Delete task"
                          >
                            ✕
                          </button>
                          <span className="ml-2 text-green-400 text-sm">✓</span>
                        </div>

                        {/* Reward Column */}
                        <div className="col-span-5 px-6 py-4 flex items-center">
                          {reward.name && reward.name !== "No reward" && (
                            <input
                              type="checkbox"
                              checked={reward.accepted}
                              onChange={(e) => {
                                e.stopPropagation();
                                toggleReward(originalIndex);
                              }}
                              className="w-5 h-5 appearance-none grid place-content-center mr-4 cursor-pointer rounded border border-white/20 bg-white/5 focus:ring-2 focus:ring-white/20 checked:bg-white checked:border-white"
                              style={{ accentColor: "#ffffff" }}
                            />
                          )}
                          <span
                            className={`flex-1 ${
                              reward.name === "No reward"
                                ? "text-white/30 italic ml-4"
                                : "line-through text-white/50"
                            }`}
                          >
                            {reward.name}
                          </span>
                          {reward.name !== "No reward" && reward.accepted && (
                            <span className="ml-2 text-green-400 text-sm">
                              🎉
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {/* Data persistence indicator */}
          <div className="mt-4 text-center text-xs text-white/40">
            Data automatically saved to your browser
          </div>
        </div>
      </div>

      {/* Right side - Progress tracking */}
      <div className="w-80 bg-black border-l border-white/10 p-6">
        <h2 className="text-xl font-semibold mb-4 text-white">
          Progress Tracking
        </h2>

        {/* Overall Progress */}
        <div className="mb-6 bg-white/[0.03] rounded-md p-4 border border-white/10">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/80">Overall Progress</span>
            <span className="text-white font-semibold text-sm">
              {progressStats.completedPairs}/{progressStats.totalTasks}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2.5 mb-2">
            <div
              className="bg-white h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressStats.overallProgress}%` }}
            />
          </div>
          <span className="text-sm text-white/60">
            {Math.round(progressStats.overallProgress)}% complete
          </span>
        </div>

        {/* Individual Progress Bars */}
        <div className="space-y-4 mb-6">
          {/* Tasks Progress */}
          <div className="bg-white/[0.03] rounded-md p-4 border border-white/10">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white/80 text-sm">Tasks</span>
              <span className="text-white text-sm">
                {progressStats.completedTasks}/{progressStats.totalTasks}
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressStats.taskProgress}%` }}
              />
            </div>
          </div>

          {/* Rewards Progress */}
          <div className="bg-white/[0.03] rounded-md p-4 border border-white/10">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white/80 text-sm">Rewards</span>
              <span className="text-white text-sm">
                {progressStats.claimedRewards}/{progressStats.totalRewards}
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressStats.rewardProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Progress Insights */}
        <div className="space-y-3">
          {progressStats.overallProgress === 100 &&
            progressStats.totalTasks > 0 && (
              <div className="p-3 bg-green-900/30 border border-green-700 rounded-lg">
                <span className="text-green-400 font-semibold text-sm">
                  🎉 Congratulations!
                </span>
                <p className="text-green-300 text-xs mt-1">
                  All tasks completed and rewards claimed!
                </p>
              </div>
            )}

          {progressStats.completedTasks > progressStats.claimedRewards && (
            <div className="p-3 bg-blue-900/30 border border-blue-700 rounded-lg">
              <span className="text-blue-400 font-semibold text-sm">
                💡 Tip:
              </span>
              <p className="text-blue-300 text-xs mt-1">
                You have unclaimed rewards waiting!
              </p>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <h3 className="text-sm font-medium text-white mb-3">
            <span className="text-white">Quick Stats</span>
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Total Tasks</span>
              <span className="text-white">{progressStats.totalTasks}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Completed</span>
              <span className="text-white">{progressStats.completedTasks}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Rewards Claimed</span>
              <span className="text-white">{progressStats.claimedRewards}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Pairs Done</span>
              <span className="text-white">{progressStats.completedPairs}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TasksPage;
