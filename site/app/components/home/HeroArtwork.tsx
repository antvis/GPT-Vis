import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { methods, type MethodId } from '../../examples/methods/catalog';
import { getTranslator, type Locale } from '../../lib/i18n';
import Link from '../LocaleLink';
import styles from './hero-artwork.module.css';

export function HeroArtwork({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);

  function finding(id: MethodId, label: string, position: string, sketch?: string) {
    const method = methods.find((entry) => entry.id === id)!;
    return (
      <Link href={method.href} className={`${styles.finding} ${position}`}>
        {sketch && <Image src={sketch} width={640} height={420} alt="" loading="eager" />}
        <span className={styles.label}>
          {label} <ArrowUpRight size={14} aria-hidden="true" />
        </span>
        <span className="sr-only"> ({method.name[locale]})</span>
      </Link>
    );
  }

  return (
    <nav className={styles.artwork} aria-label={t('Analysis examples')}>
      <div className={styles.trend}>
        <picture>
          <source
            media="(max-width: 760px)"
            srcSet="/home/ink-compact.webp"
            width={960}
            height={468}
          />
          <Image src="/home/ink-trend.webp" width={2880} height={676} alt="" loading="eager" />
        </picture>
        {finding('dynamic-baseline', t('Unusual dip'), styles.dip)}
        {finding('sustained-trend', t('Upward trend'), styles.rise)}
      </div>
      {finding('pareto', t('Top contributors'), styles.pareto, '/home/ink-pareto.webp')}
      {finding(
        'quadrant-analysis',
        t('Untapped value'),
        styles.quadrant,
        '/home/ink-quadrant.webp',
      )}
    </nav>
  );
}
