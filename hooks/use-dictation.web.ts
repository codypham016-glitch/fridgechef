import { useEffect, useRef, useState } from 'react';

import type { Dictation } from './use-dictation';

type Recognition = {
  continuous: boolean;
  lang: string;
  onresult: (event: {
    resultIndex: number;
    results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
  }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionClass = new () => Recognition;

function getRecognition(): RecognitionClass | undefined {
  const scope = globalThis as {
    SpeechRecognition?: RecognitionClass;
    webkitSpeechRecognition?: RecognitionClass;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

/** Speech to text by the browser itself. Null where the browser has none, such as Firefox. */
export function useDictation(onWords: (words: string) => void): Dictation | null {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const active = useRef<Recognition | null>(null);
  const latest = useRef(onWords);

  useEffect(() => {
    latest.current = onWords;
  });
  useEffect(() => () => active.current?.abort(), []);

  const Recognition = getRecognition();
  if (!Recognition) return null;

  function start() {
    if (active.current || !Recognition) return;
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.lang = navigator.language;
    recognition.onresult = ({ resultIndex, results }) => {
      for (let index = resultIndex; index < results.length; index += 1) {
        const words = results[index]?.isFinal ? results[index]?.[0]?.transcript.trim() : '';
        if (words) latest.current(words);
      }
    };
    recognition.onerror = ({ error: reason }) => {
      if (reason === 'not-allowed') {
        setError('Microphone access is off. Allow it in your browser, or type instead.');
      } else if (reason !== 'aborted' && reason !== 'no-speech') {
        setError("We couldn't hear you. Try again, or type instead.");
      }
    };
    recognition.onend = () => {
      active.current = null;
      setListening(false);
    };
    active.current = recognition;
    setError(null);
    setListening(true);
    recognition.start();
  }

  return { listening, error, start, stop: () => active.current?.stop() };
}
