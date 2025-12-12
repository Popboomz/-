import { DailyEntry, Task } from './types';
import { differenceInMinutes, parse, format, addMinutes, isAfter, isBefore, set } from 'date-fns';

// Check if a task is currently in its window
export function getTaskStatus(task: Task, entries: DailyEntry[]) {
  const doneEntry = entries.find(e => e.type === 'task_checkin' && e.relatedTaskId === task.id);
  
  if (doneEntry) return 'completed';

  const now = new Date();
  const currentStr = format(now, 'HH:mm');
  
  if (currentStr < task.windowStart) return 'pending';
  if (currentStr > task.windowEnd) return 'missed';
  return 'active';
}

// Conflict Detection
export interface ConflictResult {
  hasConflict: boolean;
  message: string;
  details: string[];
}

export function checkConflicts(targetTask: Task, entries: DailyEntry[]): ConflictResult {
  if (!targetTask.conflictRules) return { hasConflict: false, message: '', details: [] };

  const now = Date.now();
  const windowMs = targetTask.conflictRules.minutes * 60 * 1000;
  const conflicts: string[] = [];

  entries.forEach(entry => {
    // Check timestamp proximity
    const timeDiff = Math.abs(entry.timestamp - now);
    
    // Logic: Avoid Coffee/Milk OR Avoid Calcium Task
    const isConflictType = targetTask.conflictRules?.avoidTypes.includes(entry.type);
    const isConflictTask = entry.type === 'task_checkin' && targetTask.conflictRules?.avoidTypes.includes(entry.relatedTaskId || '');

    if ((isConflictType || isConflictTask) && timeDiff < windowMs) {
      const minutesAgo = Math.round(timeDiff / 1000 / 60);
      let name = '';
      if (entry.type === 'coffee') name = '咖啡/茶';
      else if (entry.type === 'milk') name = '牛奶/奶制品';
      else if (entry.relatedTaskId === 'calcium') name = '钙片';
      
      conflicts.push(`${minutesAgo}分钟前记录了${name}`);
    }
  });

  if (conflicts.length > 0) {
    return {
      hasConflict: true,
      message: '检测到吸收冲突！',
      details: conflicts
    };
  }

  return { hasConflict: false, message: '', details: [] };
}

// Calculate Safe Iron Time (For Coffee/Milk Log)
export function getSafeIronTime(entries: DailyEntry[], ironTask: Task): string | null {
  // Only relevant if Iron is not done yet
  const ironDone = entries.some(e => e.type === 'task_checkin' && e.relatedTaskId === ironTask.id);
  if (ironDone) return null;

  const now = new Date();
  
  // Find latest conflict item
  let latestConflictTime = 0;
  entries.forEach(e => {
    if (ironTask.conflictRules?.avoidTypes.includes(e.type) || 
       (e.type === 'task_checkin' && ironTask.conflictRules?.avoidTypes.includes(e.relatedTaskId || ''))) {
       if (e.timestamp > latestConflictTime) latestConflictTime = e.timestamp;
    }
  });

  if (latestConflictTime === 0) return null; // No conflicts yet

  // Logic: Max(Now + 120, IronWindowStart)
  const safeTimeFromConflict = addMinutes(latestConflictTime, 120);
  const todayStr = format(now, 'yyyy-MM-dd');
  const ironStart = parse(`${todayStr} ${ironTask.windowStart}`, 'yyyy-MM-dd HH:mm', now);
  const ironEnd = parse(`${todayStr} ${ironTask.windowEnd}`, 'yyyy-MM-dd HH:mm', now);

  let safeTime = safeTimeFromConflict;
  if (isBefore(safeTime, ironStart)) {
    safeTime = ironStart;
  }

  if (isAfter(safeTime, ironEnd)) {
    return 'WARNING_TOO_LATE'; // Logic to show "Maybe skip today"
  }

  return format(safeTime, 'HH:mm');
}
