# Referee Report: *BLINCS := SLINCS-128[BLAKE3]: Concrete Specification, Integrated White-Box Cryptanalysis, and Design Rationale*

**Recommendation: Reject in current form. Resubmission is encouraged after major revision.**

## Summary

The engineering is careful, and much of the bookkeeping checks out. I verified the following independently:

- signature length: 32 + 16·475 = 7,632 B;
- KeyGen count: 4,096·(34 + 204 + 67) + 4,095 + 1;
- worst-case Verify count: 1,288;
- BLAKE3 flag values, G rotations, σ, and the diagonal map;
- the y₀..y₃ cross-diagonal pairing;
- the first two slide-slot pairs;
- the 336-addition count;
- the seed-collision exponents.

The paper's cryptographic claims are another matter. Several headline results are mathematically wrong. Others are restatements of standard BLAKE3 properties presented as new "cross-layer barriers." The empirical evidence sits at detection limits roughly 2⁻⁷ in correlation, which is about 100 bits short of what the conclusions need. Theorem 2 has an incomplete case analysis on exactly the path a forger would use. The quantum section uses an incorrect cost formula, and it contradicts the companion paper.

---

## CRITICAL

**C1. The quantum AT formula is wrong (§4.6 "Barrier 5", abstract item (v)).**

The paper states that W machines running at depth D succeed with probability Θ(W·D²·p), and then sets AT = W·D². But area × time is W·D. Setting W·D²·p ≈ 1 gives W ≈ 1/(p·D²), so AT = W·D ≈ 1/(p·D).

- With p = 2⁻¹²⁸ and MAXDEPTH = 2⁶⁴, AT ≈ 2⁶⁴, which is not 2¹²⁸.
- With MAXDEPTH = 2⁴⁰, AT ≈ 2⁸⁸.
- The FORS figures follow the same correction: AT ≈ 2^{129.24}/D and 2^{99.28}/D, which is about 2^{35} at 100× overuse with D = 2⁶⁴.
- "Zero multi-target speedup" is true only for the salted internal nodes.

The companion paper (§3, "Classical vs. quantum") itself claims only N/2 = 64-bit quantum query security. The abstract's ≥2¹²⁸ claim is therefore false and inconsistent with the companion.

*Fix:* Use AT = Θ(1/(p·D)) and report it for D ∈ {2⁴⁰, 2⁶⁴, 2⁹⁶}. Cite NIST's MAXDEPTH framing correctly, and align the numbers with the companion.

**C2. Theorem 4 ("non-tautological immunity") is a tautology, and its real-world reading is false.**

The proof says that the scheme evaluates f_B3 only on Σ, so redefining f_B3 off Σ changes nothing. That is exactly the "b₁≠b₂ ⇒ b₁≠b₂" style of lemma the Remark promises to discard. There are three further problems.

- **Σ is not a fixed set.** It contains h ∈ {sk_prf, K_msg}. K_msg is per-signature, and in a forgery K*_msg is effectively adversary-selected through R*. Σ is therefore a random, adversary-influenced set, and "agrees with f_B3 on Σ" is ill-defined as written.
- **The fraction bound is meaningless.** The "<2⁻²¹" fraction is true but vacuous. The real fraction is below 2⁻²⁰⁰. Neither number says anything about security.
- **The conclusion does not follow (the real flaw).** A published attack on unkeyed BLAKE3 is an attack on the *same* permutation. Every public domain 0x2–0xC runs keyed with a *public* random P. That is plain hashing with a known random IV, so any attack that works for random h, or that tolerates a fixed known h, transfers directly. The hypothetical f′ in the theorem does not describe what a real cryptanalytic break says about f_B3 on Σ. Items 1–3 ("provably unaffected by total collapse of unkeyed BLAKE3 / fixed-IV / XOF") are false as engineering claims.

*Fix:* Delete Theorem 4. Replace it with a sentence on domain separation by flags and an honest statement that public-key domains are in the known-key model.

**C3. Theorem 2 has an incomplete case analysis on the dominant forgery path.**

Theorem 2 lists outcomes (1) and (2). The proof also produces a third outcome: h₁(K*,M*) = h₁(K_i,M_i) with K* ≠ K_i, which is a cross-key or key-collision event. The statement does not list it.

That cross-key case is the generic case. For a fresh R*, K*_msg ≠ K_msg,i except with probability 2⁻²⁵⁶. The tree-walking argument also requires equal keys, so it says nothing about this case.

