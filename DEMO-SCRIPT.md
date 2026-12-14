# Demo video script — AgentBounty Escrow (~2 min)

Record terminal + browser side by side. Voiceover or captions in English.

1. **0:00 Hook (README top):** "AI agents do paid micro-work, but sponsors
   either pay up front and hope, or pay after and the agent hopes.
   AgentBounty Escrow fixes that on Stellar."
2. **0:15 Tests:** `npm test` → 5/5 pass. "Escrow logic is unit-tested."
3. **0:25 Demo run:** `npm run demo` — narrate each printed step:
   friendbot funds sponsor/agent/arbiter → escrow funded 25 XLM → master key
   disabled, 2-of-3 multisig locked → agent anchors proof-of-work hash →
   sponsor+agent release 25 XLM → escrow merged, reserve reclaimed →
   reputation registry updated. Then refund path: 10 XLM escrow, deadline,
   sponsor+arbiter refund.
4. **1:20 Explorer proof:** open release tx on stellar.expert testnet, show
   2 signatures + amount. Open EVIDENCE.md.
5. **1:40 UI:** `npm run ui`, open localhost:8787, look up agent account live
   from Horizon.
6. **1:55 Close:** "No smart contract to audit — the account itself is the
   escrow. Fees are fractions of a cent, settlement ~5 seconds. Roadmap:
   Soroban deadlines, USDC bounties, agent identity."

Recording on VM: `npm run demo` output can be captured with `script` or
asciinema if available; screen video needs a desktop recorder (OBS on PC2)
or terminal-only cast uploaded as-is if DoraHacks accepts link.
