import { useEffect, useRef, type RefObject } from 'react';
import type { NoteSource } from '../../hooks/useSynth';
import { useKeybinds } from '../../hooks/useKeybinds';
import { KEYBINDS } from '../../constants/pianoConfig';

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

  const playNote = (source: NoteSource) => {
    onNoteStart(note, [source]);
    sources.current.add(source);
  };

  const stopNote = (source: NoteSource) => {
    onNoteEnd(note, [source]);
    sources.current.delete(source);
  };

  useKeybinds({ [keybind]: { onKeyDown: () => playNote('keyboard'), onKeyUp: () => stopNote('keyboard') } });

  return (
    <button
      className={`flex flex-col justify-end font-bold pb-4 touch-none ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        //disables touch's implicit pointer capture
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        playNote(e.pointerType);
      }}
      onPointerEnter={(e) => {
        if (isPointerDown.current) playNote(e.pointerType);
      }}
      onPointerLeave={(e) => {
        if (isPointerDown.current) stopNote(e.pointerType);
      }}
      onPointerUp={(e) => stopNote(e.pointerType)}
      onPointerCancel={(e) => stopNote(e.pointerType)}
    >
      <span className='text-sm capitalize font-semibold opacity-50'>{KEYBINDS.Piano.keys[keybind]}</span>
      {name}
    </button>
  );
};

export default PianoKey;
