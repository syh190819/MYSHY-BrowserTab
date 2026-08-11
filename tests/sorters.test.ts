import { describe, it, expect } from 'vitest';
import { sortNotes, sortTodos } from '../src/utils/sorters';
import type { Note, Todo } from '../src/types';

const baseTodo = (over: Partial<Todo>): Todo => ({
  id: 1,
  title: 'x',
  dueDate: null,
  done: false,
  createdAt: '2026-08-01T00:00:00.000Z',
  ...over,
});

const baseNote = (over: Partial<Note>): Note => ({
  id: 1,
  text: 'x',
  color: '#fff',
  pinned: false,
  createdAt: '2026-08-01T00:00:00.000Z',
  updatedAt: '2026-08-01T00:00:00.000Z',
  ...over,
});

describe('sorters', () => {
  it('sortTodos 未完成在前，按日期升序，无日期最后', () => {
    const todos = [
      baseTodo({ id: 1, done: true, dueDate: '2026-08-02' }),
      baseTodo({ id: 2, done: false, dueDate: '2026-08-03' }),
      baseTodo({ id: 3, done: false, dueDate: null }),
      baseTodo({ id: 4, done: false, dueDate: '2026-08-01' }),
    ];
    expect(sortTodos(todos).map((t) => t.id)).toEqual([4, 2, 3, 1]);
  });

  it('sortNotes 置顶在前，更新新的在前', () => {
    const notes = [
      baseNote({ id: 1, pinned: false, updatedAt: '2026-08-02T00:00:00.000Z' }),
      baseNote({ id: 2, pinned: true, updatedAt: '2026-08-01T00:00:00.000Z' }),
      baseNote({ id: 3, pinned: false, updatedAt: '2026-08-03T00:00:00.000Z' }),
    ];
    expect(sortNotes(notes).map((n) => n.id)).toEqual([2, 3, 1]);
  });
});
