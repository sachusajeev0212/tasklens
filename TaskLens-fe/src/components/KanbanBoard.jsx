import React from 'react';
import KanbanColumn from './KanbanColumn';
import { useTasks } from '../context/TaskContext';
import { statusColumns } from '../utils/helpers';

const KanbanBoard = () => {
  const { filteredTasks } = useTasks();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in pb-12">
      {statusColumns.map((col) => {
        const columnTasks = filteredTasks.filter((t) => t.status === col.id);
        return (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={columnTasks}
          />
        );
      })}
    </div>
  );
};

export default KanbanBoard;
