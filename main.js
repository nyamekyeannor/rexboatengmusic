// ─── STRIPE SETUP ─────────────────────────────────────────────────────────────
// Replace with Rex's actual Stripe publishable key when his account is ready
// Get it from: stripe.com → Developers → API Keys → Publishable key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_REPLACE_WITH_REX_STRIPE_KEY';

// ─── STATE ────────────────────────────────────────────────────────────────────
let selectedDuration = null;
let selectedCoachingTypes = [];
let cart = [];
let editingSessionId = null;

// ─── DURATION SELECTION ───────────────────────────────────────────────────────
function selectDuration(el) {
  document.querySelectorAll('.duration-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  selectedDuration = {
    duration: el.dataset.duration,
    price: parseInt(el.dataset.price),
    deposit: parseInt(el.dataset.deposit),
    balance: parseInt(el.dataset.balance)
  };
  document.getElementById('coachingTypeSection').style.display = 'block';
  checkAddToCart();
}

// ─── COACHING TYPE SELECTION (up to 3) ───────────────────────────────────────
function toggleCoachingType(el) {
  const val = el.dataset.value;
  if (el.classList.contains('selected')) {
    el.classList.remove('selected');
    selectedCoachingTypes = selectedCoachingTypes.filter(v => v !== val);
  } else {
    if (selectedCoachingTypes.length >= 3) {
      showFormError('You can select up to 3 coaching types per session.');
      return;
    }
    el.classList.add('selected');
    selectedCoachingTypes.push(val);
  }
  checkAddToCart();
}

// ─── ENABLE ADD TO CART BUTTON ────────────────────────────────────────────────
function checkAddToCart() {
  const date = document.getElementById('sessionDate').value;
  const time = document.getElementById('sessionTime').value;
  const btn = document.getElementById('addToCartBtn');
  const ready = selectedDuration && selectedCoachingTypes.length > 0 && date && time;
  btn.disabled = !ready;
}

// ─── ADD SESSION TO CART ──────────────────────────────────────────────────────
function addToCart() {
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const phone = document.getElementById('contactPhone').value.trim();
  const group = document.getElementById('groupName').value.trim();
  const location = document.getElementById('sessionLocation').value.trim();
  const dateInput = document.getElementById('sessionDate');
  const date = dateInput.dataset.rawDate || '';
  const time = document.getElementById('sessionTime').value;
  const notes = document.getElementById('notes').value.trim();

  if (!name || !email || !group || !location) {
    showFormError('Please fill in your name, email, group name, and location.');
    return;
  }

  if (!date) {
    showFormError('Please select a date.');
    return;
  }

  const duplicate = cart.find(s => s.date === date && s.id !== editingSessionId);
  if (duplicate) {
    showFormError('You already have a session booked on this date. Please choose a different date.');
    return;
  }

  if (editingSessionId) {
    // Update existing session
    const idx = cart.findIndex(s => s.id === editingSessionId);
    if (idx !== -1) {
      cart[idx] = {
        ...cart[idx],
        date, time, notes, location,
        duration: selectedDuration.duration,
        price: selectedDuration.price,
        deposit: selectedDuration.deposit,
        balance: selectedDuration.balance,
        coachingTypes: [...selectedCoachingTypes]
      };
    }
  } else {
    // Add new session
    cart.push({
      id: Date.now(),
      name, email, phone, group, location, date, time, notes,
      duration: selectedDuration.duration,
      price: selectedDuration.price,
      deposit: selectedDuration.deposit,
      balance: selectedDuration.balance,
      coachingTypes: [...selectedCoachingTypes]
    });
  }

  renderCart();
  resetSessionForm();
}

// ─── RENDER CART ──────────────────────────────────────────────────────────────
function renderCart() {
  // Show cart panel, hide empty state
  const emptyEl = document.getElementById('cartEmpty');
  if (emptyEl) emptyEl.style.display = 'none';
  const cartSection = document.getElementById('cartSection');
  if (cartSection) cartSection.style.display = 'block';

  const cartItems = document.getElementById('cartItems');
  cartItems.innerHTML = '';

  let totalDeposit = 0;
  let totalBalance = 0;

  cart.forEach((session, i) => {
    totalDeposit += session.deposit;
    totalBalance += session.balance;

    const item = document.createElement('div');
    item.className = 'cart-item';
    item.innerHTML = `
      <div class="cart-item-header">
        <span class="cart-item-title">Session ${i + 1} — ${session.duration} hour${session.duration > 1 ? 's' : ''}</span>
        <div class="cart-item-actions">
          <button class="cart-item-edit" onclick="editSession(${session.id})">Edit</button>
          <button class="cart-item-remove" onclick="removeFromCart(${session.id})">Remove</button>
        </div>
      </div>
      <div class="cart-item-details">
        <span>📅 ${formatDate(session.date)} at ${formatTime(session.time)}</span>
        <span>📍 ${session.location}</span>
        <span>🎤 ${session.coachingTypes.join(', ')}</span>
      </div>
      <div class="cart-item-pricing">
        <span>Full price: $${session.price}</span>
        <span class="cart-item-deposit">Deposit: $${session.deposit}</span>
      </div>
    `;
    cartItems.appendChild(item);
  });

  document.getElementById('cartSessionCount').textContent = cart.length;
  document.getElementById('cartTotalBalance').textContent = '$' + totalBalance;
  document.getElementById('cartTotalDeposit').textContent = '$' + totalDeposit;

  // Update pay button
  const btn = document.getElementById('submitBtn');
  btn.textContent = `Pay $${totalDeposit} Deposit & Confirm Booking`;
}

