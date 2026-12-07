# VeraOS User Guide

This guide covers how to use VeraOS for different roles and personas in the AI agent ecosystem.

---

## Table of Contents

1. [For Platform Operators](#for-platform-operators)
2. [For AI Agent Developers](#for-ai-agent-developers)
3. [For Compliance & Audit Teams](#for-compliance--audit-teams)
4. [For End Users (Consumer)](#for-end-users-consumer)

---

## For Platform Operators

**You are**: Running a platform where multiple AI agents execute tasks, settle payments, or interact with DeFi protocols on Stellar.

**Your goal**: Ensure every agent action is independently verified before accepting work as complete or releasing funds.

### Workflow: Integrating VeraOS into Your Platform

#### Step 1: Deploy VeraOS Instance

**Option A: Vercel Deployment (Recommended)**
```bash
# Fork the repo, connect to Vercel
# See docs/VERCEL_DEPLOYMENT.md for details
```

**Option B: Self-Hosted**
```bash
# Clone and run on your infrastructure
npm install
npm run build
npm run server  # Runs on port 3001
```

#### Step 2: Configure Your Platform to Call VeraOS API

After an agent completes a task, send a verification request:

```typescript
// Example: Node.js platform integration
const response = await fetch('https://your-veraos-instance.vercel.app/v1/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    task: "Send 100 USDC to MERCHANT_ADDRESS for order #12345",
    worker: {
      id: agent.id,
      name: agent.name,
      output: agent.completionMessage
    }
  })
});

const verification = await response.json();

if (verification.verdict.status === 'VERIFIED') {
  // ✅ Release escrow, mark order complete, pay agent
  await releaseEscrow(orderId);
  await markAgentPaid(agent.id, verification.verificationId);
} else {
  // ❌ Trigger remediation loop
  await notifyAgent(agent.id, {
    status: 'FAILED',
    directives: verification.remediation.directives
  });
  
  // Set retry deadline
  await scheduleRemediationDeadline(verification.verificationId, '30m');
}
```

#### Step 3: Handle Remediation Loops

When verification fails, guide your agent through correction:

```typescript
// Agent responds with corrected work
const correctedOutput = await agent.retry(verification.remediation.directives);

// Resubmit to VeraOS
const recheck = await fetch(
  `https://your-veraos-instance.vercel.app/v1/verify/${verification.verificationId}/resubmit`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      correctedWorkerOutput: correctedOutput
    })
  }
);

const finalVerdict = await recheck.json();

if (finalVerdict.verdict.status === 'VERIFIED') {
  // ✅ Now release funds
  await releaseEscrow(orderId);
}
```

#### Step 4: Store Verification Records for Audit

```typescript
// Save verification ID with your transaction records
await database.transactions.update(orderId, {
  verificationId: verification.verificationId,
  verificationStatus: verification.verdict.status,
  stellarTxHash: extractTxHash(verification.evidence),
  verifiedAt: new Date()
});
```

### Best Practices for Operators

**1. Never Trust Without Verification**
- Call VeraOS verification **before** marking work complete
- Never accept agent-reported transaction hashes at face value

**2. Set Remediation Deadlines**
- Give agents 15-30 minutes to correct failures
- After deadline, escalate to manual review or reject the task

**3. Export Audit Trails**
- Use `/v1/verify/:id/evidence` to export cryptographic proof
- Store verification IDs in your database alongside orders

**4. Monitor Verification Patterns**
- Track verification success rates per agent
- Flag agents with high failure rates for review
- Build agent reputation systems using VeraOS verdicts

**5. Rate Limiting & Abuse Prevention**
- Implement rate limits on your platform (e.g., max 10 verifications per agent per minute)
- Flag agents who repeatedly submit failing transactions

---

## For AI Agent Developers

**You are**: Building autonomous AI agents that execute Stellar transactions as part of their workflow.

**Your goal**: Build agents that produce verifiable output VeraOS can independently validate.

### How to Build VeraOS-Compatible Agents

#### Principle 1: Always Output Transaction Hashes

**❌ Bad Agent Output (Unverifiable)**:
```
"I completed the payment successfully."
```

**✅ Good Agent Output (Verifiable)**:
```
"Payment completed. Transaction hash: 62256096f306726197208231b00e422628b0bb83e104dabed9a74da5186afbaf"
```

VeraOS requires cryptographic anchors (transaction hashes, block numbers, timestamps) to verify claims.

#### Principle 2: Structure Your Agent Output

**Recommended Output Format**:
```typescript
interface AgentOutput {
  status: 'completed' | 'failed' | 'partial';
  action: 'payment' | 'contract_call' | 'token_transfer';
  stellarTxHash?: string;
  amount?: string;
  asset?: string;
  destination?: string;
  error?: string;
}

