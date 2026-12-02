'use client';
import { useTranslation } from '../components/I18nProvider';

import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/use-motion-playback';

export function StudioDialog({
  open,
  title,
  description,
  onClose,
  onClosed,
  children,
  className,
  id,
}: {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  onClosed?: () => void;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
  }, [open]);

  const t = useTranslation();
  return (
    <motion.dialog
      ref={ref}
      id={id}
      onClose={() => {
        onClose();
        onClosed?.();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      initial={false}
      animate={{ opacity: open ? 1 : 0, y: open || reduced ? 0 : 8 }}
      transition={{ duration: reduced ? 0 : 0.18, ease: 'easeOut' }}
      onAnimationComplete={() => {
        if (!open) ref.current?.close();
      }}
      aria-label={title}
      className={cn(
        'm-auto max-h-[calc(100dvh-3rem)] w-11/12 max-w-5xl overflow-auto rounded-2xl border border-outline-variant bg-white p-0 text-on-surface shadow-xl backdrop:bg-slate-950/35',
        className,
      )}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-outline-variant bg-white px-6 py-4">
        <div>
          <h2 className="text-balance text-lg font-bold">{title}</h2>
          <p className="mt-1 text-pretty text-sm text-on-surface-variant">{description}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('Close {name}', { name: title })}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>
      {children}
    </motion.dialog>
  );
}
