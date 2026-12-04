import React, { createContext, useContext, useState, useCallback } from 'react';
import { useLanguage } from './LanguageContext';

const AiChatContext = createContext(null);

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

export const AiChatProvider = ({ children }) => {
  const { language, t } = useLanguage();
  const lang = language === 'pt' ? 'pt' : 'en';

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = useCallback(async (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || t('aiChat.error') }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: localFallbackReply(trimmed, lang) }]);
    } finally {
      setLoading(false);
    }
  }, [messages, loading, lang, t]);

  const resetChat = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <AiChatContext.Provider value={{ messages, loading, sendMessage, resetChat }}>
      {children}
    </AiChatContext.Provider>
  );
};

export const useAiChat = () => useContext(AiChatContext);