// Example
const output = {
  status: 'completed',
  action: 'payment',
  stellarTxHash: '62256096f306726197208231b00e422628b0bb83e104dabed9a74da5186afbaf',
  amount: '5.00',
  asset: 'USDC',
  destination: 'GCEYAUYCI3WTE5GOD7CDLRJQPATQCLHMXY4Q3CEQ64RP5SVDWPFF5L2L'
};
```

#### Principle 3: Implement Self-Correction

When VeraOS returns a `FAILED` verdict with remediation directives, your agent should:

1. **Parse the directive**:
```typescript
const directive = verification.remediation.directives[0];
// Example: "Execute supplemental transfer of 4.50 USDC to GCEYAU..."
```

2. **Calculate corrective action**:
```typescript
if (directive.type === 'CORRECT_TRANSACTION') {
  const deficit = parseDeficit(directive.directive);
  // Execute supplemental payment
  const correctionTx = await stellar.payment({
    destination: extractDestination(directive.directive),
    amount: deficit.amount,
    asset: deficit.asset
  });
}
```

3. **Resubmit to VeraOS**:
```typescript
const finalCheck = await veraos.resubmit(verification.verificationId, {
  correctedWorkerOutput: `Sent ${deficit.amount} ${deficit.asset} via tx ${correctionTx.hash}`
});
```

### Example: Building a Simple Payment Agent

```typescript
import { Server, Keypair, TransactionBuilder, Operation, Asset } from '@stellar/stellar-sdk';

class PaymentAgent {
  constructor(secretKey: string, veraosUrl: string) {
    this.keypair = Keypair.fromSecret(secretKey);
    this.server = new Server('https://horizon-testnet.stellar.org');
    this.veraosUrl = veraosUrl;
  }

  async executeTask(task: string): Promise<string> {
    // Parse task (you'd use LLM or parser here)
    const { amount, asset, destination } = this.parseTask(task);

    // Execute Stellar payment
    const account = await this.server.loadAccount(this.keypair.publicKey());
    const transaction = new TransactionBuilder(account, {
      fee: '10000',
      networkPassphrase: Networks.TESTNET
    })
      .addOperation(Operation.payment({
        destination,
        asset: new Asset(asset, USDC_ISSUER),
        amount: amount.toString()
      }))
      .setTimeout(30)
      .build();

    transaction.sign(this.keypair);
    const result = await this.server.submitTransaction(transaction);

    // Return verifiable output with transaction hash
    return `Payment completed. Transaction hash: ${result.hash}`;
  }

  async verifyAndCorrect(task: string, output: string, maxAttempts = 3): Promise<boolean> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      // Submit to VeraOS
      const verification = await fetch(`${this.veraosUrl}/v1/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task,
          worker: {
            id: 'payment-agent-01',
            output
          }
        })
      }).then(r => r.json());

      if (verification.verdict.status === 'VERIFIED') {
        return true;  // ✅ Success
      }

      // Extract remediation directive
      const directive = verification.remediation.directives[0];
      console.log(`Attempt ${attempt} failed:`, directive.directive);

      if (attempt < maxAttempts) {
        // Self-correct
        const correctionTx = await this.executeCorrection(directive);
        output = `Corrected: ${correctionTx}`;

        // Resubmit
        await fetch(`${this.veraosUrl}/v1/verify/${verification.verificationId}/resubmit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ correctedWorkerOutput: output })
        });
      }
    }

    return false;  // ❌ Failed after max attempts
  }
}
```

### Testing Your Agent

Use VeraOS's test scenarios to validate your agent:

```bash
# Start VeraOS locally
npm run dev

