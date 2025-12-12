import { Task } from './types';

export const DEFAULT_TASKS: Task[] = [
  {
    id: 'multi',
    title: 'OLLY 女性复合维生素',
    dosageText: '2 粒',
    windowStart: '08:00',
    windowEnd: '10:30',
    instructions: '随早餐后服用',
    enabled: true,
  },
  {
    id: 'iron',
    title: '红铁液 (Huebner Iron)',
    dosageText: '1 条 (10ml)',
    windowStart: '14:30',
    windowEnd: '16:00',
    instructions: '用水服用；避开茶/奶/钙前后2小时',
    enabled: true,
    conflictRules: {
      avoidTypes: ['coffee', 'milk', 'calcium'],
      minutes: 120,
    },
  },
  {
    id: 'calcium',
    title: '钙 + 维生素 D',
    dosageText: '2 片',
    windowStart: '18:00',
    windowEnd: '21:30',
    instructions: '随晚饭后服用',
    enabled: true,
  },
  {
    id: 'magnesium',
    title: '镁 (甘氨酸镁)',
    dosageText: '200–300 mg',
    windowStart: '21:00',
    windowEnd: '23:59',
    instructions: '温水服用；助眠放松',
    enabled: true,
  },
];
