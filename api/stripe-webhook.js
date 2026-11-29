// Stripe webhook relay for system.businessofaesthetics.org
//
// Why this exists: Google Apps Script answers POST requests with a redirect,
// which Stripe treats as a failed delivery and retries for three days. This
// function verifies the Stripe signature, forwards the event to the Apps
// Script, and always returns 200 to Stripe.
//
// Environment variables (Vercel -> Project -> Settings -> Environment Variables):
//   STRIPE_WEBHOOK_SECRET   whsec_... from the Stripe webhook endpoint that points here
//   SHEET_WEBHOOK_URL       the Apps Script /exec URL including ?token=...

import Stripe from 'stripe';

export const config = { api: { bodyParser: false } };

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const target = process.env.SHEET_WEBHOOK_URL;
  if (!secret || !target) return res.status(500).end('Relay not configured');

  const raw = await readRawBody(req);
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    // Signature check needs no API key; the secret alone proves it came from Stripe.
    event = new Stripe('sk_none', { apiVersion: '2024-06-20' }).webhooks.constructEvent(raw, sig, secret);
  } catch (err) {
    return res.status(400).end('Invalid signature');
  }

  const wanted = new Set([
    'checkout.session.completed',
    'customer.subscription.updated',
    'customer.subscription.deleted',
  ]);
  if (!wanted.has(event.type)) return res.status(200).end('Ignored');

  try {
    // Apps Script answers with a 302; follow it so we can read the script's reply text.
    const r = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: event.id, type: event.type }),
      redirect: 'follow',
    });
    const text = await r.text();
    // Always 200 to Stripe: the script itself de-duplicates, and a retry
    // storm from Stripe is worse than one missed row we can resend by hand.
    return res.status(200).end('Relayed: ' + text.slice(0, 200));
  } catch (err) {
    return res.status(200).end('Relay error (logged): ' + err.message);
  }
}
