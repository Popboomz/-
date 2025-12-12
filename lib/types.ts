export interface ConflictRule {
  avoidTypes: string[];
  minutes: number;
}

export interface Task {
  id: string;
  title: string;
  dosageText: string;
  windowStart: string; // "HH:mm"
  windowEnd: string;   // "HH:mm"
  instructions: string;
  enabled: boolean;
  conflictRules?: ConflictRule;
}

export interface Plan {
  id?: string;
  uid: string;
  name: string;
  isActive: boolean;
  tasks: Task[];
  createdAt: number;
  updatedAt: number;
}

export type EntryType = 'task_checkin' | 'coffee' | 'milk' | 'nap';

export interface DailyEntry {
  id: string;
  type: EntryType;
  relatedTaskId: string | null; // For task_checkin
  timestamp: number;
  startTime?: number | null; // For nap
  endTime?: number | null;   // For nap
  note?: string | null;
}

export interface UserProfile {
  uid: string;
  createdAt: number;
  locale: string;
  timezone: string;
}
