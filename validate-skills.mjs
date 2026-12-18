// validate-skills.mjs
import fs from "node:fs";

const args = process.argv.slice(2);
const strictMode = args.includes("--strict");
const positional = args.filter((arg) => !arg.startsWith("--"));

const skillPath = positional[0] ?? "./skills.dungeon-orc.json";
const registryPath = positional[1] ?? "./skill-registry.json";

const data = JSON.parse(fs.readFileSync(skillPath, "utf8"));
const registry = fs.existsSync(registryPath)
  ? JSON.parse(fs.readFileSync(registryPath, "utf8"))
  : { vfxPresets: [], sfxCueIds: [], classes: {} };

const allowedVfx = new Set(registry.vfxPresets ?? []);
const allowedSfx = new Set(registry.sfxCueIds ?? []);
const classRegistry =
  registry?.classes && typeof registry.classes === "object" ? registry.classes : {};
const seenIds = new Set();
const seenClassKeys = new Map(); // `${class}::${KEY}` -> skillId
const seenClassSlots = new Map(); // `${class}::${slot}` -> skillId
const errors = [];
const warnings = [];

if (!Array.isArray(data.skills)) {
  errors.push("Root: 'skills' harus berupa array.");
} else {
  for (const [i, skill] of data.skills.entries()) {
    const label = `skills[${i}] (${skill?.id ?? "NO_ID"})`;

    for (const key of ["id", "name", "class", "input", "timing", "damage", "hitbox", "vfx", "sfx"]) {
      if (skill?.[key] == null) errors.push(`${label}: field wajib '${key}' hilang.`);
    }

    if (skill?.id) {
      if (seenIds.has(skill.id)) errors.push(`${label}: duplikasi id '${skill.id}'.`);
      seenIds.add(skill.id);
    }

    const skillClass = typeof skill?.class === "string" ? skill.class.trim().toLowerCase() : "";

    const rawKey = typeof skill?.input?.key === "string" ? skill.input.key.trim().toUpperCase() : "";
    if (!rawKey) {
      errors.push(`${label}: input.key kosong atau bukan string.`);
    } else if (skillClass) {
      const keyCombo = `${skillClass}::${rawKey}`;
      const existingKeyOwner = seenClassKeys.get(keyCombo);
      if (existingKeyOwner) {
        errors.push(
          `${label}: bentrok input.key '${rawKey}' pada class '${skillClass}' (sudah dipakai oleh '${existingKeyOwner}').`
        );
      } else {
        seenClassKeys.set(keyCombo, skill.id ?? `skills[${i}]`);
      }
    }

    const rawSlot = typeof skill?.input?.slot === "string" ? skill.input.slot.trim().toLowerCase() : "";
    if (!rawSlot) {
      errors.push(`${label}: input.slot kosong atau bukan string.`);
    } else if (skillClass) {
      const slotCombo = `${skillClass}::${rawSlot}`;
      const existingSlotOwner = seenClassSlots.get(slotCombo);
      if (existingSlotOwner) {
        errors.push(
          `${label}: bentrok input.slot '${rawSlot}' pada class '${skillClass}' (sudah dipakai oleh '${existingSlotOwner}').`
        );
      } else {
        seenClassSlots.set(slotCombo, skill.id ?? `skills[${i}]`);
      }
    }

    for (const t of ["startupMs", "activeMs", "recoveryMs", "cooldownMs"]) {
      if (typeof skill?.timing?.[t] !== "number" || skill.timing[t] < 0) {
        errors.push(`${label}: timing.${t} harus angka >= 0.`);
      }
    }

    const hits = skill?.damage?.hits;
    if (!Array.isArray(hits) || hits.length === 0) {
      errors.push(`${label}: damage.hits minimal berisi 1 item.`);
    } else {
      let ratioSum = 0;
      const activeMs = typeof skill?.timing?.activeMs === "number" ? skill.timing.activeMs : null;

      hits.forEach((hit, hIdx) => {
        const ratio = hit?.ratio;
        if (typeof ratio !== "number" || Number.isNaN(ratio) || ratio < 0) {
          errors.push(`${label}: damage.hits[${hIdx}].ratio harus angka >= 0.`);
        } else {
          ratioSum += ratio;
        }

        const offsetMs = hit?.offsetMs;
        if (typeof offsetMs !== "number" || Number.isNaN(offsetMs) || offsetMs < 0) {
          errors.push(`${label}: damage.hits[${hIdx}].offsetMs harus angka >= 0.`);
        } else if (activeMs !== null && offsetMs > activeMs) {
          warnings.push(
            `${label}: damage.hits[${hIdx}].offsetMs (${offsetMs}ms) melewati timing.activeMs (${activeMs}ms).`
          );
        }
      });

      if (Math.abs(ratioSum - 1.0) > 0.001) {
        errors.push(
          `${label}: total damage.hits[].ratio adalah ${ratioSum.toFixed(4)}, harus 1.0 (±0.001).`
        );
      }
    }

    if (skill?.input?.castType === "projectile_burst" && !skill?.projectile) {
      errors.push(`${label}: castType 'projectile_burst' membutuhkan objek 'projectile'.`);
    }

    const classEntry = skillClass ? classRegistry[skillClass] : null;
    const classVfx = Array.isArray(classEntry?.vfxPresets) ? new Set(classEntry.vfxPresets) : null;
    const classSfx = Array.isArray(classEntry?.sfxCueIds) ? new Set(classEntry.sfxCueIds) : null;

    const vfxPreset = skill?.vfx?.preset;
    if (!vfxPreset) {
      errors.push(`${label}: vfx.preset kosong.`);
    } else {
      if (allowedVfx.size > 0 && !allowedVfx.has(vfxPreset)) {
        errors.push(`${label}: vfx.preset '${vfxPreset}' tidak terdaftar di registry.`);
      }
      if (classVfx && !classVfx.has(vfxPreset)) {
        errors.push(
          `${label}: vfx.preset '${vfxPreset}' tidak sesuai dengan registry.classes['${skillClass}'].vfxPresets.`
        );
      }
    }

    const sfxCueId = skill?.sfx?.cueId;
    if (!sfxCueId) {
      errors.push(`${label}: sfx.cueId kosong.`);
    } else {
      if (allowedSfx.size > 0 && !allowedSfx.has(sfxCueId)) {
        errors.push(`${label}: sfx.cueId '${sfxCueId}' tidak terdaftar di registry.`);
      }
      if (classSfx && !classSfx.has(sfxCueId)) {
        errors.push(
          `${label}: sfx.cueId '${sfxCueId}' tidak sesuai dengan registry.classes['${skillClass}'].sfxCueIds.`
        );
      }
    }
  }
}

if (warnings.length > 0) {
  console.warn(`PERINGATAN (${warnings.length}):`);
  for (const warn of warnings) console.warn(`- ${warn}`);
}

if (errors.length > 0 || (strictMode && warnings.length > 0)) {
  if (errors.length > 0) {
    console.error(`GAGAL (${errors.length} masalah):`);
    for (const err of errors) console.error(`- ${err}`);
  }
  if (strictMode && warnings.length > 0 && errors.length === 0) {
    console.error("GAGAL (--strict): ada peringatan timing yang belum diperbaiki.");
  }
  process.exit(1);
}

console.log(`OK: ${seenIds.size} skill lolos validasi.`);
