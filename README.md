# Dungeon Orc

Mobile-first anime dungeon RPG for the Pi Network ecosystem, built by **abitatang**.

**Play:** https://dungeon-orc.vercel.app/

Choose Warrior, Mage, Guardian, or Archer and push through 300 lanes. Each lane
has 50 orcs in waves, then a 1-on-1 boss. Upgrade equipment and attributes,
collect drops, build Castle Village, and use class-specific skills:

- Warrior — Cyclone Slash, Rising Slash, Whirlwind
- Mage — Fire Wall, **Blok Es** (freezes every orc in the area), Meteor
- Guardian — Shield Charge, Aegis Taunt, Divine Hammer
- Archer — Multi Arrow, Piercing Shot, Arrow Rain

## Run locally

Serve this folder with any static HTTP server and open `index.html`, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Pi status — honest labels

- Pi Authentication is available only inside Pi Browser (`sandbox:false`).
  Outside Pi Browser the game clearly runs in demo mode.
- Real Pi payments and top-ups are **not active yet**. Ruby, gold, gems, skins,
  and upgrades are in-game simulation only and have no monetary value.
- Progress is stored in browser `localStorage` on the player's device.
- Privacy: `privacy.html` · Terms: `terms.html`

## Files

- `index.html` — complete game (HTML/CSS/JavaScript/canvas, embedded sprites)
- `privacy.html` — privacy policy for the Pi listing
- `terms.html` — terms of service for the Pi listing

© Copyright 2026 by abitatang. All rights reserved.
