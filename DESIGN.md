# DESIGN SYSTEM — Vaibhav Gupta Portfolio

## Color Palette (Dark Mode Only)

| Token             | Value                 | Usage                            |
|-------------------|-----------------------|----------------------------------|
| `--bg-primary`    | `#09090b` (zinc-950)  | Page background                  |
| `--bg-secondary`  | `#18181b` (zinc-900)  | Card / panel backgrounds         |
| `--bg-tertiary`   | `#27272a` (zinc-800)  | Hover states, elevated surfaces  |
| `--text-primary`  | `#fafafa` (zinc-50)   | Headings, primary text           |
| `--text-secondary`| `#a1a1aa` (zinc-400)  | Body text, descriptions          |
| `--text-muted`    | `#71717a` (zinc-500)  | Captions, meta                   |
| `--accent`        | `#a78bfa` (violet-400)| CTA buttons, links, highlights   |
| `--accent-glow`   | `#7c3aed` (violet-600)| Glow effects, borders            |
| `--accent-alt`    | `#22d3ee` (cyan-400)  | Secondary accent, badges         |
| `--border`        | `rgba(255,255,255,0.06)` | Default border                |
| `--border-glow`   | `rgba(167,139,250,0.3)` | Focused / hovered border       |

## Typography

| Role      | Font       | Weight   | Size (Desktop) |
|-----------|------------|----------|----------------|
| Display   | Outfit     | 700      | 4rem / 64px    |
| Heading   | Outfit     | 600      | 2rem / 32px    |
| Body      | Inter      | 400      | 1rem / 16px    |
| Caption   | Inter      | 400      | 0.875rem / 14px|
| Mono      | Geist Mono | 400      | 0.875rem / 14px|

## Glassmorphism Formula

```css
.glass {
  background: rgba(24, 24, 27, 0.60);
  backdrop-filter: blur(24px) saturate(1.4);
  -webkit-backdrop-filter: blur(24px) saturate(1.4);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 1.25rem;
}

.glass-glow {
  box-shadow:
    0 0 0 1px rgba(167, 139, 250, 0.15),
    0 0 40px -12px rgba(167, 139, 250, 0.25),
    inset 0 1px 0 0 rgba(255, 255, 255, 0.05);
}
```

## Animation Tokens

| Name           | Duration | Easing                          |
|----------------|----------|---------------------------------|
| `ease-smooth`  | 500ms    | `cubic-bezier(0.16, 1, 0.3, 1)`|
| `ease-spring`  | 700ms    | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `float`        | 6s       | `ease-in-out` (infinite)        |
| `glow-pulse`   | 3s       | `ease-in-out` (infinite)        |

## Spacing Scale

Based on 4px grid: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`

## Breakpoints

| Name | Min Width |
|------|-----------|
| sm   | 640px     |
| md   | 768px     |
| lg   | 1024px    |
| xl   | 1280px    |
| 2xl  | 1536px    |
