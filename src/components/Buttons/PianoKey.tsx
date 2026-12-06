import type { RefObject } from 'react';
import type { NoteSource } from '../../hooks/useSynth';

type props = {
  note: number;
  name: string;
  keybind: string;
  isBlack: boolean;
  isActive: boolean;
  onNoteStart: (note: number, source: NoteSource) => void;
  onNoteEnd: (note: number, source: NoteSource) => void;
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
}: props) => (
  <button
    data-note={note}
    className={`flex flex-col justify-end font-bold pb-4 touch-none ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
    onPointerDown={(e) => {
      onNoteStart(note, e.pointerType);
      if (e.pointerType === 'touch') activeNoteRef.current = note;
    }}
    onPointerEnter={(e) => {
      if (!isPointerDown.current) return;
      onNoteStart(note, e.pointerType);
    }}
    onPointerMove={(e) => {
      if (!isPointerDown.current || e.pointerType !== 'touch') return;

      const keyEl = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('[data-note]');
      const hoveredNote = Number(keyEl?.dataset.note);

      if (!hoveredNote && activeNoteRef.current) {
        onNoteEnd(activeNoteRef.current, e.pointerType);
        activeNoteRef.current = null;
      }

      if (hoveredNote && hoveredNote !== activeNoteRef.current) {
        if (activeNoteRef.current) onNoteEnd(activeNoteRef.current, e.pointerType);
        activeNoteRef.current = hoveredNote;
        onNoteStart(hoveredNote, e.pointerType);
      }
    }}
    onPointerLeave={(e) => {
      if (!isPointerDown.current) return;
      onNoteEnd(note, e.pointerType);
    }}
    onPointerUp={(e) => {
      if (e.pointerType === 'touch') {
        if (activeNoteRef.current) onNoteEnd(activeNoteRef.current, e.pointerType);
        activeNoteRef.current = null;
      } else {
        onNoteEnd(note, e.pointerType);
      }
    }}
    onPointerCancel={(e) => {
      if (e.pointerType === 'touch') {
        if (activeNoteRef.current) onNoteEnd(activeNoteRef.current, e.pointerType);
        activeNoteRef.current = null;
      } else {
        onNoteEnd(note, e.pointerType);
      }
    }}
  >
    <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
    {name}
  </button>
);

export default PianoKey;
