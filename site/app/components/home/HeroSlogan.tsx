import { getTranslator, type Locale } from '../../lib/i18n';
import { HeadingAccent } from '../HeadingAccent';
import styles from './hero-slogan.module.css';

export function HeroSlogan({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <h1 id="hero-heading" className={styles.headline}>
      {t('Turn AI answers')} <br />
      <HeadingAccent text={t('into [charts].')} />
    </h1>
  );
}
