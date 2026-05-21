import React from 'react';

export default function SecurityLogo({ size = 48, className = "" }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 200 200" 
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      <defs>
        {/* Metallic Chrome Gradients */}
        <linearGradient id="chromeLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="20%" stopColor="#e2e8f0" />
          <stop offset="40%" stopColor="#94a3b8" />
          <stop offset="45%" stopColor="#475569" />
          <stop offset="50%" stopColor="#0f172a" />
          <stop offset="55%" stopColor="#475569" />
          <stop offset="60%" stopColor="#94a3b8" />
          <stop offset="80%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>

        <linearGradient id="lensGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#00f2fe" />
        </linearGradient>

        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        
        {/* Circular text paths */}
        {/* Path for "NEWVISION" (Arched at the top, clockwise) */}
        <path 
          id="topTextPath" 
          d="M 28 92 A 74 74 0 0 1 172 92" 
          fill="none" 
        />
        
        {/* Path for "TECHNOLOGY" (Arched at bottom banner, clockwise) */}
        <path 
          id="bannerTextPath" 
          d="M 38 132 Q 100 178 162 132" 
          fill="none" 
        />
      </defs>

      {/* 1. Outer circular rings */}
      <path 
        d="M 22 92 A 80 80 0 0 1 178 92" 
        fill="none" 
        stroke="url(#chromeLight)" 
        strokeWidth="3.5" 
      />
      <path 
        d="M 22 108 A 80 80 0 0 0 178 108" 
        fill="none" 
        stroke="url(#chromeLight)" 
        strokeWidth="3.5" 
      />
      <path 
        d="M 16 100 A 86 86 0 0 0 184 100" 
        fill="none" 
        stroke="url(#chromeLight)" 
        strokeWidth="1.5" 
        strokeDasharray="4 3"
        opacity="0.6"
      />

      {/* 2. Arched Top Text: NEWVISION */}
      <text fill="url(#chromeLight)" fontSize="16" fontWeight="900" letterSpacing="1.2" fontFamily="'Outfit', sans-serif">
        <textPath href="#topTextPath" startOffset="50%" textAnchor="middle">
          NEWVISION
        </textPath>
      </text>

      {/* 3. Central Shield shape */}
      {/* Outer shield frame */}
      <path 
        d="M 55 52 L 145 52 Q 148 85 142 118 L 100 152 L 58 118 Q 52 85 55 52 Z" 
        fill="#070a13" 
        stroke="url(#chromeLight)" 
        strokeWidth="4" 
        strokeLinejoin="round"
        filter="drop-shadow(0 0 4px rgba(0, 242, 254, 0.2))"
      />
      {/* Inner shield accent */}
      <path 
        d="M 62 58 L 138 58 Q 140 85 135 113 L 100 142 L 65 113 Q 60 85 62 58 Z" 
        fill="none" 
        stroke="#00f2fe" 
        strokeWidth="1.2" 
        opacity="0.8"
      />

      {/* 4. Stylized Eye / Camera Lens */}
      {/* Eye lids */}
      <path 
        d="M 68 85 Q 100 55 132 85" 
        fill="none" 
        stroke="url(#chromeLight)" 
        strokeWidth="4.5" 
        strokeLinecap="round"
      />
      <path 
        d="M 68 85 Q 100 115 132 85" 
        fill="none" 
        stroke="url(#chromeLight)" 
        strokeWidth="4.5" 
        strokeLinecap="round"
      />
      
      {/* Lens Pupil (Outer iris, inner iris, glossy lens reflection) */}
      <circle cx="100" cy="85" r="21" fill="url(#chromeLight)" stroke="#00f2fe" strokeWidth="1" />
      <circle cx="100" cy="85" r="16" fill="url(#lensGradient)" />
      <circle cx="100" cy="85" r="12" fill="#04060b" />
      {/* Camera shutter aperture tick lines */}
      <circle cx="100" cy="85" r="6" fill="#000" />
      <circle cx="96" cy="81" r="3.5" fill="#ffffff" opacity="0.9" /> {/* Lens reflection */}
      
      {/* Stand structure at bottom of eye */}
      <path 
        d="M 88 102 L 78 126 M 112 102 L 122 126" 
        stroke="url(#chromeLight)" 
        strokeWidth="4" 
        strokeLinecap="round" 
      />
      <path 
        d="M 96 104 L 96 128 M 104 104 L 104 128" 
        stroke="url(#chromeLight)" 
        strokeWidth="3.5" 
      />

      {/* 5. PCB Electronic Circuit lines on bottom left of shield */}
      <path 
        d="M 62 105 L 75 118 L 75 125" 
        fill="none" 
        stroke="#00f2fe" 
        strokeWidth="2" 
        strokeLinecap="round"
        filter="url(#neonGlow)"
      />
      <circle cx="62" cy="105" r="3" fill="#00f2fe" filter="url(#neonGlow)" />
      <circle cx="75" cy="125" r="3" fill="#00f2fe" filter="url(#neonGlow)" />
      
      <path 
        d="M 70 98 L 84 112 L 84 122" 
        fill="none" 
        stroke="#00f2fe" 
        strokeWidth="2" 
        strokeLinecap="round"
        filter="url(#neonGlow)"
      />
      <circle cx="70" cy="98" r="3" fill="#00f2fe" filter="url(#neonGlow)" />
      <circle cx="84" cy="122" r="3" fill="#00f2fe" filter="url(#neonGlow)" />

      {/* 6. Bottom Banner Arc */}
      <path 
        d="M 32 135 Q 100 185 168 135 L 158 122 Q 100 166 42 122 Z" 
        fill="#0f172a" 
        stroke="url(#chromeLight)" 
        strokeWidth="2.5" 
        strokeLinejoin="round"
        filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))"
      />

      {/* Arched Text on Banner: TECHNOLOGY */}
      <text fill="url(#chromeLight)" fontSize="13.5" fontWeight="900" letterSpacing="1.5" fontFamily="'Outfit', sans-serif">
        <textPath href="#bannerTextPath" startOffset="50%" textAnchor="middle">
          TECHNOLOGY
        </textPath>
      </text>

      {/* 7. Sub-title below banner: SECURITY SOLUTIONS */}
      <text 
        x="100" 
        y="178" 
        fill="#cbd5e1" 
        fontSize="8" 
        fontWeight="800" 
        letterSpacing="2.2" 
        textAnchor="middle"
        fontFamily="'Outfit', sans-serif"
      >
        SECURITY SOLUTIONS
      </text>
    </svg>
  );
}
