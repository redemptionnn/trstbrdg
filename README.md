# Trust Bridge — Modular Web Stack

Clean multi-file web project extracted from `website/index.html` with identical visuals, animations, and functionality.

## Directory Structure

```text
trstbrdg/
├── index.html                  # Semantic HTML entry point
├── assets/
│   ├── badges/                 # Discord role badge PNGs (founder, staff, verified)
│   ├── coins/                  # Accepted cryptocurrency PNGs (BTC, USDC, XMR, LTC, ETH)
│   └── icons/                  # Discord logo, Message Me icon, founder avatar
├── css/
│   ├── base.css                # Design tokens, reset, layout container, dividers, primary buttons
│   ├── hero.css                # Hero decode headline, CTA row, floating GPU coin strip
│   ├── escrow-flow.css         # 02 / ESCROW PROTOCOL 4-step grid & kinetic SVG stage
│   ├── profile-card.css        # 01 / TRACK RECORD split, stats grid, 3D Discord card
│   ├── sections.css            # Staff verifier, copy button, fee table, FAQ, footer
│   └── responsive.css          # Breakpoint overrides
└── js/
    ├── config.js               # Discord invite, owner ID, verified staff map, reducedMotion
    ├── discord-live.js         # Live Discord member count & Lanyard WebSocket profile sync
    ├── profile-card.js         # 3D tilt/glare mouse tracking & badge tooltip accessibility
    ├── interactions.js         # Count-up stats, Copy ID button, Staff ID verification form
    ├── hero-decode.js          # Hero title Cyber Scramble / Decode effect
    ├── escrow-story.js         # Quadratic Bezier rAF animation engine for How Escrow Works
    └── snow-canvas.js          # Crystalline 6-branch snowflakes & bottom snowbank physics
```

## Preview & Deployment

- **Local preview:** Double-click `index.html` (works over `file:///` without requiring a bundler) or serve the folder via `python -m http.server 8080`.
- **Static hosting:** Ready to deploy directly as a static root folder to Cloudflare Pages, Netlify, Vercel, or GitHub Pages.