// ─── REMOVE FROM CART ─────────────────────────────────────────────────────────
function removeFromCart(id) {
  cart = cart.filter(s => s.id !== id);
  if (cart.length === 0) {
    const cartSection = document.getElementById('cartSection');
    if (cartSection) cartSection.style.display = 'none';
    const emptyEl = document.getElementById('cartEmpty');
    if (emptyEl) emptyEl.style.display = 'block';
  } else {
    renderCart();
  }
}

// ─── EDIT SESSION ─────────────────────────────────────────────────────────────
function editSession(id) {
  const session = cart.find(s => s.id === id);
  if (!session) return;

  editingSessionId = id;

  // Scroll to form
  document.getElementById('sessionBuilder').scrollIntoView({ behavior: 'smooth' });

  // Pre-fill session specific fields
  document.getElementById('sessionDate').value = session.date;
  document.getElementById('sessionTime').value = session.time;
  document.getElementById('notes').value = session.notes || '';

  // Re-select duration
  document.querySelectorAll('.duration-option').forEach(o => {
    o.classList.remove('selected');
    if (o.dataset.duration === session.duration) o.classList.add('selected');
  });

  selectedDuration = {
    duration: session.duration,
    price: session.price,
    deposit: session.deposit,
    balance: session.balance
  };

  // Show coaching types section and re-select
  document.getElementById('coachingTypeSection').style.display = 'block';
  selectedCoachingTypes = [...session.coachingTypes];
  document.querySelectorAll('.coaching-option').forEach(o => {
    o.classList.remove('selected');
    if (session.coachingTypes.includes(o.dataset.value)) o.classList.add('selected');
  });

  // Update button to say Save Changes
  const btn = document.getElementById('addToCartBtn');
  btn.disabled = false;
  btn.textContent = 'Save Changes';
}

// ─── SHOW SESSION BUILDER AGAIN ───────────────────────────────────────────────
function showSessionBuilder() {
  resetSessionForm();
  document.getElementById('sessionBuilder').scrollIntoView({ behavior: 'smooth' });
}

// ─── RESET SESSION FORM ───────────────────────────────────────────────────────
// Clears only session-specific fields — keeps name, email, phone, group, location
function resetSessionForm(clearContact = false) {
  const dateEl = document.getElementById('sessionDate');
  dateEl.value = '';
  delete dateEl.dataset.rawDate;
  if (dateEl._flatpickr) dateEl._flatpickr.clear();
  document.getElementById('sessionTime').value = '';
  document.getElementById('notes').value = '';
  document.querySelectorAll('.duration-option').forEach(o => o.classList.remove('selected'));
  document.querySelectorAll('.coaching-option').forEach(o => o.classList.remove('selected'));
  document.getElementById('coachingTypeSection').style.display = 'none';
  selectedDuration = null;
  selectedCoachingTypes = [];
  document.getElementById('addToCartBtn').disabled = true;
  editingSessionId = null;
  document.getElementById('addToCartBtn').textContent = '+ Add Session to Cart';

  // Only clear contact info on full reset
  if (clearContact) {
    document.getElementById('contactName').value = '';
    document.getElementById('contactEmail').value = '';
    document.getElementById('contactPhone').value = '';
    document.getElementById('groupName').value = '';
    document.getElementById('sessionLocation').value = '';
  }

  // Hide error message
  const errEl = document.getElementById('form-error-message');
  if (errEl) errEl.style.display = 'none';
}

