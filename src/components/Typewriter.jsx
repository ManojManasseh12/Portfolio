import { useEffect, useState } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const TYPE_MS = 70;
const DELETE_MS = 40;
const HOLD_MS = 1600;
const PAUSE_MS = 300;
const INITIAL_DELAY_MS = 400;

/**
 * Looping type/delete heading phrase. Only this component re-renders while
 * typing; layout is reserved via stacked invisible copies of every phrase.
 */
const Typewriter = ({ phrases = [], ready = false }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldAnimate = ready && !prefersReducedMotion;

  const [text, setText] = useState('');
  const [isSolid, setIsSolid] = useState(false);

  useEffect(() => {
    if (!shouldAnimate || phrases.length === 0) return undefined;

    let cancelled = false;
    let timerId = null;
    let phraseIndex = 0;
    let charIndex = 0;

    const schedule = (callback, delay) => {
      timerId = window.setTimeout(() => {
        if (!cancelled) callback();
      }, delay);
    };

    function startNextPhrase() {
      phraseIndex = (phraseIndex + 1) % phrases.length;
      charIndex = 0;
      setIsSolid(true);
      schedule(typeNext, TYPE_MS);
    }

    function deleteNext() {
      const phrase = phrases[phraseIndex] ?? '';
      if (charIndex > 0) {
        charIndex -= 1;
        setText(phrase.slice(0, charIndex));
        setIsSolid(true);
        schedule(deleteNext, DELETE_MS);
      } else {
        setIsSolid(false);
        schedule(startNextPhrase, PAUSE_MS);
      }
    }

    function typeNext() {
      const phrase = phrases[phraseIndex] ?? '';
      if (charIndex < phrase.length) {
        charIndex += 1;
        setText(phrase.slice(0, charIndex));
        setIsSolid(true);
        schedule(typeNext, TYPE_MS);
      } else {
        setIsSolid(false);
        schedule(deleteNext, HOLD_MS);
      }
    }

    // First load: keep the empty line + blinking cursor for 400ms.
    schedule(typeNext, INITIAL_DELAY_MS);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [shouldAnimate, phrases]);

  if (phrases.length === 0) return null;

  // Reduced motion: static first phrase, no cursor, no timers.
  if (prefersReducedMotion) {
    return <span className="whitespace-nowrap">{phrases[0]}</span>;
  }

  const cursorBlink = shouldAnimate && !isSolid;

  return (
    <span className="inline-grid align-bottom">
      {/* Invisible copies reserve width of the longest phrase (incl. cursor room) and its height */}
      {phrases.map((phrase) => (
        <span
          key={phrase}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 whitespace-nowrap pr-1"
        >
          {phrase}
        </span>
      ))}

      <span className="col-start-1 row-start-1 whitespace-nowrap">
        {shouldAnimate ? text : ''}
        <span
          aria-hidden="true"
          className={`inline-block w-[2px] h-[1em] ml-0.5 align-[-0.12em] bg-[#52dec5] ${
            cursorBlink ? 'animate-blink' : 'opacity-100'
          }`}
        />
      </span>
    </span>
  );
};

export default Typewriter;
