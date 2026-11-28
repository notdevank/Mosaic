import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store/useStore';

interface UserSetupModalProps {
  onCompleted: () => void;
}

export const UserSetupModal: React.FC<UserSetupModalProps> = ({ onCompleted }) => {
  const { updateUserSettings } = useStore();
  const [userName, setUserName] = useState('');
  const [enablePin, setEnablePin] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!userName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }

    if (enablePin) {
      if (pinCode.length !== 4 || !/^\d{4}$/.exec(pinCode)) {
        setErrorMsg('Please enter a 4-digit numeric passcode.');
        return;
      }
      if (pinCode !== confirmPin) {
        setErrorMsg('Passcodes do not match. Please verify.');
        return;
      }
    }

    updateUserSettings({
      userName: userName.trim(),
      pinEnabled: enablePin,
      pinCode: enablePin ? pinCode : '',
      hasCompletedTutorial: true
    });

    onCompleted();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-warm-bg dark:bg-warm-bg-dark text-primary-text dark:text-primary-text-dark flex items-center justify-center p-4 select-none overflow-hidden">
      {/* Subtle atmospheric radial wash */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[340px] rounded-full bg-sage-500/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0.4, y: 8, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md p-8 rounded-2xl bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark shadow-elevated space-y-6"
      >
        {/* Header Brand */}
        <div className="flex items-center gap-3.5 border-b border-warm-border dark:border-warm-border-dark pb-5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sage-500 to-sage-600 flex items-center justify-center shadow-subtle ring-1 ring-black/5 dark:ring-white/10 shrink-0">
            <div className="grid grid-cols-2 gap-1 w-5 h-5">
              <div className="bg-white/95 rounded-[2px]" />
              <div className="bg-white/65 rounded-[2px]" />
              <div className="bg-white/45 rounded-[2px]" />
              <div className="bg-white/95 rounded-[2px]" />
            </div>
          </div>
          <div>
            <h2 className="font-serif text-2xl font-medium tracking-tight text-primary-text dark:text-primary-text-dark">Welcome to Mosaic</h2>
            <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Your calm, local-first personal workspace</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-primary-text dark:text-zinc-200 mb-1.5">
              What should Mosaic call you?
            </label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Devank"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark rounded-xl px-4 py-3 text-sm text-primary-text dark:text-primary-text-dark placeholder-primary-secondary/70 dark:placeholder-zinc-500 focus:outline-none focus:border-sage-500"
            />
          </div>

          <div className="rounded-xl bg-warm-subtle/60 dark:bg-warm-subtle-dark/80 border border-warm-border dark:border-warm-border-dark p-3.5 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sage-600 dark:text-sage-400" />
                <div>
                  <div className="text-xs font-medium text-primary-text dark:text-zinc-200">Lock with 4-digit passcode</div>
                  <div className="text-[11px] text-primary-secondary dark:text-zinc-400">Optional — you can also set this later in Settings</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={enablePin}
                onChange={(e) => setEnablePin(e.target.checked)}
                className="w-4 h-4 rounded accent-sage-500"
              />
            </label>

            {enablePin && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-zinc-400 mb-1">Passcode</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="••••"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-center text-sm font-mono tracking-widest text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-primary-secondary dark:text-zinc-400 mb-1">Confirm</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="••••"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-2 text-center text-sm font-mono tracking-widest text-primary-text dark:text-white focus:outline-none focus:border-sage-500"
                  />
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-300 text-center font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-sage-500 hover:bg-sage-600 active:scale-[0.985] text-white font-medium text-xs tracking-wide transition-quiet shadow-subtle"
          >
            <span>Enter Mosaic</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
