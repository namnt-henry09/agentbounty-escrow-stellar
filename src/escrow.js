// AgentBounty Escrow — core logic.
//
// Model: each bounty gets its own escrow account on Stellar. The escrow
// account's master key is disabled (weight 0) and replaced by a 2-of-3
// multisig of {sponsor, agent, arbiter}. Money can only move when two of
// the three agree:
//   - release: sponsor + agent  (work accepted, agent gets paid)
//   - refund:  sponsor + arbiter (deadline passed / dispute, sponsor repaid)
//   - dispute payout to agent: agent + arbiter
// No single party — including the platform — can take the funds alone.
//
// Proof of work is anchored on-chain as a SHA-256 hash in a data entry on
// the agent's account. A registry account keeps per-agent completion
// counts as reputation.
import { createHash } from "node:crypto";
import * as StellarSdk from "@stellar/stellar-sdk";

export const HORIZON_URL = "https://horizon-testnet.stellar.org";
export const NETWORK_PASSPHRASE = StellarSdk.Networks.TESTNET;
export const server = new StellarSdk.Horizon.Server(HORIZON_URL);

const FEE = "1000"; // stroops; generous for testnet

// ---------- pure helpers (unit-tested, no network) ----------

export function proofHash(proof) {
  return createHash("sha256").update(String(proof)).digest("hex"); // 64 chars, fits a data-entry value
}

/** XLM the sponsor must put into a fresh escrow account: bounty + reserves. */
export function escrowFundingAmount(bountyXlm) {
  // Min balance = (2 + entries) * 0.5 XLM. Entries: 3 extra signers + 1 data
  // entry = 4, so 3.0 XLM stays locked until the account is merged away.
  // Add 0.5 headroom for fees.
  return (Number(bountyXlm) + 3.5).toFixed(7);
}

/** Signer/threshold config that turns an account into a 2-of-3 escrow. */
export function escrowSignerConfig({ sponsor, agent, arbiter }) {
  return {
    masterWeight: 0,
    lowThreshold: 2,
    medThreshold: 2,
    highThreshold: 2,
    signers: [sponsor, agent, arbiter].map((publicKey) => ({ publicKey, weight: 1 })),
  };
}

export const BountyState = Object.freeze({
  FUNDED: "FUNDED",
  PROOF_SUBMITTED: "PROOF_SUBMITTED",
  RELEASED: "RELEASED",
  REFUNDED: "REFUNDED",
});

const TRANSITIONS = {
  FUNDED: ["PROOF_SUBMITTED", "REFUNDED"],
  PROOF_SUBMITTED: ["RELEASED", "REFUNDED"],
  RELEASED: [],
  REFUNDED: [],
};

export function assertTransition(from, to) {
  if (!TRANSITIONS[from]?.includes(to)) {
    throw new Error(`Invalid bounty state transition: ${from} -> ${to}`);
  }
  return to;
}

/** Which two signatures a payout path needs. */
export function payoutSigners(path) {
  switch (path) {
    case "release":
      return ["sponsor", "agent"];
    case "refund":
      return ["sponsor", "arbiter"];
    case "dispute-payout":
      return ["agent", "arbiter"];
    default:
      throw new Error(`Unknown payout path: ${path}`);
  }
}

// ---------- Stellar operations ----------

async function submit(tx) {
  const res = await server.submitTransaction(tx);
  return res.hash;
}

async function buildTx(sourcePublicKey, ops, memo) {
  const account = await server.loadAccount(sourcePublicKey);
  const builder = new StellarSdk.TransactionBuilder(account, {
    fee: FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  });
  for (const op of ops) builder.addOperation(op);
  if (memo) builder.addMemo(StellarSdk.Memo.text(memo.slice(0, 28)));
  return builder.setTimeout(120).build();
}

export async function fundWithFriendbot(publicKey) {
  const res = await fetch(`https://friendbot.stellar.org/?addr=${encodeURIComponent(publicKey)}`);
  if (!res.ok) throw new Error(`friendbot failed for ${publicKey}: HTTP ${res.status}`);
  return res.json();
}