Theorem 2 also introduces collision-type outcomes. The companion prides itself on "zero CR." These outcomes are second-preimage events under a key the attacker knows, since R is public. This needs reconciling with companion Thm 1, where a fresh (R*,M*) is routed to ITSR and needs no collision at all.

*Fix:* Add the cross-key outcome and name the property it requires (multi-key eSPR on 256-bit h₁). Explain how the theorem relates to companion Thm 1 Case 2a, or drop it.

**C4. "14 / 21 rounds on M*" is false arithmetic.**

Composed calls with 256-bit intermediates give the *minimum* of the per-call securities, not the sum of their rounds. An attacker can work on any single link.

Moreover, forgery needs only the 184 parsed bits of D to land in the opened set, which is ITSR. It does not need D* = D_i. The B2 row ("256-b H_msg TCR … +4.25 rounds") analyzes a property that a forger never needs to break.

*Fix:* State per-call margins only. Analyze B2 as ITSR on 184 bits.

**C5. The paper contradicts its own interface claim.**

The intro says BLINCS "never exposes" the full-DoF BLAKE3 interface. Yet h₁ = BLAKE3_keyed(K_msg, M) is a full 64-byte-block (or multi-block) call. Because R and P are public, its key is *known* to the attacker.

Table 3 shows this very call (row "64 B block (H_msg inner)") as the weakest shape:
- DL correlation 1.0 at HR = 3;
- 1-round SAT preimage in 0.05 s.

Barriers 1–3 do not cover the weakest call in the design.

*Fix:* Analyze h₁ explicitly as known-key, full-DoF BLAKE3, including multi-block and free-chunk-counter t > 0 inputs. Note that this also undercuts Thm 4 item 3 for |M| > 1 KiB.

---

## MAJOR

**M1. Barrier 1 is ordinary BLAKE3 output truncation, and the "OTP" proposition assumes its conclusion.**

- The fold s_i ⊕ s_{i+8} is standard BLAKE3 for every caller, so it is not a BLINCS cross-layer property.
- The c-words are deterministic functions of the same state. The proposition's hypothesis, "uniformly distributed opposite-diagonal c-words" independent of Diag_k, is the claim itself.
- "I(y; Diag_k) = 0" is a statement about a random-variable model, not about f_B3.
- Truncation to 128 bits also *halves* the generic preimage target. "Removes the foothold" ignores that the attacker needs to match fewer bits.
- The 28.3× comparison is invalid. It takes the max over 512 raw bits, which are unobservable in any BLAKE3 mode, versus the max over 128 folded bits. Compare against the 256-bit standard output, normalized by the number of bits examined.

**M2. The empirical distinguishers sit at the detection floor and contradict the ChaCha literature.**

- With N = 2¹⁸ samples, the floor is |cor| ≈ 2⁻⁷. The paper's own value is 3.6/512 ≈ 0.0070, so "noise at HR = 4" means only |cor| < 2⁻⁷.
- Published ChaCha distinguishers at 3.5–4.5 ChaCha rounds, which are HR 3.5–4.5 here, have correlations far below 2⁻⁷. They are found with multi-bit masks, chosen differences, and ≥2³⁰ samples.
- "+5.0 rounds margin" is therefore unsupported.

*Fix:* Compute DL correlations with the known-key search methods of the ChaCha literature (bit-level MILP/SAT for the differential part, exact linear correlations, and large-sample experimental bias). Report the best found at HR = 4..8, and state the sample-size detection floor for each.

**M3. The SAT and cube "evidence" is not evidence of hardness.**

- A 10 s Kissat timeout is a solver configuration, not "intractability."
- One known-key BLAKE3 round on 128 unknown bits should be invertible by guess-and-determine or MitM.
- The cube tests use dimensions 1–16 with 10 trials, which says nothing about degree at HR ≥ 4.
- The "38.4×" ratio divides a saturated 1.0000 by 0.026.
- The orientation effect is at most about one half-round, because the diagonal-only words m[8], m[9] enter at HR = 1. That should be the stated claim.

*Fix:* Report division-property degree bounds and dedicated guess-and-determine or MitM preimage attempts. Use the orientation result to justify the layout choice, and present it as a ≤1-HR effect rather than as a barrier.

**M4. The Hao et al. (ePrint 2023/299) "refutation" misframes the threat model.**

