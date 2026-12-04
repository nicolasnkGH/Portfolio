import React, { useState, useRef, useEffect } from 'react';
import { Send, Maximize2, X, Sparkles, MessageSquare } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useWindowManager } from '../WindowManager/WindowManagerContext';
import AiChatApp, { localFallbackReply } from '../../apps/AiChatApp/AiChatApp';

/* Custom cyber-penguin mascot SVG (dark Linux/DevOps theme) */
export const PenguinMascot = ({ size = 54 }) => (
  <svg viewBox="0 0 80 80" width={size} height={size} style={{ display: 'block' }}>
    <defs>
      <radialGradient id="pgGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#58a6ff" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#0d1117" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pgBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#21262d" />
        <stop offset="100%" stopColor="#0d1117" />
      </linearGradient>
    </defs>
    <circle cx="40" cy="40" r="38" fill="url(#pgGlow)" />
    {/* Body */}
    <ellipse cx="40" cy="45" rx="22" ry="25" fill="url(#pgBody)" stroke="#58a6ff" strokeWidth="1.6" />
    {/* Belly */}
    <ellipse cx="40" cy="49" rx="14" ry="17" fill="#e6edf3" />
    {/* Head */}
    <circle cx="40" cy="27" r="15" fill="url(#pgBody)" stroke="#58a6ff" strokeWidth="1.5" />
    {/* Cyber visor / eyes */}
    <rect x="28" y="21" width="24" height="9" rx="4.5" fill="#0d1117" stroke="#3fb950" strokeWidth="1.3" />
    <circle cx="34.5" cy="25.5" r="2.2" fill="#58a6ff" />
    <circle cx="45.5" cy="25.5" r="2.2" fill="#58a6ff" />
    {/* Beak */}
    <path d="M35.5 31.5 L44.5 31.5 L40 36.5 Z" fill="#ffbd2e" />
    {/* Flippers */}
    <ellipse cx="18" cy="46" rx="5" ry="11" transform="rotate(18 18 46)" fill="#161b22" stroke="#58a6ff" strokeWidth="1.2" />
    <ellipse cx="62" cy="46" rx="5" ry="11" transform="rotate(-18 62 46)" fill="#161b22" stroke="#58a6ff" strokeWidth="1.2" />
    {/* Feet */}
    <ellipse cx="32" cy="69" rx="6.5" ry="3.2" fill="#ffbd2e" />
    <ellipse cx="48" cy="69" rx="6.5" ry="3.2" fill="#ffbd2e" />
    {/* Terminal badge on chest */}
    <text x="40" y="52" textAnchor="middle" fill="#0d1117" fontSize="8" fontWeight="bold" fontFamily="monospace">&gt;_AI</text>
  </svg>
);

const QUICK_PROMPTS = {
  en: [
    'What is Nicolas’s DevOps & K8s experience?',
    'Tell me about his GPU & AI homelab',
    'How can I contact Nicolas?',
  ],
  pt: [
    'Experiência com DevOps e Kubernetes?',
    'Conte sobre o homelab de GPU e IA',
    'Como entrar em contato?',
  ],
};

