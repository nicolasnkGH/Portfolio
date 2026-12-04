import React from 'react';

const LINK_REGEX = /(https?:\/\/[^\s<>()]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

/**
 * Safely renders plain-text LLM messages with clickable https:// links and mailto: emails
 * without using dangerouslySetInnerHTML (OWASP LLM05).
 */
export function renderMessageWithLinks(text, isUser = false) {
  if (typeof text !== 'string' || !text) return text;

  const parts = text.split(LINK_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    const isUrl = /^https?:\/\//i.test(part);
    const isEmail = !isUrl && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part);

    if (!isUrl && !isEmail) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }

    // Strip trailing sentence punctuation like '.', ',', ';', ')'
    const match = part.match(/^(.*?)([.,;:!?)]*)$/);
    const clean = match ? match[1] : part;
    const trailing = match ? match[2] : '';

    return (
      <React.Fragment key={idx}>
        <a
          href={isEmail ? `mailto:${clean}` : clean}
          target={isEmail ? undefined : '_blank'}
          rel={isEmail ? undefined : 'noopener noreferrer'}
          style={{
            color: isUser ? '#fff' : '#58a6ff',
            textDecoration: 'underline',
            wordBreak: 'break-all',
          }}
        >
          {clean}
        </a>
        {trailing}
      </React.Fragment>
    );
  });
}
