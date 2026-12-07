# Environment Variables Reference

Complete guide to configuring VeraOS for development, staging, and production environments.

---

## Table of Contents

1. [Quick Setup](#quick-setup)
2. [Core Configuration](#core-configuration)
3. [Stellar Network](#stellar-network)
4. [Telegram Bot](#telegram-bot)
5. [AI Provider (Gemini)](#ai-provider-gemini)
6. [Database](#database)
7. [Deployment Platforms](#deployment-platforms)
8. [Security & Access Control](#security--access-control)

---

## Quick Setup

### Development (Local)

```bash
# Copy example configuration
cp .env.example .env

# Minimal required configuration (uses defaults)
# No changes needed - starts with Testnet & standalone mode
npm run dev
```

### Production (Vercel)

Required environment variables in Vercel dashboard:

```bash
# Stellar Network
VITE_STELLAR_NETWORK=testnet  # or mainnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# API
VITE_API_URL=https://your-app.vercel.app

# Telegram Bot (Optional)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_WEBHOOK_SECRET=your_webhook_secret

# Google Auth (Optional - for access control)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

---

## Core Configuration

### `NODE_ENV`
**Type**: `string`  
**Default**: `development`  
**Options**: `development` | `production` | `test`  
**Required**: No

Controls application behavior and logging verbosity.

```bash
NODE_ENV=production
```

**Effects**:
- `development`: Verbose logging, hot reload enabled
- `production`: Optimized bundles, error-only logs
- `test`: Test mode, mock services enabled

---

### `VITE_API_URL`
**Type**: `string` (URL)  
**Default**: `http://localhost:5173`  
**Required**: Yes (production)

Base URL for the VeraOS API. Used by frontend to make verification requests.

```bash
# Development
VITE_API_URL=http://localhost:5173

# Production (Vercel)
VITE_API_URL=https://vera-os-nine.vercel.app

# Production (Custom Domain)
VITE_API_URL=https://verify.yourdomain.com
```

**Important**: 
- Must include protocol (`http://` or `https://`)
- No trailing slash
- Frontend will append `/v1/verify` endpoints

---

### `PORT`
**Type**: `number`  
**Default**: `5173` (Vite dev) or `3001` (standalone server)  
**Required**: No

Server port for standalone API mode.

```bash
# Standalone server
PORT=3001

# Custom port
PORT=8080
```

**Note**: Vite dev server always uses 5173. This only affects `npm run server`.

---

## Stellar Network

### `VITE_STELLAR_NETWORK`
**Type**: `string`  
**Default**: `testnet`  
**Options**: `testnet` | `mainnet` | `futurenet`  
**Required**: Yes

Stellar network to connect to for verification.

```bash
# Testnet (recommended for development)
VITE_STELLAR_NETWORK=testnet

# Mainnet (production only)
VITE_STELLAR_NETWORK=mainnet
```

**Important**:
- Always start with `testnet` during development
- Switching to `mainnet` requires updating RPC and Horizon URLs
- Network must match the transactions you're verifying

---

### `VITE_STELLAR_RPC_URL`
**Type**: `string` (URL)  
**Default**: `https://soroban-testnet.stellar.org`  
**Required**: Yes

Stellar Soroban RPC endpoint for transaction queries.

```bash
# Testnet (default)
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org

# Mainnet
VITE_STELLAR_RPC_URL=https://soroban-mainnet.stellar.org

# Custom RPC
VITE_STELLAR_RPC_URL=https://your-rpc-node.com
```

**Provider Options**:
- **Official SDF**: `soroban-testnet.stellar.org` (free, rate-limited)
- **Private Node**: Host your own for guaranteed uptime
- **Third-party**: Check Stellar docs for providers

---

### `VITE_STELLAR_HORIZON_URL`
**Type**: `string` (URL)  
**Default**: `https://horizon-testnet.stellar.org`  
**Required**: Yes

Stellar Horizon REST API endpoint (fallback for older transactions).

```bash
# Testnet
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# Mainnet
VITE_STELLAR_HORIZON_URL=https://horizon.stellar.org
```

**When Used**:
- Fallback when RPC doesn't have transaction in cache
- Provides high-availability alternative
- Used for account balance queries

---

### `STELLAR_RPC_TIMEOUT`
**Type**: `number` (milliseconds)  
**Default**: `10000` (10 seconds)  
**Required**: No

Timeout for Stellar RPC requests.

```bash
# Default
STELLAR_RPC_TIMEOUT=10000

# High-latency network
STELLAR_RPC_TIMEOUT=30000

# Local node (faster)
STELLAR_RPC_TIMEOUT=5000
```

---

## Telegram Bot

### `TELEGRAM_BOT_TOKEN`
**Type**: `string`  
**Default**: None  
**Required**: Only for Telegram bot features

Bot token from [@BotFather](https://t.me/BotFather).

```bash
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
```

**How to Get**:
1. Message [@BotFather](https://t.me/BotFather) on Telegram
2. Send `/newbot`
3. Follow prompts to create bot
4. Copy the token (keep it secret!)

**Security**:
- Never commit this to git
- Regenerate if compromised (via BotFather `/revoke`)
- Use different tokens for dev/staging/prod

---

### `TELEGRAM_WEBHOOK_SECRET`
**Type**: `string`  
**Default**: None  
**Required**: Only for webhook mode (production)

Secret token for webhook authentication.

```bash
TELEGRAM_WEBHOOK_SECRET=your-random-secret-here
```

**How to Generate**:
```bash
# Generate secure random string
openssl rand -hex 32
```

**Purpose**:
- Telegram includes this in `X-Telegram-Bot-Api-Secret-Token` header
- VeraOS validates it to prevent unauthorized webhook calls

---

### `TELEGRAM_WEBHOOK_URL`
**Type**: `string` (URL)  
**Default**: None  
**Required**: Only for webhook mode

Public URL where Telegram sends updates.

```bash
# Production
TELEGRAM_WEBHOOK_URL=https://vera-os-nine.vercel.app/telegram/webhook

# Custom domain
TELEGRAM_WEBHOOK_URL=https://api.yourdomain.com/v1/telegram/webhook
```

**Setup**:
```bash
# Set webhook via script
npm run telegram:set-webhook

# Or manually
curl -X POST https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook \
  -d "url=${TELEGRAM_WEBHOOK_URL}" \
  -d "secret_token=${TELEGRAM_WEBHOOK_SECRET}"
```

---

### `VERAOS_API_URL`
**Type**: `string` (URL)  
**Default**: `http://localhost:5173`  
**Required**: Only for Telegram bot (standalone runner)

API URL the Telegram bot calls for verifications.

```bash
# Development (bot runner calling local API)
VERAOS_API_URL=http://localhost:5173

# Production (bot calling deployed API)
VERAOS_API_URL=https://vera-os-nine.vercel.app
```

**Note**: This is different from `VITE_API_URL`:
- `VITE_API_URL`: Used by browser frontend
- `VERAOS_API_URL`: Used by Telegram bot process

---

## AI Provider (Gemini)

### `GEMINI_API_KEY`
**Type**: `string`  
**Default**: None  
**Required**: Only if using AI-enhanced requirement extraction

Google Gemini API key for natural language task parsing.

```bash
GEMINI_API_KEY=AIzaSyC...
```

**How to Get**:
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create API key
3. Copy key

**When Used**:
- Parsing complex natural language tasks
- Extracting structured requirements from free-text
- Currently optional (regex extraction is default)

**Future Enhancement**: Will power multi-operation verification and advanced claim extraction.

---

## Database

### `DATABASE_URL`
**Type**: `string` (Connection URI)  
**Default**: None (uses in-memory storage)  
**Required**: Only for persistent storage

PostgreSQL or SQLite connection string.

```bash
# PostgreSQL (Production)
DATABASE_URL=postgresql://user:password@host:5432/veraos

# SQLite (Development)
DATABASE_URL=sqlite:./veraos.db

# Render PostgreSQL
DATABASE_URL=postgresql://user:pwd@oregon-postgres.render.com/veraos_db

# Neon PostgreSQL
DATABASE_URL=postgresql://user:pwd@ep-cool-name.neon.tech/veraos
```

**Important**:
- If not set, VeraOS uses in-memory storage (data lost on restart)
- Production deployments should always set this
- Database schema auto-migrates on startup

---

### `DATABASE_POOL_MIN` / `DATABASE_POOL_MAX`
**Type**: `number`  
**Default**: `2` (min) / `10` (max)  
**Required**: No

Database connection pool size.

```bash
# Default
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10

# High-traffic production
DATABASE_POOL_MIN=5
DATABASE_POOL_MAX=50
```

---

## Deployment Platforms

### Vercel-Specific Variables

#### `VERCEL`
**Type**: `string`  
**Default**: Set automatically by Vercel  
**Required**: No (auto-set)

Indicates running on Vercel platform.

```bash
VERCEL=1
```

---

#### `VERCEL_URL`
**Type**: `string`  
**Default**: Set automatically by Vercel  
**Required**: No (auto-set)

Auto-generated preview URL.

```bash
# Example (auto-set)
VERCEL_URL=vera-os-git-main-your-team.vercel.app
```

---

### Cloudflare Pages-Specific

#### `CF_PAGES`
**Type**: `string`  
**Default**: Set automatically by Cloudflare  
**Required**: No (auto-set)

Indicates running on Cloudflare Pages.

---

## Security & Access Control

### `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
**Type**: `string`  
**Default**: None  
**Required**: Only for Google OAuth login

Google OAuth credentials for access control.

```bash
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123...
```

**How to Get**:
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 Client ID
3. Add authorized redirect URI: `https://your-app.vercel.app/auth/callback`
4. Copy client ID and secret

**Purpose**:
- Restricts dashboard access to authorized users
- Future enterprise feature for multi-tenant deployments

---

### `SESSION_SECRET`
**Type**: `string`  
**Default**: Auto-generated (insecure for production)  
**Required**: Yes (production)

Secret for signing session cookies.

```bash
# Generate secure secret
SESSION_SECRET=$(openssl rand -hex 32)
```

**Security**:
- Must be set in production
- Keep secret and never commit to git
- Rotate periodically (invalidates existing sessions)

---

### `ALLOWED_ORIGINS`
**Type**: `string` (comma-separated URLs)  
**Default**: `http://localhost:5173`  
**Required**: Yes (production)

CORS allowed origins for API requests.

```bash
# Development
ALLOWED_ORIGINS=http://localhost:5173

# Production (single domain)
ALLOWED_ORIGINS=https://vera-os-nine.vercel.app

# Production (multiple domains)
ALLOWED_ORIGINS=https://vera-os-nine.vercel.app,https://verify.yourdomain.com,https://app.yourdomain.com
```

**Important**:
- Controls which domains can call your API
- Include all frontend deployment URLs
- No wildcards allowed (security)

---

## Environment File Examples

### `.env.development` (Local)

```bash
# Stellar Network
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# API
VITE_API_URL=http://localhost:5173

# Telegram Bot (Optional)
# TELEGRAM_BOT_TOKEN=your_dev_bot_token
# VERAOS_API_URL=http://localhost:5173

# Database (Optional - defaults to in-memory)
# DATABASE_URL=sqlite:./veraos-dev.db
```

---

### `.env.production` (Vercel)

```bash
# Node
NODE_ENV=production

# Stellar Network
VITE_STELLAR_NETWORK=testnet  # or mainnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# API
VITE_API_URL=https://vera-os-nine.vercel.app

# Telegram Bot
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHI...
TELEGRAM_WEBHOOK_SECRET=your_webhook_secret_here
TELEGRAM_WEBHOOK_URL=https://vera-os-nine.vercel.app/telegram/webhook

# Database
DATABASE_URL=postgresql://user:pwd@host:5432/veraos

# Security
SESSION_SECRET=your_session_secret_here
ALLOWED_ORIGINS=https://vera-os-nine.vercel.app

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123...
```

---

## Validation & Troubleshooting

### Validate Configuration

```bash
# Check required variables are set
npm run validate-env

# Test Stellar RPC connection
curl "${VITE_STELLAR_RPC_URL}" \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}'

# Test Telegram bot token
curl "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe"
```

---

### Common Issues

**Issue**: `VITE_API_URL is not defined`  
**Solution**: Add to `.env` and restart dev server

**Issue**: `Stellar RPC connection failed`  
**Solution**: Check firewall, verify URL is correct, test with curl

**Issue**: `Telegram webhook not receiving updates`  
**Solution**: 
1. Verify webhook URL is publicly accessible
2. Check webhook secret matches
3. Test: `curl https://api.telegram.org/bot${TOKEN}/getWebhookInfo`

**Issue**: `CORS error when calling API`  
**Solution**: Add your frontend URL to `ALLOWED_ORIGINS`

---

## Security Best Practices

1. **Never commit secrets to git**
   - Use `.env` files (gitignored)
   - Use platform environment variable UI

2. **Use different tokens per environment**
   - Dev bot token ≠ Production bot token
   - Dev database ≠ Production database

3. **Rotate secrets periodically**
   - Session secrets every 90 days
   - Telegram bot tokens every 6 months
   - API keys on suspected compromise

4. **Principle of least privilege**
   - Don't set Google OAuth if not using access control
   - Don't expose internal URLs in ALLOWED_ORIGINS

5. **Monitor environment access**
   - Limit who can view production env vars
   - Use audit logs on platforms that support it

---

## Need Help?

- **Missing Variable**: Check `.env.example` for reference
- **Platform-Specific**: See [`docs/VERCEL_DEPLOYMENT.md`](./VERCEL_DEPLOYMENT.md)
- **Telegram Setup**: See [`docs/TELEGRAM_BOT.md`](./TELEGRAM_BOT.md)
- **GitHub Issues**: [Report configuration problems](https://github.com/Vera-Protocal/VeraOS/issues)
