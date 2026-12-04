#!/usr/bin/env node
/**
 * Build-time RAG indexer for NicolAIs Bot.
 * Imports full resume/bio/projects from src/locales/en.js and combines
 * with public GitHub repositories from nicolasnkGH (no private repos or tokens).
 */
import fs from 'node:fs';
import path from 'node:path';
import en from '../src/locales/en.js';

const OUT_PATH = path.resolve(process.cwd(), 'functions/api/rag-data.json');

function buildPortfolioChunks() {
  const { resume, browser } = en;
  const chunks = [];

  chunks.push({
    id: 'profile-summary',
    title: 'Profile & Contact Summary',
    tags: ['nicolas', 'teixeira', 'summary', 'contact', 'email', 'location', 'linkedin', 'github', 'hire', 'languages', 'resume'],
    content: `${resume.profSummary} Based in Columbus, Ohio (originally from Rio de Janeiro, Brazil), fluent in English and Portuguese. Contact: careers@nick-t.net | GitHub: https://github.com/nicolasnkGH | LinkedIn: https://www.linkedin.com/in/nicolasdealmeidateixeira/ | Portfolio: https://nick-t.net.`,
  });

  // Full chronological career timeline so "first job", "other places worked", and "resume" always match
  const jobSummaryLines = resume.jobs.map(
    (j, idx) => `${idx + 1}. ${j.title} at ${j.company} (${j.location}, ${j.date})`
  );
  chunks.push({
    id: 'career-timeline',
    title: 'Complete Work History & Career Timeline',
    tags: ['resume', 'jobs', 'work', 'career', 'history', 'first', 'previous', 'places', 'worked', 'companies', 'experience', 'timeline'],
    content: `Nicolas Teixeira's full career timeline (most recent to earliest tech role): ${jobSummaryLines.join('; ')}. Before launching his US tech career, he also served 3 years in the Brazilian Marine Corps and worked in the oil and gas industry as a Quality Inspector in Brazil.`,
  });

  // Individual detailed chunks per job
  resume.jobs.forEach((job, idx) => {
    chunks.push({
      id: `job-${idx}-${job.company.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `Work Experience: ${job.title} at ${job.company}`,
      tags: [
        'job', 'work', 'experience', 'resume', 'company',
        ...job.company.toLowerCase().split(/\s+/),
        ...job.title.toLowerCase().split(/\s+/),
      ],
      content: `${job.title} at ${job.company} (${job.location}, ${job.date}): ${job.bullets.join(' ')}`,
    });
  });

  // Education
  const eduLines = resume.edu.map((e) => `${e.degree} — ${e.school} (${e.date})`);
  chunks.push({
    id: 'education',
    title: 'Education & Certifications',
    tags: ['education', 'degree', 'masters', 'bachelors', 'wgu', 'uopeople', 'harvard', 'cs50', 'school', 'graduated', 'resume'],
    content: `Education: ${eduLines.join('; ')}.`,
  });

  // Technical Skills
  const s = resume.skills;
  chunks.push({
    id: 'skills-full',
    title: 'Technical Skills & Stack',
    tags: ['skills', 'stack', 'tech', 'aws', 'azure', 'gcp', 'kubernetes', 'k8s', 'terraform', 'ansible', 'docker', 'cicd', 'prometheus', 'grafana', 'python', 'java', 'react', 'sql', 'postgres', 'redis', 'strength', 'strengths'],
    content: `${s.cloud}: ${s.cloudDesc}. ${s.containers}: ${s.containersDesc}. ${s.cicd}: ${s.cicdDesc}. ${s.net}: ${s.netDesc}. ${s.mon}: ${s.monDesc}. ${s.db}: ${s.dbDesc}.`,
  });

  // Personal Story & Background
  const about = browser.about;
  chunks.push({
    id: 'personal-background',
    title: 'Personal Background & Story (Brazil to US Tech)',
    tags: ['personal', 'background', 'story', 'brazil', 'rio', 'marine', 'military', 'oil', 'gas', 'soccer', 'futebol', 'hobbies', 'first'],
    content: `${about.persDesc1} ${about.persDesc2} ${about.persDesc3} Hobbies: ${about.hobbies.join(', ')}.`,
  });

  // Key Portfolio Projects
  const projLines = resume.proj.map((p) => `${p.name}: ${p.desc}`);
  chunks.push({
    id: 'featured-projects',
    title: 'Featured Engineering Projects',
    tags: ['projects', 'stargazer', 'kubernetes', 'homelab', 'portfolio', 'proxmox', 'networking'],
    content: `Key Projects: ${projLines.join(' | ')}. Additional highlights: ${browser.projects.proxmoxTitle} — ${browser.projects.proxmoxDesc} ${browser.projects.labNetTitle} — ${browser.projects.labNetDesc}`,
  });

  // AI/ML Homelab
  chunks.push({
    id: 'ai-homelab-platform',
    title: 'AI/ML Inference & Homelab Architecture',
    tags: ['ai', 'ml', 'gpu', 'homelab', 'proxmox', '3090', 'qwen', 'llama', 'llamacpp', 'litellm', 'komodo', 'renovate', 'nvidia', 'rocm'],
    content:
      'Nicolas operates a multi-node Proxmox VE homelab with PCIe GPU passthrough (NVIDIA RTX 3090 Ti 24GB + AMD RX 7800 XT + Apple Silicon M4/M5 nodes). He runs self-hosted LLM inference with llama.cpp (serving Qwen4-35B-A3B-UD-Q4_K_XL at ~101 tok/s and 128K context using Engram/MoE RAM offloading), LiteLLM gateway, Open WebUI, n8n, Komodo GitOps container orchestration, self-hosted Renovate dependency automation, and Prometheus/Alertmanager alerting.',
  });

  // Portfolio & Bot Architecture
  chunks.push({
    id: 'portfolio-architecture',
    title: 'Portfolio & NicolAIs Bot Architecture',
    tags: ['portfolio', 'website', 'react', 'vite', 'cloudflare', 'rag', 'bot', 'chatbot', 'security', 'owasp'],
    content:
      'This interactive Ubuntu/GNOME-inspired OS portfolio (https://nick-t.net) is built with React + Vite and deployed on Cloudflare Pages. NicolAIs Bot uses a Cloudflare Pages Function (/api/chat) with build-time RAG indexing over public portfolio & GitHub data, edge Origin/rate-limit guardrails, OWASP LLM01 context-delimiter hardening, zero tool execution, and Cloudflare Workers AI.',
  });

  return chunks;
}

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
  const portfolioChunks = buildPortfolioChunks();
  const ghChunks = await fetchPublicGitHubRepos();
  const payload = {
    generatedAt: new Date().toISOString(),
    chunks: [...portfolioChunks, ...ghChunks],
  };
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n');
  console.log(`Built RAG index: ${payload.chunks.length} chunks (${portfolioChunks.length} portfolio + ${ghChunks.length} public GitHub repos) -> ${OUT_PATH}`);
}

main();
