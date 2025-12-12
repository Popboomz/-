import React from 'react';
import { Task, DailyEntry } from '@/lib/types';
import { getTaskStatus } from '@/lib/logic';
import { CheckCircle, Circle, Clock, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { format } from 'date-fns';

interface Props {
  task: Task;
  entries: DailyEntry[];
  onCheckIn: (task: Task) => void;
}

const TaskCard: React.FC<Props> = ({ task, entries, onCheckIn }) => {
  const status = getTaskStatus(task, entries);
  const doneEntry = entries.find(e => e.type === 'task_checkin' && e.relatedTaskId === task.id);

  const cardColors = {
    completed: 'bg-green-50 border-green-200',
    active: 'bg-white border-blue-500 ring-1 ring-blue-500 shadow-md',
    pending: 'bg-white border-gray-200',
    missed: 'bg-gray-50 border-gray-200 opacity-70',
  };

  return (
    <div className={clsx("p-4 rounded-xl border mb-3 transition-all", cardColors[status])}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
             <span className="font-bold text-lg text-gray-900">{task.title}</span>
             {status === 'active' && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">当前</span>}
          </div>
          <p className="text-sm text-gray-600 mb-1">{task.dosageText} · {task.instructions}</p>
          <div className="flex items-center text-xs text-gray-500">
             <Clock size={12} className="mr-1" />
             {task.windowStart} - {task.windowEnd}
          </div>
        </div>

        <button
          onClick={() => status !== 'completed' && onCheckIn(task)}
          disabled={status === 'completed'}
          className={clsx(
            "flex flex-col items-center justify-center w-16 h-16 rounded-full transition-colors",
            status === 'completed' ? "text-green-600" : "bg-blue-50 text-blue-600 active:bg-blue-100"
          )}
        >
          {status === 'completed' ? (
            <>
              <CheckCircle size={32} />
              <span className="text-[10px] mt-1 font-medium">
                {format(doneEntry!.timestamp, 'HH:mm')}
              </span>
            </>
          ) : (
            <Circle size={32} />
          )}
        </button>
      </div>
    </div>
  );
};

export default TaskCard;