- On public domains V⁰ is not "frozen" against the attacker. It is *known* (P is public). That is the known-key setting, in which the attacker already holds all of V⁰.
- A 2¹⁸⁰ distinguisher is above 2¹²⁸ regardless, and a boomerang distinguisher cannot forge anyway.
- The real relevance of known-key distinguishers is to **SM-UD**, which is decisional on known-key truncated outputs. The paper never draws this connection.
- I could not confirm the attributed details (§5.1, η^t = 47, Δm[9]), or that 2023/299 contains a 7-round *BLAKE3* result. The authors must quote the exact section and statement.

**M5. Mis-normalized and unverifiable comparison table (Table 2).**

The "x/7 R" notation normalizes everything to BLAKE3's 7 rounds, but the cited primitives have different round counts:

| Cited result | Actual rounds of the primitive |
|---|---|
| BLAKE-256 near-collision, 4 rounds (Aum10) | 14 |
| BLAKE2s | 10 |
| EFK15 preimage at 2.75 rounds | BLAKE-512, 16 rounds |

Further problems:
- Comparing per-round margins across BLAKE, BLAKE2, and BLAKE3 needs justification. The message schedules, constants (BLAKE has m ⊕ c constants), and feedforwards all differ.
- Attack complexities against 256- or 512-bit targets (2²⁴¹, 2^{253.8}) say nothing about 128-bit truncated targets, where the generic bound is 2¹²⁸.
- "Near-collision" is reported as collision margin.
- Row B5 says no distinguisher is known past 3.5 rounds, while row B3 lists a 7-round one.
- W26 (ePrint 2026/1837), Dey25 (Salsa20 "8.5 rounds"), and HashSmash (a GitHub benchmark commit) need verification. HashSmash is not peer-reviewed literature.
- "16-year 2.75-round record" should be 11 years (2015–2026).

**M6. Theorem 3 is an ideal-model heuristic presented as a property of f_B3, and it conflicts with the companion.**

- The bound 2(q+1)/2¹²⁸ is computed for random functions. Writing Succ^{SM-OW}(f_B3) ≤ … is a heuristic, not a theorem.
- The reduction must be multi-target over ≈2^{85.6} salted chains. The stated game is single-target.
- The companion insists the 2 SM-UD hops are necessary (the KKF21 trap). This paper says they can be dropped. If that is correct, companion Thm 1, the Lean/HOL artifacts (`blincs_0x67_suf_cma_game_composition`), and Table 7 must change, and the new hop needs mechanization.
- The image-shrinkage figures disagree: 1.42/3.15 bits here versus ≈1.1/3.7 bits in companion §7 item 4.
- Separation 1 uses an "adversarial-target SM-TCR" that the companion never uses. Companion Def. 1(3) already chooses targets honestly. The separation is therefore uninformative, and "HSMTCR" duplicates SMTCR.
- Both "formal oracle separations" are stated without proof.

**M7. Theorem 1 (tree-PRF) has a flawed proof sketch and false claims.**

- **The collision term is not 0.** After the PRF hop, two queries that diverge at block j of the same chunk get independent random CVs, which collide with probability 2⁻²⁵⁶ > 0.
- **The hybrid is undercounted.** The cascade/NMAC hybrid with adaptive prefix-sharing queries loses a q·ℓ-type factor (Bellare–Canetti–Krawczyk 1996). Writing "≤ 15 hybrids" hides this.
- **There is a counter inconsistency.** Chunk counters t > 0 appear for |M| > 1 KiB, which contradicts "t = 0 everywhere."
- **"Zero-ROM" conflicts with the companion.** The companion's 129.24-bit ITSR figure comes from the *ideal* H_msg model (companion §5). §4's opening sentence, "forging below 129.24 bits forces an f_B3 break," therefore silently assumes a random oracle.

**M8. The weak-key "de-correlation" experiment is invalid.**

- With w = 4, the step field s takes only the values {0, 1, 2}. The values s = 4..7 that flip the trail to UNSAT never occur.
- Six keys, three SAT, does not support a "2× conditional boost."
- A round-0-only trail says nothing about 7 rounds.
- Please also verify the author list of ePrint 2022/135. I believe it is not "Xu, Li, Jiao, Wang, Meier."

**M9. The secret-PRF "triple lock" is wrong in two places.**

- **Raw outputs are revealed.** A WOTS digit of 0 publishes x₀, a raw 0x8 output half. FORS pair siblings are revealed across signatures. "Hiding 384 bits" is false.
- **The opening count is wrong.** Each signature reveals up to 272 WOTS chain values, not 4.
- **Low-weight differences are freely available.** Sequential low-bit counters (idx, c, s) are by design the low-Hamming-weight input differences that DL key-recovery uses. The attacker can also bias which FORS addresses open by grinding M, so "no chosen pairs" is overstated.