const FloatingAiBot = () => {
  const { language, t } = useLanguage();
  const { openWindow } = useWindowManager();
  const lang = language === 'pt' ? 'pt' : 'en';

  const [isOpen, setIsOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pos, setPos] = useState(() => {
    const isMob = typeof window !== 'undefined' && window.innerWidth <= 768;
    return {
      x: typeof window !== 'undefined' ? Math.max(isMob ? 12 : 80, window.innerWidth - (isMob ? 74 : 96)) : 900,
      y: typeof window !== 'undefined' ? Math.max(60, window.innerHeight - (isMob ? 142 : 160)) : 540,
    };
  });
  const listRef = useRef(null);
  const draggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  const startDrag = (clientX, clientY) => {
    draggingRef.current = true;
    hasMovedRef.current = false;
    dragOffsetRef.current = { x: clientX - pos.x, y: clientY - pos.y };

    const onMove = (ev) => {
      if (!draggingRef.current) return;
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
      const nx = Math.max(70, Math.min(window.innerWidth - 76, cx - dragOffsetRef.current.x));
      const ny = Math.max(40, Math.min(window.innerHeight - 90, cy - dragOffsetRef.current.y));
      if (Math.abs(nx - pos.x) > 3 || Math.abs(ny - pos.y) > 3) {
        hasMovedRef.current = true;
      }
      setPos({ x: nx, y: ny });
    };

    const onUp = () => {
      draggingRef.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
  };

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || loading) return;

    const next = [...messages, { role: 'user', content: trimmed }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || t('aiChat.error') }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: localFallbackReply(trimmed, lang) }]);
    } finally {
      setLoading(false);
    }
  };

  const handlePopOut = () => {
    setIsOpen(false);
    const isMobile = window.innerWidth <= 768;
    openWindow({
      id: 'ai-chat',
      title: 'NicolAIs Bot',
      component: AiChatApp,
      x: isMobile ? 0 : 160,
      y: isMobile ? 0 : 50,
      width: 820,
      height: 560,
      defaultMaximized: isMobile,
    });
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
  const cardWidth = typeof window !== 'undefined' ? (isMobile ? window.innerWidth - 24 : Math.min(360, window.innerWidth - 32)) : 360;
  const cardHeight = typeof window !== 'undefined' ? (isMobile ? Math.min(440, window.innerHeight - 125) : 470) : 470;
  const cardLeft = typeof window !== 'undefined' ? (isMobile ? 12 : Math.max(72, Math.min(pos.x - cardWidth + 62, window.innerWidth - cardWidth - 16))) : pos.x - 300;
  const cardTop = typeof window !== 'undefined' ? Math.max(44, Math.min(pos.y - (cardHeight - 62), window.innerHeight - cardHeight - (isMobile ? 74 : 16))) : pos.y - 408;

  return (
    <div style={{
      position: 'fixed',
      left: isOpen ? `${cardLeft}px` : `${pos.x}px`,
      top: isOpen ? `${cardTop}px` : `${pos.y}px`,
      zIndex: 950,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '10px',
    }}>
      {isOpen ? (
        <div style={{
          width: `${cardWidth}px`,
          height: `${cardHeight}px`,
          backgroundColor: '#161b22',
          border: '1px solid #30363d',
          borderRadius: '14px',
          boxShadow: '0 16px 48px rgba(0,0,0,0.65), 0 0 0 1px rgba(88,166,255,0.2)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Mascot Header Card (drag handle) */}
          <div
            onMouseDown={(e) => { if (!e.target.closest('button')) startDrag(e.clientX, e.clientY); }}
            onTouchStart={(e) => { if (!e.target.closest('button') && e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY); }}
            style={{
              position: 'relative',
              background: 'linear-gradient(135deg, #161b22 0%, #1a2d4d 100%)',
              borderBottom: '1px solid #30363d',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'grab',
              userSelect: 'none',
            }}>
            <PenguinMascot size={48} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                NicolAIs Bot
                <Sparkles size={13} color="#a371f7" />
              </div>
              <div style={{ fontSize: '0.74rem', color: '#8b949e', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#3fb950', display: 'inline-block' }} />
                {t('aiChat.floatingSubtitle')}
              </div>
            </div>
            <button
              onClick={handlePopOut}
              title={t('aiChat.expand')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid #30363d', borderRadius: '6px', padding: '5px', color: '#c9d1d9', cursor: 'pointer' }}
            >
              <Maximize2 size={13} />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              title="Close"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid #30363d', borderRadius: '6px', padding: '5px', color: '#c9d1d9', cursor: 'pointer' }}
            >
              <X size={13} />
            </button>
          </div>

          {/* Messages / Greeting */}
          <div ref={listRef} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: '#0d1117' }}>
            <div style={{
              backgroundColor: '#161b22',
              border: '1px solid #30363d',
              borderRadius: '10px',
              padding: '10px 12px',
              fontSize: '0.83rem',
              lineHeight: 1.45,
              color: '#c9d1d9',
            }}>
              {t('aiChat.greeting')}
            </div>

            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '84%',
                padding: '8px 12px',
                borderRadius: '10px',
                fontSize: '0.82rem',
                lineHeight: 1.45,
                whiteSpace: 'pre-wrap',
                backgroundColor: m.role === 'user' ? '#1f6feb' : '#161b22',
                color: m.role === 'user' ? '#fff' : '#c9d1d9',
                border: m.role === 'user' ? 'none' : '1px solid #30363d',
              }}>
                {m.content}
              </div>
            ))}

            {loading && (
              <div style={{ fontSize: '0.78rem', color: '#8b949e' }}>{t('aiChat.thinking')}</div>
            )}
          </div>

          {/* Quick prompts */}
          <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '5px', borderTop: '1px solid #21262d', backgroundColor: '#0d1117' }}>
            {QUICK_PROMPTS[lang].map((q, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(q)}
                disabled={loading}
                style={{
                  textAlign: 'left',
                  padding: '6px 10px',
                  fontSize: '0.75rem',
                  borderRadius: '999px',
                  backgroundColor: '#161b22',
                  border: '1px solid #30363d',
                  color: '#c9d1d9',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
            style={{ display: 'flex', gap: '6px', padding: '10px', borderTop: '1px solid #30363d', backgroundColor: '#161b22' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('aiChat.placeholder')}
              disabled={loading}
              style={{
                flex: 1, padding: '7px 10px', borderRadius: '999px', fontSize: '0.8rem',
                backgroundColor: '#0d1117', border: '1px solid #30363d', color: '#fff', outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                width: 32, height: 32, borderRadius: '50%', border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundColor: loading || !input.trim() ? '#21262d' : '#58a6ff',
                color: '#fff', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              }}
            >
              <Send size={13} />
            </button>
          </form>
        </div>
      ) : (
        /* Collapsed speech bubble + draggable floating mascot launcher */
        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end' }}>
          {!bubbleDismissed && (
            <div
              onClick={() => setIsOpen(true)}
              style={{
                position: 'absolute',
                right: '72px',
                bottom: '4px',
                width: isMobile ? 'min(210px, calc(100vw - 104px))' : '230px',
                backgroundColor: '#161b22',
                border: '1px solid rgba(88,166,255,0.45)',
                borderRadius: '12px',
                padding: '9px 24px 9px 12px',
                color: '#c9d1d9',
                fontSize: '0.78rem',
                lineHeight: 1.4,
                boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                cursor: 'pointer',
              }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); setBubbleDismissed(true); }}
                aria-label="Dismiss"
                style={{
                  position: 'absolute', top: 4, right: 5, background: 'none', border: 'none',
                  color: '#8b949e', cursor: 'pointer', fontSize: '0.75rem', lineHeight: 1,
                }}
              >
                ×
              </button>
              <strong style={{ color: '#58a6ff' }}>NicolAIs Bot:</strong> {t('aiChat.callout')}
            </div>
          )}

          <button
            onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
            onTouchStart={(e) => { if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY); }}
            onClick={() => { if (!hasMovedRef.current) setIsOpen(true); }}
            title="Chat with NicolAIs Bot (drag to move)"
            style={{
              width: 62,
              height: 62,
              borderRadius: '50%',
              backgroundColor: '#161b22',
              border: '2px solid #58a6ff',
              boxShadow: '0 8px 28px rgba(88,166,255,0.35)',
              cursor: 'grab',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: 0,
              userSelect: 'none',
            }}
          >
            <PenguinMascot size={50} />
            <span style={{
              position: 'absolute', bottom: 2, right: 2,
              width: 14, height: 14, borderRadius: '50%',
              backgroundColor: '#3fb950', border: '2px solid #0d1117',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <MessageSquare size={7} color="#0d1117" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default FloatingAiBot;
