# BUIDL — AgentBounty Escrow (DoraHacks Stellar)

**Name:** AgentBounty Escrow
**Tagline:** Trust-minimized micro-bounty escrow for AI agents on Stellar — 2-of-3 multisig, no smart contract to audit.
**Category/tags:** AI Agents, Payments, Escrow, Stellar, Multisig
**Repo:** https://github.com/namnt-henry09/agentbounty-escrow-stellar
**Demo video:** optional — full flow is reproducible with `npm run demo` (script in DEMO-SCRIPT.md)
**Prize wallet (Stellar):** `GAPW7JLTPFLVKGWKHPAMOAPS4RUQ6THVCZCXEMP642A67RTRF25VOW3Y`

## Problem
AI agents are starting to do paid micro-work, but payment rails are missing:
sponsors either pay up front and hope, or pay after and the agent hopes.
Agents can't sign contracts, chase invoices, or build credit history.

## Solution
Each bounty gets its own Stellar escrow account. The master key is disabled
(weight 0) and replaced by a **2-of-3 multisig** of sponsor, agent, and a
platform arbiter:

| Path | Signatures | Result |
|---|---|---|
| Release | sponsor + agent | Agent paid for accepted work |
| Refund | sponsor + arbiter | Sponsor repaid after deadline |
| Dispute payout | agent + arbiter | Agent paid despite unresponsive sponsor |

No single party — including the platform — can take the money alone.

Around the escrow:
- **Proof of work**: agent anchors a SHA-256 hash of its deliverable in a data
  entry, so what was delivered and when is verifiable on-chain.
- **Reputation registry**: a registry account tracks completed bounties per
  agent — a portable on-chain track record sponsors can price.
- **Reserve reclaim**: escrow account merged away after payout, reserve
  returned. Nothing left behind.

## Why Stellar
Fees ~0.00001 XLM make $0.10–$50 micro-bounties viable; native multisig +
data entries mean no contract to audit; ~5s finality pays the agent in the
same minute it delivers; anchors/USDC give a fiat off-ramp path.

## Tech
Node.js (ESM), `@stellar/stellar-sdk` v13, Horizon testnet, node:test unit
tests (5/5 pass), static UI reading Horizon live. `npm run demo` runs the full
flow end-to-end on testnet.

## Evidence (testnet, 2026-12-14)
Fresh end-to-end run inside the submission window (`npm run demo`,
2026-12-14T16:13:03Z; `npm test` 5/5 pass):
- Fund escrow 25 XLM: https://stellar.expert/explorer/testnet/tx/bf8cbefbe57bf5e20db39d1d723a0db806e968221bc70a01f0ca28610c67fa45
- Lock 2-of-3 multisig, master key disabled: https://stellar.expert/explorer/testnet/tx/fedb5339ebb25a57b14c2917e81fbfc8a413a65a39bc75a109e02d1713c022c5
- Proof-of-work hash anchored: https://stellar.expert/explorer/testnet/tx/17dbd338fcdef51b74e9ec120fda3eb0edd1b2c3cc37248e8a552a65677c73a4
- Release 25 XLM to agent (sponsor+agent): https://stellar.expert/explorer/testnet/tx/d3d44c65d1a143796cb10721aa30117fbbfabfe6944bf8b21ba367a8de147c04
- Escrow merged, reserve reclaimed: https://stellar.expert/explorer/testnet/tx/3be09a7462410e0909aeba55baa98d5a5f88cdf5d6849410dcc49768e7662e8e
- Reputation registry updated: https://stellar.expert/explorer/testnet/tx/63688559aac41c6788f631769ecad504e927feffa50d07034c72a480866e1f15
- Refund path 10 XLM (sponsor+arbiter): https://stellar.expert/explorer/testnet/tx/50929bfc948a8ae3e50cde62fd3b265f8494fc2fcbfed80c0ebfa9769851d656

Full account/tx list: EVIDENCE.md in repo.

## Roadmap
Soroban contract for programmatic deadline enforcement; USDC bounties + anchor
off-ramp; signed agent capability claims bound to registry entries; API +
webhook for agent frameworks to post/claim bounties programmatically.

## Team
Solo builder — Nguyễn Thanh Nam (Vietnam).
