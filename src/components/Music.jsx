import { useEffect, useRef, useState } from 'react';
import './music.css';

const letters = 'AWSEDFTGYHUJKOLP;';
const notes = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const sounds = {
  Keyboard: { octave: 0, decay: 2.6, harmonics: [1, 0.42, 0.18, 0.13, 0.06, 0.03] },
  Guitar: { octave: -1, decay: 1.55, harmonics: [0.8, 0.65, 0.4, 0.05, 0.22, 0.12, 0.08, 0.04] },
  Bass: { octave: -2, decay: 2, harmonics: [1, 0.52, 0.14, 0.08] },
};

// Each gesture owns a voice, so lifting one finger never cuts off another.
function playNote(context, index, sound) {
  const { octave, decay, harmonics } = sounds[sound];
  const now = context.currentTime;
  const frequency = 261.6256 * 2 ** (octave + index / 12);
  const envelope = context.createGain();
  const release = context.createGain();
  envelope.connect(release).connect(context.destination);
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(0.17, now + 0.006);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + decay);
  harmonics.forEach((volume, i) => {
    const oscillator = context.createOscillator();
    const partial = context.createGain();
    oscillator.frequency.value = frequency * (i + 1);
    partial.gain.setValueAtTime(volume, now);
    partial.gain.exponentialRampToValueAtTime(0.0001, now + (decay * 2) / (i + 1));
    oscillator.connect(partial).connect(envelope);
    oscillator.start();
    oscillator.stop(now + decay);
  });
  return () => {
    const time = context.currentTime;

    release.gain.setTargetAtTime(0, time, 0.055);
  };
}

export default function Music() {
  const section = useRef(null);
  const audio = useRef(null);
  const [sound, setSound] = useState('Keyboard');
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const root = section.current;
    const keys = root.querySelectorAll('[data-note]');
    const voices = new Map();
    function stop(id) {
      const voice = voices.get(id);
      if (!voice) return;
      voice.release();
      voices.delete(id);
      if (!Array.from(voices.values()).some((other) => other.key === voice.key))
        voice.key.removeAttribute('data-playing');
    }
    function stopAll() {
      for (const id of voices.keys()) stop(id);
    }
    function start(id, key) {
      if (voices.get(id)?.key === key) return;
      stop(id);
      if (!key) return;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        const context = (audio.current ||= new Audio());
        if (context.state !== 'running') context.resume().catch(() => setUnavailable(true));
        const release = playNote(context, Number(key.dataset.note), sound);
        voices.set(id, { key, release });
        key.setAttribute('data-playing', '');
      } catch {
        setUnavailable(true);
      }
    }
    function down(e) {
      if (e.button !== 0 || !e.target.matches('[data-note]')) return;
      root.setPointerCapture(e.pointerId);
      start(e.pointerId, e.target);
    }
    function slide(e) {
      if (root.hasPointerCapture(e.pointerId))
        start(e.pointerId, document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-note]'));
    }
    function up(e) {
      stop(e.pointerId);
    }
    function type(e) {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest('input,textarea,select,[contenteditable]')
      )
        return;
      const rect = root.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.65 || rect.bottom < window.innerHeight * 0.35) return;
      const index = letters.indexOf(e.key.toUpperCase());
      if (index >= 0) start(e.code, keys[index]);
      else if ((e.key === ' ' || e.key === 'Enter') && e.target.matches('[data-note]')) {
        e.preventDefault();
        start(e.code, e.target);
      }
    }
    function lift(e) {
      stop(e.code);
    }
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', slide);
    root.addEventListener('lostpointercapture', up);
    window.addEventListener('keydown', type);
    window.addEventListener('keyup', lift);
    window.addEventListener('blur', stopAll);
    return () => {
      stopAll();
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', slide);
      root.removeEventListener('lostpointercapture', up);
      window.removeEventListener('keydown', type);
      window.removeEventListener('keyup', lift);
      window.removeEventListener('blur', stopAll);
    };
  }, [sound]);
  useEffect(
    () => () => {
      audio.current?.close();
      audio.current = null;
    },
    [],
  );
  let whites = 0;
  return (
    <section id="music" ref={section} aria-labelledby="music-title">
      <div className="music-copy">
        <div>
          <p>A break from code</p>
          <h2 className="display" id="music-title">
            Play a few
            <br />
            notes.
          </h2>
        </div>
        <div className="sound-options">
          <div role="group" aria-label="Instrument">
            {Object.keys(sounds).map((name) => (
              <button key={name} onClick={() => setSound(name)} aria-pressed={name === sound}>
                {name}
              </button>
            ))}
          </div>
          <p>Tap the keys, drag across them, or use the letters on your keyboard.</p>
          <p>Try holding A, D and G together.</p>
          {unavailable && (
            <p role="alert">Audio is unavailable. Check your browser’s sound permissions.</p>
          )}
        </div>
      </div>
      <div className="piano" role="group" aria-label="Playable piano">
        {[...letters].map((letter, i) => {
          const note = notes[i % 12];
          const sharp = note.includes('♯');
          if (!sharp) whites++;
          return (
            <button
              key={letter}
              data-note={i}
              className={sharp ? 'sharp' : ''}
              style={sharp ? { left: whites * 10 + '%' } : undefined}
              aria-label={note + (4 + sounds[sound].octave + Math.floor(i / 12)) + ' – ' + letter}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </section>
  );
}
