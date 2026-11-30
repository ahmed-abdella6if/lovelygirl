import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * Dev-only shim: serves files in /api as Vercel-style serverless functions,
 * so `npm run dev` runs the same checkout/Paymob code that Vercel runs in production.
 */
function vercelApiDev(): Plugin {
  return {
    name: 'vercel-api-dev',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const url = new URL(req.url || '/', 'http://localhost');
        let route = url.pathname;
        if (route === '/sitemap.xml') route = '/api/sitemap';
        if (!route.startsWith('/api/')) return next();
        const base = path.join(process.cwd(), route);
        const file = [base + '.ts', path.join(base, 'index.ts')].find((f) => fs.existsSync(f));
        if (!file || path.basename(file).startsWith('_')) { res.statusCode = 404; return res.end('Not found'); }

        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const raw = Buffer.concat(chunks).toString('utf8');
        const anyReq = req as any;
        anyReq.query = Object.fromEntries(url.searchParams);
        anyReq.body = raw && String(req.headers['content-type'] || '').includes('json') ? safeJson(raw) : raw;
        const anyRes = res as any;
        anyRes.status = (c: number) => { res.statusCode = c; return anyRes; };
        anyRes.json = (b: unknown) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(b)); return anyRes; };
        anyRes.send = (b: unknown) => { res.end(typeof b === 'string' || Buffer.isBuffer(b) ? b : JSON.stringify(b)); return anyRes; };
        anyRes.redirect = (a: number | string, b?: string) => {
          res.statusCode = typeof a === 'number' ? a : 302; res.setHeader('Location', (typeof a === 'string' ? a : b) as string); res.end(); return anyRes;
        };
        try {
          const mod = await server.ssrLoadModule(file);
          await mod.default(anyReq, anyRes);
        } catch (e) {
          console.error('[api]', route, e);
          if (!res.headersSent) { res.statusCode = 500; res.end(JSON.stringify({ error: 'SERVER_ERROR' })); }
        }
      });
    },
  };
}
function safeJson(s: string) { try { return JSON.parse(s); } catch { return {}; } }

export default defineConfig(({ mode }) => {
  // make server-only env (no VITE_ prefix) available to the /api shim in dev
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    plugins: [react(), tailwindcss(), vercelApiDev()],
    resolve: { alias: { '@': path.resolve(process.cwd(), 'src') } },
    build: {
      target: 'es2022',
      cssCodeSplit: true,
    },
  };
});
