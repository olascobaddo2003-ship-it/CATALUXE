# Put Cataluxe on Whogohost

This guide is for the shop owner. You build the site on your Windows laptop, upload one zip, and start it from the hosting panel. You do not run `npm run build` on the server.

Cataluxe is a Node.js app (Next.js). It needs **Setup Node.js App** in the control panel. Ordinary PHP/WordPress hosting is not enough.

## Which Whogohost plan to buy

WhoGoHost currently sells two different products. Prices below are the public monthly figures on their site in January 2027. Check the checkout page before you pay.

| | Shared **Pro** | JavaScript hosting **Rapid** |
| --- | --- | --- |
| What it is sold as | WordPress / PHP websites, email, DirectAdmin | Node.js, Next.js, React |
| Listed price | ₦3,500/mo (about ₦1,225/mo on the annual promo) | ₦8,600/mo |
| Node.js / Setup Node.js App | **Not listed** on the Pro plan page | Included |
| SSH and Git | Not listed | Included |
| RAM / CPU | Shared with other websites; not published as Node capacity | 1 GB RAM, 1.5 CPU cores |
| Next.js named on the product page | No | Yes |

**Do not buy Pro and hope.** If DirectAdmin on that plan has no **Setup Node.js App**, Cataluxe cannot run there. Ask support in writing: “Does the Pro shared plan include Setup Node.js App and Node 20 or 22?” If they say no, buy JavaScript hosting.

JavaScript **Rapid** matches the 1 GB Node setup this package is built for. **Rapid-Max** (2 GB RAM, ₦11,000/mo) is the safer choice if the shop will get real traffic or you will upload many large photos. Shared Pro is cheaper only if support confirms Node.js is actually on that account.

The rest of this guide assumes the panel has **Setup Node.js App** (sometimes labelled **Node.js Selector**). DirectAdmin is the current WhoGoHost panel. Older accounts may still show cPanel. The fields are the same.

## What you need on the laptop

