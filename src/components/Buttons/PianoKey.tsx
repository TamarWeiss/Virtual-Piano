import type { RefObject } from 'react';

type props = {
  note: number;
  name: string;
  keybind: string;
  isBlack: boolean;
  isActive: boolean;
  onNoteStart: (note: number) => void;
  onNoteEnd: (note: number) => void;
  isPointerDown: RefObject<boolean>;
};

const PianoKey = ({ note, name, keybind, isBlack, isActive, onNoteStart, onNoteEnd, isPointerDown }: props) => (
  <button
    className={`flex flex-col justify-end font-bold pb-4 ${isBlack ? 'black' : 'white'}${isActive ? ' active' : ''}`}
    onPointerDown={() => onNoteStart(note)}
    onPointerEnter={() => {
      if (!isPointerDown.current) return;
      onNoteStart(note);
    }}
    onPointerLeave={() => {
      if (!isPointerDown.current) return;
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
