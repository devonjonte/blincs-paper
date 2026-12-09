# HOL Light Formal Verification of BLINCS-128 (`PID = 0x63`)

Self-contained **HOL Light** (`3.2.0`, OCaml LCF kernel) formalization of the
structural, combinatorial, standard-model game-hopping, exact-rational concrete
security ledger, and exact-Binomial FORS occupancy proofs in
`BLINCS_SECURITY_REDUCTION.pdf`.

Why an independent HOL Light proof alongside Lean 4 (`../lean/`)? HOL Light's
entire logical kernel is ~400 lines of OCaml built on three classical axioms
(`ETA_AX`, `SELECT_AX`, `INFINITY_AX`) with no dependent type checker, no
universe hierarchy, and no kernel reduction engine outside explicit LCF
inference rules. Every run of `./run_proofs.sh` re-checks all of HOL Light and
all **96 audited BLINCS-128 theorems** from scratch in ~49 seconds, with:

- **Zero custom axioms** (`audit.ml` checks `axioms ()` equals `{INFINITY_AX, SELECT_AX, ETA_AX}`),
- **Zero `mk_thm`, zero `new_axiom`, zero `cheat`, zero `Obj.magic`** (`run_proofs.sh` statically rejects them),
- **Zero undischarged hypotheses** (`hyp th = []` asserted on all 96 audited theorems),
- **Zero floating-point arithmetic** (every concrete bound is checked over HOL Light's exact `real` / `num` types via kernel arithmetic conversions).

---

## Map: Paper Theorem → Exact HOL Light Theorem

| Paper result (`BLINCS_SECURITY_REDUCTION.pdf`) | HOL Light file & theorem | What HOL Light proves vs leaves to the paper |
|---|---|---|
| **Table 1 & 3** (`6,520 B` wire size, `H = 7 + 8 + 16 = 31`) | `params.ml`: `SIG_BYTES_EQ`, `HT_HEIGHT_EQ` | **Proved from first principles.** |
| **Construction 1 / Prop. 2** (13 domains `< 2^{58}`, byte seek `< 2^{64}`, pairwise disjointness, raw-chunk separation, within-domain injectivity) | `params.ml`: `PACK_DOM_LT_2_58`, `PACK_DOM_BYTE_OFFSET_LT_2_64`, `PACK_DOM_DISJOINT`, `RAW_CHUNK_DISJOINT_FROM_STRUCTURED`, `T_KV_LT`..`T_H_WOTS_LT`, `T_H_SUBSET_INJ`..`T_H_WOTS_INJ` | **Proved from first principles** over `num` bit-packing. |
| **§1.1 WOTS+C** (antichain, forgery inversion, positive digit, exact `\|S_{64,4,72}\| = 410,356,077,965,267,834,847,013,187,094,862,224`) | `wots_c.ml`: `WOTSC_ANTICHAIN`, `WOTSC_REQUIRES_INVERSION`, `WOTSC_EXISTS_POS_DIGIT`, `SLICE72_CARD_EXACT`, `SLICE72_CARD_BOUNDS`, **`WOTS_SLICE_SET_FINITE_AND_CARD`**, **`SLICE72_SET_CARD_EXACT`** | **Proved from first principles** — connects the DP recurrence directly to the actual finite set of WOTS+C digit vectors `FINITE (wots_slice_set 64 72) /\ CARD (wots_slice_set 64 72) = 410356077965267834847013187094862224` strictly via LCF kernel conversions. |
| **Lemma 1 (§3.1)** (untweaked 3-layer cut + **full tweaked arbitrary-index `0x63` reduction** from `vk = K_V` down to single-step BLAKE3 calls and all 16 FORS leaves) | `trace_classification.ml`: `MERKLE_SAME_ROOT_IMP_EQ_OR_COLL`, `ADVANCE_CHAIN_ADD`, `ADVANCE_CHAIN_COLL_STEP`, `ADVANCE_CHAIN_PREIMAGE_STEP`, `WOTS_CHAIN_INV_TO_SINGLE_STEP`, `WOTS_UNUSED_CHAIN_INV_TO_SINGLE_STEP`, `WOTS_LAYER_CUT`, `FORS_FOREST_CUT`, `HYPERTREE_3LAYER_CUT`, `TWEAKED_MERKLE_VS_HONEST_TREE`, `WOTS_LAYER_CUT_GENERAL`, `WOTS_CUT_TO_SINGLE_STEP`, **`BLINCS0X63_FORGERY_FORCES_BLAKE3_BREAK_OR_ITSR`** | **Proved from first principles:** any valid `0x63` forgery at arbitrary `P_F`, `J_F < 2^{31}`, `ctr_w < 2^{21}`, `x_F(m) < 2^{10}` must trigger one of the explicit single-call BLAKE3 compression violations (`0x1 K_V`, `0xB HT_NODE`, `0xA WOTS_OTK`, `0xC H_WOTS` digit collision with verified `< 2^{58}` tweaks, `0x9 WOTS_CHAIN` single-step `sm-ow` preimage or `sm-tcr` collision, `0x7 H_COMMIT` / `0x6 FORS_NODE`, `0x5 FORS_LEAF` preimage) or full 16-leaf `ITSR` coverage. |
| **Theorem 1 (§3.2)** (9-term EUF-CMA) & **Prop. 1(1), 1(3) (§3.3)** | `standard_model.ml`: `THEOREM1_EUF_CMA`, `PROP1_1_HYBRID_TELESCOPE`, `PROP1_3_ITSR_DECOMPOSITION` | **Checks game-hopping & real-valued union-bound algebra**; Claims 1–6 (interactive oracle reductions) are proved on paper in §3.2. |
| **Appendix A (`SUF-CMA`) & Appendix B (`BUFF`: `MBS` / `DEO`)** | `standard_model.ml`: `SUF_CMA_DIFF_PARTITION`, `SUF_CMA_ADVANTAGE_BOUND`, `BUFF_MBS_CUT`, `BUFF_DEO_CUT` | **Proved structural cuts & partition algebra.** |
| **§4.1 FORS Bernoulli & load bounds** (`10^9`, `10^{10}`, `10^{11}`) | `standard_model.ml`: `FORS_BERNOULLI_NAT`, `FORS_0X63_LOAD_BOUNDS`; `fors_occupancy.ml`: `FORS_EXACT_PR_LE_BERN_PR`, `CEIL_POW2_GE` | **Proved from first principles.** |
| **FORS Poisson occupancy (`141.77 / 133.07 / 130.77 b`, `2×`/`10×` overruns)** | `fors_occupancy.ml`: `FORS_A1_1E9_LE_A1_UB`, `FORS_A1_2E9_LT_INV2P135`, `FORS_A1_1E10_LT_INV2P116`, `FORS_AU40_1E9_LE_AU40_UB`, `FORS_A1E15_1E9_LE_A1E15_UB`, `THEOREM2_QC64_1MIB_CLOSED` | **Kernel-checked exact-rational upper bounds** over HOL Light's `real` numbers (Poissonization link to Binomial is in the paper). |
| **Exact Binomial FORS occupancy (zero Poisson gap!)** | `fors_occupancy.ml`: `NAT_CHOOSE_MUL_FACT_LE_POW`, `SUB_ONE_MUL_ADD_ONE_POW_LE`, `BINOM_PARTIAL_SUM_EQ_POW`, `BINOM_PARTIAL_SUM_LE_POW`, `EXACT_BINOM_LE_SERIES_UB`, **`FORS_BINOM_A1_1E9_LE_A1_UB`**, **`THEOREM2_QC64_1MIB_BINOM_CLOSED`** | **Proved from first principles with zero Poisson approximation gap**, chaining exact Binomial occupancy directly into Theorem 2. |
| **Thm 2, Cor 4, Thm 5 (QROM), App B (`EO`), Thm C.1, Thm D.3 (`AI-QROM`)** across `U = 1`, `2^{40}`, `10^{15}` | `security_bounds.ml`: `THEOREM2_QC64_1MIB`, `THEOREM2_QC126_1MIB`, `COROLLARY4_U40_QC64_1MIB`, `COROLLARY4_U1E15_QC64_1MIB`, `COROLLARY4_U1E15_QC120_1MIB`, `THEOREM5_U1_Q40_1MIB`, `THEOREM5_U1_Q60_64B`, `THEOREM5_U40_Q40_64B`, `THEOREM5_U1E15_Q40_64B`, `THEOREM5_U1E15_Q60_64B`, `EO_LEDGER_QC0`, `EO_LEDGER_QC40`, `THEOREM_C1_U40_Q40_64B`, `THEOREM_C1_U1E15_Q40_64B`, `THEOREM_D3_AIQROM_S40`, `THEOREM_D3_AIQROM_S60` | **Kernel-checked exact-rational arithmetic** over `real` proving every ledger sum is strictly below the claimed power of 2; the per-term ideal-compression and QROM oracle bounds come from the paper. |

---

## Build & Verify

Install HOL Light with its precompiled module support (`opam install hol_light hol_light_module`), activate the opam switch environment, and run:

```bash
eval "$(opam env)"
cd hol_light
./run_proofs.sh
```

This runs the static escape-hatch check, compiles all 7 modules against `hol_lib`, links and executes the from-scratch LCF kernel audit, and exits `0` only if every single theorem is proved with `hyp = []` and `axioms () = [INFINITY_AX; SELECT_AX; ETA_AX]`.
