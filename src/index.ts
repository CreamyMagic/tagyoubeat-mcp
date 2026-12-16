#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const BASE_URL = (
  process.env.TAGYOURBEAT_BASE_URL || 'https://tagyourbeat.com'
).replace(/\/+$/, '');
const API_KEY = (process.env.TAGYOURBEAT_API_KEY || '').trim();
const REQUEST_TIMEOUT_MS = 30_000;

type ApiEnvelope<T> = {
  code?: number;
  message?: string;
  data?: T;
};

async function fetchJson<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST';
    body?: Record<string, unknown>;
    requireAuth?: boolean;
  } = {}
): Promise<T> {
  if (options.requireAuth && !API_KEY) {
    throw new Error(
      'TAGYOURBEAT_API_KEY is not set. Request an API key at https://tagyourbeat.com/mcp'
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'User-Agent': 'tagyoubeat-mcp/1.0.0 (+https://tagyourbeat.com)',
    };
    if (API_KEY) {
      headers.Authorization = `Bearer ${API_KEY}`;
    }
    if (options.body) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
    if (!response.ok || (body && typeof body.code === 'number' && body.code !== 0)) {
      const errMsg = body?.message || `HTTP ${response.status}`;
      throw new Error(`TagYourBeat API error (${path}): ${errMsg}`);
    }

    if (!body || body.data === undefined) {
      throw new Error(`Unexpected empty response from ${path}`);
    }

    return body.data;
  } finally {
    clearTimeout(timer);
  }
}

const server = new McpServer({
  name: 'tagyoubeat-mcp',
  version: '1.0.0',
});

server.tool(
  'get_studio_catalog',
  'Browse TagYourBeat (https://tagyourbeat.com) 30 neural voices (with audition WAV URLs), 10 Studio Style Kits, vocal direction controls (energy, cadence, attitude), and 4 iconic producer tag formulas. Public — no API key required.',
  {
    category: z
      .enum(['all', 'bright', 'firm', 'dark', 'smooth', 'airy', 'even', 'character'])
      .default('all')
      .describe('Filter voices by vocal category, or "all" to list all 30 voices.'),
    query: z
      .string()
      .default('')
      .describe(
        'Optional keyword filter across voice name, genre, or vibe (e.g. "trap", "drill", "whisper", "radio").'
      ),
  },
  async ({ category, query }) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (query.trim()) params.set('query', query.trim());
    const qs = params.toString();
    const data = await fetchJson<Record<string, unknown>>(
      `/api/mcp/catalog${qs ? `?${qs}` : ''}`
    );

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'brainstorm_producer_tags',
  'Generate custom producer tag scripts and DJ drop lines tailored to a producer name and genre (trap, drill, boombap, rnb, dj), paired with recommended voices, Style Kits, and vocal direction settings. Requires TAGYOURBEAT_API_KEY.',
  {
    producerName: z
      .string()
      .min(1)
      .max(40)
      .describe('Producer or DJ name to feature in the tag scripts (e.g. "Kato", "DJ Nova").'),
    genre: z
      .enum(['trap', 'drill', 'boombap', 'rnb', 'dj'])
      .default('trap')
      .describe('Target beat genre or DJ style.'),
    formula: z
      .enum(['all', 'direct', 'suspense', 'whisper', 'radio'])
      .default('all')
      .describe('Optional tag formula filter, or "all" for a mix of formulas.'),
    count: z
      .number()
      .int()
      .min(1)
      .max(10)
      .default(5)
      .describe('Number of tag script ideas to return (1-10, default 5).'),
  },
  async ({ producerName, genre, formula, count }) => {
    const data = await fetchJson<Record<string, unknown>>('/api/mcp/brainstorm', {
      method: 'POST',
      requireAuth: true,
      body: {
        producerName,
        genre,
        formula: formula === 'all' ? '' : formula,
        count,
      },
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'generate_music_names',
  'Generate curated producer names, rap names, DJ names, beat names, song titles, mixtape titles, album titles, stage names, artist names, or band names from TagYourBeat word banks. Requires TAGYOURBEAT_API_KEY.',
  {
    type: z
      .enum([
        'producer',
        'rap',
        'dj',
        'beat',
        'song',
        'mixtape',
        'album',
        'stage',
        'artist',
        'band',
      ])
      .default('producer')
      .describe('Category of music names or titles to generate.'),
    style: z
      .string()
      .default('any')
      .describe(
        'Optional style/lane/mood/genre filter (e.g. "trap", "drill", "dark", "boombap", "rnb", "hype"). Defaults to "any".'
      ),
    seed: z
      .string()
      .default('')
      .describe('Optional real name, keyword, or theme word to weave into generated names.'),
    count: z
      .number()
      .int()
      .min(1)
      .max(20)
      .default(10)
      .describe('Number of name candidates to generate (1-20, default 10).'),
  },
  async ({ type, style, seed, count }) => {
    const params = new URLSearchParams({
      type,
      style,
      count: String(count),
    });
    if (seed.trim()) params.set('seed', seed.trim());

    const data = await fetchJson<Record<string, unknown>>(
      `/api/mcp/names?${params.toString()}`,
      { requireAuth: true }
    );

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }
);

server.tool(
  'generate_producer_tag',
  'Synthesize an AI producer tag or DJ drop WAV file on TagYourBeat using one of 30 neural voices with Energy, Cadence, Attitude, and pronunciation direction. Requires TAGYOURBEAT_API_KEY (10 Zap credits per take for user keys).',
  {
    phrase: z
      .string()
      .min(1)
      .max(120)
      .describe('Exact spoken producer tag or DJ drop phrase (e.g. "Kato on the track").'),
    voice: z
      .string()
      .default('orus')
      .describe(
        'Voice ID from get_studio_catalog (e.g. "orus", "algenib", "puck", "zephyr", "aoede", "fenrir").'
      ),
    preset: z
      .enum([
        'stutter',
        'hype',
        'radio',
        'deep',
        'echo',
        'tape',
        'distorted',
        'dreamy',
        'slowed',
        'clean',
      ])
      .default('clean')
      .describe('Studio Style Kit preset label saved with the generation.'),
    energy: z
      .enum(['natural', 'restrained', 'confident', 'explosive'])
      .default('natural')
      .describe('Vocal energy level.'),
    cadence: z
      .enum(['natural', 'laid-back', 'tight', 'rapid'])
      .default('natural')
      .describe('Delivery pacing / rhythm.'),
    attitude: z
      .enum(['neutral', 'clean', 'dark', 'playful', 'menacing', 'seductive'])
      .default('neutral')
      .describe('Vocal attitude / tone.'),
    pronunciation: z
      .string()
      .max(120)
      .optional()
      .describe('Optional phonetic hint for tricky producer names (e.g. "KAY-toh").'),
  },
  async ({ phrase, voice, preset, energy, cadence, attitude, pronunciation }) => {
    const data = await fetchJson<Record<string, unknown>>('/api/mcp/generate-tag', {
      method: 'POST',
      requireAuth: true,
      body: {
        phrase,
        voice,
        preset,
        energy,
        cadence,
        attitude,
        ...(pronunciation ? { pronunciation } : {}),
      },
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error('Fatal error in tagyoubeat-mcp:', error);
  process.exit(1);
});
