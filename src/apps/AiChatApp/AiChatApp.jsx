import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, User, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAiChat } from '../../contexts/AiChatContext';
import { renderMessageWithLinks } from '../../utils/linkify';
import { PenguinMascot } from '../../components/FloatingAiBot/FloatingAiBot';

const SUGGESTED_PROMPTS = {
  en: [
    'What is Nicolas’s DevOps & Kubernetes experience?',
    'Tell me about his GPU & AI homelab',
    'What does he do at ADB Safegate?',
    'How can I contact or hire Nicolas?',
  ],
  pt: [
    'Qual é a experiência do Nicolas com DevOps e Kubernetes?',
    'Conte sobre o homelab de GPU e IA dele',
    'O que ele faz na ADB Safegate?',
    'Como posso entrar em contato com o Nicolas?',
  ],
};

const AiChatApp = () => {
  const { language, t } = useLanguage();
  const { messages, loading, sendMessage, resetChat } = useAiChat();
  const lang = language === 'pt' ? 'pt' : 'en';

  const [input, setInput] = useState('');
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el && (messages.length > 0 || loading)) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = (text) => {
    const val = (text ?? input).trim();
    if (!val || loading) return;
    if (text == null) setInput('');
    sendMessage(val);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0d1117', color: '#c9d1d9' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 18px', borderBottom: '1px solid #30363d', backgroundColor: '#161b22',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <PenguinMascot size={36} />
          <div>
            <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {t('aiChat.title')}
              <Sparkles size={13} color="#a371f7" />
            </div>
            <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>
              {t('aiChat.subtitle')} · <span style={{ color: '#3fb950' }}>Online</span>
            </div>
          </div>
        </div>

        <button
          onClick={resetChat}
          title={t('aiChat.reset')}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px',
            backgroundColor: 'transparent', border: '1px solid #30363d', borderRadius: '6px',
            color: '#8b949e', cursor: 'pointer', fontSize: '0.78rem',
          }}
        >
          <RotateCcw size={13} />
          {t('aiChat.reset')}
        </button>
      </div>

      {/* Messages */}
      <div ref={messagesContainerRef} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-start' }}>
          <div style={{
            width: 28, height: 28, borderRadius: '6px', flexShrink: 0, marginTop: '2px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backgroundColor: 'rgba(88, 166, 255, 0.12)', border: '1px solid #30363d',
          }}>
            <Bot size={15} color="#58a6ff" />
          </div>
          <div style={{
            maxWidth: '78%', padding: '10px 14px', borderRadius: '10px',
            fontSize: '0.88rem', lineHeight: 1.55, whiteSpace: 'pre-wrap',
            backgroundColor: '#161b22', color: '#c9d1d9', border: '1px solid #30363d',
          }}>
            {t('aiChat.greeting')}
          </div>
        </div>

        {messages.map((m, idx) => {
          const isUser = m.role === 'user';
          return (
            <div key={idx} style={{ display: 'flex', gap: '10px', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
              {!isUser && (
                <div style={{
                  width: 28, height: 28, borderRadius: '6px', flexShrink: 0, marginTop: '2px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: 'rgba(88, 166, 255, 0.12)', border: '1px solid #30363d',
                }}>
                  <Bot size={15} color="#58a6ff" />
                </div>
              )}
              <div style={{
                maxWidth: '78%', padding: '10px 14px', borderRadius: '10px',
                fontSize: '0.88rem', lineHeight: 1.55, whiteSpace: 'pre-wrap',
                backgroundColor: isUser ? '#1f6feb' : '#161b22',
                color: isUser ? '#fff' : '#c9d1d9',
                border: isUser ? 'none' : '1px solid #30363d',
              }}>
                {renderMessageWithLinks(m.content, isUser)}
              </div>
              {isUser && (
                <div style={{
                  width: 28, height: 28, borderRadius: '6px', flexShrink: 0, marginTop: '2px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: '#21262d', border: '1px solid #30363d',
                }}>
                  <User size={15} color="#8b949e" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', color: '#8b949e', fontSize: '0.84rem' }}>
            <Bot size={15} color="#58a6ff" />
            <span>{t('aiChat.thinking')}</span>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div style={{ padding: '8px 18px', display: 'flex', flexWrap: 'wrap', gap: '6px', borderTop: '1px solid #21262d' }}>
        {SUGGESTED_PROMPTS[lang].map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            style={{
              padding: '5px 10px', fontSize: '0.75rem', borderRadius: '999px',
              backgroundColor: '#161b22', border: '1px solid #30363d', color: '#8b949e',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{
          display: 'flex', gap: '8px', padding: '12px 18px',
          borderTop: '1px solid #30363d', backgroundColor: '#161b22',
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('aiChat.placeholder')}
          disabled={loading}
          style={{
            flex: 1, padding: '9px 12px', borderRadius: '6px', fontSize: '0.88rem',
            backgroundColor: '#0d1117', border: '1px solid #30363d', color: '#fff', outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px',
            borderRadius: '6px', border: 'none', fontWeight: 600, fontSize: '0.85rem',
            backgroundColor: loading || !input.trim() ? '#21262d' : '#238636',
            color: loading || !input.trim() ? '#8b949e' : '#fff',
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          <Send size={14} />
          {t('aiChat.send')}
        </button>
      </form>
    </div>
  );
};

export default AiChatApp;
