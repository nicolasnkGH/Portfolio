import React, { useState, useEffect } from 'react';
import { X, ArrowRight, HelpCircle } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

const TOUR_STEPS = [
  {
    key: 'dock',
    style: { left: '78px', top: '96px' },
    arrow: 'left',
  },
  {
    key: 'activities',
    style: { left: '78px', top: '42px' },
    arrow: 'top',
  },
  {
    key: 'icons',
    style: { right: '240px', top: '64px' },
    arrow: 'right',
  },
  {
    key: 'bot',
    style: { right: '110px', bottom: '165px' },
    arrow: 'bottom',
  },
];

const DesktopTour = () => {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem('nickos_tour_done');
    if (!seen) {
      const timer = setTimeout(() => setVisible(true), 700);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem('nickos_tour_done', '1');
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

  if (!visible) {
    return (
      <button
        onClick={() => { setStep(0); setVisible(true); }}
        title={t('tour.replay')}
        style={{
          position: 'fixed',
          left: isMobile ? '12px' : '70px',
          bottom: isMobile ? '78px' : '84px',
          zIndex: 940,
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '6px 10px',
          borderRadius: '999px',
          backgroundColor: 'rgba(22, 27, 34, 0.85)',
          border: '1px solid #30363d',
          color: '#8b949e',
          fontSize: '0.74rem',
          cursor: 'pointer',
          backdropFilter: 'blur(6px)',
        }}
      >
        <HelpCircle size={13} color="#58a6ff" />
        {t('tour.helpBtn')}
      </button>
    );
  }

  const current = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <div style={{
      position: 'fixed',
      ...(isMobile ? { left: '50%', bottom: '84px', transform: 'translateX(-50%)', width: 'calc(100vw - 28px)', maxWidth: '320px' } : { ...current.style, width: '275px', maxWidth: 'calc(100vw - 96px)' }),
      zIndex: 2000,
      backgroundColor: '#161b22',
      border: '1px solid #58a6ff',
      borderRadius: '10px',
      padding: '12px 14px',
      boxShadow: '0 12px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(88,166,255,0.2)',
      color: '#c9d1d9',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#58a6ff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {t('tour.stepLabel')} {step + 1}/{TOUR_STEPS.length}
        </span>
        <button
          onClick={dismiss}
          aria-label="Close tour"
          style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', padding: 0 }}
        >
          <X size={14} />
        </button>
      </div>

      <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.88rem', marginBottom: '4px' }}>
        {t(`tour.${current.key}Title`)}
      </div>
      <div style={{ fontSize: '0.8rem', lineHeight: 1.45, color: '#8b949e', marginBottom: '10px' }}>
        {t(`tour.${current.key}Desc`)}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={dismiss}
          style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '0.76rem', cursor: 'pointer', padding: 0 }}
        >
          {t('tour.skip')}
        </button>
        <button
          onClick={() => (isLast ? dismiss() : setStep((s) => s + 1))}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            padding: '5px 11px', borderRadius: '6px', border: 'none',
            backgroundColor: '#58a6ff', color: '#fff', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer',
          }}
        >
          {isLast ? t('tour.done') : t('tour.next')}
          {!isLast && <ArrowRight size={12} />}
        </button>
      </div>
    </div>
  );
};

export default DesktopTour;
