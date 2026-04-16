# Rex Boateng Music — Vocal Coaching Site

## Project Structure
```
rexboatengmusic/
├── index.html     — Page structure and content
├── styles.css     — All styling and responsive design
├── main.js        — Booking form logic and Stripe integration
└── README.md      — This file
```

## Pricing
| Session | Full Price | Deposit (upfront) | Balance (after session) |
|---|---|---|---|
| 1 hour | $175 | $50 | $125 |
| 2 hours | $300 | $75 | $225 |
| 3 hours | $425 | $100 | $325 |

## Cancellation Policy
Deposit is non-refundable if the client cancels within 48 hours of their session.

## Contact
rexboatengmusic@gmail.com

## Service Area
DMV area only (DC, Maryland, Virginia). No travel fee.

---

## Stripe Setup

1. Rex creates a Stripe account at stripe.com
2. In his Stripe dashboard go to: Developers → API Keys
3. Copy his **Publishable key**
4. Open `main.js` and replace this line:
   ```js
   const STRIPE_PUBLISHABLE_KEY = 'pk_test_REPLACE_WITH_REX_STRIPE_KEY';
   ```
5. Create a Netlify function for payment processing (see below)

## Netlify Function for Stripe Payments

Create this file: `/netlify/functions/create-payment-intent.js`

```js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  const { amount } = JSON.parse(event.body);

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'usd',
    automatic_payment_methods: { enabled: true }
  });

  return {
    statusCode: 200,
    body: JSON.stringify({ clientSecret: paymentIntent.client_secret })
  };
};
```

In Netlify dashboard → Environment Variables, add:
- `STRIPE_SECRET_KEY` = Rex's secret key from Stripe dashboard

---

## Deploying to Netlify

**Option 1 — Drag and Drop (quickest)**
1. Go to netlify.com → your sites
2. Drag the entire `rexboatengmusic` folder into Netlify
3. Done — site is live

**Option 2 — Git (recommended for ongoing maintenance)**
1. Push this folder to a GitHub repo
2. Connect the repo to Netlify
3. Every push to main auto-deploys

## Connecting the Domain (rexboatengmusic.com)

1. In Netlify: Site settings → Domain management → Add custom domain
2. Enter: rexboatengmusic.com
3. In Namecheap: Go to your domain → Manage → Nameservers
4. Switch to "Custom DNS" and enter Netlify's nameservers
5. DNS propagates in 24-48 hours (usually much faster)

---

## Making Updates

For any content changes — new sessions, pricing updates, copy edits — open the relevant file in VS Code:
- **Content changes** → `index.html`
- **Style/design changes** → `styles.css`
- **Booking logic changes** → `main.js`
