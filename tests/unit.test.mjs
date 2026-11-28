import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';
import { format, addDays, subDays } from 'date-fns';

const require = createRequire(import.meta.url);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mosaic-unit-'));

function loadTsModule(entryRelPath) {
  const outFile = path.join(tmpDir, `${path.basename(entryRelPath)}.cjs`);
  esbuild.buildSync({
    entryPoints: [path.resolve(process.cwd(), entryRelPath)],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    logLevel: 'silent',
  });
  return require(outFile);
}

// Provide minimal browser storage globals before loading Zustand store
before(() => {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
    clear: () => storage.clear(),
  };
  globalThis.sessionStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
  };
  globalThis.window = {
    AudioContext: undefined,
    webkitAudioContext: undefined,
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
  };
});

test('parseNaturalLanguageTask keeps plain numbers in title and parses explicit times', () => {
  const { parseNaturalLanguageTask } = loadTsModule('src/utils/naturalLanguageTask.ts');

  const plainNum = parseNaturalLanguageTask('Read 20 pages');
  assert.equal(plainNum.title, 'Read 20 pages');
  assert.equal(plainNum.dueTime, undefined);
  assert.equal(plainNum.priority, 'medium');

  const apples = parseNaturalLanguageTask('Buy 2 apples tomorrow');
  assert.equal(apples.title, 'Buy 2 apples');
  assert.equal(apples.dueTime, undefined);
  assert.equal(apples.dueDate, format(addDays(new Date(), 1), 'yyyy-MM-dd'));

  const full = parseNaturalLanguageTask('Submit lab report at 6:30pm urgent #academics weekly');
  assert.equal(full.title, 'Submit lab report');
  assert.equal(full.dueTime, '18:30');
  assert.equal(full.priority, 'high');
  assert.equal(full.areaHint, 'academics');
  assert.deepEqual(full.recurrence, { type: 'weekly' });

  const military = parseNaturalLanguageTask('Team sync 09:15 weekdays p3');
  assert.equal(military.title, 'Team sync');
  assert.equal(military.dueTime, '09:15');
  assert.equal(military.priority, 'low');
  assert.deepEqual(military.recurrence, { type: 'weekdays' });
});

test('calculateStreak computes current and best streaks accurately', () => {
  const { calculateStreak } = loadTsModule('src/utils/dateUtils.ts');

  assert.deepEqual(calculateStreak({}), { current: 0, best: 0 });

  const today = new Date();
  const d0 = format(today, 'yyyy-MM-dd');
  const d1 = format(subDays(today, 1), 'yyyy-MM-dd');
  const d2 = format(subDays(today, 2), 'yyyy-MM-dd');
  const d5 = format(subDays(today, 5), 'yyyy-MM-dd');
  const d6 = format(subDays(today, 6), 'yyyy-MM-dd');
  const d7 = format(subDays(today, 7), 'yyyy-MM-dd');
  const d8 = format(subDays(today, 8), 'yyyy-MM-dd');

  const streak = calculateStreak({
    [d0]: true,
    [d1]: true,
    [d2]: true,
    [d5]: true,
    [d6]: true,
    [d7]: true,
    [d8]: true,
  });
  assert.equal(streak.current, 3);
  assert.equal(streak.best, 4);
});

test('useStore handles recurring tasks, habits, and Focus Studio logging', () => {
  const { useStore } = loadTsModule('src/store/useStore.ts');

  useStore.getState().resetToSeedData();

  // Natural language task with area hint + recurrence
  useStore.getState().parseAndAddTask('Practice bench press daily #gym');
  let tasks = useStore.getState().tasks;
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].title, 'Practice bench press');
  assert.equal(tasks[0].areaId, 'gym');
  assert.deepEqual(tasks[0].recurrence, { type: 'daily' });

  // Completing recurring task spawns next occurrence and logs activity
  const firstId = tasks[0].id;
  useStore.getState().toggleTaskStatus(firstId);
  tasks = useStore.getState().tasks;
  assert.equal(tasks.length, 2);
  assert.ok(tasks.some((t) => t.id === firstId && t.status === 'completed'));
  assert.ok(tasks.some((t) => t.id !== firstId && t.status === 'todo'));

  // Habit creation + toggle + update
  useStore.getState().addHabit({
    name: 'Hydrate',
    frequency: 'daily',
    targetCount: 7,
    startDate: format(new Date(), 'yyyy-MM-dd'),
  });
  const habit = useStore.getState().habits[0];
  useStore.getState().toggleHabitDate(habit.id, format(new Date(), 'yyyy-MM-dd'));
  useStore.getState().updateHabit(habit.id, { name: 'Drink 3L Water' });
  assert.equal(useStore.getState().habits[0].name, 'Drink 3L Water');
  assert.equal(useStore.getState().habits[0].completionHistory[format(new Date(), 'yyyy-MM-dd')], true);

  // Focus Studio lifecycle + activity logging
  useStore.getState().startFocusSession({
    minutes: 25,
    mode: 'focus',
    label: 'Write unit tests',
    linkedAreaId: 'academics',
  });
  assert.equal(useStore.getState().focusSession.status, 'running');
  useStore.getState().pauseFocusSession();
  assert.equal(useStore.getState().focusSession.status, 'paused');
  useStore.getState().resumeFocusSession();
  assert.equal(useStore.getState().focusSession.status, 'running');

  useStore.getState().completeFocusSession({ elapsedSeconds: 600 });
  const fsState = useStore.getState().focusSession;
  assert.equal(fsState.status, 'idle');
  assert.equal(fsState.completedSessionsToday, 1);
  assert.equal(fsState.completedMinutesToday, 10);

  const focusAct = useStore.getState().activities.find((a) => a.source === 'Focus Studio');
  assert.ok(focusAct);
  assert.equal(focusAct.type, 'study');
  assert.equal(focusAct.durationMinutes, 10);
});
