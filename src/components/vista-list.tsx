"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Plus, Circle, CheckCircle2, Trash2, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatePresence, motion } from "framer-motion";

type Task = {
  id: string;
  text: string;
  completed: boolean;
};

type FilterType = "all" | "active" | "completed";

// A simple utility to get items from localStorage
const getInitialTasks = (): Task[] => {
  if (typeof window === "undefined") {
    return [];
  }
  const savedTasks = window.localStorage.getItem("vista-list-tasks");
  return savedTasks ? JSON.parse(savedTasks) : [];
};

const TaskItem = ({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) => (
  <motion.li
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3, ease: "easeInOut" }}
    className="flex items-center gap-3 p-3 border-b border-white/10"
  >
    <Button
      variant="ghost"
      size="icon"
      onClick={() => onToggle(task.id)}
      className="rounded-full hover:bg-white/10"
      aria-label={task.completed ? "Mark as active" : "Mark as complete"}
    >
      {task.completed ? (
        <CheckCircle2 className="text-primary" />
      ) : (
        <Circle className="text-muted-foreground" />
      )}
    </Button>
    <span
      className={`flex-grow transition-colors ${
        task.completed
          ? "text-muted-foreground line-through"
          : "text-foreground"
      }`}
    >
      {task.text}
    </span>
    <Button
      variant="ghost"
      size="icon"
      onClick={() => onDelete(task.id)}
      className="rounded-full text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
      aria-label="Delete task"
    >
      <Trash2 size={18} />
    </Button>
  </motion.li>
);

export default function VistaList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    setTasks(getInitialTasks());
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("vista-list-tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim() === "") return;
    const newTaskItem: Task = {
      id: Date.now().toString(),
      text: newTask.trim(),
      completed: false,
    };
    setTasks((prev) => [newTaskItem, ...prev]);
    setNewTask("");
  };

  const handleToggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case "active":
        return tasks.filter((task) => !task.completed);
      case "completed":
        return tasks.filter((task) => task.completed);
      default:
        return tasks;
    }
  }, [tasks, filter]);

  const activeCount = useMemo(() => tasks.filter((task) => !task.completed).length, [tasks]);
  const completedCount = useMemo(() => tasks.length - activeCount, [tasks, activeCount]);

  return (
    <div className="w-full max-w-2xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/40"
      >
        <header className="p-6 border-b border-white/10">
          <h1 className="text-3xl font-bold tracking-wider uppercase text-white">
            VistaList
          </h1>
        </header>

        <div className="p-6">
          <form onSubmit={handleAddTask} className="flex gap-3">
            <Input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a new task..."
              className="bg-white/5 border-white/20 h-12 text-base placeholder:text-muted-foreground focus:ring-primary focus:ring-2"
            />
            <Button type="submit" size="lg" className="h-12 w-16">
              <Plus />
            </Button>
          </form>
        </div>
        
        <div className="px-6 pb-4 border-b border-white/10">
          <Tabs
            defaultValue="all"
            value={filter}
            onValueChange={(value) => setFilter(value as FilterType)}
          >
            <TabsList className="grid w-full grid-cols-3 bg-white/5">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="min-h-[250px] max-h-[40vh] overflow-y-auto custom-scrollbar">
          <ul>
            <AnimatePresence>
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                    onDelete={handleDeleteTask}
                  />
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center p-10 text-muted-foreground"
                >
                  <p>
                    {filter === 'completed' 
                      ? "No completed tasks yet."
                      : "You're all caught up!"
                    }
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </ul>
        </div>
        
        <footer className="p-4 flex justify-between items-center text-sm text-muted-foreground">
          <span>{activeCount} tasks left</span>
          {completedCount > 0 && (
            <Button
              variant="ghost"
              onClick={handleClearCompleted}
              className="hover:text-destructive hover:bg-transparent"
            >
              Clear Completed
            </Button>
          )}
        </footer>
      </motion.div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
}
