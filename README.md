# Dungeon Orc

Mobile-first anime dungeon RPG for the Pi Network ecosystem, built by **abitatang**.

**Play:** https://dungeon-orc.vercel.app/  
**Pi Browser:** https://dungeonorc2986.pinet.com/

![Dungeon Orc gameplay — Mage Blok Es](docs/gameplay.jpg)

Choose Warrior, Mage, Guardian, or Archer and push through 300 lanes. Each lane
has 50 orcs in waves, then a 1-on-1 boss. Upgrade equipment and attributes,
collect drops, build Castle Village, and use class-specific skills:

- Warrior — Cyclone Slash, Rising Slash, Whirlwind
- Mage — Fire Wall, **Blok Es** (freezes every orc in the area), Meteor
- Guardian — Shield Charge, Aegis Taunt, Divine Hammer
- Archer — Multi Arrow, Piercing Shot, Arrow Rain

## Features

- 300 lanes across mountain, magic forest, and dungeon biomes
- Boss fights with telegraphed skills and enrage phase
- Castle Village building, workers, offline gathering, and orc raids
- Equipment drops with auto-equip / auto-burn into Ruby shards
- Adventure Boss: 200 distinct bosses (Lv 1–200), stronger every level; dying retries only the current boss level, cleared boss levels never reset
- Tournament 1v1 bracket (quarterfinal → semifinal → final) with Gold, Ruby, Diamond, and Premium/Legendary/Mythic attribute prizes; rivals are simulated online until multiplayer backend is active
- Equipment rarity ladder: Bronze → Silver → Gold → Premium → Legendary → Mythic
- Export / import save code or JSON backup from inside the game
- PWA manifest + service worker for home-screen install and offline shell
- Open Graph / Twitter preview metadata and favicon

## Run locally

Serve this folder with any static HTTP server and open `index.html`, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Test

```bash
npm test
```

## Pi status — honest labels

- Registered as a Pi **Mainnet Production** app; frontend ownership verified and
  PiNet subdomain active.
- Pi Authentication is available only inside Pi Browser (`sandbox:false`).
  Outside Pi Browser the game clearly runs in demo mode.
- Real Pi payments and top-ups are **not active yet**. Ruby, gold, gems, skins,
  and upgrades are in-game simulation only and have no monetary value.
- No Pi payment backend, app wallet, leaderboard backend, or multiplayer is
  active yet. Those require a separate security audit before activation.
- Progress is stored in browser `localStorage` on the player's device. Use
  **Ekspor Save** in the game to back it up or move it to another device.
- The Pi domain `validation-key.txt` is deployed on the live frontend only and
  is intentionally not committed to this repository.
- Privacy: `privacy.html` · Terms: `terms.html`

## Files

- `index.html` — complete game (HTML/CSS/JavaScript/canvas, embedded sprites)
- `ost.mp3` — boss / village-raid original soundtrack
- `manifest.json`, `sw.js`, `icon.svg`, `icon-192.png`, `icon-512.png` — PWA assets
- `og-image.jpg` — social preview image
- `docs/gameplay.jpg` — gameplay screenshot
- `privacy.html` / `terms.html` — Pi listing policy pages
- `tests/smoke.mjs` — smoke tests, also run by GitHub Actions

© Copyright 2026 by abitatang. All rights reserved. See `LICENSE`.
