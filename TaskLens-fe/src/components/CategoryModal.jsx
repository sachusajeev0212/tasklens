import React, { useState } from 'react';
import { X, Plus, Trash2, Tag, Check, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import { useTasks } from '../context/TaskContext';

const colorPresets = [
  { name: 'Blue', color: '#3b82f6', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800' },
  { name: 'Emerald', color: '#10b981', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
  { name: 'Purple', color: '#8b5cf6', badge: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800' },
  { name: 'Amber', color: '#f59e0b', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
  { name: 'Rose', color: '#f43f5e', badge: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
  { name: 'Cyan', color: '#06b6d4', badge: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800' },
  { name: 'Indigo', color: '#6366f1', badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' }
];

const CategoryModal = () => {
  const {
    isCategoryModalOpen,
    setIsCategoryModalOpen,
    categories,
    addCategory,
    deleteCategory,
    tasks
  } = useTasks();

  const [newCatName, setNewCatName] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(colorPresets[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCategoryModalOpen) return null;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error('Category name is required');
      return;
    }

    // Check if category already exists
    if (categories.some(c => c.name.toLowerCase() === newCatName.trim().toLowerCase())) {
      toast.error('A category with this name already exists');
      return;
    }

    setIsSubmitting(true);
    try {
      await addCategory({
        name: newCatName.trim(),
        color: selectedPreset.color,
        badge: selectedPreset.badge
      });
      setNewCatName('');
      toast.success(`Category "${newCatName.trim()}" created!`);
    } catch (e) {
      toast.error('Failed to add category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    const tasksCount = tasks.filter(t => t.category === cat.name).length;
    if (tasksCount > 0) {
      if (!window.confirm(`Warning: ${tasksCount} task(s) currently use category "${cat.name}". Are you sure you want to remove it?`)) {
        return;
      }
    }
    try {
      await deleteCategory(cat.id);
      toast.info(`Category "${cat.name}" removed`);
    } catch (e) {
      toast.error('Failed to delete category');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-850 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-700 animate-scale-in">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center border border-purple-100 dark:border-purple-900/60">
              <Tag className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Category Management
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Organize sprint tasks with custom workstream tags
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCategoryModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
          {/* Create New Category Form */}
          <form onSubmit={handleAdd} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
              Add New Category
            </span>

            <div className="flex gap-2">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Security, Mobile, Cloud, Infrastructure"
                className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 outline-none"
              />
              <button
                type="submit"
                disabled={isSubmitting || !newCatName.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add</span>
              </button>
            </div>

            {/* Color preset picker */}
            <div>
              <span className="text-[11px] text-slate-400 font-medium block mb-1.5">
                Select Theme Color
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setSelectedPreset(preset)}
                    className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      selectedPreset.name === preset.name ? 'ring-2 ring-blue-500 scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: preset.color }}
                    title={preset.name}
                  >
                    {selectedPreset.name === preset.name && (
                      <Check className="w-4 h-4 text-white stroke-[3]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Existing Categories List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                Active Categories ({categories.length})
              </span>
            </div>

            <div className="space-y-2">
              {categories.map((cat) => {
                const count = tasks.filter(t => t.category === cat.name).length;
                return (
                  <div
                    key={cat.id || cat.name}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color || '#3b82f6' }}
                      />
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {cat.name}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5 rounded-full">
                        {count} {count === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      title={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 flex justify-end">
          <button
            onClick={() => setIsCategoryModalOpen(false)}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;
