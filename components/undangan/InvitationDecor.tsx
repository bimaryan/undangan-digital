type DecorProps = {
  color: string;
};

export function BotanicalFrame({ color }: DecorProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 180 180"
        className="absolute -left-8 -top-10 h-56 w-56 opacity-70"
        fill="none"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 172C44 138 66 92 168 18" />
        <path d="M48 132c-20-3-34-16-37-36 21 3 35 16 37 36Z" />
        <path d="M78 100c-6-20-1-36 13-48 7 19 2 35-13 48Z" />
        <path d="M112 70c-18-8-28-23-27-43 19 8 29 23 27 43Z" />
        <path d="M140 46c-14-11-20-26-16-43 15 11 21 26 16 43Z" />
        <path d="M30 156c-12-10-17-23-14-38 13 10 18 23 14 38Z" />
      </svg>
      <svg
        viewBox="0 0 180 180"
        className="absolute -bottom-10 -right-8 h-56 w-56 rotate-180 opacity-70"
        fill="none"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 172C44 138 66 92 168 18" />
        <path d="M48 132c-20-3-34-16-37-36 21 3 35 16 37 36Z" />
        <path d="M78 100c-6-20-1-36 13-48 7 19 2 35-13 48Z" />
        <path d="M112 70c-18-8-28-23-27-43 19 8 29 23 27 43Z" />
        <path d="M140 46c-14-11-20-26-16-43 15 11 21 26 16 43Z" />
      </svg>
    </div>
  );
}

export function GoldLeaves({ color }: DecorProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 200 200"
        className="absolute -left-10 -top-12 h-64 w-64 opacity-80"
        fill={color}
      >
        <path d="M12 178C48 142 74 96 176 22c-6 34-26 58-56 74 12-24 12-44-2-60-8 26-24 44-48 54 10-20 10-38-2-52-6 24-20 40-42 48 8-16 8-30-2-40-4 20-14 34-30 42 4-12 2-22-6-30-2 22-10 38-24 48l46 52Z" opacity="0.32" />
        <path d="M0 60c34 2 60 18 78 48-26-10-48-12-66-6C26 82 14 72 0 60Z" opacity="0.5" />
        <path d="M120 0c2 34 18 60 48 78-10-26-12-48-6-66C148 10 138 4 120 0Z" opacity="0.5" />
      </svg>
      <svg
        viewBox="0 0 200 200"
        className="absolute -bottom-14 -right-10 h-72 w-72 rotate-180 opacity-80"
        fill={color}
      >
        <path d="M12 178C48 142 74 96 176 22c-6 34-26 58-56 74 12-24 12-44-2-60-8 26-24 44-48 54 10-20 10-38-2-52-6 24-20 40-42 48 8-16 8-30-2-40-4 20-14 34-30 42 4-12 2-22-6-30-2 22-10 38-24 48l46 52Z" opacity="0.32" />
      </svg>
    </div>
  );
}

export function MonogramRing({ initials, color }: { initials: string; color: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div
        className="flex h-64 w-64 items-center justify-center rounded-full border-2 opacity-30"
        style={{ borderColor: color }}
      >
        <span
          className="text-6xl font-bold tracking-widest"
          style={{ color, fontFamily: "'Cormorant Garamond', serif" }}
        >
          {initials}
        </span>
      </div>
    </div>
  );
}
