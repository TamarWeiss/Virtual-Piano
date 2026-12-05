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
  const stopCurrentNote = () => {
    if (activeNoteRef.current !== null) {
      const prev = activeNoteRef.current;
      activeNoteRef.current = null;
      onNoteEnd(prev);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>, pressedNote: number = note) => {
    if (!isPointerDownRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stopCurrentNote();
    activeNoteRef.current = pressedNote;
    onNoteStart(pressedNote);
  };

  const handlePointerMove: React.PointerEventHandler<HTMLButtonElement> = (e) => {
    if (!isPointerDownRef.current) return;

    // If a mouse button was released outside the window without firing pointerup
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      handleRelease(e);
      return;
    }

    const keyEl = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('[data-note]');
    const hoveredNote = keyEl ? Number(keyEl.dataset.note) : undefined;

    if (hoveredNote == undefined || hoveredNote === activeNoteRef.current) return;

    handlePointerDown(e, hoveredNote);
  };

  const handleRelease: React.PointerEventHandler<HTMLButtonElement> = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isPointerDownRef.current = false;
    stopCurrentNote();
  };

  return (
    <button
      data-note={note}
      className={`flex flex-col justify-end font-bold pb-4 ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
      onPointerDown={(e) => {
        isPointerDownRef.current = true;
        handlePointerDown(e);
      }}
      onPointerEnter={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handleRelease}
      onPointerCancel={handleRelease}
      onLostPointerCapture={() => {
        isPointerDownRef.current = false;
        stopCurrentNote();
      }}
    >
      <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
      {name}
    </button>
  );
};

export default PianoKey;
