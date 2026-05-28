import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "..", ".env.local");

function loadEnv() {
  const content = readFileSync(envPath, "utf8");
  const env = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  }
  return { content, env };
}

function upsertEnvValue(content, key, value) {
  const line = `${key}=${value}`;
  const regex = new RegExp(`^${key}=.*$`, "m");
  if (regex.test(content)) {
    return content.replace(regex, line);
  }
  return `${content.trimEnd()}\n${line}\n`;
}

const { content, env } = loadEnv();
const secretKey = env.STRIPE_SECRET_KEY;
const appUrl = env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const webhookUrl = `${appUrl}/api/stripe/webhook`;

if (!secretKey) {
  console.error("STRIPE_SECRET_KEY missing in .env.local");
  process.exit(1);
}

const isLive = secretKey.startsWith("sk_live");
const args = ["listen"];
if (isLive) args.push("--live");
args.push("--forward-to", webhookUrl);

if (!isLive) {
  args.push("--api-key", secretKey);
}

console.log(`Forwarding Stripe webhooks → ${webhookUrl}`);
if (isLive) {
  console.log("Live mode: run `stripe login` first if not already authenticated.\n");
} else {
  console.log("Test mode forwarding active.\n");
}
console.log("Press Ctrl+C to stop.\n");

let envContent = content;

const child = spawn("stripe", args, {
  stdio: ["inherit", "pipe", "pipe"],
  shell: false,
});
child.stdout?.on("data", (chunk) => {
  const text = chunk.toString();
  process.stdout.write(text);
  const match = text.match(/whsec_[a-zA-Z0-9]+/);
  if (match) {
    envContent = upsertEnvValue(envContent, "STRIPE_WEBHOOK_SECRET", match[0]);
    writeFileSync(envPath, envContent, "utf8");
    console.log("\n✓ STRIPE_WEBHOOK_SECRET saved to .env.local\n");
  }
});
child.stderr?.on("data", (chunk) => {
  const text = chunk.toString();
  process.stderr.write(text);
  const match = text.match(/whsec_[a-zA-Z0-9]+/);
  if (match) {
    envContent = upsertEnvValue(envContent, "STRIPE_WEBHOOK_SECRET", match[0]);
    writeFileSync(envPath, envContent, "utf8");
    console.log("\n✓ STRIPE_WEBHOOK_SECRET saved to .env.local\n");
  }
});

child.on("exit", (code) => process.exit(code ?? 0));
