// ─── STRIPE SETUP ─────────────────────────────────────────────────────────────
// Once Rex sets up his Stripe account, replace this with his actual
// publishable key. You can find it in his Stripe dashboard under:
// Developers → API Keys → Publishable key
//
// For live payments use:  pk_live_XXXXXXXXXXXXXXXXXXXXXXXX
// For testing use:        pk_test_XXXXXXXXXXXXXXXXXXXXXXXX
// ──────────────────────────────────────────────────────────────────────────────
const STRIPE_PUBLISHABLE_KEY = 'pk_test_REPLACE_WITH_REX_STRIPE_KEY';

// ─── STATE ────────────────────────────────────────────────────────────────────
let selectedSession = null;

// ─── SESSION SELECTION ────────────────────────────────────────────────────────
function selectSession(el) {
  // Deselect all options
  document.querySelectorAll('.session-option').forEach(o => o.classList.remove('selected'));

  // Select clicked option
  el.classList.add('selected');

  // Store selected session data
  selectedSession = {
    duration: el.dataset.duration,
    price: parseInt(el.dataset.price),
    deposit: parseInt(el.dataset.deposit),
    balance: parseInt(el.dataset.balance)
  };

  // Update and show deposit summary
  const summary = document.getElementById('depositSummary');
  summary.style.display = 'block';
  document.getElementById('summaryDuration').textContent =
    el.dataset.duration + ' hour' + (el.dataset.duration > 1 ? 's' : '');
  document.getElementById('summaryTotal').textContent = '$' + el.dataset.price;
  document.getElementById('summaryBalance').textContent = '$' + el.dataset.balance;
  document.getElementById('summaryDeposit').textContent = '$' + el.dataset.deposit;

  // Enable submit button with deposit amount
  const btn = document.getElementById('submitBtn');
  btn.disabled = false;
  btn.textContent = 'Book & Pay $' + el.dataset.deposit + ' Deposit';
}

// ─── FORM VALIDATION ──────────────────────────────────────────────────────────
function validateForm() {
  const fields = {
    contactName: 'name',
    contactEmail: 'email address',
    groupName: 'church or group name',
    sessionLocation: 'session location',
    sessionDate: 'preferred date',
    sessionTime: 'preferred time',
    coachingType: 'coaching type'
  };

  for (const [id, label] of Object.entries(fields)) {
    const val = document.getElementById(id).value.trim();
    if (!val) {
      showMessage(`Please enter your ${label}.`, 'error');
      document.getElementById(id).focus();
      return false;
    }
  }

  if (!selectedSession) {
    showMessage('Please select a session duration.', 'error');
    return false;
  }

  return true;
}

// ─── BOOKING HANDLER ──────────────────────────────────────────────────────────
async function handleBooking() {
  if (!validateForm()) return;

  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = 'Processing...';

  // ── STRIPE PAYMENT INTEGRATION ──────────────────────────────────────────────
  // When Rex's Stripe account is ready, follow these steps:
  //
  // 1. Create a Netlify serverless function at:
  //    /netlify/functions/create-payment-intent.js
  //    (A ready-to-use version of this file is included in this project)
  //
  // 2. That function creates a PaymentIntent on Stripe's servers
  //    for the deposit amount and returns a clientSecret
  //
  // 3. Replace the setTimeout below with:
  //
  //    const stripe = Stripe(STRIPE_PUBLISHABLE_KEY);
  //    const res = await fetch('/.netlify/functions/create-payment-intent', {
  //      method: 'POST',
  //      headers: { 'Content-Type': 'application/json' },
  //      body: JSON.stringify({ amount: selectedSession.deposit * 100 })
  //    });
  //    const { clientSecret } = await res.json();
  //    const elements = stripe.elements({ clientSecret });
  //    const paymentElement = elements.create('payment');
  //    paymentElement.mount('#payment-element-container');
  //    document.getElementById('payment-element-container').style.display = 'block';
  // ───────────────────────────────────────────────────────────────────────────

  // Simulated booking confirmation (replace with Stripe flow above)
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();

  setTimeout(() => {
    showMessage(
      `You're booked, ${name}! A confirmation has been sent to ${email}. Rex will be in touch shortly to confirm your session details. Your $${selectedSession.deposit} deposit holds your date — see you there.`,
      'success'
    );
    btn.textContent = 'Booking Confirmed ✓';
  }, 1500);
}

// ─── MESSAGE DISPLAY ──────────────────────────────────────────────────────────
function showMessage(msg, type) {
  const el = document.getElementById('form-message');
  el.textContent = msg;
  el.className = type;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ─── SET MIN DATE TO TODAY ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('sessionDate').setAttribute('min', today);
});