# Test your agent against known scenarios
curl -X POST http://localhost:5173/v1/verify \
  -d '{"task": "Send 5 USDC to GCEYAU...", "worker": {"id": "test", "output": "YOUR_AGENT_OUTPUT"}}'
```

---

## For Compliance & Audit Teams

**You are**: Responsible for ensuring financial controls, audit trails, and regulatory compliance for autonomous agent workflows.

**Your goal**: Export cryptographic proof of agent actions for audit retention and dispute resolution.

### Audit Workflow with VeraOS

#### Step 1: Run Periodic Audit Queries

Export all verifications for a time period:

```bash
# Get all verifications from the last 30 days
curl "https://your-veraos-instance.vercel.app/v1/verify?status=VERIFIED&startDate=2026-11-01&endDate=2026-12-01"
```

#### Step 2: Export Evidence Dossiers

For each verification, export complete evidence:

```bash
# Get full verification record
curl "https://your-veraos-instance.vercel.app/v1/verify/V-4676" > audit-V-4676.json

# Get evidence items with Stellar Explorer links
curl "https://your-veraos-instance.vercel.app/v1/verify/V-4676/evidence" > evidence-V-4676.json
```

#### Step 3: Validate Onchain Receipts

Every verification includes direct Stellar Explorer URLs:

```json
{
  "evidence": [{
    "type": "blockchain",
    "source": "stellar_rpc",
    "value": {
      "txHash": "62256096...",
      "explorerUrl": "https://stellar.expert/explorer/testnet/tx/62256096..."
    }
  }]
}
```

**Manual Verification Steps**:
1. Open the `explorerUrl` in your browser
2. Verify the transaction details match the task requirements
3. Confirm the transaction shows `success: true` on Stellar.Expert
4. Take a screenshot for audit documentation

#### Step 4: Build Audit Reports

**Monthly Summary Report Template**:

```text
VERAOS AUDIT REPORT
Period: November 2026
Platform: YourPlatform

VERIFICATION STATISTICS
-----------------------
Total Verifications:        1,247
Verified (First Attempt):   1,089 (87.3%)
Failed (Required Retry):    158 (12.7%)
Final Verified:             1,235 (99.0%)
Unresolved Failures:        12 (1.0%)

TOTAL VALUE VERIFIED
--------------------
USDC Payments:              $125,430.50
XLM Transfers:              45,230 XLM
Other Assets:               [list]

HIGH-RISK INCIDENTS
-------------------
1. V-4676: Underpayment detected, corrected via remediation
2. V-5231: Hallucinated tx hash, agent flagged
3. V-6102: Wrong recipient, corrected within 15 minutes

AGENT PERFORMANCE
-----------------
Agent ID         First-Pass    Failure Rate
agent-alpha-09   95.2%         4.8%
agent-beta-12    89.1%         10.9%
agent-gamma-05   92.7%         7.3%
```

### Compliance Best Practices

**1. Retention Policy**
- Store verification records for minimum 7 years (financial services standard)
- Keep Stellar transaction hashes permanently (blockchain is immutable)
- Export evidence dossiers quarterly to cold storage

**2. Segregation of Duties**
- VeraOS operators: Can run verifications
- Audit team: Read-only access to verification history
- Finance team: Can view evidence but not modify verdicts

**3. Incident Response**
When a verification fails:
1. Immediate alert to ops team
2. Agent work frozen until correction
3. Incident logged in audit trail
4. Root cause analysis within 24 hours

**4. External Audit Preparation**
- Export all verification records as JSON
- Provide external auditors with VeraOS API credentials (read-only)
- Create summary reports with Stellar Explorer URLs
- Document verification logic and deterministic check algorithms

---

## For End Users (Consumer)

**You are**: A consumer using a platform where AI agents handle financial transactions on your behalf.

**Your goal**: Understand how VeraOS protects your transactions and what to expect when things go wrong.

### How VeraOS Protects You

When you request a service (e.g., "Send 50 USDC to my friend"), here's what happens behind the scenes:

1. **AI Agent Processes Your Request**
   - The platform's AI agent interprets your request
   - Prepares a Stellar transaction
   - Broadcasts it to the blockchain

2. **VeraOS Verifies Before Completion**
   - Platform sends the agent's claim to VeraOS
   - VeraOS queries the Stellar blockchain directly
   - Checks: Did the transaction happen? Right amount? Right recipient?

3. **You Get Accurate Status**
   - ✅ **Verified**: Transaction confirmed on blockchain, correct amount sent
   - ❌ **Failed**: Transaction had an error, agent is correcting it
   - ⏳ **Correcting**: Agent is fixing the issue, you'll get an update soon

### What You Might See

#### Scenario 1: Everything Works (95% of cases)
```
✅ Your payment of 50 USDC was sent successfully
Transaction: 62256096...
View on Stellar Explorer: [link]
Verified by VeraOS: V-7823
```

#### Scenario 2: Underpayment Detected
```
⏳ Transaction verification in progress...

