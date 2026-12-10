import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_COMPANY_PROFILE } from './src/data/defaultContent.ts';
import {
  createSessionToken,
  getAuthStatus,
  hashPassword,
  verifyAdminLogin,
  verifySessionToken,
} from './server/auth.ts';
import { createCmsRepository } from './server/repository.ts';
import {
  isValidId,
  validateCompanyProfileInput,
  validateInquiryInput,
  validateInquiryStatus,
  validateProductInput,
  validateReactorInput,
  validateServiceInput,
} from './server/validation.ts';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  const repo = createCmsRepository();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Healthcheck for VPS reverse proxy / load balancer
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Auth status & one-time first-run setup / login
  app.get('/api/auth/status', async (req, res) => {
    try {
      const status = await getAuthStatus(repo, extractBearerToken(req));
      res.json(status);
    } catch {
      res.status(500).json({ error: 'Failed to check auth status' });
    }
  });

  app.post('/api/auth/setup', async (req, res) => {
    try {
      const envPassword = process.env.CMS_ADMIN_PASSWORD?.trim();
      if (envPassword) {
        res.status(403).json({ error: 'Admin password is already configured via environment' });
        return;
      }
      const existingHash = await repo.getAdminPasswordHash();
      if (existingHash) {
        res.status(409).json({ error: 'Admin password already configured' });
        return;
      }
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters' });
        return;
      }
      const hash = hashPassword(password);
      await repo.setAdminPasswordHash(hash);
      const token = createSessionToken();
      res.status(201).json({ token });
    } catch {
      res.status(409).json({ error: 'Admin password already configured' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
      if (!password) {
        res.status(400).json({ error: 'Password is required' });
        return;
      }
      const valid = await verifyAdminLogin(repo, password);
      if (!valid) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }
      const token = createSessionToken();
      res.json({ token });
    } catch {
      res.status(500).json({ error: 'Authentication failed' });
    }
  });

  // Public CMS content (non-PII)
  app.get('/api/cms/public', async (_req, res) => {
    try {
      const content = await repo.getPublicContent();
      res.json(content);
    } catch {
      res.status(500).json({ error: 'Failed to load content' });
    }
  });

  // Public RFQ / consultation submission
  app.post('/api/inquiries', async (req, res) => {
    try {
      const input = validateInquiryInput(req.body);
      if (!input) {
        res.status(400).json({ error: 'Invalid inquiry payload' });
        return;
      }
      const id = await repo.createInquiry(input);
      res.status(201).json({ id });
    } catch {
      res.status(500).json({ error: 'Failed to submit inquiry' });
    }
  });

  // Admin CMS mutations
  app.put('/api/cms/profile', requireAdmin, async (req, res) => {
    try {
      const profile = validateCompanyProfileInput(req.body, DEFAULT_COMPANY_PROFILE);
      if (!profile) {
        res.status(400).json({ error: 'Invalid profile payload' });
        return;
      }
      await repo.saveCompanyProfile(profile);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to save profile' });
    }
  });

  app.put('/api/cms/services/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid service ID' });
        return;
      }
      const service = validateServiceInput(req.params.id, req.body);
      if (!service) {
        res.status(400).json({ error: 'Invalid service payload' });
        return;
      }
      await repo.saveServiceItem(service);
      res.json({ ok: true, id: service.id });
    } catch {
      res.status(500).json({ error: 'Failed to save service' });
    }
  });

  app.delete('/api/cms/services/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid service ID' });
        return;
      }
      await repo.deleteServiceItem(req.params.id);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete service' });
    }
  });

  app.put('/api/cms/products/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid product ID' });
        return;
      }
      const product = validateProductInput(req.params.id, req.body);
      if (!product) {
        res.status(400).json({ error: 'Invalid product payload' });
        return;
      }
      await repo.saveProductItem(product);
      res.json({ ok: true, id: product.id });
    } catch {
      res.status(500).json({ error: 'Failed to save product' });
    }
  });

  app.delete('/api/cms/products/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid product ID' });
        return;
      }
      await repo.deleteProductItem(req.params.id);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  app.put('/api/cms/reactors/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid reactor ID' });
        return;
      }
      const reactor = validateReactorInput(req.params.id, req.body);
      if (!reactor) {
        res.status(400).json({ error: 'Invalid reactor payload' });
        return;
      }
      await repo.saveReactorSpec(reactor);
      res.json({ ok: true, id: reactor.id });
    } catch {
      res.status(500).json({ error: 'Failed to save reactor' });
    }
  });

  app.delete('/api/cms/reactors/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid reactor ID' });
        return;
      }
      await repo.deleteReactorSpec(req.params.id);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete reactor' });
    }
  });

  app.post('/api/cms/seed', requireAdmin, async (_req, res) => {
    try {
      await repo.seedDefaultContent();
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to seed default data' });
    }
  });

  // Admin-only inquiries management
  app.get('/api/inquiries', requireAdmin, async (_req, res) => {
    try {
      const items = await repo.listInquiries();
      res.json({ items });
    } catch {
      res.status(500).json({ error: 'Failed to fetch inquiries' });
    }
  });

  app.patch('/api/inquiries/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid inquiry ID' });
        return;
      }
      const status = validateInquiryStatus(req.body?.status);
      if (!status) {
        res.status(400).json({ error: 'Invalid status' });
        return;
      }
      const updated = await repo.updateInquiryStatus(req.params.id, status);
      if (!updated) {
        res.status(404).json({ error: 'Inquiry not found' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to update inquiry' });
    }
  });

  app.delete('/api/inquiries/:id', requireAdmin, async (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        res.status(400).json({ error: 'Invalid inquiry ID' });
        return;
      }
      const deleted = await repo.deleteInquiry(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Inquiry not found' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete inquiry' });
    }
  });

  // Unknown API routes return JSON 404 instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(500).send('Build output missing. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

void startServer();
