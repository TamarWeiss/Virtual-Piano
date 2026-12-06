import { useEffect, useRef, type RefObject } from 'react';
import type { NoteSource } from '../../hooks/useSynth';

type props = {
  note: number;
  name: string;
  keybind: string;
  isBlack: boolean;
  isActive: boolean;
  onNoteStart: (note: number, sources: Iterable<NoteSource>) => void;
  onNoteEnd: (note: number, sources: Iterable<NoteSource>) => void;
  activeNoteRef: RefObject<number | null>;
  isPointerDown: RefObject<boolean>;
};

const PianoKey = ({
  note,
  name,
  keybind,
  isBlack,
  isActive,
  onNoteStart,
  onNoteEnd,
  activeNoteRef,
  isPointerDown,
}: props) => {
  const sources = useRef<Set<NoteSource>>(new Set());
  const prevNote = useRef<number>(note);

  useEffect(() => {
    if (prevNote.current === note) return;

    if (sources.current.size > 0) {
      const hasTouch = sources.current.has('touch');
      const delta = hasTouch && activeNoteRef.current ? activeNoteRef.current - prevNote.current : 0;
      onNoteEnd(prevNote.current + delta, sources.current);
      onNoteStart(note + delta, sources.current);
      if (hasTouch && activeNoteRef.current) activeNoteRef.current = note + delta;
    }
    prevNote.current = note;
  }, [activeNoteRef, note, onNoteEnd, onNoteStart]);

  return (
    <button
      data-note={note}
      className={`flex flex-col justify-end font-bold pb-4 touch-none ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        onNoteStart(note, [e.pointerType]);
        if (e.pointerType === 'touch') activeNoteRef.current = note;
        sources.current.add(e.pointerType);
      }}
      onPointerEnter={(e) => {
        if (!isPointerDown.current) return;
        onNoteStart(note, [e.pointerType]);
        sources.current.add(e.pointerType);
      }}
      onPointerMove={(e) => {
        if (!isPointerDown.current || e.pointerType !== 'touch') return;

        const keyEl = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('[data-note]');
        const hoveredNote = Number(keyEl?.dataset.note);

        if (!hoveredNote && activeNoteRef.current) {
          onNoteEnd(activeNoteRef.current, [e.pointerType]);
          activeNoteRef.current = null;
        }

        if (hoveredNote && hoveredNote !== activeNoteRef.current) {
          if (activeNoteRef.current) onNoteEnd(activeNoteRef.current, [e.pointerType]);
          onNoteStart(hoveredNote, [e.pointerType]);
          activeNoteRef.current = hoveredNote;
        }
      }}
      onPointerLeave={(e) => {
        if (!isPointerDown.current) return;
        onNoteEnd(note, [e.pointerType]);
        sources.current.delete(e.pointerType);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === 'touch') {
          if (activeNoteRef.current) onNoteEnd(activeNoteRef.current, [e.pointerType]);
          activeNoteRef.current = null;
        } else {
          onNoteEnd(note, [e.pointerType]);
        }
        sources.current.delete(e.pointerType);
      }}
      onPointerCancel={(e) => {
        if (e.pointerType === 'touch') {
          if (activeNoteRef.current) onNoteEnd(activeNoteRef.current, [e.pointerType]);
          activeNoteRef.current = null;
        } else {
          onNoteEnd(note, [e.pointerType]);
        }
        sources.current.delete(e.pointerType);
      }}
    >
      <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
      {name}
    </button>
  );
};

export default PianoKey;
