/**
 * emailjs.js — EmailJS client for all transactional emails.
 *
 * Provider : EmailJS (@emailjs/browser v4+)
 * Transport: XMLHttpRequest (browser-side, no backend required)
 *
 * IMPORTANT — why emails must be awaited before navigation:
 *   @emailjs/browser uses XMLHttpRequest internally. When React navigates
 *   to a new route the current component unmounts, and the browser cancels
 *   any in-flight XHR requests originating from that component. This means
 *   a fire-and-forget email call followed immediately by navigate() will
 *   result in 0 requests reaching the EmailJS API — the request is aborted
 *   before it leaves the browser. Always await the email send (with a
 *   timeout guard) before calling navigate().
 *
 * Multi-user delivery:
 *   The EmailJS template must have its "To Email" field set to {{to_email}}.
 *   Every call passes to_email: orderData.customerEmail, so each customer
 *   receives their own confirmation at their own address.
 */

// Import ONLY from @emailjs/browser (v4+).
// The legacy 'emailjs-com' package uses a different API and must not be used.
import emailjs from '@emailjs/browser';

// ─── Env vars — resolved once at module load by Vite ─────────────────────────
const SERVICE_ID       = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const CONTACT_TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const ORDER_TEMPLATE   = import.meta.env.VITE_EMAILJS_ORDER_TEMPLATE_ID;
const CANCEL_TEMPLATE  = import.meta.env.VITE_EMAILJS_CANCEL_TEMPLATE_ID;
const PUBLIC_KEY       = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

// ─── Configuration guard ──────────────────────────────────────────────────────
// Returns true only when real credentials are present (not placeholder values).
const isConfigured = () =>
  SERVICE_ID && !SERVICE_ID.startsWith('your_') &&
  PUBLIC_KEY && !PUBLIC_KEY.startsWith('your_');

// ─── Contact form email ───────────────────────────────────────────────────────
export const sendContactEmail = async (formData) => {
  if (!isConfigured()) {
    console.warn('[EmailJS] Not configured — skipping contact email');
    return;
  }
  return emailjs.send(
    SERVICE_ID,
    CONTACT_TEMPLATE,
    {
      from_name:  formData.name,
      from_email: formData.email,
      subject:    formData.subject,
      message:    formData.message,
    },
    PUBLIC_KEY
  );
};

// ─── Order confirmation email ─────────────────────────────────────────────────
/**
 * Sends an order confirmation email to the customer via EmailJS.
 *
 * Throws on any failure so the caller's catch block always receives the
 * exact reason — no silent failures.
 *
 * @param {object} orderData - The full order object from Checkout.jsx
 * @throws {Error} If credentials are missing, recipient email is absent,
 *                 or the EmailJS API returns an error.
 */
