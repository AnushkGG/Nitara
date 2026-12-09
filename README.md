# Nitaara Tower

Marketing site for Nitaara Tower, Nigdi Pradhikaran, Pune. React 18, TypeScript, and Vite, with an interactive 3D elevation of the tower.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Deploy

The site is a static build. Any host that serves the `dist` folder works (Netlify, Vercel, Cloudflare Pages).

```bash
npm install
npm run build
```

Publish the `dist` directory. The build command is `npm run build`. No environment variables are required.

Set the site root to `/`. The app is a single page, so no redirect rules are needed.
