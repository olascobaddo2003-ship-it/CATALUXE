# ISSUE

A clothing shop for numbered drops. When new clothes arrive, add them in the studio and they show up on the site.

Prices are in naira. Checkout accepts Paystack and bank transfer.

## Run it

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4310](http://127.0.0.1:4310).

The studio is [http://127.0.0.1:4310/admin](http://127.0.0.1:4310/admin). The password is `ADMIN_PASSWORD` in `.env.local` (the starter is `issue-studio`). Change it before anyone else can reach the machine.

## When new clothes arrive

1. Open the studio and sign in.
2. If this is a new drop, go to Drops, create it, and set the status to Live. The previous live drop moves to the archive.
3. Go to Pieces, choose Add a piece, upload the photos, set the price and sizes, and save.
4. Refresh the shop. The piece is on the floor.

Draft pieces stay hidden. A piece on an Upcoming drop stays hidden until that drop is Live.

## Paystack

Customers can pay with Paystack at checkout. Settlement to your bank account is set in the Paystack dashboard, not in this code. Bank transfer stays available as the other option.

Set these in `.env.local` for local runs, and in the host Environment Variables for deploys:

- `PAYSTACK_SECRET_KEY` — secret key from Paystack. Keep it on the server. Use `sk_test_...` while testing and `sk_live_...` when you go live.
- `NEXT_PUBLIC_SITE_URL` — the public site URL with no trailing slash, for example `http://127.0.0.1:4310` locally or `https://your-domain.com` in production.
- `SITE_URL` — optional runtime copy of the same URL. Set this on shared hosting so Paystack callbacks stay correct even if the public URL was baked in when the laptop built the package.

For Whogohost / Passenger, follow [DEPLOY-WHOGOHOST.md](./DEPLOY-WHOGOHOST.md). Package with `npm run package:host`.

The checkout redirect flow does not need a Paystack public key.

In the Paystack dashboard, set the webhook URL to:

`https://your-domain.com/api/paystack/webhook`

Paystack will call that path after a successful charge. The site also verifies the payment when the customer returns to `/api/paystack/callback`.

To test, use Paystack test keys and a test card such as `4084 0840 8408 4081`, any future expiry, and CVV `408`. A declined test card is `4084 0800 0000 5408` with CVV `001`. If `PAYSTACK_SECRET_KEY` is missing, checkout keeps bank transfer and shows that online card payment is unavailable.

## Make it yours

- Name, email, city, and bank account: `src/lib/brand.ts`
- Until the bank account is filled in, transfer orders say the studio will email the details.

The catalog is stored in `data/store.json`. Uploaded photos go in `public/uploads`. Run this with `npm run dev` or `npm start` on a machine that keeps those files. A serverless host will not keep new pieces.

On shared hosting, set `DATA_DIR` to a folder outside the app, for example `/home/USER/cataluxe-data`. Orders, products, subscribers, and uploaded photos then survive zip updates.
