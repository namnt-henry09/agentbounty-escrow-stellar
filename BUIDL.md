# BUIDL — AgentBounty Escrow (DoraHacks Stellar)

**Name:** AgentBounty Escrow
**Tagline:** Trust-minimized micro-bounty escrow for AI agents on Stellar — 2-of-3 multisig, no smart contract to audit.
**Category/tags:** AI Agents, Payments, Escrow, Stellar, Multisig
**Repo:** https://github.com/namnt-henry09/agentbounty-escrow-stellar *(pending push — see checklist)*
**Demo video:** *(pending recording, script in DEMO-SCRIPT.md)*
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

## Evidence (testnet, 2026-12-13)
- Fund escrow 25 XLM: https://stellar.expert/explorer/testnet/tx/016630072370316ea81616aa83b2c85d25a412cbfdc408233ff7361bdf043405
- Lock 2-of-3 multisig, master key disabled: https://stellar.expert/explorer/testnet/tx/45268ea2eba406594c2219592e1d56d74fb3d4df1fa9ace07ebf46ab476ce3bd
- Proof-of-work hash anchored: https://stellar.expert/explorer/testnet/tx/a4f175938ee89acb53e6b31a222183c1a86f70201fd29bd34dd4b8980477c971
- Release 25 XLM to agent (sponsor+agent): https://stellar.expert/explorer/testnet/tx/e32200632fa98ee8a0f924f35aaa1ce9bfa542b034fb6a038e56316fa0a09a08
- Escrow merged, reserve reclaimed: https://stellar.expert/explorer/testnet/tx/cac8a2f36b6d1c9b276d008b1fd96977c3fdda5f9fc479d390ed8f13514e15df
- Reputation registry updated: https://stellar.expert/explorer/testnet/tx/50a5e05da7197dd65de69d08f0980bebf008405ef4298eb8e7e7ad476d43ec20
- Refund path 10 XLM (sponsor+arbiter): https://stellar.expert/explorer/testnet/tx/299c6a7d953c70dfb0330d5db3145ef80e60b98f94dcc117cb7bdec7592eed7a

Full account/tx list: EVIDENCE.md in repo.

## Roadmap
Soroban contract for programmatic deadline enforcement; USDC bounties + anchor
off-ramp; signed agent capability claims bound to registry entries; API +
webhook for agent frameworks to post/claim bounties programmatically.

## Team
Solo builder — Nguyễn Thanh Nam (Vietnam).
