"use client";

import { useEffect, useState } from 'react';
import { Allura, Cormorant_Garamond } from 'next/font/google';
import { CalendarDays, Pause, Play } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Logo from '@/components/Logo';
import WinterScene from './WinterScene';
import { firstDay, lastDay, reopeningDay } from './schedule';
import styles from './holiday.module.css';

const display = Cormorant_Garamond({
  weight: '500', style: ['normal', 'italic'], subsets: ['latin', 'latin-ext'],
  variable: '--holiday-display', preload: false,
});
const script = Allura({
  weight: '400', subsets: ['latin', 'latin-ext'], variable: '--holiday-script', preload: false,
});

const languages = { es: 'Español', en: 'English', ro: 'Română' } as const;

function Ornament() {
  return (
    <div className={styles.ornament} aria-hidden>
      <svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round">
        {[0, 60, 120, 180, 240, 300].map(angle => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M0 0V-21M-4-16l4 4 4-4M-6-12l6 6 6-6M0-6l5.2-3" />
            <circle cy="-22" r="1.7" fill="currentColor" stroke="none" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function HolidayNotice({ remainingMs }: { remainingMs: number }) {
  const t = useTranslations('HolidayNotice');
  const locale = useLocale();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const followPreference = () => setPaused(motion.matches);
    followPreference();
    motion.addEventListener('change', followPreference);

    // Use the server's interval. Only another server request can reopen the site.
    const deadline = Date.now() + remainingMs;
    let timer: number;
    function checkDate() {
      const remaining = deadline - Date.now();
      if (remaining <= 0) window.location.reload();
      else timer = window.setTimeout(checkDate, Math.min(remaining, 86_400_000));
    }
    checkDate();
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener('change', followPreference);
    };
  }, [remainingMs]);

  const motionLabel = t(paused ? 'play' : 'pause');
  return (
    <main className={`${styles.notice} ${display.variable} ${script.variable}`}>
      <WinterScene paused={paused} />
      <header className={styles.header}>
        <Logo />
        <nav aria-label={t('language')} className={styles.languages}>
          {Object.entries(languages).map(([code, name]) => (
            <Link
              key={code}
              href="/"
              locale={code}
              lang={code}
              title={name}
              aria-label={name}
              aria-current={locale === code ? 'page' : undefined}
              replace
            >
              {code}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className={styles.motion}
          aria-label={motionLabel}
          title={motionLabel}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
        </button>
      </header>
      <div className={styles.message}>
        <Ornament />
        <h1>{t('title')} <em>{t('accent')}</em></h1>
        <p className={styles.dates}>
          <CalendarDays size={21} strokeWidth={1.6} aria-hidden />
          <time dateTime={firstDay}>{t('from')}</time>
          <span>–</span>
          <time dateTime={lastDay}>{t('until')}</time>
        </p>
        <p className={styles.reopening}>
          {t.rich('reopening', { date: text => <time dateTime={reopeningDay}>{text}</time> })}
        </p>
        <p className={styles.wishes}>{t('wishes')}</p>
        <svg className={styles.flourish} viewBox="0 0 170 30" fill="currentColor" aria-hidden>
          <path d="M85 2Q86 14 95 15Q86 16 85 28Q84 16 75 15Q84 14 85 2Z" />
          {[1, -1].map(side => (
            <g key={side} transform={`translate(85 15) scale(${side} 1)`}>
              <circle cx="17" r="1.7" />
              <path d="M24 0Q52-5 80 5Q53-3 24 1ZM38-1Q46-8 53-8Q49-3 38-1ZM51-1Q58-6 64-5Q60-1 51-1ZM33 0Q39 6 48 6Q43 1 33 0ZM49 0Q54 6 61 6Q56 1 49 0Z" />
            </g>
          ))}
        </svg>
      </div>
    </main>
  );
}