// ─── BOOKING HANDLER ──────────────────────────────────────────────────────────
async function handleBooking() {
  if (cart.length === 0) {
    showMessage('Please add at least one session to your cart.', 'error');
    return;
  }

  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = 'Processing...';

  const totalDeposit = cart.reduce((sum, s) => sum + s.deposit, 0);
  const clientName = cart[0].name;
  const clientEmail = cart[0].email;

  // ── STRIPE PAYMENT ──────────────────────────────────────────────────────────
  // When Rex's Stripe account is ready:
  // 1. Create /netlify/functions/create-payment-intent.js (template in README)
  // 2. Uncomment and use this flow:
  //
  // const stripe = Stripe(STRIPE_PUBLISHABLE_KEY);
  // const res = await fetch('/.netlify/functions/create-payment-intent', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({
  //     amount: totalDeposit * 100,
  //     customerEmail: clientEmail,
  //     metadata: { sessions: JSON.stringify(cart) }
  //   })
  // });
  // const { clientSecret } = await res.json();
  // const elements = stripe.elements({ clientSecret });
  // const paymentElement = elements.create('payment');
  // paymentElement.mount('#payment-element-container');
  // ───────────────────────────────────────────────────────────────────────────

  // ── EMAIL NOTIFICATIONS via EmailJS ────────────────────────────────────────
  // After Stripe confirms payment, fire these two emails:
  //
  // 1. Confirmation to CLIENT:
  // emailjs.send('SERVICE_ID', 'CLIENT_CONFIRMATION_TEMPLATE', {
  //   to_email: clientEmail,
  //   client_name: clientName,
  //   sessions: cart.map(s => `${formatDate(s.date)} at ${formatTime(s.time)} — ${s.duration}hr`).join('\n'),
  //   total_deposit: '$' + totalDeposit
  // });
  //
  // 2. Notification to REX:
  // emailjs.send('SERVICE_ID', 'REX_NOTIFICATION_TEMPLATE', {
  //   to_email: 'rexboatengmusic@gmail.com',
  //   client_name: clientName,
  //   client_email: clientEmail,
  //   client_phone: cart[0].phone,
  //   group_name: cart[0].group,
  //   sessions: cart.map(s =>
  //     `Date: ${formatDate(s.date)} | Time: ${formatTime(s.time)} | Duration: ${s.duration}hr | Focus: ${s.coachingTypes.join(', ')} | Location: ${s.location}`
  //   ).join('\n\n'),
  //   total_deposit: '$' + totalDeposit
  // });
  // ───────────────────────────────────────────────────────────────────────────

  // Simulated confirmation until Stripe + EmailJS are connected
  setTimeout(() => {
    showMessage(
      `You're booked, ${clientName}! A confirmation has been sent to ${clientEmail}. Rex will be in touch to confirm your session details. Your $${totalDeposit} deposit holds your date(s) — see you there.`,
      'success'
    );
    btn.textContent = 'Booking Confirmed ✓';
    cart = [];
  }, 1500);
}

// ─── UTILITIES ────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
}

function showMessage(msg, type) {
  // Try cart section message first, then form message
  let el = document.getElementById('form-message');
  if (!el) return;
  el.textContent = msg;
  el.className = type;
  el.style.display = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showFormError(msg) {
  let el = document.getElementById('form-error-message');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

// ─── TERMS MODAL ──────────────────────────────────────────────────────────────
function openTerms() {
  document.getElementById('termsModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeTerms() {
  document.getElementById('termsModal').style.display = 'none';
  document.body.style.overflow = '';
}

// ─── THEME TOGGLE ─────────────────────────────────────────────────────────────
function toggleTheme() {
  document.body.classList.toggle('light-mode');
  localStorage.setItem('rbm-theme', document.body.classList.contains('light-mode') ? 'light' : 'dark');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  flatpickr('#sessionDate', {
    minDate: 'today',
    dateFormat: 'l, F j, Y',
    disableMobile: true,
    disable: [
      function(date) {
        return date.getDay() === 0;
      }
    ],
    onChange: function(selectedDates, dateStr, instance) {
      if (selectedDates.length > 0) {
        const raw = selectedDates[0];
        const yyyy = raw.getFullYear();
        const mm = String(raw.getMonth() + 1).padStart(2, '0');
        const dd = String(raw.getDate()).padStart(2, '0');
        document.getElementById('sessionDate').dataset.rawDate = yyyy + '-' + mm + '-' + dd;
      }
      checkAddToCart();
    }
  });

  document.getElementById('termsModal').addEventListener('click', function(e) {
    if (e.target === this) closeTerms();
  });

  // Enable add to cart on time change (date handled by flatpickr onChange)
  document.getElementById('sessionTime').addEventListener('change', checkAddToCart);

  document.getElementById('sessionTime').addEventListener('change', function() {
    if (this.value) {
      this.classList.add('has-value');
    }
  });

  // Load saved theme
  if (localStorage.getItem('rbm-theme') === 'light') {
    document.body.classList.add('light-mode');
  }

});