export async function accountExists(publicKey) {
  try {
    await server.loadAccount(publicKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Create + fund a bounty escrow. Returns { escrowKeypair, fundTx, lockTx }.
 * After lockTx the escrow master key is dead; only 2-of-3 can move funds.
 */
export async function createBounty({ sponsor, agent, arbiter, amountXlm, bountyId, deadlineUnix }) {
  const escrow = StellarSdk.Keypair.random();

  const fundTx = await buildTx(
    sponsor.publicKey(),
    [
      StellarSdk.Operation.createAccount({
        destination: escrow.publicKey(),
        startingBalance: escrowFundingAmount(amountXlm),
      }),
    ],
    `bounty:${bountyId}`,
  );
  fundTx.sign(sponsor);
  const fundHash = await submit(fundTx);

  const cfg = escrowSignerConfig({
    sponsor: sponsor.publicKey(),
    agent: agent.publicKey(),
    arbiter: arbiter.publicKey(),
  });
  const meta = `${bountyId}|${amountXlm}|${deadlineUnix}`.slice(0, 64);
  const lockTx = await buildTx(escrow.publicKey(), [
    StellarSdk.Operation.manageData({ name: "bounty", value: meta }),
    ...cfg.signers.map((s) =>
      StellarSdk.Operation.setOptions({ signer: { ed25519PublicKey: s.publicKey, weight: s.weight } }),
    ),
    StellarSdk.Operation.setOptions({
      masterWeight: cfg.masterWeight,
      lowThreshold: cfg.lowThreshold,
      medThreshold: cfg.medThreshold,
      highThreshold: cfg.highThreshold,
    }),
  ]);
  lockTx.sign(escrow);
  const lockHash = await submit(lockTx);

  return { escrowKeypair: escrow, fundTx: fundHash, lockTx: lockHash };
}

/** Anchor proof-of-work hash on the agent's account. Returns tx hash. */
export async function submitProof({ agent, bountyId, proof }) {
  const tx = await buildTx(
    agent.publicKey(),
    [StellarSdk.Operation.manageData({ name: `proof:${bountyId}`.slice(0, 64), value: proofHash(proof) })],
    `proof:${bountyId}`,
  );
  tx.sign(agent);
  return submit(tx);
}

/**
 * Pay the bounty out of escrow and merge the escrow account away
 * (reclaiming the locked reserve to the sponsor).
 * path: "release" (to agent) | "refund" (to sponsor) | "dispute-payout" (to agent)
 */
export async function payout({ escrowPublicKey, keys, amountXlm, path, bountyId }) {
  const [a, b] = payoutSigners(path);
  const destination = path === "refund" ? keys.sponsor.publicKey() : keys.agent.publicKey();

  const payTx = await buildTx(
    escrowPublicKey,
    [StellarSdk.Operation.payment({ destination, asset: StellarSdk.Asset.native(), amount: String(amountXlm) })],
    `${path}:${bountyId}`,
  );
  payTx.sign(keys[a], keys[b]);
  const payHash = await submit(payTx);

  // accountMerge refuses accounts with subentries, so first delete the data
  // entry and the extra signers. Keep signer `a`, bumped to weight 2 so it
  // alone meets the threshold for the final merge. This cleanup only runs
  // after the bounty itself has been paid out; what remains is the reserve.
  const others = ["sponsor", "agent", "arbiter"].filter((n) => n !== a);
  const cleanupTx = await buildTx(escrowPublicKey, [
    StellarSdk.Operation.manageData({ name: "bounty", value: null }),
    ...others.map((n) =>
      StellarSdk.Operation.setOptions({ signer: { ed25519PublicKey: keys[n].publicKey(), weight: 0 } }),
    ),
    StellarSdk.Operation.setOptions({ signer: { ed25519PublicKey: keys[a].publicKey(), weight: 2 } }),
  ]);
  cleanupTx.sign(keys[a], keys[b]);
  const cleanupHash = await submit(cleanupTx);

  const mergeTx = await buildTx(escrowPublicKey, [
    StellarSdk.Operation.accountMerge({ destination: keys.sponsor.publicKey() }),
  ]);
  mergeTx.sign(keys[a]);
  const mergeHash = await submit(mergeTx);

  return { payTx: payHash, cleanupTx: cleanupHash, mergeTx: mergeHash };
}

/** Registry: bump an agent's completed-bounty count (operator-signed). */
export async function recordCompletion({ registry, operator, agentPublicKey }) {
  const key = `agent:${agentPublicKey.slice(0, 12)}`;
  const current = await readRegistryCount(registry.publicKey(), agentPublicKey);
  const tx = await buildTx(registry.publicKey(), [
    StellarSdk.Operation.manageData({ name: key, value: `done:${current + 1}` }),
  ]);
  tx.sign(operator);
  return submit(tx);
}

export async function readRegistryCount(registryPublicKey, agentPublicKey) {
  const key = `agent:${agentPublicKey.slice(0, 12)}`;
  try {
    const account = await server.loadAccount(registryPublicKey);
    const raw = account.data_attr?.[key];
    if (!raw) return 0;
    const text = Buffer.from(raw, "base64").toString("utf8");
    const n = Number(text.replace("done:", ""));
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

export async function xlmBalance(publicKey) {
  const account = await server.loadAccount(publicKey);
  const native = account.balances.find((b) => b.asset_type === "native");
  return native ? native.balance : "0";
}
