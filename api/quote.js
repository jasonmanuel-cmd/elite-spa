/* ==========================================================================
   Elite Auto Spa — POST /api/quote  (Vercel Serverless Function)
   --------------------------------------------------------------------------
   Validates a quote request server-side and emails it to the shop via the
   Resend REST API (no npm dependencies).

   Required environment variables (Vercel → Project → Settings → Env Vars):
     RESEND_API_KEY   API key from resend.com
     LEAD_TO_EMAIL    Where leads are delivered (e.g. contact@eliteautospasa.com)
    Optional:
      LEAD_FROM_EMAIL  Verified sender, e.g. "Elite Auto Spa <leads@eliteautospasa.com>"
                       (defaults to Resend's sandbox sender, which can only
                       deliver to the Resend account owner's email)
      GHL_FORWARD_ENABLED  Set exactly "true" to enable the optional
                           post-email GoHighLevel webhook forward.
      GHL_QUOTE_WEBHOOK_URL  GHL webhook URL; never commit this value.
    ========================================================================== */
"use strict";

const SERVICES = [
  "Paint Protection Film",
  "Ceramic Coating",
  "Window Tint",
  "Vinyl Wrap",
  "Mobile Detailing",
  "Paint Correction",
  "Restoration",
  "Other"
];
const VEHICLE_TYPES = [
  "Sedan", "Coupe", "SUV", "Truck", "Electric / EV",
  "Sports / Exotic", "Classic / Vintage", "Other"
];
const CONTACT_METHODS = ["Phone call", "Text message", "Email"];
const TIMEFRAMES = ["This week", "Next week", "This month", "Just researching"];

const MAX_BODY_BYTES = 20 * 1024;
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 5 };
const hits = new Map(); // best-effort, per warm serverless instance

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < RATE_LIMIT.windowMs)) hits.delete(key);
    }
  }
  return recent.length > RATE_LIMIT.max;
}

/* Trim, drop control characters (blocks header injection), cap length. */
function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}

function oneOf(value, allowed) {
  const v = clean(value, 60);
  return allowed.includes(v) ? v : "";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Returns { errors, lead }. Never trusts the client's validation. */
function validate(body) {
  const lead = {
    service: oneOf(body.service, SERVICES),
    vehicleYear: clean(body.vehicle_year, 4),
    vehicleMake: clean(body.vehicle_make, 40),
    vehicleModel: clean(body.vehicle_model, 60),
    vehicleType: oneOf(body.vehicle_type, VEHICLE_TYPES),
    details: clean(body.project_details, 2000),
    name: clean(body.name, 100).replace(/[\r\n]/g, " "),
    phone: clean(body.phone, 30).replace(/[\r\n]/g, " "),
    email: clean(body.email, 120).replace(/[\r\n]/g, ""),
    contactMethod: oneOf(body.preferred_contact, CONTACT_METHODS),
    timeframe: oneOf(body.preferred_timeframe, TIMEFRAMES),
    smsConsent: body.sms_consent === "yes",
    smsMarketingConsent: body.sms_marketing_consent === "yes",
    page: clean(body._page, 120),
    submissionId: clean(body._submission_id, 64)
  };

  const errors = [];
  if (!lead.service) errors.push("service");
  if (!lead.name) errors.push("name");
  if (lead.phone.replace(/\D/g, "").length < 10) errors.push("phone");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push("email");
  if (lead.vehicleYear && !/^\d{4}$/.test(lead.vehicleYear)) errors.push("vehicle_year");
  return { errors, lead };
}

function renderEmail(lead) {
  const vehicle =
    [lead.vehicleYear, lead.vehicleMake, lead.vehicleModel].filter(Boolean).join(" ") || "—";
  const rows = [
    ["Service", lead.service],
    ["Vehicle", vehicle],
    ["Vehicle type", lead.vehicleType || "—"],
    ["Name", lead.name],
    ["Phone", lead.phone],
    ["Email", lead.email],
    ["Preferred contact", lead.contactMethod || "No preference"],
    ["Timeframe", lead.timeframe || "Flexible"],
    ["SMS consent", lead.smsConsent ? "Yes" : "No"],
    ["SMS marketing consent", lead.smsMarketingConsent ? "Yes" : "No"],
    ["Submitted from", lead.page || "—"],
    ["Details", lead.details || "—"]
  ];
  const html =
    `<h2>New quote request</h2><table cellpadding="6" style="border-collapse:collapse">` +
    rows
      .map(
        ([k, v]) =>
          `<tr><td style="vertical-align:top"><strong>${escapeHtml(k)}</strong></td>` +
          `<td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`
      )
      .join("") +
    `</table>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  return { html, text };
}

async function sendEmail(lead) {
  const { html, text } = renderEmail(lead);
  const controller = new AbortController();
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Provider deadline exceeded'));
      controller.abort();
    }, 10000);
  });
  try {
    const acknowledgement = fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.LEAD_FROM_EMAIL || "Elite Auto Spa Leads <onboarding@resend.dev>",
        to: [process.env.LEAD_TO_EMAIL],
        reply_to: lead.email,
        subject: `New quote request: ${lead.service} — ${lead.name}`,
        html,
        text
      })
    }).then(async (res) => {
      if (!res.ok) throw new Error('Provider rejected request');
      // An email ID confirms provider acceptance, not inbox delivery.
      const body = await res.json();
      if (!body || typeof body.id !== 'string' || !body.id.trim() || body.error || body.ok === false) {
        throw new Error('Provider acknowledgement missing');
      }
    });
    await Promise.race([deadline, acknowledgement]);
  } finally {
    clearTimeout(timer);
    // Also close unread error bodies and streams still pending at the deadline.
    controller.abort();
  }
}

function chicagoTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "longOffset"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}${values.timeZoneName.replace("GMT", "")}`;
}

function validSubmissionId(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function createSubmissionId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (token) => {
    const value = Math.floor(Math.random() * 16);
    return (token === "x" ? value : (value & 0x3) | 0x8).toString(16);
  });
}

