import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import '../styles/piano.css';
import { MIN_OCTAVE, MAX_OCTAVE, KEYBINDS, clamp, ADSR_DEFAULTS, REVERB_DEFAULTS } from '../constants/pianoConfig';
import { useSynth } from '../hooks/useSynth';
import PianoKey from './Buttons/PianoKey';
import ControlPanel from './ControlPanel/ControlPanel';
import { PauseContext } from '../contexts/PauseContext';
import { usePointer } from '../hooks/usePointer';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BLACK_KEY_MASK = 0x54a;
const DEFAULT_OCTAVE = 4;

const Piano = () => {
  const [baseOctave, setBaseOctave] = useState<number>(DEFAULT_OCTAVE);
  const synth = useSynth({ waveform: 'square', adsr: ADSR_DEFAULTS, reverb: { active: false, ...REVERB_DEFAULTS } });
  const disabled = useContext(PauseContext);
  const prevDisabledRef = useRef(false);
  const isPointerDown = usePointer();

  useEffect(() => {
    if (disabled && !prevDisabledRef.current) {
      synth.stopAll();
      synth.setConfig((prev) => ({ ...prev, sustain: false }));
    }
    if (disabled !== prevDisabledRef.current) prevDisabledRef.current = disabled;
  }, [disabled, synth]);

  const shiftOctave = (delta: number) => {
    setBaseOctave((prev) => clamp(prev + delta, MIN_OCTAVE, MAX_OCTAVE));
    if (synth.config.sustain) synth.sustainAll();
  };

  const onSustainRelease = () => {
    synth.setConfig((prev) => ({ ...prev, sustain: false }));
    synth.stopSustained();
  };

  const keys = useMemo(
    () =>
      Object.keys(KEYBINDS.Piano.keys).map((keybind, index) => {
        const note = (baseOctave + 1) * 12 + index;
        return {
          keybind,
          note,
          name: `${NOTE_NAMES[note % 12]}${Math.floor(note / 12) - 1}`,
          isBlack: ((BLACK_KEY_MASK >> (note % 12)) & 1) === 1,
        };
      }),
    [baseOctave],
  );

  const whiteKeyCount = useMemo(
    () => Object.values(keys).reduce((count, key) => count + Number(!key.isBlack), 0),
    [keys],
  );

  return (
    <div
      className='piano flex flex-col grow min-h-min min-w-min rounded-2xl gap-1 px-12'
      style={{ '--white-key-count': whiteKeyCount } as React.CSSProperties}
    >
      <ControlPanel
        baseOctave={baseOctave}
        shiftOctave={shiftOctave}
        config={synth.config}
        setConfig={synth.setConfig}
        onSustainRelease={onSustainRelease}
      />

      <div className='flex grow'>
        {keys.map(({ note, name, isBlack, keybind }, i) => (
          <PianoKey
            key={i}
            note={note}
            name={name}
            keybind={keybind}
            isBlack={isBlack}
            isActive={synth.activeKeys.has(note)}
            onNoteStart={synth.playNote}
            onNoteEnd={synth.stopNote}
            isPointerDown={isPointerDown}
          />
        ))}
      </div>
    </div>
  );
};

export default Piano;
