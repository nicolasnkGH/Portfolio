#!/usr/bin/env node
/**
 * Build-time RAG indexer for NicolAIs Bot.
 * Combines curated public resume/LinkedIn/homelab profile chunks with
 * public GitHub repositories from nicolasnkGH (no private repos or tokens).
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT_PATH = path.resolve(process.cwd(), 'functions/api/rag-data.json');

const CURATED_CHUNKS = [
  {
    id: 'profile-summary',
    title: 'Profile & Contact Summary',
    tags: ['nicolas', 'teixeira', 'summary', 'contact', 'email', 'location', 'linkedin', 'github', 'hire', 'languages'],
    content:
      'Nicolas Teixeira is a Systems & DevOps Engineer (5+ years experience) based in Columbus, Ohio, fluent in English and Portuguese. He holds a Master of Science (M.S.) in Software Engineering & DevOps from WGU (Graduated 2026). Contact: careers@nick-t.net | GitHub: https://github.com/nicolasnkGH | LinkedIn: https://www.linkedin.com/in/nicolasdealmeidateixeira/ | Portfolio: https://nick-t.net.',
  },
  {
    id: 'experience-adb-safegate',
    title: 'Experience: ADB Safegate (System Engineer)',
    tags: ['adb', 'safegate', 'experience', 'work', 'job', 'aviation', 'delta', 'united', 'airports', 'system', 'engineer'],
    content:
      'System Engineer at ADB Safegate (Columbus, OH, April 2023 – Present): Designs, deploys, and operates enterprise cloud-native infrastructure and mission-critical aviation systems supporting $30M+ infrastructure programs for global airlines (Delta, United) and major airports. Day-to-day work spans Linux (RHEL, Ubuntu), Kubernetes, Docker, Terraform, Ansible, CI/CD pipelines, Keycloak/SAML/LDAP/IAM, TLS, and full-stack observability.',
  },
  {
    id: 'skills-cloud-devops',
    title: 'Cloud, Kubernetes & DevOps Stack',
    tags: ['aws', 'azure', 'gcp', 'cloud', 'kubernetes', 'eks', 'aks', 'k8s', 'terraform', 'ansible', 'docker', 'cicd', 'devops', 'helm', 'argocd'],
    content:
      'Cloud & Platform: AWS (EKS, VPC, Route 53, Transit Gateway, Direct Connect), Azure (VM, VNet, NSG, Entra ID), GCP, VMware, Proxmox VE, Terraform, Ansible, FinOps. Containers & Orchestration: Kubernetes (EKS, AKS, Helm, kubectl, k9s, Traefik, NGINX Ingress, MetalLB), Docker, Podman, LXC, ZFS, PCIe GPU Passthrough. CI/CD & Security: GitHub Actions, GitLab CI, Jenkins, Azure DevOps, ArgoCD, Trivy, OPA, Keycloak, HashiCorp Vault, Cloudflare Zero-Trust.',
  },
  {
    id: 'skills-observability-languages',
    title: 'Observability, Programming & Databases',
    tags: ['prometheus', 'grafana', 'loki', 'zabbix', 'monitoring', 'python', 'java', 'javascript', 'react', 'bash', 'sql', 'postgres', 'redis'],
    content:
      'Observability: Prometheus, Grafana, Loki, Zabbix, AWS CloudWatch, cAdvisor. Languages & Frameworks: Python, Java, JavaScript, React, HTML/CSS, Bash, PowerShell, SQL. Databases & Messaging: PostgreSQL, MySQL, Amazon Aurora, Redis, MQTT, REST API design and integration.',
  },
  {
    id: 'ai-homelab-platform',
    title: 'AI/ML Inference & Homelab Architecture',
    tags: ['ai', 'ml', 'gpu', 'homelab', 'proxmox', '3090', 'qwen', 'llama', 'llamacpp', 'litellm', 'komodo', 'renovate', 'nvidia', 'rocm'],
    content:
      'Nicolas operates a multi-node Proxmox VE homelab with PCIe GPU passthrough (NVIDIA RTX 3090 Ti 24GB + AMD RX 7800 XT + Apple Silicon M4/M5 nodes). He runs self-hosted LLM inference with llama.cpp (serving Qwen4-35B-A3B-UD-Q4_K_XL at ~101 tok/s and 128K context using Engram/MoE RAM offloading), LiteLLM gateway, Open WebUI, n8n, Komodo GitOps container orchestration, self-hosted Renovate dependency automation, and Prometheus/Alertmanager alerting.',
  },
  {
    id: 'portfolio-architecture',
    title: 'Portfolio & NicolAIs Bot Architecture',
    tags: ['portfolio', 'website', 'react', 'vite', 'cloudflare', 'rag', 'bot', 'chatbot', 'security', 'owasp'],
    content:
      'This interactive Ubuntu/GNOME-inspired OS portfolio (https://nick-t.net) is built with React + Vite and deployed on Cloudflare Pages. NicolAIs Bot uses a Cloudflare Pages Function (/api/chat) with build-time RAG indexing over public portfolio & GitHub data, edge Origin/rate-limit guardrails, OWASP LLM01 context-delimiter hardening, zero tool execution, and Cloudflare Workers AI.',
  },
];

async function fetchPublicGitHubRepos() {
  try {
    const res = await fetch(
      'https://api.github.com/users/nicolasnkGH/repos?type=public&sort=updated&per_page=20',
      { headers: { 'User-Agent': 'portfolio-rag-builder', Accept: 'application/vnd.github+json' } }
    );
    if (!res.ok) return [];
    const repos = await res.json();
    return repos
      .filter((r) => !r.fork && !r.private)
      .slice(0, 12)
      .map((r) => ({
        id: `gh-${r.name.toLowerCase()}`,
        title: `Public GitHub Repo: ${r.name}`,
        tags: [
          'github',
          'repo',
          'project',
          'projects',
          r.name.toLowerCase(),
          ...(r.language ? [r.language.toLowerCase()] : []),
          ...(Array.isArray(r.topics) ? r.topics.map((t) => t.toLowerCase()) : []),
        ],
        content: `Public GitHub repository "${r.name}" (${r.html_url}): ${r.description || 'Public engineering/infrastructure project.'}${r.language ? ` Primary language: ${r.language}.` : ''}${r.stargazers_count ? ` Stars: ${r.stargazers_count}.` : ''}`,
      }));
  } catch {
    return [];
  }
}

async function main() {
  const ghChunks = await fetchPublicGitHubRepos();
  const payload = {
    generatedAt: new Date().toISOString(),
    chunks: [...CURATED_CHUNKS, ...ghChunks],
  };
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n');
  console.log(`Built RAG index: ${payload.chunks.length} chunks (${ghChunks.length} public GitHub repos) -> ${OUT_PATH}`);
}

main();
