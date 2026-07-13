import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const [envFile, command, ...args] = process.argv.slice(2);
if (!envFile || !command) {
  console.error("Usage: node scripts/with-env.mjs <env-file> <command> [...args]");
  process.exit(1);
}

const env = { ...process.env };
for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
  const index = trimmed.indexOf("=");
  const key = trimmed.slice(0, index).trim();
  const raw = trimmed.slice(index + 1).trim();
  env[key] = raw.replace(/^"|"$/g, "");
}

const result = spawnSync(command, args, { stdio: "inherit", shell: true, env });
process.exit(result.status ?? 1);
