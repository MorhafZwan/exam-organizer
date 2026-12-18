import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, CheckCircle2 } from 'lucide-react';

const MODES = {
  focus: { label: 'تركيز', minutes: 25, color: 'var(--gold)' },
  short: { label: 'راحة قصيرة', minutes: 5, color: 'var(--grass)' },
  long: { label: 'راحة طويلة', minutes: 15, color: '#5B8DEF' },
};

export default function Pomodoro({ onComplete }) {
  const [mode, setMode] = useState('focus');
  const [remaining, setRemaining] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [cycles, setCycles] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          handleComplete();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const handleComplete = () => {
    setRunning(false);
    if (mode === 'focus') {
      setCycles((c) => c + 1);
      if (onComplete) onComplete();
    }
    const next = mode === 'focus' ? 'short' : 'focus';
    setMode(next);
    setRemaining(MODES[next].minutes * 60);
  };

  const switchMode = (m) => {
    setRunning(false);
    setMode(m);
    setRemaining(MODES[m].minutes * 60);
  };

  const reset = () => {
    setRunning(false);
    setRemaining(MODES[mode].minutes * 60);
  };

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const pct = ((MODES[mode].minutes * 60 - remaining) / (MODES[mode].minutes * 60)) * 100;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(MODES).map(([k, v]) => (
          <button
            key={k}
            onClick={() => switchMode(k)}
            className={`btn !py-2 text-xs ${mode === k ? 'primary' : 'ghost'}`}
          >
            {k === 'focus' && <CheckCircle2 size={14} />}
            {k !== 'focus' && <Coffee size={14} />}
            {v.label}
          </button>
        ))}
      </div>

      <div className="relative grid place-items-center py-4">
        <div className="relative w-56 h-56 grid place-items-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-black/10 dark:text-white/10"
            />
            <motion.circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke={MODES[mode].color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 45}
              strokeDashoffset={2 * Math.PI * 45 * (1 - pct / 100)}
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <div className="text-center relative z-10">
            <b className="text-5xl font-mono font-display" style={{ color: MODES[mode].color }}>
              {mins}:{secs}
            </b>
            <p className="muted text-xs mt-2">{MODES[mode].label}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 justify-center">
        <button
          className="btn primary"
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'إيقاف مؤقت' : 'ابدأ'}
        </button>
        <button className="btn ghost" onClick={reset}>
          <RotateCcw size={16} /> إعادة
        </button>
      </div>

      <p className="text-center muted text-xs">
        جلسات التركيز المكتملة اليوم: <b className="gold">{cycles}</b>
      </p>
    </div>
  );
}
