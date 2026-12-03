'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { GalleryEntry } from '../../content/gallery/types';
import { useTranslation } from '../components/I18nProvider';
import Link from '../components/LocaleLink';
import { useInView } from '../lib/use-in-view';
import styles from './gallery.module.css';
import { WorkThumbnail } from './WorkThumbnail';

const subscribeVisibility = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
};

/** The generated image records each work's own dimensions. Rows share only a height. */
function WallArtwork({ entry }: { entry: GalleryEntry }) {
  const ratio = entry.thumbnail ? entry.thumbnail.width / entry.thumbnail.height : 1.1;
  return (
    <div
      className={styles.wallArtwork}
      style={{ width: `calc(var(--wall-paper-height) * ${ratio})` }}
    >
      <WorkThumbnail entry={entry} eager />
    </div>
  );
}

type Selection = {
  entry: GalleryEntry;
  width: number;
  ratio: number;
  triggerId: string;
  origin: { x: number; y: number; width: number };
};

function FocusArtwork({ selection, children }: { selection: Selection; children: ReactNode }) {
  const reduced = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<{ x: number; y: number; scale: number }>();
  useLayoutEffect(() => {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    setFrom({
      x: selection.origin.x - (rect.left + rect.width / 2),
      y: selection.origin.y - (rect.top + rect.height / 2),
      scale: selection.origin.width / rect.width,
    });
  }, [selection]);
  return (
    <div
      ref={frame}
      className={styles.focusArtwork}
      style={{ width: selection.width, aspectRatio: 1 / selection.ratio }}
    >
      {from && (
        <motion.div
          initial={reduced ? { opacity: 0 } : { ...from, rotate: -10, opacity: 0.8 }}
          animate={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { ...from, rotate: -10, opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.36, ease: 'easeOut' }}
        >
          <div aria-hidden="true" inert>
            {children}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function ExhibitionWall({ entries }: { entries: GalleryEntry[] }) {
  const t = useTranslation();
  const reduced = useReducedMotion();
  const visible = useSyncExternalStore(
    subscribeVisibility,
    () => !document.hidden,
    () => false,
  );
  const { ref, inView } = useInView<HTMLDivElement>({ once: false, threshold: 0.05 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState<Element>();
  const [selected, setSelected] = useState<Selection>();
  const [previewOpen, setPreviewOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const split = Math.ceil(entries.length / 2);
  const rows = [entries.slice(0, split), entries.slice(split)].filter((row) => row.length);
  const stopped =
    paused || hovered || !!keyboardFocus || !!selected || !visible || !inView || !!reduced;
  const transition = { duration: reduced ? 0 : 0.2, ease: 'easeOut' as const };

  useLayoutEffect(() => {
    if (keyboardFocus?.hasAttribute('data-wall-card')) {
      keyboardFocus.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });
    }
  }, [keyboardFocus]);

  function open(entry: GalleryEntry, button: HTMLButtonElement, triggerId: string) {
    const paper = button.querySelector<HTMLElement>('[data-wall-paper]')!;
    const rect = paper.getBoundingClientRect();
    const ratio = paper.offsetHeight / Math.max(1, paper.offsetWidth);
    const mobile = window.innerWidth < 900;
    trigger.current = button;
    setSelected({
      entry,
      triggerId,
      ratio,
      width: Math.max(
        100,
        Math.min(
          mobile ? window.innerWidth - 80 : window.innerWidth * 0.46,
          520,
          (window.innerHeight - (mobile ? 400 : 120)) / Math.max(0.2, ratio),
        ),
      ),
      origin: {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: paper.offsetWidth,
      },
    });
    setPreviewOpen(true);
  }

  function close() {
    // Re-measure only at dismissal: the viewport may have changed while reading.
    const paper = trigger.current?.querySelector<HTMLElement>('[data-wall-paper]');
    if (paper && selected) {
      const rect = paper.getBoundingClientRect();
      setSelected({
        ...selected,
        origin: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: paper.offsetWidth,
        },
      });
    }
    setPreviewOpen(false);
  }

  return (
    <>
      <div
        ref={ref}
        className={styles.flowWall}
        data-compact={entries.length < 4}
        data-keyboard={!!keyboardFocus}
        aria-label={t('Featured artworks')}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={(event) =>
          setKeyboardFocus(event.target.matches(':focus-visible') ? event.target : undefined)
        }
        onBlurCapture={(event) => {
          if (!selected && !event.currentTarget.contains(event.relatedTarget))
            setKeyboardFocus(undefined);
        }}
      >
        <div className={styles.wallViewport}>
          <div className={styles.wallTracks} data-paused={stopped}>
            {rows.map((row, rowIndex) => (
              <div className={styles.wallRow} key={rowIndex}>
                <div className={styles.wallTrack}>
                  {[0, 1, 2].map((copy) => (
                    <div
                      key={copy}
                      className={styles.wallSet}
                      aria-hidden={copy ? true : undefined}
                    >
                      {row.map((entry) => (
                        <button
                          key={entry.slug}
                          type="button"
                          className={styles.wallCard}
                          data-wall-card={entry.slug}
                          data-wall-copy={copy}
                          data-selected={
                            selected?.triggerId === `${rowIndex}-${copy}-${entry.slug}`
                          }
                          aria-label={t('Preview work: {title}', { title: entry.title })}
                          aria-haspopup="dialog"
                          aria-expanded={selected?.entry.slug === entry.slug}
                          tabIndex={copy ? -1 : 0}
                          onClick={(event) =>
                            open(entry, event.currentTarget, `${rowIndex}-${copy}-${entry.slug}`)
                          }
                        >
                          <div data-wall-paper className={styles.wallPaper}>
                            <WallArtwork entry={entry} />
                          </div>
                          <span className={styles.wallLabel}>
                            <span title={entry.title}>{entry.title}</span>
                            <span title={entry.author.name}>
                              {t('Created by {author}', { author: entry.author.name })}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.wallForeground} aria-hidden="true" />
        <div className={styles.wallFooter}>
          <p>{t('Hover to pause. Click to explore.')}</p>
          <button
            type="button"
            className={styles.pauseButton}
            aria-label={t(paused ? 'Play exhibition' : 'Pause exhibition')}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? (
              <Play size={14} aria-hidden="true" />
            ) : (
              <Pause size={14} aria-hidden="true" />
            )}
            {t(paused ? 'Play' : 'Pause')}
          </button>
        </div>
      </div>
      <Dialog.Root
        open={previewOpen}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <AnimatePresence onExitComplete={() => setSelected(undefined)}>
          {previewOpen && selected && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className={styles.previewShade}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                />
              </Dialog.Overlay>
              <Dialog.Content
                forceMount
                asChild
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  trigger.current?.focus({ preventScroll: true });
                }}
              >
                <motion.div
                  className={styles.wallPreview}
                  data-wall-preview
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{
                    opacity: 0,
                    transition: { duration: reduced ? 0 : 0.08, delay: reduced ? 0 : 0.28 },
                  }}
                  transition={transition}
                >
                  <FocusArtwork selection={selected}>
                    <WorkThumbnail entry={selected.entry} eager />
                  </FocusArtwork>
                  <motion.div
                    className={styles.previewInfo}
                    initial={{ opacity: 0, y: reduced ? 0 : 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : 4 }}
                    transition={{ ...transition, delay: previewOpen && !reduced ? 0.12 : 0 }}
                  >
                    <Dialog.Title asChild>
                      <h2>{selected.entry.title}</h2>
                    </Dialog.Title>
                    <Dialog.Description asChild>
                      <p className={styles.previewDescription} tabIndex={0}>
                        {selected.entry.description}
                      </p>
                    </Dialog.Description>
                    <p className={styles.previewAuthor}>
                      {t('Created by {author}', { author: selected.entry.author.name })}
                    </p>
                    <Link href={selected.entry.href} className="site-button site-button-primary">
                      {t('View full work')}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </motion.div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className={styles.previewClose}
                      aria-label={t('Close preview')}
                    >
                      <X size={20} aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </>
  );
}
