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
};

const PianoKey = ({ note, name, keybind, isBlack, isActive, onNoteStart, onNoteEnd, isPointerDownRef }: props) => (
  <button
    data-note={note}
    className={`flex flex-col justify-end font-bold pb-4 select-none ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
    onPointerDown={() => onNoteStart(note)}
    onPointerEnter={() => {
      if (!isPointerDownRef.current) return;
      onNoteStart(note);
    }}
    onPointerLeave={() => {
      if (!isPointerDownRef.current) return;
      onNoteEnd(note);
    }}
    onPointerUp={() => onNoteEnd(note)}
    onPointerCancel={() => onNoteEnd(note)}
  >
    <span className='text-sm capitalize font-semibold opacity-50'>{keybind}</span>
    {name}
  </button>
);

export default PianoKey;
