// No storage. Clearing a note keeps just one reversible edit, owned by the open card.
export interface WritingPlace {
  start: number;
  end: number;
  direction: 'forward' | 'backward' | 'none';
  scrollTop: number;
}

export interface Note {
  topic: number;
  message: string;
  reference?: string;
}

export interface Draft extends Note {
  cleared?: { note: Note; place?: WritingPlace };
}

export const blankNote: Draft = { topic: 2, message: '' };

type Action =
  | { type: 'edit'; changes: Partial<Note> }
  | { type: 'clear'; place?: WritingPlace }
  | { type: 'undo' | 'close' | 'leave' };

export function hasDraft(note: Note) {
  return Boolean(note.message || note.reference || note.topic !== blankNote.topic);
}

export function postcardDraft(state: Draft, action: Action): Draft {
  const { cleared, ...note } = state;
  switch (action.type) {
    case 'edit': return { ...note, ...action.changes };
    case 'clear': return hasDraft(note) ? { ...blankNote, cleared: { note, place: action.place } } : state;
    case 'undo': return cleared?.note ?? state;
    case 'close': return cleared ? blankNote : state;
    case 'leave': return blankNote;
  }
}
