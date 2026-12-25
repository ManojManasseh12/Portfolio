import { useEffect, useRef, useState } from 'react';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';

const TYPE_MS = 70;
const DELETE_MS = 40;
const HOLD_MS = 1600;
const PAUSE_MS = 300;
const INITIAL_DELAY_MS = 400;

/**
 * Looping type/delete heading phrase. Only this component re-renders while
 * typing; layout is reserved via stacked invisible copies of every phrase.
 * Typing timers pause while offscreen or when the tab is hidden.
 */
const Typewriter = ({ phrases = [], ready = false }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldAnimate = ready && !prefersReducedMotion;

  const rootRef = useRef(null);
  const machineRef = useRef({
    phraseIndex: 0,
    charIndex: 0,
    next: { action: 'typeNext', delay: INITIAL_DELAY_MS },
  });

  const [text, setText] = useState('');
  const [isSolid, setIsSolid] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden
  );

  useEffect(() => {
    if (!shouldAnimate || !rootRef.current || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setIsInView(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    observer.observe(rootRef.current);

    const handleVisibilityChange = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    handleVisibilityChange();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [shouldAnimate]);

  const isPaused = !isInView || !isPageVisible;

  useEffect(() => {
    if (!shouldAnimate || isPaused || phrases.length === 0) return undefined;

    let cancelled = false;
    let timerId = null;
    const machine = machineRef.current;

    let actions;

    const schedule = (action, delay) => {
      machine.next = { action, delay };
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        timerId = null;
        if (!cancelled) actions[action]();
      }, delay);
    };

    const typeNext = () => {
      const phrase = phrases[machine.phraseIndex] ?? '';
      if (machine.charIndex < phrase.length) {
        machine.charIndex += 1;
        setText(phrase.slice(0, machine.charIndex));
        setIsSolid(true);
        schedule('typeNext', TYPE_MS);
      } else {
        setIsSolid(false);
        schedule('deleteNext', HOLD_MS);
      }
    };

    const deleteNext = () => {
      const phrase = phrases[machine.phraseIndex] ?? '';
      if (machine.charIndex > 0) {
        machine.charIndex -= 1;
        setText(phrase.slice(0, machine.charIndex));
        setIsSolid(true);
        schedule('deleteNext', DELETE_MS);
      } else {
        setIsSolid(false);
        schedule('startNextPhrase', PAUSE_MS);
      }
    };

    const startNextPhrase = () => {
      machine.phraseIndex = (machine.phraseIndex + 1) % phrases.length;
      machine.charIndex = 0;
      setIsSolid(true);
      schedule('typeNext', TYPE_MS);
    };

    actions = { typeNext, deleteNext, startNextPhrase };

    const pending = machine.next;
    schedule(pending?.action || 'typeNext', pending?.delay ?? INITIAL_DELAY_MS);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [shouldAnimate, isPaused, phrases]);

  if (phrases.length === 0) return null;

  // Reduced motion: static first phrase, no cursor, no timers.
  if (prefersReducedMotion) {
    return <span className="whitespace-nowrap">{phrases[0]}</span>;
  }

  const cursorBlink = shouldAnimate && !isPaused && !isSolid;

  return (
    <span ref={rootRef} className="inline-grid align-bottom">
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
          className={`inline-block w-[2px] h-[1em] ml-0.5 align-[-0.12em] bg-brand ${
            cursorBlink ? 'animate-blink' : 'opacity-100'
          }`}
        />
      </span>
    </span>
  );
};

export default Typewriter;
