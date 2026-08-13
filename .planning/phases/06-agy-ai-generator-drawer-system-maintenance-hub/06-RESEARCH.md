# Phase 6 Technical Research: AGY AI Generator Drawer & System Maintenance Hub

**Phase:** 06-agy-ai-generator-drawer-system-maintenance-hub  
**Requirements Covered:** `AGYI-01`, `AGYI-02`, `SYST-01`, `SYST-02`

---

## 1. Google Antigravity (AGY) AI Generator Protocol

Backend handler in `mac_icon_studio.py` and `core/agy_engine.py`:
- `POST /api/generate-ai` or `/api/agy/generate`
- Request payload:
  ```json
  {
    "prompt": "futuristic code editor with glowing neon circuits",
    "style": "cyberpunk"
  }
  ```
- 6 Curated Design Styles:
  1. `saas_glass` — "Apple macOS Sequoia Liquid Glass, translucent frosted glass, subtle refraction, modern SaaS aesthetic, 1024x1024 squircle icon"
  2. `clay_3d` — "Cute 3D claymation style, soft lighting, pastel volumetric shadows, tactile matte plastic finish"
  3. `minimalist_vector` — "Ultra-clean geometric line art, minimalist flat vector, high contrast, elegant stroke geometry"
  4. `cyberpunk` — "Cyberpunk neon dark mode, glowing cyan and magenta lasers, metallic brushed obsidian backing"
  5. `retro_pixel` — "16-bit Japanese pixel art, vibrant arcade color palette, crisp dithering, nostalgic retro aesthetic"
  6. `neumorphic` — "Soft neumorphic embossing, tactile extruded surface, dual soft shadows, monochromatic luxury"

---

## 2. System Maintenance & SQLite Database Cleaner Protocol

- **Launchpad Ghost Cleaner (`POST /api/clean-launchpad`):**
  - Triggers `clean_orphaned_launchpad_records()` and `clean_launchpad_ghost_icons()`.
  - Transactional SQLite connection with rollback on error.
  - Returns `{ "success": true, "removed_count": N, "cleaned_tables": [...] }`.
- **Dock & Cache Purge (`POST /api/refresh-dock`):**
  - Executes atomic `/usr/bin/killall Dock Finder`.
  - Clears `com.apple.dock.iconcache` and returns instant status.

---

## 3. Verification Strategy
- Unit tests in `tests/unit/aiStore.test.ts`.
- Vite production build verification.
- Full pytest backend verification.
