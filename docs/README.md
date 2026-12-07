# VeraOS Documentation

**Complete documentation for the verification layer for AI agents on Stellar.**

---

## 📚 Documentation Index

### Getting Started

- **[Getting Started Guide](./GETTING_STARTED.md)** - Install, configure, and run your first verification in 5 minutes
- **[User Guide](./USER_GUIDE.md)** - Role-specific guides for operators, developers, auditors, and end users
- **[Environment Variables](./ENVIRONMENT_VARIABLES.md)** - Complete configuration reference

### Core Concepts

- **[Architecture Overview](./ARCHITECTURE.md)** - System design, verification pipeline, and data flow
- **[Stellar Integration](./STELLAR_INTEGRATION.md)** - How VeraOS verifies transactions on Stellar blockchain
- **[API Reference](./API_REFERENCE.md)** - REST API endpoints, request/response schemas

### User Interfaces

- **[Telegram Bot Guide](./TELEGRAM_BOT.md)** - Commands, session management, webhook setup
- **[Demo Script](./DEMO_SCRIPT.md)** - Step-by-step walkthrough for demos and video recording

### Deployment & Operations

- **[Vercel Deployment](./VERCEL_DEPLOYMENT.md)** - Deploy to Vercel (recommended)
- **[Cloudflare Deployment](./CLOUDFLARE_DEPLOYMENT.md)** - Deploy to Cloudflare Pages

### Contributing

- **[Contributor Roadmap](./CONTRIBUTOR_ROADMAP.md)** - Feature roadmap, complexity tiers, Drips Wave tasks
- **[Contributing Guide](../CONTRIBUTING.md)** - Branch strategy, PR process, coding standards
- **[Security Policy](../SECURITY.md)** - Vulnerability disclosure, audit status

---

## 🎯 Quick Navigation by Role

### 🏢 Platform Operators
*You run a platform where AI agents execute Stellar transactions*