**M10. The invariant-subspace argument is false.**

{0x00000000, 0xFFFFFFFF} is invariant under every rotation. A gcd argument cannot rule out rotation-invariant sets. TLS16 is the nonlinear-invariant paper; invariant subspaces are Leander et al. (CRYPTO 2011).

*Fix:* Argue from constant injection into specific words, or run the standard invariant-search tools.

---

## MINOR

- IV_B3 lists four words. Thm 4 item 2 needs the full 8-word IV.
- The Prop. 1 phrase "256–384 hidden bits" is imprecise.
- "Zero spare DoF" on C₁ is generic. The e⁻¹ no-second-preimage fact concerns random functions, and it neither helps nor hurts TCR.
- The rotational "62/64-bit" bound needs its computation shown. RX with public random P is a known-key question.
- The 144×/21× speedups conflict with the abstract-call ratios of 9.72×/2.38× (companion Table 8). Name the SLH-DSA implementation and hash family (SHA2 or SHAKE, optimized or reference). Otherwise the comparison measures implementation quality, not design.
- The "Apple M6, IPC 7.80" figures need perf-counter methodology.
- Z3 proofs "against BLAKE3's Lean specification": say how a Z3 proof is checked against a Lean spec, and whether the proofs are bounded.
- Mechanization counts are inconsistent. The companion reports 47 + 12 Lean theorems and 51 HOL theorems, and also says "51 cross-checked plus 8 FORS." These cannot all hold.
- "P ≠ NP" in §4.6 is irrelevant. A proof of P ≠ NP would not exclude a concrete attack either.
- Remove "[pending agreement:]" from the acknowledgments. IACR requires accountable human authors; "AI agents" is not an acceptable byline.
- The companion's "9-byte MD padding" rationale is irrelevant for BLAKE3.
- Fault defense: glitch-hardening's two passes read the same cache, so a persistent cache fault defeats the comparison. Self-verify catches it, so say that this is the reason self-verify is the primary defense.

---

## MISSING SCIENCE

1. **Known-key distinguishers versus SM-UD.** Zero-sum, integral, boomerang, and rotational distinguishers on 128-bit truncated outputs under known P. This is the only decisional assumption, and the paper never analyzes it directly.
2. **Automated differential/linear bounds for BLAKE3.** MILP/SAT bounds with the Xu-style exact ARX modeling the paper cites, reported per HR for the actual active-word patterns of 8-, 24-, and 40-byte inputs.
3. **Dedicated preimage attacks on 128-bit truncated outputs.** MitM, biclique, guess-and-determine, and division-property degree evaluation of the actual C₁/C₂ shapes.
4. **Multi-key and multi-user attacks on h₁.** The forger selects K*_msg through R*, so analyze key-collision and multi-key second-preimage search over the (R*, M*) space against the 184-bit ITSR target.
5. **Side channels.** DPA and template attacks on sk_seed. Every 0x0, 0x4, and 0x8 call reuses one key on low-entropy sequential inputs, which is a textbook DPA target for ARX on Cortex-M33/M55. Also cover masking cost and constant-time review of the SIMD lanes.
6. **Fault attacks beyond grafting.** Faults on H_msg, on index parsing, and on skipped self-verify, plus instruction-skip models.
7. **A quantified quantum treatment under MAXDEPTH**, done correctly as in C1.

---

## Discrepancies with SLINCS_GENERIC_REDUCTION.tex (must be reconciled)

| Topic | Companion | This paper |
|---|---|---|
| Quantum | N/2 = 64-bit query security | AT ≥ 2¹²⁸ (wrong; see C1) |
| SM-UD | 2 hops needed (KKF21 trap) | removable (Thm 3) |
| Image shrinkage | ≈1.1 / 3.7 bits | 1.42 / 3.15 bits |
| H_msg model | ideal model for ITSR figures | "zero-ROM" |
| CR | none needed | Thm 2 extracts collision-type outcomes |
| SM-TCR targets | honest by definition | "adversarial-target" separation |

---

## Path to acceptance

1. Remove Thm 4 and the "OTP" proposition.
2. Correct the quantum formula.
3. Complete Thm 2 or drop it in favor of companion Thm 1.
4. Restate margins as per-call minima.
5. Replace the 2¹⁸-sample and 10 s-timeout experiments with literature-grade automated searches, and report each with its detection limit.
6. Analyze h₁ and SM-UD in the known-key model.
7. Verify every citation against its source.

The design rationale and engineering sections can then stand as a separate, smaller contribution.
