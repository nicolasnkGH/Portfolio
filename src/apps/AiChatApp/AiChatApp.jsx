import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, User, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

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

export function localFallbackReply(question = '', lang = 'en') {
  const q = question.toLowerCase();
  if (lang === 'pt') {
    if (q.includes('ia') || q.includes('gpu') || q.includes('homelab') || q.includes('llm')) {
      return 'Nicolas mantém um homelab Proxmox VE multi-nó com passthrough de GPU (RTX 3090 Ti 24GB + RX 7800 XT + Apple Silicon), rodando LLMs locais como Qwen4-35B-A3B via llama.cpp (~101 tok/s), LiteLLM, Open WebUI, Komodo GitOps e Prometheus/Grafana.';
    }
    if (q.includes('adb') || q.includes('experi') || q.includes('devops') || q.includes('kubernetes') || q.includes('k8s')) {
      return 'Nicolas é Engenheiro de Sistemas na ADB Safegate em Columbus, OH (desde abril de 2023), com mais de 5 anos em nuvem e DevOps projetando infraestrutura crítica ($30M+) para companhias aéreas e aeroportos usando Kubernetes, Terraform, Ansible, AWS/Azure e Linux.';
    }
    if (q.includes('contato') || q.includes('email') || q.includes('linkedin') || q.includes('github')) {
      return 'Você pode falar com o Nicolas em careers@nick-t.net, no LinkedIn (linkedin.com/in/nicolasdealmeidateixeira) ou no GitHub (github.com/nicolasnkGH).';
    }
    return 'Nicolas Teixeira é Engenheiro de Sistemas e DevOps (5+ anos) na ADB Safegate em Columbus, OH, especialista em Kubernetes, AWS/Azure, Terraform, Ansible, observabilidade e plataformas de IA com GPUs.';
  }
  if (q.includes('ai') || q.includes('gpu') || q.includes('homelab') || q.includes('llm') || q.includes('qwen')) {
    return 'Nicolas runs a multi-node Proxmox VE homelab with PCIe GPU passthrough (RTX 3090 Ti 24GB + RX 7800 XT + Apple Silicon), serving local LLMs like Qwen4-35B-A3B via llama.cpp (~101 tok/s at 128K ctx), LiteLLM, Open WebUI, Komodo GitOps, and Prometheus/Grafana.';
  }
  if (q.includes('adb') || q.includes('experience') || q.includes('work') || q.includes('devops') || q.includes('kubernetes') || q.includes('k8s')) {
    return 'Nicolas is a System Engineer at ADB Safegate in Columbus, OH (April 2023 – Present) with 5+ years of experience designing cloud-native and aviation infrastructure ($30M+ programs supporting Delta, United, and major airports) using Kubernetes, Terraform, Ansible, AWS/Azure, and Linux.';
  }
  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('linkedin') || q.includes('github')) {
    return 'You can reach Nicolas at careers@nick-t.net, on LinkedIn (linkedin.com/in/nicolasdealmeidateixeira), or on GitHub (github.com/nicolasnkGH).';
  }
  return 'Nicolas Teixeira is a Systems & DevOps Engineer (5+ years) at ADB Safegate in Columbus, OH, specializing in Kubernetes, AWS/Azure, Terraform, Ansible, observability (Prometheus/Grafana), and self-hosted GPU AI/ML platforms. Ask about his DevOps experience, AI homelab, or contact info!';
}

const AiChatApp = () => {
  const { language, t } = useLanguage();
  const lang = language === 'pt' ? 'pt' : 'en';

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: t('aiChat.greeting'),
      provider: 'system',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el && (messages.length > 1 || loading)) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.provider !== 'system')
        .map(({ role, content }) => ({ role, content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || t('aiChat.error'),
          provider: data.provider || 'api',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: localFallbackReply(trimmed, lang),
          provider: 'local-knowledge',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([{ role: 'assistant', content: t('aiChat.greeting'), provider: 'system' }]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0d1117', color: '#c9d1d9' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 18px', borderBottom: '1px solid #30363d', backgroundColor: '#161b22',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 34, height: 34, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            backgroundColor: 'rgba(88, 166, 255, 0.14)', border: '1px solid rgba(88, 166, 255, 0.35)',
          }}>
            <Bot size={18} color="#58a6ff" />
          </div>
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
          onClick={handleReset}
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
                {m.content}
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
            onClick={() => sendMessage(prompt)}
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
          sendMessage();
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
