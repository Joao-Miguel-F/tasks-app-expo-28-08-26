import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const baseURL = process.env.EXPO_PUBLIC_API_URL;

export interface TaskItem {
  _id: string;
  text: string;
  completed?: boolean;
  dueDate?: string;
}

export interface TaskState {
  tasks: TaskItem[];
  loading: boolean;
  filter: 'all' | 'completed' | 'pending';

  // Actions
  setTasks: (tasks: TaskItem[]) => void;
  setLoading: (loading: boolean) => void;
  setFilter: (filter: 'all' | 'completed' | 'pending') => void;
  fetchTasks: () => void;
  addTask: (text: string, completed: boolean, dueDate: string | null, onSuccess?: () => void) => void;
  updateTask: (taskId: string, text: string, completed: boolean, dueDate: string | null, onSuccess?: () => void) => void;
  deleteTask: (id: string) => void;
  deleteAllTasks: () => void;

  // Selectors helpers
  filteredTasks: () => TaskItem[];
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      loading: false,
      filter: 'all',

      setTasks: (tasks) => set({ tasks }),
      setLoading: (loading) => set({ loading }),
      setFilter: (filter) => set({ filter }),

      fetchTasks: () => {
        set({ loading: true });
        axios
          .get<TaskItem[]>(`${baseURL}`)
          .then(({ data }) => {
            set({ tasks: data, loading: false });
          })
          .catch((err) => {
            console.log(err);
            set({ loading: false });
          });
      },

      addTask: (text, completed, dueDate, onSuccess) => {
        axios
          .post(`${baseURL}/save`, { text, completed, dueDate })
          .then(() => {
            onSuccess && onSuccess();
            get().fetchTasks();
          })
          .catch((err) => console.log(err));
      },

      updateTask: (taskId, text, completed, dueDate, onSuccess) => {
        axios
          .post(`${baseURL}/update`, { _id: taskId, text, completed, dueDate })
          .then(() => {
            onSuccess && onSuccess();
            get().fetchTasks();
          })
          .catch((err) => console.log(err));
      },

      deleteTask: (id) => {
        axios
          .post(`${baseURL}/delete`, { _id: id })
          .then(() => {
            get().fetchTasks();
          })
          .catch((err) => console.log(err));
      },

      deleteAllTasks: () => {
        set({ tasks: [] });
      },

      filteredTasks: () => {
        const { tasks, filter } = get();
        if (filter === 'completed') return tasks.filter((t) => t.completed);
        if (filter === 'pending') return tasks.filter((t) => !t.completed);
        return tasks;
      },
    }),
    {
      name: 'task-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ tasks: state.tasks }),
    }
  )
);
