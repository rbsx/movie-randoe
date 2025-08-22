import { JSX } from "preact";

interface IconProps {
  name: string;
  class?: string;
  size?: "sm" | "base" | "lg";
}

export function Icon({ name, class: className = "", size = "base" }: IconProps) {
  const sizeClass = size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon";
  const classes = `${sizeClass} ${className}`;

  const icons: Record<string, JSX.Element> = {
    movie: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
    dice: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="9" cy="9" r="1"/>
        <circle cx="15" cy="9" r="1"/>
        <circle cx="12" cy="12" r="1"/>
        <circle cx="9" cy="15" r="1"/>
        <circle cx="15" cy="15" r="1"/>
      </svg>
    ),
    check: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20,6 9,17 4,12"/>
      </svg>
    ),
    skip: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="5,4 15,12 5,20"/>
        <line x1="19" y1="5" x2="19" y2="19"/>
      </svg>
    ),
    refresh: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="23,4 23,10 17,10"/>
        <polyline points="1,20 1,14 7,14"/>
        <path d="m3.51,9a9,9,0,0,1,14.85-3.36L23,10M1,14l4.64,4.36A9,9,0,0,0,20.49,15"/>
      </svg>
    ),
    save: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
        <polyline points="17,21 17,13 7,13 7,21"/>
        <polyline points="7,3 7,8 15,8"/>
      </svg>
    ),
    link: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
      </svg>
    ),
    sparkles: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 3l1.912 5.813L20 12l-6.088 3.187L12 21l-1.912-5.813L4 12l6.088-3.187z"/>
        <path d="M5 3L6 7l4 1L6 9l-1 4l-1-4L0 8l4-1z"/>
        <path d="M19 3l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
      </svg>
    ),
    undo: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="1,4 1,10 7,10"/>
        <path d="M3.51,15a9,9,0,0,0,14.85-3.36L23,10"/>
      </svg>
    ),
    plus: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    ),
    x: (
      <svg class={classes} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    ),
  };

  return icons[name] || icons.x;
}
