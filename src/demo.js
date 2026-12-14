// End-to-end demo on Stellar testnet:
//   Bounty #1 (happy path): fund escrow -> agent submits proof -> release -> reputation +1
//   Bounty #2 (refund path): fund escrow -> deadline passes with no proof -> refund
// Prints every tx hash and writes EVIDENCE.md.
import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import * as StellarSdk from "@stellar/stellar-sdk";
import {
  accountExists,
  createBounty,
  fundWithFriendbot,
  payout,
  readRegistryCount,
  recordCompletion,
  submitProof,
  xlmBalance,
} from "./escrow.js";

const KEYS_FILE = new URL("../.keys.testnet.json", import.meta.url).pathname;

function loadOrCreateKeys() {
  if (existsSync(KEYS_FILE)) {
    const raw = JSON.parse(readFileSync(KEYS_FILE, "utf8"));
    return Object.fromEntries(
      Object.entries(raw).map(([name, secret]) => [name, StellarSdk.Keypair.fromSecret(secret)]),
    );
  }
  const keys = {
    sponsor: StellarSdk.Keypair.random(),
    agent: StellarSdk.Keypair.random(),
    arbiter: StellarSdk.Keypair.random(), // platform operator / dispute arbiter
    registry: StellarSdk.Keypair.random(),
  };
  writeFileSync(
    KEYS_FILE,
    JSON.stringify(Object.fromEntries(Object.entries(keys).map(([n, k]) => [n, k.secret()])), null, 2),
    { mode: 0o600 },
  );
  chmodSync(KEYS_FILE, 0o600);
  return keys;
}

const explorer = (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`;
const evidence = [];
function log(step, hash) {
  console.log(`${step}\n  tx: ${hash}\n  ${explorer(hash)}`);
  evidence.push({ step, hash });
}

async function main() {
  const keys = loadOrCreateKeys();
  for (const [name, kp] of Object.entries(keys)) {
    console.log(`${name}: ${kp.publicKey()}`);
    if (!(await accountExists(kp.publicKey()))) {
      await fundWithFriendbot(kp.publicKey());
      console.log(`  funded by friendbot`);
    }
  }
  // Registry account is operated by the arbiter key (platform operator).
  console.log(`\nAgent balance before: ${await xlmBalance(keys.agent.publicKey())} XLM`);
  console.log(`Agent reputation before: ${await readRegistryCount(keys.registry.publicKey(), keys.agent.publicKey())} completed\n`);

  // ---- Bounty #1: happy path, 25 XLM ----
  console.log("== Bounty #1: 'Summarize 50 support tickets' — 25 XLM ==");
  const b1 = await createBounty({
    ...keys,
    amountXlm: "25",
    bountyId: "b1-tickets",
    deadlineUnix: Math.floor(Date.now() / 1000) + 3600,
  });
  console.log(`escrow account: ${b1.escrowKeypair.publicKey()}`);
  log("1. Sponsor funds escrow", b1.fundTx);
  log("2. Escrow locked as 2-of-3 multisig (master key disabled)", b1.lockTx);

  const proofTx = await submitProof({
    agent: keys.agent,
    bountyId: "b1-tickets",
    proof: "https://example.com/agent-work/b1-tickets/report.json",
  });
  log("3. Agent anchors proof-of-work hash on-chain", proofTx);

  const rel = await payout({
    escrowPublicKey: b1.escrowKeypair.publicKey(),
    keys,
    amountXlm: "25",
    path: "release",
    bountyId: "b1-tickets",
  });
  log("4. Release 25 XLM to agent (sponsor + agent signatures)", rel.payTx);
  log("5. Escrow account merged away, reserve reclaimed", rel.mergeTx);

  const regTx = await recordCompletion({
    registry: keys.registry,
    operator: keys.registry,
    agentPublicKey: keys.agent.publicKey(),
  });
  log("6. Reputation registry updated", regTx);

  // ---- Bounty #2: refund path, 10 XLM ----
  console.log("\n== Bounty #2: 'Label 200 images' — 10 XLM, agent never delivers ==");
  const b2 = await createBounty({
    ...keys,
    amountXlm: "10",
    bountyId: "b2-images",
    deadlineUnix: Math.floor(Date.now() / 1000) + 60,
  });
  console.log(`escrow account: ${b2.escrowKeypair.publicKey()}`);
  log("7. Sponsor funds escrow", b2.fundTx);
  log("8. Escrow locked as 2-of-3 multisig", b2.lockTx);

  const ref = await payout({
    escrowPublicKey: b2.escrowKeypair.publicKey(),
    keys,
    amountXlm: "10",
    path: "refund",
    bountyId: "b2-images",
  });
  log("9. Refund 10 XLM to sponsor after deadline (sponsor + arbiter)", ref.payTx);
  log("10. Escrow account merged away, reserve reclaimed", ref.mergeTx);

  console.log(`\nAgent balance after: ${await xlmBalance(keys.agent.publicKey())} XLM`);
  console.log(`Agent reputation after: ${await readRegistryCount(keys.registry.publicKey(), keys.agent.publicKey())} completed`);

  const md = [
    "# Evidence — Stellar testnet run",
    "",
    `Run at ${new Date().toISOString()} via \`npm run demo\`.`,
    "",
    "| Party | Account |",
    "|---|---|",
    ...Object.entries(keys).map(([n, k]) => `| ${n} | \`${k.publicKey()}\` |`),
    `| escrow b1 | \`${b1.escrowKeypair.publicKey()}\` (merged) |`,
    `| escrow b2 | \`${b2.escrowKeypair.publicKey()}\` (merged) |`,
    "",
    "| Step | Transaction |",
    "|---|---|",
    ...evidence.map((e) => `| ${e.step} | [${e.hash.slice(0, 12)}…](${explorer(e.hash)}) |`),
    "",
  ].join("\n");
  writeFileSync(new URL("../EVIDENCE.md", import.meta.url).pathname, md);
  console.log("\nWrote EVIDENCE.md");
}

main().catch((err) => {
  console.error("DEMO FAILED:", err?.response?.data?.extras?.result_codes ?? err);
  process.exit(1);
});