1. [Node.js 20 or 22 LTS](https://nodejs.org/) installed.
2. This project folder.
3. In that folder, once:

```bat
npm install
```

## One command that makes the upload zip

In the project folder:

```bat
npm run package:host
```

That builds the shop and writes:

`dist\cataluxe-host.zip`

The zip already contains the production server, `public`, and the Linux image libraries. It does **not** contain `.env` files or the `data` folder.

Leave `NEXT_PUBLIC_SITE_URL` for the live domain in the hosting panel (see below). Also set `SITE_URL` to the same value.

## First-time setup on Whogohost

Replace `USER` with your hosting username and `your-domain.com` with the real domain.

### 1. Point the domain and turn on SSL

1. Make sure the domain uses this hosting account.
2. In DirectAdmin, open **SSL Certificates** and issue the free certificate for the domain.
3. Open `https://your-domain.com` and confirm the padlock appears. Paystack webhooks need HTTPS.

### 2. Create two folders

In **File Manager**, in your home folder (`/home/USER`), create:

- `cataluxe-app` — the program files
- `cataluxe-data` — orders, products, and uploaded photos

Do **not** put the app only in `public_html`. WhoGoHost’s Node.js notes say the application files must sit in a subfolder. `cataluxe-app` in the home folder is the safe place. On some DirectAdmin layouts the panel expects `/home/USER/domains/your-domain.com/app`. Either is fine as long as it is a subfolder, not `public_html` itself.

`cataluxe-data` must stay outside `cataluxe-app`. Updates replace the app folder. They must not replace the data folder.

### 3. Upload and extract the zip

1. Upload `cataluxe-host.zip` into `cataluxe-app`.
2. Extract it **into** `cataluxe-app`.
3. After extract, `cataluxe-app` must contain `server.js`, `package.json`, `public`, and `.next` at the top level. If you see a nested folder, move those files up.
4. Delete the zip from the server when you are done.

Turn on **Show hidden files** if `.next` looks missing.

### 4. Create the Node.js application

1. Open **Setup Node.js App** (DirectAdmin: **Extra Features** or **Advanced Features**).
2. Click **Create Application**.
3. Fill it in like this:

| Field | Value |
| --- | --- |
| Node.js version | **20** or **22** (pick the newest 20.x or 22.x offered) |
| Application mode | **Production** |
| Application root | `cataluxe-app` (or the full path the panel asks for) |
| Application URL | your domain, path left empty, so the shop is the whole site |
| Application startup file | `server.js` |
| Passenger log file | optional, e.g. `/home/USER/logs/passenger.log` |

4. Add these environment variables with **Add Variable**:

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PAYSTACK_SECRET_KEY` | your live secret key, `sk_live_...` |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.com` (no trailing slash) |
| `SITE_URL` | `https://your-domain.com` (same URL, no trailing slash) |
| `ADMIN_PASSWORD` | a long password only you know |
| `DATA_DIR` | `/home/USER/cataluxe-data` |

5. Click **Create** (or **Save**).
6. You do **not** need **Run NPM Install**. The zip already includes the files the server needs. If the panel insists, running it is usually harmless because the packaged `package.json` has no extra packages to fetch.
7. Click **Start** or **Restart**.
8. Open `https://your-domain.com`. The first visit after a quiet spell can take a few seconds while Passenger starts the app.

On first start with an empty `DATA_DIR`, the shop writes the starter catalog into `/home/USER/cataluxe-data/store.json`. Uploaded studio photos go to `/home/USER/cataluxe-data/uploads`.

If this laptop already has real products in `data/store.json`, copy that file into `cataluxe-data` **before** the first start, and copy any photos from `public/uploads` into `cataluxe-data/uploads`. After that, edit the catalog in `/admin` on the live site.

### 5. Paystack

In the Paystack dashboard, set the webhook URL to:

`https://your-domain.com/api/paystack/webhook`

The callback Paystack uses after checkout is:

`https://your-domain.com/api/paystack/callback`

Use the live secret key on the live site. Keep the key only in the hosting environment variables.

## Routine updates

When the shop code changes:

1. On the laptop, in the project folder: `npm run package:host`
2. In File Manager, open `cataluxe-app`.
3. Upload the new `dist\cataluxe-host.zip`.
4. Extract it into `cataluxe-app` and overwrite the old program files.
5. Do **not** delete or overwrite `/home/USER/cataluxe-data`.
6. In **Setup Node.js App**, click **Restart**.
7. Open the site and place a test look at `/admin`.

You do not upload `data` or `.env.local`. Secrets stay in the panel.

## If the site shows 503, or the app will not start

Work through these in order.

1. **Restart** the Node.js app after every upload or env change.
2. Confirm the startup file is exactly `server.js`, and that `server.js` sits in the application root next to `package.json`.
3. Confirm Node.js **20** or **22**. Next.js 16 will not run on Node 18.
4. Confirm `DATA_DIR` is a real folder the account can write to, for example `/home/USER/cataluxe-data`. Create it in File Manager if needed. Permissions: folders `755`, files `644`.
5. Open the Passenger log. If you set a log path, use that. Otherwise look in:
   - `/home/USER/logs/`
   - `/home/USER/domains/your-domain.com/logs/`
   - the log link on the Node.js App screen
6. Common log lines:
   - `Cannot find module` — the zip was extracted into a nested folder, or `.next` was skipped because hidden files were hidden.
   - `listen EADDRINUSE` — an old process is stuck. Stop the app, wait, then Start.
   - `EACCES` on `cataluxe-data` — the data folder is missing or not writable.
   - `ERR_REQUIRE_ESM` — the startup file is wrong. It must be `server.js` from the zip.
7. If File Manager extract skipped `.next`, upload again and extract with hidden files visible.
8. Ask WhoGoHost support to confirm Passenger is enabled for the domain and that the application URL is the main domain, not a leftover `public_html` site.

## Local work stays the same

On the laptop:

```bat
npm run dev
```

The shop is still [http://127.0.0.1:4310](http://127.0.0.1:4310). Leave `DATA_DIR` unset locally so the catalog stays in `data/store.json` and photos stay in `public/uploads`.

To try the production server on the laptop after a build:

```bat
set PORT=4310
node server.js
```

On PowerShell:

```powershell
$env:PORT=4310; node server.js
```
