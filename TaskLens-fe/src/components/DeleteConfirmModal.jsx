import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const DeleteConfirmModal = () => {
  const { taskToDelete, setTaskToDelete, deleteTask } = useTasks();

  if (!taskToDelete) return null;

  const handleConfirm = async () => {
    await deleteTask(taskToDelete.id);
    setTaskToDelete(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-700 animate-scale-in text-center">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center mb-4 border border-rose-100 dark:border-rose-900/50">
          <Trash2 className="w-6 h-6 stroke-[2.2]" />
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
          Delete Task?
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
          Are you sure you want to permanently remove <strong className="text-slate-700 dark:text-slate-200">"{taskToDelete.title}"</strong>? This action cannot be undone.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setTaskToDelete(null)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition-all"
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
