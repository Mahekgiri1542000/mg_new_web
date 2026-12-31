# Mahek Giri website

Next.js site with its own admin. Content lives in `data/mg.db`, uploaded pictures in `data/uploads`.

## Run it on this computer

    npm install
    npm run seed        # fills an empty database, never overwrites content
    npm run seed -- --refresh   # updates starter content nobody has edited
    npm run dev         # http://localhost:3000 and http://localhost:3000/admin/

On a new server, the first build fills the empty database. If `ADMIN_EMAIL` (and optionally `ADMIN_USERNAME`) is set and that person has no access yet, it also creates that super admin and prints a one-time password in the build log.

Create or reset a super admin: `npm run admin -- you@example.com "Your Name"`. This also clears two-step sign-in, so use it if a phone and the backup codes are lost.

## Put it online

Use hosting that runs Node.js 22 or newer and keeps files on disk, such as a VPS or Node.js hosting. Hosts that wipe local files (Vercel, Netlify) would lose uploaded pictures.

1. Copy the project without `node_modules` and `.next`. Include `data`.
2. Copy `.env.example` to `.env.local` and fill it in. Make a new `AUTH_SECRET`. If you change it later, two-step sign-in has to be set up again and saved messages can no longer be read, so keep a safe copy.
3. Run `npm ci`, `npm run build`, then `npm start` behind HTTPS.
4. The web server in front must pass on the visitor's address in `X-Real-IP` (nginx: `proxy_set_header X-Real-IP $remote_addr;`) and the `Host` header.
5. Back up the `data` folder every day.

The build script uses Webpack because Hostinger's servers cannot run the compiler that Turbopack needs. Keep the `--webpack` flag while the site is hosted there.

## Where things are

- `lib/schema.ts`: every content type and page section. The admin forms are built from it.
- `components/site/Blocks.tsx`: how each section looks.
- `lib/seo.ts`: titles, country versions (hreflang) and structured data.
- `app/admin/actions.ts`: everything the admin can do, with permission checks.
- `proxy.ts`, `next.config.ts`: security headers.
