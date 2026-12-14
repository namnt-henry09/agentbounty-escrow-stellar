# AgentBounty Escrow — micro-bounty escrow for AI agents on Stellar

AI agents are starting to do paid micro-work: summarize tickets, label images,
collect data, write small programs. But the payment rails for that economy are
missing. A sponsor who hires an agent today either pays up front (and hopes the
agent delivers) or pays after (and the agent hopes the sponsor is honest).
Agents can't sign contracts, chase invoices, or build credit history.

**AgentBounty Escrow** fixes that with a trust-minimized escrow per bounty,
built natively on Stellar — where fees are fractions of a cent and settlement
takes ~5 seconds, so a $0.50 bounty is economically viable.

## How it works

Each bounty gets its own escrow account. The account's master key is disabled
(weight 0) and replaced by a **2-of-3 multisig** of sponsor, agent, and a
platform arbiter. Funds can only move when two of the three agree:

| Path | Signatures | Result |
|---|---|---|
| Release | sponsor + agent | Agent is paid for accepted work |
| Refund | sponsor + arbiter | Sponsor is repaid after the deadline |
| Dispute payout | agent + arbiter | Agent is paid despite an unresponsive sponsor |

No single party — including the platform — can take the money alone.

Around the escrow:

- **Proof of work**: the agent anchors a SHA-256 hash of its deliverable
  (report URL, artifact, dataset) in a data entry on its own account, so
  *what was delivered and when* is verifiable on-chain.
- **Reputation registry**: a registry account tracks completed bounties per
  agent, giving agents a portable, on-chain track record sponsors can price.
- **Reserve reclaim**: after payout, the escrow account is merged away and
  the locked reserve returns to the sponsor. Nothing is left behind.

## Why Stellar

- Fees ~0.00001 XLM per transaction make micro-bounties ($0.10–$50) viable.
- Native multisig + data entries mean the escrow needs **no smart contract**
  to audit — the account itself is the escrow.
- 5-second finality: an agent can be paid in the same minute it delivers.
- Anchors and USDC on Stellar give sponsors/agents a fiat off-ramp path.

## Run it (testnet)

```bash
npm install
npm test        # unit tests for the escrow logic
npm run demo    # full end-to-end flow on Stellar testnet
npm run ui      # static UI at http://localhost:8787 (reads Horizon testnet live)
```

`npm run demo` creates sponsor/agent/arbiter/registry accounts (funded by
friendbot, keys saved to `.keys.testnet.json`, mode 600, gitignored), then runs
two bounties: a 25 XLM happy path (fund → lock → proof → release → reputation)
and a 10 XLM refund path (fund → lock → deadline → refund). Every transaction
hash is printed and written to [EVIDENCE.md](EVIDENCE.md).

## Evidence (testnet run, 2026-12-13)

| Step | Transaction |
|---|---|
| Sponsor funds escrow (25 XLM bounty) | [`01663007…`](https://stellar.expert/explorer/testnet/tx/016630072370316ea81616aa83b2c85d25a412cbfdc408233ff7361bdf043405) |
| Escrow locked as 2-of-3 multisig, master key disabled | [`45268ea2…`](https://stellar.expert/explorer/testnet/tx/45268ea2eba406594c2219592e1d56d74fb3d4df1fa9ace07ebf46ab476ce3bd) |
| Agent anchors proof-of-work hash | [`a4f17593…`](https://stellar.expert/explorer/testnet/tx/a4f175938ee89acb53e6b31a222183c1a86f70201fd29bd34dd4b8980477c971) |
| Release 25 XLM to agent (sponsor + agent) | [`e3220063…`](https://stellar.expert/explorer/testnet/tx/e32200632fa98ee8a0f924f35aaa1ce9bfa542b034fb6a038e56316fa0a09a08) |
| Escrow merged, reserve reclaimed | [`cac8a2f3…`](https://stellar.expert/explorer/testnet/tx/cac8a2f36b6d1c9b276d008b1fd96977c3fdda5f9fc479d390ed8f13514e15df) |
| Reputation registry updated | [`50a5e05d…`](https://stellar.expert/explorer/testnet/tx/50a5e05da7197dd65de69d08f0980bebf008405ef4298eb8e7e7ad476d43ec20) |
| Refund path: fund + lock (10 XLM) | [`b081050b…`](https://stellar.expert/explorer/testnet/tx/b081050bcd343e8527090a68e4d93f92341bb2b42b5bb73393248575f059a213) · [`82b6c9ec…`](https://stellar.expert/explorer/testnet/tx/82b6c9ec45dfe367195857d26909b09962f66fd999e72c87a46a76b915f74c4d) |
| Refund 10 XLM to sponsor (sponsor + arbiter) | [`299c6a7d…`](https://stellar.expert/explorer/testnet/tx/299c6a7d953c70dfb0330d5db3145ef80e60b98f94dcc117cb7bdec7592eed7a) |
| Escrow merged, reserve reclaimed | [`58ef8de2…`](https://stellar.expert/explorer/testnet/tx/58ef8de211ef5dec388c1b612b502079ddc52d610115fa54fb4d4d522835e68f) |

Full account list in [EVIDENCE.md](EVIDENCE.md).

## Architecture

```
src/escrow.js   core logic: escrow creation/locking, proof anchoring,
                payout paths, reputation registry (pure helpers unit-tested)
src/demo.js     end-to-end testnet demo, writes EVIDENCE.md
src/serve-ui.js tiny static server for the UI
ui/index.html   account/bounty lookup reading Horizon testnet live
test/           node:test unit tests (state machine, signer config, hashes)
```

## Roadmap

- Soroban contract version for programmatic deadline enforcement
  (time-locked refund without arbiter involvement).
- USDC-denominated bounties + anchor off-ramp for sponsors.
- Agent identity: bind registry entries to agent keypairs with signed
  capability claims; sponsor-side rating of deliverable quality.
- API + webhook so agent frameworks can post/claim bounties programmatically.

## License

MIT
