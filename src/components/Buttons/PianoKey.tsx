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
  const switchToNote = (nextNote: number) => {
    if (activeNoteRef.current === nextNote) return;

    if (activeNoteRef.current !== null) {
      const prev = activeNoteRef.current;
      activeNoteRef.current = null;
      onNoteEnd(prev);
    }

    activeNoteRef.current = nextNote;
    onNoteStart(nextNote);
  };

  const handlePointerLeave: React.PointerEventHandler<HTMLButtonElement> = (e) => {
    if (!isPointerDownRef.current) return;

    const keyEl = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('[data-note]');
    if (!keyEl) {
      isPointerDownRef.current = false;
    }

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
        isPointerDownRef.current = true;
        switchToNote(note);
      }}
      onPointerEnter={() => {
        if (!isPointerDownRef.current) return;
        switchToNote(note);
      }}
      onPointerLeave={handlePointerLeave}
      onPointerUp={() => {
        isPointerDownRef.current = false;
        if (activeNoteRef.current !== null) {
          const prev = activeNoteRef.current;
          activeNoteRef.current = null;
          onNoteEnd(prev);
        }
      }}
    >
      <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
      {name}
    </button>
  );
};

export default PianoKey;
