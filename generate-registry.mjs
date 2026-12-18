// generate-registry.mjs
import fs from "node:fs";

const args = process.argv.slice(2);
const mergeMode = args.includes("--merge");
const pruneMode = args.includes("--prune");
const dryRunMode = args.includes("--dry-run");
const positional = args.filter((arg) => !arg.startsWith("--"));

const skillPath = positional[0] ?? "./skills.dungeon-orc.json";
const outPath = positional[1] ?? "./skill-registry.json";

const data = JSON.parse(fs.readFileSync(skillPath, "utf8"));
const skills = Array.isArray(data.skills) ? data.skills : [];

const existing =
  mergeMode && fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, "utf8"))
    : { classes: {}, vfxPresets: [], sfxCueIds: [] };

const classLabels = {
  swordsman: "Pendekar",
  archer: "Pemanah",
  paladin: "Paladin",
  elementalist: "Elemen"
};

const activeGlobalVfx = new Set();
const activeGlobalSfx = new Set();
const activeClassVfx = new Map(); // cls -> Set(vfx)
const activeClassSfx = new Map(); // cls -> Set(sfx)

const globalVfx = new Set(mergeMode ? existing.vfxPresets ?? [] : []);
const globalSfx = new Set(mergeMode ? existing.sfxCueIds ?? [] : []);
const classesMap = new Map();

if (mergeMode && existing?.classes && typeof existing.classes === "object") {
  for (const [rawCls, entry] of Object.entries(existing.classes)) {
    const cls = rawCls.trim().toLowerCase();
    classesMap.set(cls, {
      label: entry?.label ?? classLabels[cls] ?? cls,
      vfx: new Set(Array.isArray(entry?.vfxPresets) ? entry.vfxPresets : []),
      sfx: new Set(Array.isArray(entry?.sfxCueIds) ? entry.sfxCueIds : [])
    });
  }
}

for (const skill of skills) {
  const cls = typeof skill?.class === "string" ? skill.class.trim().toLowerCase() : "unknown";
  const vfx = typeof skill?.vfx?.preset === "string" ? skill.vfx.preset.trim() : "";
  const sfx = typeof skill?.sfx?.cueId === "string" ? skill.sfx.cueId.trim() : "";

  if (!activeClassVfx.has(cls)) activeClassVfx.set(cls, new Set());
  if (!activeClassSfx.has(cls)) activeClassSfx.set(cls, new Set());

  if (!classesMap.has(cls)) {
    classesMap.set(cls, {
      label: classLabels[cls] ?? cls,
      vfx: new Set(),
      sfx: new Set()
    });
  }

  const entry = classesMap.get(cls);
  if (vfx) {
    activeGlobalVfx.add(vfx);
    activeClassVfx.get(cls).add(vfx);
    globalVfx.add(vfx);
    entry.vfx.add(vfx);
  }
  if (sfx) {
    activeGlobalSfx.add(sfx);
    activeClassSfx.get(cls).add(sfx);
    globalSfx.add(sfx);
    entry.sfx.add(sfx);
  }
}

const prunedGlobalVfx = [];
const prunedGlobalSfx = [];
const prunedByClass = [];

if (pruneMode) {
  for (const preset of [...globalVfx]) {
    if (!activeGlobalVfx.has(preset)) {
      globalVfx.delete(preset);
      prunedGlobalVfx.push(preset);
    }
  }
  for (const cueId of [...globalSfx]) {
    if (!activeGlobalSfx.has(cueId)) {
      globalSfx.delete(cueId);
      prunedGlobalSfx.push(cueId);
    }
  }

  for (const [cls, entry] of classesMap.entries()) {
    const usedVfx = activeClassVfx.get(cls) ?? new Set();
    const usedSfx = activeClassSfx.get(cls) ?? new Set();
    const removedVfx = [];
    const removedSfx = [];

    for (const preset of [...entry.vfx]) {
      if (!usedVfx.has(preset)) {
        entry.vfx.delete(preset);
        removedVfx.push(preset);
      }
    }
    for (const cueId of [...entry.sfx]) {
      if (!usedSfx.has(cueId)) {
        entry.sfx.delete(cueId);
        removedSfx.push(cueId);
      }
    }

    if (removedVfx.length > 0 || removedSfx.length > 0) {
      prunedByClass.push({
        cls,
        vfx: removedVfx.sort(),
        sfx: removedSfx.sort()
      });
    }

    if (entry.vfx.size === 0 && entry.sfx.size === 0 && !activeClassVfx.has(cls) && !activeClassSfx.has(cls)) {
      classesMap.delete(cls);
    }
  }
}

const classes = {};
for (const [cls, entry] of [...classesMap.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  classes[cls] = {
    label: entry.label,
    vfxPresets: [...entry.vfx].sort(),
    sfxCueIds: [...entry.sfx].sort()
  };
}

const registry = {
  schemaVersion: existing.schemaVersion ?? data.schemaVersion ?? "1.0.0",
  project: existing.project ?? data.project ?? "Dungeon-Orc",
  classes,
  vfxPresets: [...globalVfx].sort(),
  sfxCueIds: [...globalSfx].sort()
};

const modeLabel = [
  mergeMode ? "merge" : "overwrite",
  pruneMode ? "prune" : null,
  dryRunMode ? "dry-run" : null
]
  .filter(Boolean)
  .join("+");

if (!dryRunMode) {
  fs.writeFileSync(outPath, `${JSON.stringify(registry, null, 2)}\n`, "utf8");
}

console.log(
  `OK (${modeLabel}): ${outPath} ${dryRunMode ? "akan diperbarui (tidak ditulis)" : "diperbarui"} (${registry.vfxPresets.length} VFX, ${registry.sfxCueIds.length} SFX, ${Object.keys(classes).length} kelas).`
);

if (pruneMode) {
  console.log(
    `PRUNED GLOBAL VFX (${prunedGlobalVfx.length}): ${
      prunedGlobalVfx.length ? prunedGlobalVfx.sort().join(", ") : "-"
    }`
  );
  console.log(
    `PRUNED GLOBAL SFX (${prunedGlobalSfx.length}): ${
      prunedGlobalSfx.length ? prunedGlobalSfx.sort().join(", ") : "-"
    }`
  );
  if (prunedByClass.length > 0) {
    console.log("PRUNED PER CLASS:");
    for (const item of prunedByClass.sort((a, b) => a.cls.localeCompare(b.cls))) {
      console.log(
        `- ${item.cls}: VFX=[${item.vfx.join(", ")}] SFX=[${item.sfx.join(", ")}]`
      );
    }
  }
}
