import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Stripe from "stripe";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const envPath = resolve(root, ".env.local");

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

async function findOrCreateProduct(stripe, name, description) {
  const existing = await stripe.products.list({ limit: 100, active: true });
  const found = existing.data.find((p) => p.name === name);
  if (found) return found;

  return stripe.products.create({ name, description });
}

async function findOrCreatePrice(stripe, productId, currency, unitAmount, lookupKey) {
  const existing = await stripe.prices.list({
    product: productId,
    active: true,
    limit: 100,
  });

  const found = existing.data.find(
    (p) => p.lookup_key === lookupKey || (p.currency === currency && p.unit_amount === unitAmount)
  );
  if (found) return found;

  return stripe.prices.create({
    product: productId,
    currency,
    unit_amount: unitAmount,
    recurring: { interval: "month" },
    lookup_key: lookupKey,
  });
}

async function ensureBillingPortal(stripe, premiumProductId, proProductId, priceIds) {
  const configs = await stripe.billingPortal.configurations.list({ limit: 1 });
  if (configs.data.length > 0) return;

  await stripe.billingPortal.configurations.create({
    business_profile: {
      headline: "FanVerse — Manage your subscription",
    },
    features: {
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      subscription_update: {
        enabled: true,
        default_allowed_updates: ["price"],
        products: [
          {
            product: premiumProductId,
            prices: [priceIds.premiumUsd, priceIds.premiumEur],
          },
          {
            product: proProductId,
            prices: [priceIds.proUsd, priceIds.proEur],
          },
        ],
      },
      payment_method_update: { enabled: true },
      invoice_history: { enabled: true },
    },
  });
  console.log("Created Stripe Customer Portal configuration");
}

async function getListenSecret(secretKey, webhookUrl) {
  const { execSync } = await import("node:child_process");
  const isLive = secretKey.startsWith("sk_live");
  const liveFlag = isLive ? "--live " : "";
  try {
    const output = execSync(
      `stripe listen ${liveFlag}--forward-to "${webhookUrl}" --api-key "${secretKey}" --print-secret`,
      { encoding: "utf8", shell: true, timeout: 30000 }
    );
    const match = output.match(/whsec_[a-zA-Z0-9]+/);
    return match?.[0] ?? null;
  } catch {
    return null;
  }
}

async function main() {
  const { content, env } = loadEnv();
  const secretKey = env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY missing in .env.local");
  }

  const stripe = new Stripe(secretKey);
  const mode = secretKey.startsWith("sk_live") ? "live" : "test";

  console.log(`Stripe setup (${mode} mode)...`);

  const premium = await findOrCreateProduct(
    stripe,
    "Fan Premium",
    "FanVerse Premium — market prices, wishlist alerts, streaming tools"
  );

  const pro = await findOrCreateProduct(
    stripe,
    "Fan Pro",
    "FanVerse Pro — everything in Premium plus multi-collections and priority support"
  );

  const prices = {
    STRIPE_PRICE_PREMIUM_USD: await findOrCreatePrice(
      stripe,
      premium.id,
      "usd",
      1499,
      "fanverse_premium_usd"
    ),
    STRIPE_PRICE_PREMIUM_EUR: await findOrCreatePrice(
      stripe,
      premium.id,
      "eur",
      1299,
      "fanverse_premium_eur"
    ),
    STRIPE_PRICE_PRO_USD: await findOrCreatePrice(stripe, pro.id, "usd", 2499, "fanverse_pro_usd"),
    STRIPE_PRICE_PRO_EUR: await findOrCreatePrice(stripe, pro.id, "eur", 2199, "fanverse_pro_eur"),
  };

  let updated = content;
  for (const [key, price] of Object.entries(prices)) {
    updated = upsertEnvValue(updated, key, price.id);
    console.log(`${key}=${price.id}`);
  }

  await ensureBillingPortal(stripe, premium.id, pro.id, {
    premiumUsd: prices.STRIPE_PRICE_PREMIUM_USD.id,
    premiumEur: prices.STRIPE_PRICE_PREMIUM_EUR.id,
    proUsd: prices.STRIPE_PRICE_PRO_USD.id,
    proEur: prices.STRIPE_PRICE_PRO_EUR.id,
  });

  const appUrl = env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const webhookUrl = `${appUrl}/api/stripe/webhook`;

  if (!env.STRIPE_WEBHOOK_SECRET) {
    if (webhookUrl.includes("localhost")) {
      console.log("\nGenerating local webhook secret via Stripe CLI...");
      const listenSecret = await getListenSecret(secretKey, webhookUrl);
      if (listenSecret) {
        updated = upsertEnvValue(updated, "STRIPE_WEBHOOK_SECRET", listenSecret);
        console.log(`STRIPE_WEBHOOK_SECRET=${listenSecret}`);
        console.log("\nRun in a separate terminal: npm run stripe:listen");
      } else {
        console.log("\nCould not auto-generate webhook secret.");
        console.log(`Run: npm run stripe:listen`);
      }
    } else {
      const endpoints = await stripe.webhookEndpoints.list({ limit: 100 });
      let endpoint = endpoints.data.find((e) => e.url === webhookUrl);

      if (!endpoint) {
        endpoint = await stripe.webhookEndpoints.create({
          url: webhookUrl,
          enabled_events: [
            "checkout.session.completed",
            "customer.subscription.updated",
            "customer.subscription.deleted",
            "invoice.payment_failed",
          ],
          description: "FanVerse subscription sync",
        });
        console.log(`Created webhook endpoint: ${webhookUrl}`);
      }

      updated = upsertEnvValue(updated, "STRIPE_WEBHOOK_SECRET", endpoint.secret);
      console.log(`STRIPE_WEBHOOK_SECRET=${endpoint.secret}`);
    }
  }

  writeFileSync(envPath, updated, "utf8");
  console.log("\n.env.local updated.");
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