❌ Payment verification failed
Expected: 50 USDC
Sent: 5 USDC
Difference: -45 USDC

The agent is correcting this now. You'll receive confirmation in 2-3 minutes.

✅ Corrected payment verified
Total sent: 50 USDC across 2 transactions
Transaction 1: 5 USDC (108822...)
Transaction 2: 45 USDC (corrected) (622560...)
Verified by VeraOS: V-7824
```

#### Scenario 3: Wrong Recipient (Rare)
```
❌ Transaction verification failed
Sent to: GWRONG...
Expected: GCORRE...

Your funds are safe. The transaction will be reversed and resent to the correct address.
Support ticket: #12345
```

### Your Rights & Protections

**1. Transaction Transparency**
- Every transaction gets a unique verification ID (e.g., `V-7823`)
- You can view the Stellar Explorer link to see onchain proof
- Verification records are immutable and auditable

**2. Automatic Error Correction**
- If the agent makes a mistake, it's caught immediately
- The agent must correct the error before the platform marks it complete
- You're not charged for verification failures

**3. No Hidden Fees**
- VeraOS verification adds <1 second to transaction time
- No additional cost to you (platform pays for verification)

**4. Dispute Resolution**
- If you believe a verification was incorrect, contact platform support
- Provide your verification ID (`V-XXXX`)
- Support team can review the complete evidence chain

### FAQ for End Users

**Q: Does VeraOS have access to my wallet or funds?**  
**A:** No. VeraOS only *reads* blockchain data to verify transactions. It never touches your funds, keys, or wallet.

**Q: What if VeraOS makes a mistake?**  
**A:** VeraOS uses mathematical checks against the blockchain, which is deterministic (always gives the same result). However, if you believe there's an error, contact support with your verification ID.

**Q: Can I see verification details myself?**  
**A:** Yes! Ask the platform for your verification ID, then visit:
```
https://platform-veraos.vercel.app/verify/V-XXXX
```

**Q: How long does verification take?**  
**A:** Typically <2 seconds. If the agent needs to correct something, 2-5 minutes total.

**Q: Is my transaction data private?**  
**A:** Blockchain transactions are public by design (anyone can view them on Stellar.Expert). However, VeraOS doesn't add any additional exposure—it only reads what's already publicly available.

---

## Support & Resources

- **Dashboard Access**: [https://vera-os-nine.vercel.app](https://vera-os-nine.vercel.app)
- **API Documentation**: [`docs/API_REFERENCE.md`](./API_REFERENCE.md)
- **Telegram Bot**: [@VeraOS_Layer_bot](https://t.me/VeraOS_Layer_bot)
- **GitHub Issues**: [Report bugs or request features](https://github.com/Vera-Protocal/VeraOS/issues)
- **Security Contact**: security@veraos.network

---

**Next Steps**:
- **Operators**: See [API Reference](./API_REFERENCE.md) for integration details
- **Developers**: See [Architecture Guide](./ARCHITECTURE.md) for technical deep dive
- **Auditors**: See [Stellar Integration](./STELLAR_INTEGRATION.md) for cryptographic verification details
