# ISSUE

A clothing shop for numbered drops. When new clothes arrive, add them in the studio and they show up on the site.

Prices are in naira. Pay on delivery is Lagos only. Everywhere else is bank transfer.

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

## Make it yours

- Name, email, city, and bank account: `src/lib/brand.ts`
- Until the bank account is filled in, transfer orders say the studio will email the details.

The catalog is stored in `data/store.json`. Uploaded photos go in `public/uploads`. Run this with `npm run dev` or `npm start` on a machine that keeps those files. A serverless host will not keep new pieces.
