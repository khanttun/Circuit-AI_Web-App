export function CircuitIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 420"
      className={className}
      role="img"
      aria-label="Abstract circuit board illustration"
    >
      <rect width="520" height="420" rx="24" fill="currentColor" className="text-light-sand" />
      <g
        fill="none"
        stroke="#243B5A"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="opacity-[0.28] dark:opacity-40"
      >
        <path d="M36 84H168v72H236" />
        <path d="M36 210H120v96H248" />
        <path d="M484 64H360v48H292" />
        <path d="M484 188H400v132H292" />
        <path d="M168 156v84" />
        <path d="M236 156h56v96" />
        <path d="M80 84V48" />
        <path d="M400 188V64" />
        <path d="M248 306v46H360" />
        <path d="M36 306H120" />
      </g>
      <g fill="#243B5A" className="opacity-50 dark:opacity-70">
        <circle cx="36" cy="84" r="4" />
        <circle cx="80" cy="48" r="4" />
        <circle cx="36" cy="210" r="4" />
        <circle cx="36" cy="306" r="4" />
        <circle cx="484" cy="64" r="4" />
        <circle cx="484" cy="188" r="4" />
        <circle cx="360" cy="352" r="4" />
        <circle cx="292" cy="320" r="4" />
      </g>
      <g transform="translate(168 132)">
        <rect
          x="0"
          y="0"
          width="184"
          height="128"
          rx="10"
          fill="#252725"
          className="dark:fill-[#141614]"
        />
        <rect x="16" y="18" width="152" height="92" rx="4" fill="#353832" />
        <text
          x="92"
          y="58"
          textAnchor="middle"
          fill="#E9E3D7"
          fontSize="13"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          letterSpacing="0.22em"
        >
          CIRCUIT
        </text>
        <text
          x="92"
          y="78"
          textAnchor="middle"
          fill="#D8D1C5"
          fontSize="11"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          letterSpacing="0.28em"
        >
          AI
        </text>
        {Array.from({ length: 8 }).map((_, index) => (
          <rect
            key={`top-${index}`}
            x={18 + index * 19}
            y={-10}
            width="8"
            height="14"
            rx="1"
            fill="#405775"
          />
        ))}
        {Array.from({ length: 8 }).map((_, index) => (
          <rect
            key={`bottom-${index}`}
            x={18 + index * 19}
            y={124}
            width="8"
            height="14"
            rx="1"
            fill="#405775"
          />
        ))}
      </g>
      <g transform="translate(62 248)">
        <rect width="44" height="18" rx="3" fill="#243B5A" opacity="0.85" />
        <rect x="52" width="18" height="18" rx="2" fill="#353832" />
        <rect x="78" width="18" height="18" rx="2" fill="#353832" />
      </g>
      <g transform="translate(392 248)">
        <circle cx="18" cy="18" r="18" fill="none" stroke="#243B5A" strokeWidth="3" />
        <circle cx="18" cy="18" r="6" fill="#243B5A" />
      </g>
    </svg>
  );
}
