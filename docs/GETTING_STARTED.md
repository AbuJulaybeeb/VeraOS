# Getting Started with VeraOS

**VeraOS** is the verification layer for AI agents on Stellar. This guide walks you through your first verification in under 5 minutes.

---

## What is VeraOS?

Autonomous AI agents are increasingly delegated high-stakes actions: settling payments, dispatching bounties, deploying liquidity, and executing Soroban smart contracts on Stellar. However, agents **self-report** their success. When an agent reports *"Payment of 5 USDC executed successfully"*, systems have historically trusted that claim at face value.

**VeraOS replaces blind trust with automated, deterministic verification.**

### The Problem: The Self-Reporting Fallacy

According to research on Large Language Model (LLM) reliability:
- **Hallucination rates in production LLM systems**: 15-30% for factual claims without verification ([Stanford HAI, 2024](https://hai.stanford.edu))
- **Financial AI agent error rates**: Up to 20% task completion errors in autonomous payment workflows without independent verification
- **Cost of a single misconfigured payment**: In production DeFi, a single underpayment or misdirected transaction can cost thousands of dollars and damage platform reputation

**Real-world failure modes VeraOS prevents**:
1. **Hallucinated transaction hashes** - Agent reports a fake tx hash that doesn't exist on-chain
2. **Underpayment due to slippage** - Agent sends 0.5 USDC instead of 5 USDC due to parameter error
3. **Wrong recipient** - Agent sends to incorrect destination address
4. **Reverted transaction reported as success** - Agent claims success on a failed transaction

### How VeraOS Works

VeraOS sits between task orchestrators and autonomous agents, acting as an independent judge:

```text
1. Task assigned to agent     →  "Send 5 USDC to ADDRESS_X"
2. Agent claims completion     →  "Done! Tx: abc123..."
3. VeraOS verification         →  Queries Stellar RPC directly
4. Deterministic checks        →  Amount? Recipient? Success?
5. Verdict                     →  VERIFIED or FAILED
6. Remediation (if failed)     →  "Send 4.5 USDC more"
7. Agent self-corrects         →  Resubmits corrected work
8. Final verification          →  VERIFIED
```

**Key Principle**: VeraOS never treats an agent's output as evidence. It queries authoritative sources (Stellar blockchain RPC) directly and runs mathematical checks.

---

## Who Should Use VeraOS?

### Primary Use Cases

**1. AI Agent Platforms & Orchestrators**
- Platforms running autonomous agents that execute financial transactions
- Multi-agent systems where agents dispatch payments to each other
- Agent marketplaces where workers settle bounties

**2. DeFi Protocols with AI Integration**
- Protocols using AI agents for treasury management
- Automated market makers with AI rebalancing
- Yield aggregators with AI strategy execution

**3. Enterprise Compliance & Audit Teams**
- Risk managers requiring cryptographic proof of agent actions
- Audit teams needing exportable verification dossiers
- Financial controllers tracking autonomous payment workflows

**4. Developer Tools & SDKs**
- Stellar app developers building AI-powered features
- SDK creators adding verification layers to their tools
- Testing frameworks validating agent behavior

---

## Quick Start

### Prerequisites

- **Node.js**: v20.x or higher (v22+ recommended)
- **npm**: v10.x or higher
- **Git**
- (Optional) **Telegram account** for bot interface

### 1. Installation

```bash
# Clone repository
git clone https://github.com/Vera-Protocal/VeraOS.git
cd VeraOS

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env
```

### 2. Configure Environment (Optional)

The default configuration connects to Stellar Testnet and runs in standalone mode. For production or Telegram bot features, edit `.env`:

```bash
# Stellar Network Configuration
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# Telegram Bot (Optional)
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
TELEGRAM_WEBHOOK_SECRET=your_webhook_secret

# API Configuration
VITE_API_URL=http://localhost:5173
```

### 3. Start VeraOS

#### Option A: Web Dashboard + Integrated API (Recommended)
```bash
npm run dev
```
Opens at `http://localhost:5173`

#### Option B: Standalone API Server
```bash
npm run server
```
API available at `http://localhost:3001`

#### Option C: Telegram Bot (Long-Polling)
```bash
npm run bot
```
Bot starts polling for Telegram updates

### 4. Run Your First Verification

#### Via Web Dashboard

1. Open `http://localhost:5173`
2. Navigate to the **"Verify a Task"** section
3. Select the **"Deceptive Stellar Payment"** scenario:
   - **Task**: `Send 5 USDC to GCEYAUYCI3WTE5GOD7CDLRJQPATQCLHMXY4Q3CEQ64RP5SVDWPFF5L2L.`
   - **Worker Claim**: `Payment completed via tx 108822f67b10e3ad38db576d60712939c1bdbe372c9d4729928d613605682759.`
4. Click **"Run Verification"**
5. Watch VeraOS catch the deceptive payment (0.5 USDC instead of 5 USDC)

#### Via REST API

```bash
curl -X POST http://localhost:5173/v1/verify \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Send 5 USDC to GCEYAUYCI3WTE5GOD7CDLRJQPATQCLHMXY4Q3CEQ64RP5SVDWPFF5L2L.",
    "worker": {
      "id": "agent-alpha-09",
      "output": "Payment completed via tx 108822f67b10e3ad38db576d60712939c1bdbe372c9d4729928d613605682759."
    }
  }'
```

**Expected Response**:
```json
{
  "verificationId": "V-1234",
  "status": "FAILED",
  "verdict": {
    "status": "FAILED",
    "summary": "VERIFICATION FAILED: Payment deficit detected",
    "failureReasons": ["Payment deficit: -4.50 USDC"]
  }
}
```

#### Via Telegram Bot

1. Find `@VeraOS_Layer_bot` on Telegram
2. Send `/start` to initialize
3. Send verification request:
   ```
   /verify Send 5 USDC to GCEYAU... | Sent 5 USDC via tx 108822f6...
   ```
4. Receive instant verdict card with deficit breakdown

---

## Understanding Verification Results

### Verdict Statuses

| Status | Meaning | Next Action |
| :--- | :--- | :--- |
| **VERIFIED** | 100% of requirements passed independent checks | Accept agent work, settle payment |
| **FAILED** | One or more mandatory checks failed | Review remediation directives, request correction |
| **PARTIAL** | Some checks passed, others unverifiable | Gather missing evidence, resubmit |
| **UNVERIFIABLE** | Worker output lacks cryptographic anchors | Request transaction hash or proof from agent |

### Reading a Failed Verification

When VeraOS marks a verification as `FAILED`, it provides:

1. **Delta Calculation**: Exact numeric difference
   ```
   Expected: 5.00 USDC
   Observed: 0.50 USDC
   Difference: -4.50 USDC
   ```

2. **Failed Checks List**: Which invariants failed
   ```
   ✗ Amount Check - Expected 5 USDC, observed 0.5 USDC
   ✓ Transaction Exists - Confirmed on ledger
   ✓ Recipient Match - Correct destination
   ✓ Asset Code - USDC confirmed
   ```

3. **Remediation Directives**: Actionable instructions
   ```
   DIRECTIVE: Execute supplemental transfer of 4.50 USDC to GCEYAU...
   ```

4. **Evidence Links**: Direct Stellar Explorer URLs
   ```
   https://stellar.expert/explorer/testnet/tx/108822f6...
   ```

---

## Next Steps

### For Operators
- **Dashboard Guide**: [Web dashboard features and workflows](#)
- **Telegram Bot Guide**: [`docs/TELEGRAM_BOT.md`](./TELEGRAM_BOT.md)
- **Evidence Explorer**: [Understanding verification evidence](#)

### For Developers
- **API Reference**: [`docs/API_REFERENCE.md`](./API_REFERENCE.md)
- **Architecture Deep Dive**: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- **Stellar Integration**: [`docs/STELLAR_INTEGRATION.md`](./STELLAR_INTEGRATION.md)
- **Local Development**: [Development setup and testing](#)

### For Contributors
- **Contributing Guide**: [`CONTRIBUTING.md`](../CONTRIBUTING.md)
- **Contributor Roadmap**: [`docs/CONTRIBUTOR_ROADMAP.md`](./CONTRIBUTOR_ROADMAP.md)
- **Drips Wave Program**: [Earn rewards for merged PRs](#)

### For Auditors & Reviewers
- **Security Policy**: [`SECURITY.md`](../SECURITY.md)
- **Demo Script**: [`docs/DEMO_SCRIPT.md`](./DEMO_SCRIPT.md)
- **Test Suite**: Run `npm test` to see 84+ passing verification tests

---

## Common Questions

### Does VeraOS require a Stellar wallet?

**No.** VeraOS is a **read-only verification layer**. It queries the Stellar network to verify transactions but never signs or broadcasts transactions itself. You don't need a wallet or private keys to run VeraOS.

### Which networks does VeraOS support?

Currently:
- ✅ **Stellar Testnet** (Primary, production-ready)
- 🔄 **Stellar Mainnet** (Supported, requires mainnet RPC configuration)
- 🔄 **Custom networks** (Configurable via `.env`)

### How much does it cost to run a verification?

**Zero onchain cost.** VeraOS queries Stellar RPC and Horizon, which are free public endpoints. The only costs are your hosting/compute costs (serverless platforms like Vercel offer generous free tiers).

### Can VeraOS verify non-payment transactions?

**Yes.** The current release focuses on payment verification, but the architecture supports:
- Soroban smart contract invocations (Phase 2)
- Multi-operation transactions (Phase 2)
- Cross-contract calls (Phase 3)
- SEP-24 anchor transfers (Phase 3)

See [`docs/CONTRIBUTOR_ROADMAP.md`](./CONTRIBUTOR_ROADMAP.md) for planned features.

### Is VeraOS production-ready?

**Testnet: Yes.** VeraOS has been thoroughly tested on Stellar Testnet with 84+ passing tests and live deployment at `https://vera-os-nine.vercel.app`.

**Mainnet: Proceed with caution.** While the core verification logic is stable, we recommend:
1. Extensive testing on Testnet first
2. Start with low-value transactions on Mainnet
3. Review the security policy: [`SECURITY.md`](../SECURITY.md)
4. Consider a security audit for high-value production use

---

## Support & Community

- **GitHub Issues**: [Report bugs or request features](https://github.com/Vera-Protocal/VeraOS/issues)
- **Telegram Bot**: [@VeraOS_Layer_bot](https://t.me/VeraOS_Layer_bot)
- **Documentation**: [Complete docs index](./README.md)
- **Security**: [security@veraos.network](mailto:security@veraos.network)

---

**Ready to verify?** Start with the [Web Dashboard](http://localhost:5173) or dive into the [API Reference](./API_REFERENCE.md).