function splitName(name) {
  const [firstName = "", ...lastName] = name.split(/\s+/);
  return { firstName, lastName: lastName.join(" ") };
}

function e164(phone) {
  const digits = phone.replace(/\D/g, "");
  if (/^\d{10}$/.test(digits)) return `+1${digits}`;
  if (/^1\d{10}$/.test(digits)) return `+${digits}`;
  return "";
}

function webhookPayload(lead) {
  const { firstName, lastName } = splitName(lead.name);
  const pagePath = lead.page.startsWith("/") ? lead.page : "/";
  return {
    submission_id: lead.submissionId,
    submitted_at: chicagoTimestamp(),
    source: "Website quote form",
    page_url: `https://www.eliteautospatx.com${pagePath}`,
    service: lead.service,
    first_name: firstName,
    last_name: lastName,
    phone: e164(lead.phone),
    email: lead.email.toLowerCase(),
    vehicle_year: lead.vehicleYear,
    vehicle_make: lead.vehicleMake,
    vehicle_model: lead.vehicleModel,
    vehicle_type: lead.vehicleType,
    project_details: lead.details,
    preferred_contact_method: lead.contactMethod,
    preferred_timeframe: lead.timeframe,
    sms_consent: lead.smsConsent,
    sms_marketing_consent: lead.smsMarketingConsent,
    consent_text_version: "2026-11-29"
  };
}

async function forwardToGhl(lead) {
  if (process.env.GHL_FORWARD_ENABLED !== "true") return;
  const url = process.env.GHL_QUOTE_WEBHOOK_URL;
  if (!url) {
    console.error("[quote] GHL forwarding failed", lead.submissionId, "missing-url");
    return;
  }

  const controller = new AbortController();
  let timer;
  try {
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error("GHL deadline exceeded"));
      }, 5000);
    });
    const request = fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(webhookPayload(lead))
    }).then((res) => {
      if (!res.ok) throw new Error(`GHL rejected request (${res.status})`);
    });
    await Promise.race([deadline, request]);
  } catch (err) {
    const status = /\((\d{3})\)/.exec(String(err.message || ""))?.[1] || "unconfirmed";
    console.error("[quote] GHL forwarding failed", lead.submissionId, status);
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

function reply(res, status, payload) {
  res.status(status).setHeader("Cache-Control", "no-store").json(payload);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return reply(res, 405, { ok: false, error: "Method not allowed" });
  }

  const type = String(req.headers["content-type"] || "");
  if (!type.includes("application/json")) {
    return reply(res, 415, { ok: false, error: "Send JSON" });
  }
  if (Number(req.headers["content-length"] || 0) > MAX_BODY_BYTES) {
    return reply(res, 413, { ok: false, error: "Request too large" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : null;
  if (!body || Array.isArray(body)) {
    return reply(res, 400, { ok: false, error: "Invalid request body" });
  }

  // Honeypot: pretend success so bots learn nothing.
  if (clean(body.company_website, 200)) return reply(res, 200, { ok: true });

  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  if (isRateLimited(forwarded || "unknown")) {
    return reply(res, 429, { ok: false, error: "Too many requests. Please call us instead." });
  }

  const { errors, lead } = validate(body);
  if (errors.length) {
    return reply(res, 400, { ok: false, error: "Invalid fields", fields: errors });
  }
  lead.phone = e164(lead.phone);
  if (!lead.phone) {
    return reply(res, 400, { ok: false, error: "Invalid fields", fields: ["phone"] });
  }
  if (!validSubmissionId(lead.submissionId)) lead.submissionId = createSubmissionId();

  if (!process.env.RESEND_API_KEY || !process.env.LEAD_TO_EMAIL) {
    console.error("[quote] RESEND_API_KEY / LEAD_TO_EMAIL not configured");
    return reply(res, 503, { ok: false, error: "Quote delivery not configured" });
  }

  try {
    await sendEmail(lead);
    await forwardToGhl(lead);
    return reply(res, 200, { ok: true });
  } catch (err) {
    // Do not log provider payloads or infer non-delivery from transport failure.
    console.error("[quote] delivery unconfirmed");
    return reply(res, 502, { ok: false, delivery: "unknown", error: "Could not confirm delivery" });
  }
};