export const sendOrderConfirmationEmail = async (orderData) => {
  // ── Credential guards — throw with a clear message, never fail silently ──
  if (!isConfigured()) {
    throw new Error(
      `[EmailJS] SERVICE_ID or PUBLIC_KEY not configured. ` +
      `SERVICE_ID="${SERVICE_ID}" PUBLIC_KEY="${PUBLIC_KEY ? '(set)' : 'MISSING'}"`
    );
  }
  if (!ORDER_TEMPLATE || ORDER_TEMPLATE.startsWith('your_')) {
    throw new Error(
      `[EmailJS] VITE_EMAILJS_ORDER_TEMPLATE_ID not configured. Value="${ORDER_TEMPLATE}"`
    );
  }
  if (!orderData?.customerEmail) {
    throw new Error(
      `[EmailJS] customerEmail is missing on orderData — cannot send confirmation. ` +
      `orderId="${orderData?.orderId}"`
    );
  }

  // ── Build template payload ────────────────────────────────────────────────
  const itemsList = orderData.items
    .map(i => `${i.name} x${i.quantity} — ₹${(i.price * i.quantity).toFixed(0)}`)
    .join('\n');

  const deliveryAddress = orderData.deliveryAddress
    ? `${orderData.deliveryAddress.line1}, ${orderData.deliveryAddress.city} – ${orderData.deliveryAddress.pincode}`
    : orderData.orderType === 'dine-in' ? 'Dine-In at Restaurant' : 'Takeaway';

  const templateParams = {
    // Recipient — EmailJS template must have "To Email" set to {{to_email}}
    to_email:         orderData.customerEmail,
    name:             orderData.customerName || 'Valued Customer',
    // Order details
    order_id:         orderData.orderId,
    order_date:       new Date().toLocaleString('en-IN'),
    order_type:       orderData.orderType,
    delivery_address: deliveryAddress,
    items_list:       itemsList,
    // Bill
    subtotal:         Number(orderData.subtotal).toFixed(0),
    gst:              Number(orderData.gst).toFixed(0),
    platform_fee:     Number(orderData.platformFee || 0).toFixed(0),
    delivery_fee:     Number(orderData.deliveryFee).toFixed(0),
    discount:         Number(orderData.discount || 0).toFixed(0),
    total:            Math.round(Number(orderData.grandTotal)).toString(),
    estimated_time:   '30–45 minutes',
  };

  // ── Send ──────────────────────────────────────────────────────────────────
  let result;
  try {
    result = await emailjs.send(SERVICE_ID, ORDER_TEMPLATE, templateParams, PUBLIC_KEY);
  } catch (err) {
    // Re-throw with enriched context so the caller log is always actionable
    const enriched = new Error(
      `[EmailJS] emailjs.send() failed — status=${err?.status} text="${err?.text}" message="${err?.message}"`
    );
    enriched.originalError = err;
    enriched.orderId       = orderData.orderId;
    enriched.recipient     = orderData.customerEmail;
    throw enriched;
  }

  console.log(
    `[EmailJS] ✅ Order confirmation sent | orderId=${orderData.orderId} | to=${orderData.customerEmail} | status=${result?.status}`
  );
  return result;
};

// ─── Order cancellation email ─────────────────────────────────────────────────
export const sendOrderCancellationEmail = async ({ customerName, customerEmail, orderId }) => {
  if (!isConfigured() || !CANCEL_TEMPLATE || CANCEL_TEMPLATE.startsWith('your_')) {
    console.warn(`[EmailJS] Cancel template not configured — skipping. orderId=${orderId}`);
    return;
  }
  return emailjs.send(
    SERVICE_ID,
    CANCEL_TEMPLATE,
    { name: customerName, to_email: customerEmail, order_id: orderId },
    PUBLIC_KEY
  );
};

// ─── Order accepted email (admin action) ─────────────────────────────────────
export const sendOrderAcceptedEmail = async ({ customerName, customerEmail, orderId }) => {
  const ACCEPT_TEMPLATE = import.meta.env.VITE_EMAILJS_ACCEPT_TEMPLATE_ID;
  if (!isConfigured() || !ACCEPT_TEMPLATE || ACCEPT_TEMPLATE.startsWith('your_')) {
    console.warn(`[EmailJS] Accept template not configured — skipping. orderId=${orderId}`);
    return;
  }
  return emailjs.send(
    SERVICE_ID, ACCEPT_TEMPLATE,
    { name: customerName, to_email: customerEmail, order_id: orderId },
    PUBLIC_KEY
  );
};

// ─── Order rejected email (admin action) ─────────────────────────────────────
export const sendOrderRejectedEmail = async ({ customerName, customerEmail, orderId, reason }) => {
  const REJECT_TEMPLATE = import.meta.env.VITE_EMAILJS_REJECT_TEMPLATE_ID;
  if (!isConfigured() || !REJECT_TEMPLATE || REJECT_TEMPLATE.startsWith('your_')) {
    console.warn(`[EmailJS] Reject template not configured — skipping. orderId=${orderId}`);
    return;
  }
  return emailjs.send(
    SERVICE_ID, REJECT_TEMPLATE,
    { name: customerName, to_email: customerEmail, order_id: orderId, reason: reason || 'No reason provided' },
    PUBLIC_KEY
  );
};
