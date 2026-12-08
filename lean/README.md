# Lean 4 Formal Verification of BLINCS-128 (`PID = 0x63`)

Self-contained Lean 4 (`v4.36.0`) formalization of the core structural,
combinatorial, standard-model reduction, and exact-rational concrete security
ledger proofs in `BLINCS_SECURITY_REDUCTION.pdf`.

Zero external dependencies, zero `sorry`, zero `native_decide`, zero custom
axioms (`#print axioms` verified in `Blincs128/AxiomAudit.lean`).

## Modules

- **`Blincs128/Params.lean`** — Exact `0x63` constants (`HT [7,8,16]`, FORS `16×2^{10}`, `gf = 8`, `σ = 72`, `24 B` `pk_seed`, `32 B` `vk = K_V`), `sigBytes = 6,520`,
  all 13 structured counter-tweak domains (`0x1`–`0xD`) + raw `H_SALT`/`H_MSG`,
  `< 2^58` counter bounds, pairwise domain disjointness, and within-domain
  injectivity (Construction 1 / Proposition 2).
- **`Blincs128/WotsC.lean`** — Constant-sum Winternitz (`WOTS+C`) antichain
  theorem (`wotsC_antichain`), forgery inversion corollary
  (`wotsC_requires_inversion`), and exact kernel-checked slice cardinality
  `|S_{64,4,72}| = 410,356,077,965,267,834,847,013,187,094,862,224`
  (`2^118 < card < 2^119`).
- **`Blincs128/TraceClassification.lean`** — Deterministic forgery trace
  classification across the 3-layer hypertree and FORS forest (Lemma 1, §3.1):
  `merkle_same_root_imp_eq_or_coll`, `wots_layer_cut`, `fors_forest_cut`, and
  `hypertree_3layer_cut`.
- **`Blincs128/StandardModel.lean`** — Abstract probability/advantage algebra,
  Theorem 1 game-hopping and residual union-bound arithmetic matching SR §3.2's
  exact 9-term sequence (`GAME.0 → … → GAME.5` with `vkColl`/`tcr(H_vk)`,
  `(w-2)·sm-ud`, `sm-ow`, and `sm-ow-open`; Claims 1–6 themselves are proved on
  paper in §3.2), Proposition 1(1) (salt-collection hybrid telescoping), and
  Proposition 1(3) (`ITSR` decomposition through 256-bit `m-etcr` + `0x3 H_SUBSET`, §3.3).
- **`Blincs128/SecurityBounds.lean`** — Exact-rational kernel-checked
  verification of every concrete security ledger in `BLINCS_SECURITY_REDUCTION.pdf`
  (clean pairwise-distinct 192-bit `pk_seed` everywhere, no bucket-multiplicity machinery):
  Theorem 2 (`q_c = 2^64` → `< 2^{-62.99}`, `q_c = 2^126` → `< 2^{-0.99}`),
  Corollary 4 (`U = 2^40, q_c = 2^64` → `< 2^{-62.97}`; quadrillion-key
  `U = 10^{15}`: `< 2^{-62.83}` at `q_c = 2^64`, `< 2^{-6.89}` at `q_c = 2^{120}`),
  Theorem 5 QROM sharp bounds (`< 2^{-44.99}` / `< 2^{-4.99}` at `U = 1`,
  `< 2^{-44.97}` at `U = 2^40`, `< 2^{-44.34}` / `< 2^{-4.89}` at `U = 10^{15}`),
  Appendix B `EO` full-budget ledger (`< 2^{-48.33}` at `q_c = 0`, `< 2^{-36.51}` at `q_c = 2^40`),
  Appendix C `Theorem C.1` adaptive corruptions (`< 2^{-44.97}` at `U = 2^40`, `< 2^{-44.34}` at `U = 10^{15}`),
  and Appendix D `Theorem D.3` `AI-QROM` preprocessing (`< 2^{-43.99}` at both `S_adv = 2^40` and `S_adv = 2^60`).
- **`Blincs128/Extensions.lean`** — Appendix A (`SUF-CMA` fresh-signature
  partition & advantage bound), Appendix B (`BUFF`: `MBS` and `DEO` collision
  cuts under maliciously generated keys), and §4.1 FORS Bernoulli coverage
  bound (`fors_bernoulli_nat`) + `0x63` load ceilings at `10^9`/`10^{10}`/`10^{11}`.
- **`Blincs128/ForsOccupancy.lean`** — Kernel-checked exact-rational FORS
  Poisson($\lambda$) tail-closed occupancy upper bounds (`forsExactPr_le_forsBernPr`,
  `PosFrac.le_ceilPow2`, single-user `fors_A1_1e9_le_A1_ub` proving the Poisson($\lambda$)
  occupancy functional `≤ A1_ub < 2^{-141.77}` — matching the Binomial expectation to
  $1.5\times 10^{-8}$ relative — multi-user `fors_AU40_1e9_le_AU40_ub`
  proving `A_{2^40}(10^9) ≤ AU40_ub < 2^{-133.07}`, and quadrillion-key
  `fors_A1e15_1e9_le_A1e15_ub` proving `A_{10^{15}}(10^9) ≤ A1e15_ub < 2^{-130.77}`
  via Poissonized Abel summation, plus the composed end-to-end theorem
  `theorem2_qc64_1MiB_closed` and `2×`/`10×` overrun ceilings `fors_A1_2e9_lt_inv2p135`
  and `fors_A1_1e10_lt_inv2p116`).
- **`Blincs128/VerifyRef.lean` & `VerifyKat.lean`** — Self-contained pure-Lean 4
  reference implementation of standard BLAKE3 and `BLINCS-128` (`0x63`) `Verify`
  with universal fail-closed header theorems (`verify0x63_rejects_bad_vk_len`,
  `verify0x63_rejects_bad_sig_len`, `verify0x63_rejects_noncanonical_ctrW`);
  `lake exe verify-kat` checks BLAKE3 `"abc"`, all 3 official E2E KATs in
  `../blincs_0x63_kat.json` including the 1,025 B multi-chunk message, and 36
  negative bit-flip/wrong-message cases.
- **`Blincs128/AxiomAudit.lean`** — Automated `#print axioms` audit across all
  48 headline theorems.

## Build & Verify

```bash
cd lean
lake build
lake env lean Blincs128/AxiomAudit.lean
lake exe verify-kat
```
