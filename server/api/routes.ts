import { Router } from 'express';
import { z } from 'zod';
import { SchemeCategory } from '../../src/types/scheme.js';
import { evaluateSchemeFit } from '../../src/utils/eligibilityEngine.js';
import { getPublicConfigStatus } from '../config.js';
import { askSahayataAssistant, summarizeOfficialNotice } from '../services/geminiService.js';
import { createSchemeProvider } from '../services/schemeProvider.js';

export function buildApiRouter() {
  const router = Router();
  const provider = createSchemeProvider();

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'sahayata-path-api',
      timestamp: new Date().toISOString(),
      config: getPublicConfigStatus(),
    });
  });

  router.get('/schemes', async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const category = typeof req.query.category === 'string'
        ? (req.query.category as SchemeCategory | 'all')
        : undefined;
      const state = typeof req.query.state === 'string' ? req.query.state : undefined;
      const beneficiary = typeof req.query.beneficiary === 'string' ? req.query.beneficiary : undefined;
      const jurisdiction = typeof req.query.jurisdiction === 'string'
        ? (req.query.jurisdiction as 'state' | 'central' | 'all')
        : undefined;
      const sort = typeof req.query.sort === 'string'
        ? (req.query.sort as 'relevance' | 'name' | 'verified')
        : undefined;

      const schemes = await provider.searchSchemes({
        q,
        category,
        state,
        beneficiary,
        jurisdiction,
        sort,
      });
      res.json({
        mode: provider.mode,
        count: schemes.length,
        schemes,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load schemes at this time.' });
    }
  });

  router.get('/schemes/:id', async (req, res) => {
    try {
      const scheme = await provider.getSchemeById(req.params.id);
      if (!scheme) {
        res.status(404).json({ error: 'Scheme not found.' });
        return;
      }
      const offices = await provider.getOfficesForScheme(scheme.id);
      res.json({ mode: provider.mode, scheme, offices });
    } catch {
      res.status(500).json({ error: 'Unable to retrieve scheme details.' });
    }
  });

  router.post('/schemes/:id/fit-check', async (req, res) => {
    const schema = z.object({
      answers: z.record(z.string(), z.string()),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid answers payload.' });
      return;
    }

    const scheme = await provider.getSchemeById(req.params.id);
    if (!scheme) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    const result = evaluateSchemeFit(scheme, parsed.data.answers);
    res.json({ mode: 'deterministic_engine', result });
  });

  router.get('/offices', async (req, res) => {
    try {
      const schemeId = typeof req.query.schemeId === 'string' ? req.query.schemeId : '';
      const offices = schemeId
        ? await provider.getOfficesForScheme(schemeId)
        : await provider.getAllOffices();
      res.json({
        mode: provider.mode,
        mapsConfigured: getPublicConfigStatus().mapsConfigured,
        offices,
      });
    } catch {
      res.status(500).json({ error: 'Unable to retrieve office directory.' });
    }
  });

  router.post('/assistant/chat', async (req, res) => {
    const schema = z.object({
      message: z.string().min(1).max(1000),
      language: z.enum(['bn', 'hi', 'en']).default('en'),
      schemeId: z.string().max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid question (up to 1000 characters).' });
      return;
    }

    const result = await askSahayataAssistant(provider, parsed.data);
    res.json(result);
  });

  router.post('/assistant/summarize', async (req, res) => {
    const schema = z.object({
      noticeText: z.string().min(10).max(5000),
      language: z.enum(['bn', 'hi', 'en']).default('en'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please supply official notice text (10 to 5000 characters).' });
      return;
    }

    const result = await summarizeOfficialNotice(parsed.data);
    res.json(result);
  });

  return router;
}
