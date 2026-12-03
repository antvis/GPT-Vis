'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ArtworkActivity } from './ArtworkActivity';
import { ArtworkCard } from './ArtworkCard';
import './poster.css';
import type { ArtworkPreview } from './preview';

/** Scale each complete 960px poster using its own measured height, including its signature. */
export function ArtworkStage({
  preview,
  active = true,
}: {
  preview: ArtworkPreview;
  active?: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0, height: 0, x: 0, y: 0 });
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const frame = frameRef.current;
    if (!viewport || !frame) return;
    const measure = () => {
      const width = viewport.clientWidth;
      const frameHeight = frame.offsetHeight;
      const scale = Math.min(1, width / 960);
      const height = frameHeight * scale;
      const x = (width - 960 * scale) / 2;
      const y = 0;
      setSize((previous) =>
        previous.scale === scale &&
        previous.height === height &&
        previous.x === x &&
        previous.y === y
          ? previous
          : { scale, height, x, y },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={viewportRef}
      className="seeconf-artwork relative w-full overflow-hidden"
      lang="zh"
      style={size.scale ? { height: size.height } : { minHeight: 180 }}
    >
      <div
        ref={frameRef}
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: 960,
          transform: `translate(${size.x}px, ${size.y}px) scale(${size.scale || 1})`,
          visibility: size.scale ? 'visible' : 'hidden',
        }}
      >
        <ArtworkActivity value={active}>
          <ArtworkCard preview={preview} />
        </ArtworkActivity>
      </div>
    </div>
  );
}
