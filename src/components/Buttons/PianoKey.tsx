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
  isPointerDown: RefObject<boolean>;
};

const PianoKey = ({ note, name, keybind, isBlack, isActive, onNoteStart, onNoteEnd, isPointerDown }: props) => {
  const sources = useRef<Set<NoteSource>>(new Set());
  const prevNote = useRef<number>(note);

  //for the purpose of detecting octave switch
  useEffect(() => {
    if (prevNote.current === note) return;

    if (sources.current.size > 0) {
      onNoteEnd(prevNote.current, sources.current);
      onNoteStart(note, sources.current);
    }
    prevNote.current = note;
  }, [note, onNoteEnd, onNoteStart]);

  return (
    <button
      className={`flex flex-col justify-end font-bold pb-4 touch-none ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        onNoteStart(note, [e.pointerType]);
        //disables touch's implicit pointer capture
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        sources.current.add(e.pointerType);
      }}
      onPointerEnter={(e) => {
        if (!isPointerDown.current) return;
        onNoteStart(note, [e.pointerType]);
        sources.current.add(e.pointerType);
      }}
      onPointerLeave={(e) => {
        if (!isPointerDown.current) return;
        onNoteEnd(note, [e.pointerType]);
        sources.current.delete(e.pointerType);
      }}
      onPointerUp={(e) => {
        onNoteEnd(note, [e.pointerType]);
        sources.current.delete(e.pointerType);
      }}
      onPointerCancel={(e) => {
        onNoteEnd(note, [e.pointerType]);
        sources.current.delete(e.pointerType);
      }}
    >
      <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
      {name}
    </button>
  );
};

export default PianoKey;
