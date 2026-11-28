import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Delete } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { MosaicAmbientBG } from './MosaicAmbientBG';

interface PinLockScreenProps {
  onUnlocked: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ onUnlocked }) => {
  const { userSettings, updateUserSettings } = useStore();
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const targetPin = userSettings.pinCode || '';

  useEffect(() => {
    if (userSettings.pinCode && userSettings.pinEnabled === false) {
      updateUserSettings({ pinEnabled: true });
    }
  }, []);

  const processPin = (nextPin: string) => {
    const cleaned = nextPin.replace(/\D/g, '').slice(0, 4);
    setErrorMsg(null);
    setPinInput(cleaned);

    if (cleaned.length === 4) {
      if (cleaned === targetPin) {
        onUnlocked();
      } else {
        setErrorMsg('Incorrect passcode');
        setIsShaking(true);
        setTimeout(() => {
          setIsShaking(false);
          setPinInput('');
        }, 400);
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        if (pinInput.length < 4) processPin(pinInput + e.key);
      } else if (e.key === 'Backspace') {
        setErrorMsg(null);
        setPinInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        setErrorMsg(null);
        setPinInput('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pinInput, targetPin]);

  const handleDigitClick = (digit: string) => {
    if (pinInput.length >= 4) return;
    processPin(pinInput + digit);
  };

  const handleBackspace = () => {
    setErrorMsg(null);
    setPinInput((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setErrorMsg(null);
    setPinInput('');
  };

  return (
    <div className="fixed inset-0 z-[100] bg-warm-bg dark:bg-warm-bg-dark text-primary-text dark:text-primary-text-dark flex items-center justify-center p-6 select-none overflow-hidden">
      <MosaicAmbientBG />

      <motion.div
        initial={{ opacity: 0.4, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-xs p-8 rounded-3xl bg-warm-card/95 dark:bg-warm-card-dark/95 border border-warm-border dark:border-warm-border-dark shadow-elevated backdrop-blur-xl flex flex-col items-center space-y-7"
      >
        <div className="text-center space-y-1">
          <h1 className="font-serif text-2xl font-medium tracking-tight text-primary-text dark:text-primary-text-dark">
            {userSettings.userName ? userSettings.userName : 'Mosaic'}
          </h1>
          <p className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
            Enter your 4-digit passcode
          </p>
        </div>

        <motion.div
          animate={isShaking ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-center gap-3.5 py-1"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = pinInput.length > idx;
            return (
              <div
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                  filled
                    ? 'bg-sage-500 border-sage-500 scale-110 shadow-subtle'
                    : 'border-warm-border dark:border-warm-border-dark bg-transparent'
                }`}
              />
            );
          })}
        </motion.div>

        <div className="h-4 flex items-center justify-center">
          {errorMsg && (
            <div className="flex items-center gap-1 text-xs text-rose-500 font-mono">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-[210px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigitClick(digit)}
              className="w-14 h-14 mx-auto rounded-full bg-warm-subtle/80 dark:bg-warm-subtle-dark hover:bg-sage-500/15 dark:hover:bg-sage-500/20 active:scale-95 text-base font-mono font-medium text-primary-text dark:text-primary-text-dark border border-warm-border dark:border-warm-border-dark transition-quiet flex items-center justify-center"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            onClick={handleClear}
            className="w-14 h-14 mx-auto rounded-full text-xs font-mono text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white transition-quiet flex items-center justify-center"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={() => handleDigitClick('0')}
            className="w-14 h-14 mx-auto rounded-full bg-warm-subtle/80 dark:bg-warm-subtle-dark hover:bg-sage-500/15 dark:hover:bg-sage-500/20 active:scale-95 text-base font-mono font-medium text-primary-text dark:text-primary-text-dark border border-warm-border dark:border-warm-border-dark transition-quiet flex items-center justify-center"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className="w-14 h-14 mx-auto rounded-full text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-white transition-quiet flex items-center justify-center"
            title="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