**Start here**: [User Guide - For Platform Operators](./USER_GUIDE.md#for-platform-operators)

**Then read**:
1. [API Reference](./API_REFERENCE.md) - Integrate VeraOS verification API
2. [Architecture Overview](./ARCHITECTURE.md) - Understand verification pipeline
3. [Vercel Deployment](./VERCEL_DEPLOYMENT.md) - Deploy your own instance

**Key Concepts**:
- Verification workflow integration
- Remediation loop handling
- Audit trail export

---

### 🤖 AI Agent Developers
*You build autonomous agents that execute Stellar transactions*

**Start here**: [User Guide - For AI Agent Developers](./USER_GUIDE.md#for-ai-agent-developers)

**Then read**:
1. [Stellar Integration](./STELLAR_INTEGRATION.md) - How to output verifiable claims
2. [API Reference](./API_REFERENCE.md) - Self-correction and resubmission
3. [Getting Started](./GETTING_STARTED.md) - Test your agent locally

**Key Concepts**:
- Verifiable output format (must include transaction hashes)
- Self-correction patterns
- Remediation directive parsing

---

### 🔍 Compliance & Audit Teams
*You ensure financial controls and regulatory compliance*

**Start here**: [User Guide - For Compliance & Audit Teams](./USER_GUIDE.md#for-compliance--audit-teams)

**Then read**:
1. [Architecture Overview](./ARCHITECTURE.md) - Understand evidence triangulation
2. [Stellar Integration](./STELLAR_INTEGRATION.md) - Cryptographic verification details
3. [API Reference](./API_REFERENCE.md) - Evidence export endpoints

**Key Concepts**:
- Exporting verification dossiers
- Validating onchain receipts
- Audit report generation

---

### 🛠️ Contributors & Open Source Developers
*You want to contribute to VeraOS*

**Start here**: [Contributing Guide](../CONTRIBUTING.md)

**Then read**:
1. [Contributor Roadmap](./CONTRIBUTOR_ROADMAP.md) - Available tasks, complexity points
2. [Architecture Overview](./ARCHITECTURE.md) - Codebase structure
3. [Getting Started](./GETTING_STARTED.md) - Local development setup

**Key Concepts**:
- Drips Wave program (earn rewards for merged PRs)
- Branch strategy (main/dev)
- Complexity tiers (100/150/200 points)

---

### 👨‍💻 Frontend/Full-Stack Developers
*You're integrating VeraOS into a web app*

**Start here**: [Getting Started Guide](./GETTING_STARTED.md)

**Then read**:
1. [API Reference](./API_REFERENCE.md) - REST API integration
2. [Environment Variables](./ENVIRONMENT_VARIABLES.md) - Configuration
3. [Vercel Deployment](./VERCEL_DEPLOYMENT.md) - Deployment guide

**Key Concepts**:
- API authentication (if enabled)
- CORS configuration
- Webhook vs long-polling (Telegram)

---

## 📖 Documentation by Topic

### Verification Engine

| Document | Topics Covered |
| :--- | :--- |
| [Architecture](./ARCHITECTURE.md) | Requirement extraction, claim extraction, check engine, verdict synthesis, remediation |
| [Stellar Integration](./STELLAR_INTEGRATION.md) | Soroban RPC queries, envelope XDR parsing, Horizon fallback, testnet artifacts |
| [API Reference](./API_REFERENCE.md) | `/v1/verify` endpoint, verification status, evidence retrieval, resubmission |

### User Interfaces

| Document | Topics Covered |
| :--- | :--- |
| [Telegram Bot](./TELEGRAM_BOT.md) | Commands, session state, inline verification, webhook vs polling |
| [Demo Script](./DEMO_SCRIPT.md) | End-to-end demo flow, deceptive worker scenario, correction loop |
| [User Guide](./USER_GUIDE.md) | Web dashboard usage, status interpretation, evidence explorer |

### Deployment & Configuration

| Document | Topics Covered |
| :--- | :--- |
| [Vercel Deployment](./VERCEL_DEPLOYMENT.md) | Environment setup, build configuration, serverless functions |
| [Cloudflare Deployment](./CLOUDFLARE_DEPLOYMENT.md) | Pages configuration, Workers, edge deployment |
| [Environment Variables](./ENVIRONMENT_VARIABLES.md) | All config options, Stellar network, Telegram, database, security |

### Development & Contributing

| Document | Topics Covered |
| :--- | :--- |
| [Getting Started](./GETTING_STARTED.md) | Local installation, first verification, common questions |
| [Contributing Guide](../CONTRIBUTING.md) | Branch strategy, commit conventions, PR process, Drips Wave |
| [Contributor Roadmap](./CONTRIBUTOR_ROADMAP.md) | Feature backlog, issue templates, complexity points |
| [Security Policy](../SECURITY.md) | Vulnerability disclosure, audit status, security architecture |

---

## 🎓 Learning Paths

### Path 1: Quick Start (15 minutes)
*Get VeraOS running and understand the basics*

1. ⚡ [Getting Started](./GETTING_STARTED.md) - Install and run first verification
2. 📺 [Demo Script](./DEMO_SCRIPT.md) - See deceptive worker detection in action
3. 🔍 [User Guide - Operators](./USER_GUIDE.md#for-platform-operators) - Understand workflow integration

---

### Path 2: Integration (1 hour)
*Integrate VeraOS API into your platform*

1. 📚 [API Reference](./API_REFERENCE.md) - Learn endpoints and schemas
2. ⚙️ [Environment Variables](./ENVIRONMENT_VARIABLES.md) - Configure for your environment
3. 🏗️ [Architecture](./ARCHITECTURE.md) - Understand verification pipeline
4. 🌐 [Stellar Integration](./STELLAR_INTEGRATION.md) - Learn evidence gathering
5. 🚀 [Vercel Deployment](./VERCEL_DEPLOYMENT.md) - Deploy to production

---

### Path 3: Deep Dive (3 hours)
*Master VeraOS internals and contribute*

1. 🏗️ [Architecture Overview](./ARCHITECTURE.md) - Complete system design
2. 🌐 [Stellar Integration](./STELLAR_INTEGRATION.md) - XDR parsing, RPC queries
3. 📱 [Telegram Bot Guide](./TELEGRAM_BOT.md) - Session management, webhook setup
4. 🛠️ [Contributing Guide](../CONTRIBUTING.md) - Development workflow
5. 🗺️ [Contributor Roadmap](./CONTRIBUTOR_ROADMAP.md) - Feature backlog and tasks

---

### Path 4: Audit & Compliance (1 hour)
*Understand cryptographic verification for audit purposes*

1. 🔍 [User Guide - Auditors](./USER_GUIDE.md#for-compliance--audit-teams) - Audit workflow
2. 🌐 [Stellar Integration](./STELLAR_INTEGRATION.md) - Onchain evidence verification
3. 🏗️ [Architecture](./ARCHITECTURE.md) - Evidence triangulation
4. 📚 [API Reference](./API_REFERENCE.md) - Evidence export endpoints
5. 🔒 [Security Policy](../SECURITY.md) - Security architecture

---

## 🔗 External Resources

### Stellar Ecosystem

- **[Stellar Documentation](https://developers.stellar.org/)** - Official Stellar developer docs
- **[Soroban Documentation](https://soroban.stellar.org/)** - Smart contract platform
- **[Stellar.Expert](https://stellar.expert/)** - Blockchain explorer
- **[@stellar/stellar-sdk](https://github.com/stellar/js-stellar-sdk)** - JavaScript SDK

### Related Technologies

- **[React 19](https://react.dev/)** - Frontend framework
- **[Vite](https://vite.dev/)** - Build tool
- **[Telegram Bot API](https://core.telegram.org/bots/api)** - Bot development
- **[Vercel](https://vercel.com/docs)** - Deployment platform

### Drips Wave Program

- **[Drips Network](https://www.drips.network/)** - Contributor rewards platform
- **[Stellar Wave Program](https://www.drips.network/wave/stellar)** - Approved repos and rules
- **[Wave Program FAQ](https://www.drips.network/wave/stellar/faq)** - Eligibility and payments

---

## 📝 Documentation Standards

All VeraOS documentation follows these principles:

**1. Plain Language**
- No jargon without explanation
- Write for mixed technical audiences
- Example-first, then theory

**2. Accuracy**
- Real transaction hashes from Stellar Testnet
- Actual code examples that run
- Up-to-date with latest release

**3. Actionable**
- Every guide has copy-paste examples
- Commands work as written
- No placeholders in critical paths

**4. Maintained**
- Updated with each release
- Broken links checked in CI
- Version compatibility noted

---

## 🐛 Documentation Issues

Found a typo, broken link, or outdated information?

1. **Quick Fix**: [Open an issue](https://github.com/Vera-Protocal/VeraOS/issues/new) with the page title and issue
2. **Contribute**: Submit a PR with the fix (documentation PRs qualify for Drips Wave points!)
3. **Telegram**: Ask in [@VeraOS_Layer_bot](https://t.me/VeraOS_Layer_bot)

---

## 📊 Documentation Coverage

| Topic | Coverage | Last Updated |
| :--- | :--- | :--- |
| Installation & Setup | ✅ Complete | v0.2.0 |
| API Reference | ✅ Complete | v0.2.0 |
| Stellar Integration | ✅ Complete | v0.1.0 |
| Telegram Bot | ✅ Complete | v0.1.0 |
| Deployment (Vercel) | ✅ Complete | v0.2.0 |
| Deployment (Cloudflare) | ✅ Complete | v0.1.0 |
| User Guides | ✅ Complete | v0.2.0 |
| Environment Variables | ✅ Complete | v0.2.0 |
| Smart Contract Verification | 🔄 Planned | v0.3.0 |
| Multi-Operation Transactions | 🔄 Planned | v0.3.0 |
| Enterprise Features | 🔄 Planned | v0.4.0 |

---

## 📮 Need Help?

- **GitHub Issues**: [Bug reports, feature requests](https://github.com/Vera-Protocal/VeraOS/issues)
- **Telegram**: [@VeraOS_Layer_bot](https://t.me/VeraOS_Layer_bot)
- **Security**: security@veraos.network
- **Maintainer**: [@k-deejah](https://t.me/kdeejah)

---

**Version**: v0.2.0  
**Last Updated**: December 2026  
**License**: MIT
