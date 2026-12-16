# TagYourBeat MCP Server & Agent Skill

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Official Model Context Protocol (MCP) server and Agent Skill for **[TagYourBeat](https://tagyourbeat.com)** — an online AI producer tag generator, DJ drop maker, and beatmaker audio toolkit featuring 30 neural voices, 10 mix-ready Studio Style Kits, and 10 curated music name generators.

## API Key Access

API keys are issued by application to keep generation quality and reliability high:

- Request an API key at **[https://tagyourbeat.com/mcp](https://tagyourbeat.com/mcp)**
- `get_studio_catalog` is public; brainstorming, name generation, and WAV synthesis require `TAGYOURBEAT_API_KEY`.

## Quick Start (MCP)

### Claude Desktop / Cursor / Windsurf

Add the following entry to your MCP client configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, etc.):

```json
{
  "mcpServers": {
    "tagyourbeat": {
      "command": "npx",
      "args": ["-y", "github:CreamyMagic/tagyoubeat-mcp"],
      "env": {
        "TAGYOURBEAT_API_KEY": "sk_your_approved_api_key"
      }
    }
  }
}
```

### Local Build

```bash
git clone https://github.com/CreamyMagic/tagyoubeat-mcp.git
cd tagyoubeat-mcp
npm install
npm run build
TAGYOURBEAT_API_KEY=sk_your_approved_api_key npm start
```

Environment variables:

- `TAGYOURBEAT_API_KEY` — required for `brainstorm_producer_tags`, `generate_music_names`, and `generate_producer_tag`. Request one at [https://tagyourbeat.com/mcp](https://tagyourbeat.com/mcp).
- `TAGYOURBEAT_BASE_URL` — optional, defaults to `https://tagyourbeat.com`.

## Available MCP Tools

1. **`get_studio_catalog`** (`category`, `query`) — Browse 30 neural voices, 10 Studio Style Kits, vocal direction controls, and 4 iconic producer tag formulas (public).
2. **`brainstorm_producer_tags`** (`producerName`, `genre`, `formula`, `count`) — Generate genre-tailored producer tag scripts and DJ drops with voice & Style Kit pairings (requires API key).
3. **`generate_music_names`** (`type`, `style`, `seed`, `count`) — Generate curated producer, rap, DJ, beat, song, mixtape, album, stage, artist, or band names (requires API key).
4. **`generate_producer_tag`** (`phrase`, `voice`, `preset`, `energy`, `cadence`, `attitude`, `pronunciation`) — Synthesize a studio WAV producer tag on TagYourBeat (requires API key).

## Agent Skill

Install or reference the bundled skill at [`skills/producer-tag-studio/SKILL.md`](skills/producer-tag-studio/SKILL.md).

## Links

- Website & Studio: [https://tagyourbeat.com](https://tagyourbeat.com)
- MCP Docs & API Key Application: [https://tagyourbeat.com/mcp](https://tagyourbeat.com/mcp)
- All Audio & Name Tools: [https://tagyourbeat.com/tools](https://tagyourbeat.com/tools)
- DJ Drops Maker: [https://tagyourbeat.com/dj-drops](https://tagyourbeat.com/dj-drops)
- LLM Index: [https://tagyourbeat.com/llms.txt](https://tagyourbeat.com/llms.txt)

## License

MIT © [TagYourBeat](https://tagyourbeat.com)
