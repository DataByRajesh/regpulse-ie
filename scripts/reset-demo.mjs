import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

function loadLocalEnv() {
  for (const file of [".env", ".env.local"]) {
    try {
      for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
        const index = trimmed.indexOf("=");
        const key = trimmed.slice(0, index).trim();
        const raw = trimmed.slice(index + 1).trim();
        process.env[key] ??= raw.replace(/^"|"$/g, "");
      }
    } catch {}
  }
}

loadLocalEnv();
const url = process.env.DATABASE_URL ?? "";
const allowedLocal = /@(localhost|127\.0\.0\.1):543(29|30)\/(regpulse_ie_local|regpulse_ie_test)\?/.test(url);
if (!allowedLocal || process.env.REGPULSE_DISABLE_DESTRUCTIVE_RESET === "true") {
  console.error("Refusing destructive reset outside the local RegPulse IE PostgreSQL databases.");
  process.exit(1);
}

const env = { ...process.env, NODE_OPTIONS: [process.env.NODE_OPTIONS, "--use-system-ca"].filter(Boolean).join(" ") };
for (const args of [["exec", "prisma", "migrate", "reset", "--force", "--skip-seed"], ["db:seed"]]) {
  const result = spawnSync("pnpm", args, { stdio: "inherit", shell: true, env });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
