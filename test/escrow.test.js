import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assertTransition,
  escrowFundingAmount,
  escrowSignerConfig,
  payoutSigners,
  proofHash,
} from "../src/escrow.js";

test("proofHash is a stable 64-char sha256 hex (fits a data-entry value)", () => {
  const h = proofHash("https://example.com/work/report.json");
  assert.equal(h.length, 64);
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(h, proofHash("https://example.com/work/report.json"));
  assert.notEqual(h, proofHash("https://example.com/work/other.json"));
});

test("escrow funding covers bounty + locked reserve + fee headroom", () => {
  assert.equal(escrowFundingAmount("25"), "28.5000000");
  assert.equal(escrowFundingAmount(0.5), "4.0000000");
});

test("escrow signer config is 2-of-3 with master key disabled", () => {
  const cfg = escrowSignerConfig({ sponsor: "GS", agent: "GA", arbiter: "GR" });
  assert.equal(cfg.masterWeight, 0);
  assert.equal(cfg.lowThreshold, 2);
  assert.equal(cfg.medThreshold, 2);
  assert.equal(cfg.highThreshold, 2);
  assert.deepEqual(
    cfg.signers.map((s) => [s.publicKey, s.weight]),
    [
      ["GS", 1],
      ["GA", 1],
      ["GR", 1],
    ],
  );
});

test("bounty state machine allows only legal transitions", () => {
  assert.equal(assertTransition("FUNDED", "PROOF_SUBMITTED"), "PROOF_SUBMITTED");
  assert.equal(assertTransition("PROOF_SUBMITTED", "RELEASED"), "RELEASED");
  assert.equal(assertTransition("FUNDED", "REFUNDED"), "REFUNDED");
  assert.throws(() => assertTransition("FUNDED", "RELEASED"), /Invalid/);
  assert.throws(() => assertTransition("RELEASED", "REFUNDED"), /Invalid/);
  assert.throws(() => assertTransition("REFUNDED", "PROOF_SUBMITTED"), /Invalid/);
});

test("every payout path needs exactly two distinct parties", () => {
  for (const path of ["release", "refund", "dispute-payout"]) {
    const signers = payoutSigners(path);
    assert.equal(signers.length, 2);
    assert.notEqual(signers[0], signers[1]);
  }
  assert.deepEqual(payoutSigners("release"), ["sponsor", "agent"]);
  assert.deepEqual(payoutSigners("refund"), ["sponsor", "arbiter"]);
  assert.throws(() => payoutSigners("steal"), /Unknown/);
});
