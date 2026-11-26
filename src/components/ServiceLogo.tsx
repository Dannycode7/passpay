'use client';

import React from 'react';

interface ServiceLogoProps {
  slug?: string;
  name?: string;
  className?: string;
  size?: number;
}

export default function ServiceLogo({
  slug = '',
  name = '',
  className = '',
  size = 28,
}: ServiceLogoProps) {
  const normalized = (slug || name).toLowerCase();

  // 1. NETFLIX
  if (normalized.includes('netflix')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <path
          d="M5.5 1v22c1.8-.3 3.6-.8 5.4-1.3V1H5.5z"
          fill="#B81D24"
        />
        <path
          d="M13.1 1v17.4c1.8-.8 3.5-1.7 5.4-2.8V1h-5.4z"
          fill="#B81D24"
        />
        <path
          d="M5.5 1l13 22.6V24L5.5 1.4V1z"
          fill="#E50914"
        />
      </svg>
    );
  }

  // 2. SPOTIFY
  if (normalized.includes('spotify')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle cx="12" cy="12" r="12" fill="#1DB954" />
        <path
          d="M17.5 17.3c-.2.4-.7.5-1 .2-2.8-1.7-6.4-2.1-10.6-1.1-.4.1-.8-.2-.9-.5-.1-.4.2-.8.5-.9 4.6-1 8.5-.6 11.6 1.3.4.2.5.7.4 1zm1.4-3.3c-.3.4-.8.6-1.3.3-3.2-2-8.2-2.6-11.9-1.4-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C9.6 9.9 15 10.6 18.7 12.8c.4.2.5.8.2 1.2zm.1-3.4C15.2 8.4 8.8 8.2 5.2 9.3c-.6.2-1.2-.2-1.4-.7-.2-.6.2-1.2.7-1.4 4.3-1.3 11.3-1 15.7 1.6.5.3.7 1 .4 1.6-.3.4-1 .6-1.6.2z"
          fill="#000000"
        />
      </svg>
    );
  }

  // 3. CHATGPT / OPENAI
  if (normalized.includes('chatgpt') || normalized.includes('openai') || normalized.includes('gpt')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="#10A37F"
        className={className}
      >
        <path d="M22.28 9.82a5.98 5.98 0 0 0-.51-4.91 6.05 6.05 0 0 0-6.51-2.9A6.06 6.06 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .75 7.1 5.98 5.98 0 0 0 .5 4.91 6.05 6.05 0 0 0 6.52 2.9A5.98 5.98 0 0 0 13.26 24a6.05 6.05 0 0 0 5.77-4.2 5.99 5.99 0 0 0 4-2.9 6.05 6.05 0 0 0-.75-7.08zM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .4-.68v-6.74l2.01 1.17a.07.07 0 0 1 .04.05v5.59a4.5 4.5 0 0 1-4.49 4.49zM3.6 18.3a4.47 4.47 0 0 1-.53-3.01l.14.08 4.78 2.76c.24.14.54.14.78 0l5.85-3.37v2.33a.08.08 0 0 1-.04.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65zM2.34 8.49a4.48 4.48 0 0 1 2.36-1.98v5.69a.8.8 0 0 0 .4.68l5.83 3.37-2.01 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 8.49zm16.6 3.85l-5.83-3.38L15.12 7.8a.08.08 0 0 1 .07 0l4.83 2.79a4.5 4.5 0 0 1-.68 8.11v-5.68a.8.8 0 0 0-.4-.68zm2.01-3.02l-.14-.08-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.82V7.49a.08.08 0 0 1 .03-.06l4.84-2.79a4.5 4.5 0 0 1 6.67 4.03zM7.7 13.5l2.85-1.65 2.85 1.65v3.29L10.55 18.44l-2.85-1.65V13.5z" />
      </svg>
    );
  }

  // 4. CANVA
  if (normalized.includes('canva')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle cx="12" cy="12" r="12" fill="url(#canvaGrad)" />
        <defs>
          <linearGradient id="canvaGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00C4CC" />
            <stop offset="1" stopColor="#7D2AE8" />
          </linearGradient>
        </defs>
        <path
          d="M12.9 4C8 4 4.5 8 4.5 12.8c0 4.8 3.5 7.8 8.4 7.8 2.8 0 5-1.1 6.4-2.6l-1.6-1.5c-1.1 1.1-2.7 1.9-4.8 1.9-3.2 0-5.4-2.1-5.4-5.6 0-3.5 2.2-5.6 5.4-5.6 2 0 3.6.8 4.7 1.9l1.6-1.5C17.8 5.1 15.6 4 12.9 4z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // 5. YOUTUBE
  if (normalized.includes('youtube')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <rect width="24" height="24" rx="6" fill="#FF0000" />
        <path d="M10 7.5l6 4.5-6 4.5V7.5z" fill="#FFFFFF" />
      </svg>
    );
  }

  // 6. PLAYSTATION
  if (normalized.includes('playstation') || normalized.includes('ps plus') || normalized.includes('psn')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="#00439C"
        className={className}
      >
        <path d="M8.91 5.48c-.06.75-.32 2.77-.47 3.59-.15.82-.43 1.62-.97 1.83-.44.17-.96-.06-1.19-.51-.3-.6-.04-1.95.42-3.09.44-1.05.95-1.74 1.35-1.89.33-.12.63-.05.86.07zm14.88 12.18c-.37-.54-1.29-.93-2.47-1.14-.89-.15-1.88-.18-2.88-.09.31-.42.54-.87.64-1.32.23-.98-.1-1.97-.87-2.67-.78-.72-1.87-1.07-3.04-.95-.38.03-.74.12-1.08.24-.14.05-.27.11-.41.17l.05-.2c.34-1.57.69-3.15 1.05-4.71.21-.91.28-1.77.21-2.5-.12-1.15-.66-1.96-1.58-2.35-.8-.34-1.78-.3-2.8.15-1.28.56-2.31 1.62-3.03 3.06-.75 1.5-1.16 3.29-.86 4.4.12.43.35.75.66.94.39.24.9.32 1.47.21.75-.13 1.47-.51 2.07-1.05-.12.72-.25 1.44-.37 2.16-.17.95-.33 1.89-.51 2.82-.24.03-.5.06-.74.09-2 .27-3.88.86-5.35 1.67-1.2.66-1.97 1.45-2.21 2.29-.27.95.09 1.89.96 2.51.78.55 1.95.84 3.39.81 1.74-.03 3.74-.54 5.73-1.47l.45-.21.21-.1-.03.4c0 .62.15 1.17.43 1.61.38.57 1.02.9 1.8.9.53 0 1.1-.15 1.67-.45 1.03-.53 2.05-1.35 2.94-2.37l.42-.48 2.89.34c.43.05.84.08 1.26.08 1.35 0 2.55-.27 3.39-.78.96-.59 1.4-1.43 1.19-2.31-.08-.3-.23-.59-.45-.86z" />
      </svg>
    );
  }

  // 7. CRUNCHYROLL
  if (normalized.includes('crunchyroll')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle cx="12" cy="12" r="12" fill="#F47521" />
        <path
          d="M12 2.67C6.84 2.67 2.67 6.84 2.67 12s4.17 9.33 9.33 9.33 9.33-4.18 9.33-9.33S17.16 2.67 12 2.67zm-.5 3.33c3.04 0 5.5 2.46 5.5 5.5s-2.46 5.5-5.5 5.5c-.34 0-.67-.03-1-.09 3.52-.56 6.21-3.59 6.21-7.26 0-3.67-2.69-6.7-6.21-7.26.33-.06.66-.09 1-.09z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // 8. NORDVPN
  if (normalized.includes('nordvpn') || normalized.includes('vpn')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <rect width="24" height="24" rx="6" fill="#4687FF" />
        <path
          d="M12 4L4 18h16L12 4zm0 4.2l5 8.8H7l5-8.8zm-1.8 5.6l1.8-3.1 1.8 3.1h-3.6z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Fallback
  return (
    <div
      style={{ width: size, height: size }}
      className={`flex items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 font-bold text-white text-xs ${className}`}
    >
      {name ? name.charAt(0).toUpperCase() : 'P'}
    </div>
  );
}
