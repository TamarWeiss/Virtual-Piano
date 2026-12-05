import type { RefObject } from 'react';

type props = {
  note: number;
  name: string;
  keybind: string;
  isBlack: boolean;
  isActive: boolean;
  onNoteStart: (note: number) => void;
  onNoteEnd: (note: number) => void;
  isPointerDownRef: RefObject<boolean>;
  activeNoteRef: RefObject<number | null>;
};

const PianoKey = ({
  note,
  name,
  keybind,
  isBlack,
  isActive,
  onNoteStart,
  onNoteEnd,
  isPointerDownRef,
  activeNoteRef,
}: props) => {
  const switchNote = (note: number) => {
    if (activeNoteRef.current === note) return;

    if (activeNoteRef.current !== null) {
      const prev = activeNoteRef.current;
      activeNoteRef.current = null;
      onNoteEnd(prev);
    }

    activeNoteRef.current = note;
    onNoteStart(note);
  };

  const handlePointerUp = () => {
    if (!isPointerDownRef.current) return;
    if (activeNoteRef.current !== null) {
      const prev = activeNoteRef.current;
      activeNoteRef.current = null;
      onNoteEnd(prev);
    }
  };

  return (
    <button
      data-note={note}
      className={`flex flex-col justify-end font-bold pb-4 ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
      onPointerDown={() => {
        switchNote(note);
      }}
      onPointerEnter={() => {
        if (!isPointerDownRef.current) return;
        switchNote(note);
      }}
      onPointerLeave={handlePointerUp}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
      {name}
    </button>
  );
};

export default PianoKey;
