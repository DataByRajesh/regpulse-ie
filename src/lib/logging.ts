type LogLevel = "info" | "warn" | "error";

export function logEvent(level: LogLevel, message: string, context: Record<string, unknown> = {}) {
  const payload = { level, message, at: new Date().toISOString(), service: "regpulse-ie", ...context };
  const line = JSON.stringify(payload);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}