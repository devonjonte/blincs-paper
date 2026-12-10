# Round-2 Scientific Referee Report

**Paper:** *BLINCS := SLINCS-128[BLAKE3]: Concrete Specification, White-Box Cryptanalysis, and Design Rationale* (V2)
**Also checked:** `SLINCS_GENERIC_REDUCTION.tex` and `reviews/r1_scientific_opus55.md`

This session had only a file reader, so I could not run anything. I recomputed every arithmetic check below by hand. The `.tex` reader showed no line numbers, so I cite sections, tables and equations instead. Because I can't write files, this report is not saved as `reviews/r2_scientific_opus55.md`.

---

## 1. Verdict: Major Revision

The revision fixes the substance of all five Round-1 critical items:

- **C1:** the quantum formula is corrected. I recomputed all 15 cells of Table 7, and they are right.
- **C2:** Theorem 4 is deleted.
- **C3:** Theorem 2 is dropped in favour of companion Theorem 1.
- **C4:** margins are now stated as per-call minimums.
- **C5:** $h_1$ is analysed as known-key, full-DoF BLAKE3.

The tone is now appropriately modest. Several independent checks pass: the slide-slot pairs, $I_3$, $\mathbb{E}|F_r^{-1}(F_r(x_0))| = 1+r$, the 127.00 and 127.58 bits/comp figures, the wire offsets, and the KeyGen, Sign and worst-case Verify counts.

What remains:

1. Theorem 1 is still a sketch with undefined quantities and a missing structural argument (prefix-freeness).
2. The FIPS 205 delta sheet has two factual errors about FIPS 205 itself.
3. Several figures still disagree with the companion paper, and the companion itself has errors.
4. Two performance claims look inconsistent with the project's own earlier data.
5. The white-box evidence is still single-trail and $2^{18}$-sample. It is now honestly scoped, but it is still thin.

None of these is fatal. Several would embarrass the authors on ePrint.

---

## 2. Round-1 checklist

| Item | Status | Notes |
|---|---|---|
| **C1** quantum AT | **FIXED** | $AT=\max(p^{-1/2},(pD)^{-1})$ and Table 7 are correct. Residue: the sentence "$W\approx\max(1,1/(pD^2))$, $AT=W\cdot D$" literally gives $\max(D,1/(pD))$, so it needs "depth $=\min(D,p^{-1/2})$". There is no comparison with NIST Category 1 (AES-128 at $2^{170}/D$ gates), and no citation for NIST MAXDEPTH. |
| **C2** Theorem 4 | **FIXED** | Replaced by the known-key statement in §3.3. |
| **C3** Theorem 2 | **FIXED / PARTIAL** | The theorem is dropped. §4.3 now lists the cross-key route, but omits the multi-target factor (see m3). |
| **C4** "14/21 rounds" | **FIXED** | §3.2, item 2. |
| **C5** $h_1$ exposure | **FIXED (qualitative)** | §4.3 is a route discussion. It does not quantify the multi-key or multi-user cost. |
| **M1** OTP / Barrier 1 | **FIXED** | |
| **M2** DL at the detection floor | **PARTIAL** | Still $N=2^{18}$. It is now labelled a diagnostic, and the floor is computed correctly ($3.6/512=2^{-7.15}$). No literature-grade search has been run. |
| **M3** SAT/cube "hardness" | **PARTIAL** | The ≤1-half-round framing is fixed. There are still no division-property bounds or guess-and-determine/MitM attempts; these are disclosed as future work. |
| **M4** Hao et al. | **PARTIAL** | The link to SM-UD is now drawn, and the known-key framing is right. The §5.1 details are still asserted rather than quoted. The KP complexities $2^{180}$ / $2^{182}$ / $2^{182}$ across three primitives need to be checked against the PDF. |
| **M5** Table 2 normalisation | **PARTIAL** | Native round counts are now given, HashSmash is labelled, and "11-year" is fixed. Remaining problems are listed in §3 M5′ below. |
| **M6** Theorem 3 / companion conflict | **PARTIAL** | It is now an ideal-model note, and SM-UD is kept. The 1.42/3.15-bit figures **still contradict** the unchanged companion (1.1/3.7 in its §1 and §7, item 4). |
| **M7** Theorem 1 | **PARTIAL** | See C-1 below. |
| **M8** weak-key experiment | **PARTIAL** | $s\in\{0,1,2\}$ and 16 keys are fixed. The author list of ePrint 2022/135 is unchanged and shows no evidence of verification, which is exactly what R1 asked for. |
| **M9** secret-PRF exposure | **FIXED** | Raw $x_0$ is disclosed, the 272 count is correct, and $272\cdot10^9=2^{37.98}$. |
| **M10** invariants | **FIXED (argument)** | No invariant-search tool was run. |
| R1 minors | **MIXED** | The 9-byte MD padding claim remains (see m6). The author byline is still not accountable humans ("Engineering and Cryptography Team"; the companion still says "AI agents…" and keeps "[pending agreement:]"). Self-verify as the primary fault defence is fixed, and P≠NP is removed. The Lean count (47+12 = 51+8) is consistent only if 4 of the 51 cross-checked theorems live in `Fors0x67.lean`; `pk_seed_mu_separation` does. Say so explicitly. |

---

## 3. Findings

### CRITICAL

**C-1. Theorem 1 (Eq. 1) is not yet a theorem.**

1. **$D_{\max}$ is defined and never used.** It does not appear in the right-hand side of Eq. 1, and $Q_{\mathrm{out}}$, $U_{\mathrm{blk}}$ and $Q_{\mathrm{blk}}$ have no bounds. The bound is uncheckable as stated.
   *Fix:* $Q_{\mathrm{out}}\le Q_s(2C_{\max}-1)$, $Q_{\mathrm{blk}}\le 15\,Q_sC_{\max}$ and $U_{\mathrm{blk}}\le Q_{\mathrm{blk}}$. Replace $\sum_j\binom{n_j}{2}/2^{256}$ with $\binom{\sigma}{2}/2^{256}$, where $\sigma$ is the total number of compressions. Then either delete $D_{\max}$ or use it in $Q_{\mathrm{out}}$.
2. **The collision term is indexed per position/level.** A CV collision *across* positions also breaks the hybrid. The two CVs become independent random functions in the hybrid but are the same function in the real world. The $\binom{\sigma}{2}$ form covers this.
3. **The proof never says why the cascade is a PRF here.** BCK96's cascade is secure only on prefix-free input sets, and the sketch omits this. The missing argument: only ROOT-flagged outputs (flags 26, 27, 28) are ever revealed, and $b$ together with CHUNK_END/ROOT domain-separates the final call. Intermediate CVs are never exposed.
4. **The flag sets are correct.** Outer-key flags are {17, 19, 20, 27, 28} and continuation flags are {16, 18, 26}. Flag 25 can't occur, and parents correctly use the outer key with flags 20/28. The "15·" factor is the right multi-instance form of BCK96 *if* μ-PRF$_{\mathrm{cont}}$ allows adaptively created instances. State that.
5. **The last sentence of the proof is irrelevant and partly wrong.** $\mathsf{opt\_rand}$ distinctness plays no role in PRF security, because repeated queries return identical answers in both worlds. It is also false in deterministic mode. Delete it.

**C-2. The FIPS 205 delta (Table 9) misstates FIPS 205.**

- **"BUFF/MBS: Not normative in FIPS 205 (optional PK.root in H_msg)" is wrong.** FIPS 205 $H_{msg}(R,\mathsf{PK.seed},\mathsf{PK.root},M)$ always binds PK.root. The companion's "$2^{115.5}$ … without PK.root binding" has the same problem.
- **"SHA-256 (plus SHA-512 in H_msg)" is wrong for 128s.** SHA-512 is used only in categories 3 and 5.

*Fix:* correct both cells, and restate the MBS comparison against the real FIPS 205 binding.

### MAJOR

**M-1. The paper overclaims which of the companion's "pillars" it supplies (§1).** Companion §6, not §5, defines pillar (2) as *machine-checked software-to-spec equivalence* and pillar (3) as white-box analysis. This paper renumbers them and claims "Pillars (2) and (3)". It supplies only white-box analysis and KAT parity.
*Fix:* cite §6, use the companion's numbering, and claim pillar (3) plus informative engineering.

**M-2. Two performance claims (§6) look inconsistent with the project's earlier data.**

- **"Beating Ed25519 on all 7 hosts."** Earlier records show BLINCS 0x60 at 3.2 µs on the 9700X, beating Ed25519 (VG) by only 1.2–1.6×. That puts Ed25519 at roughly 3.9–5.2 µs. 0x67 is 5.49 µs.
- **"Beating ML-DSA-44 on Zen 5."** ML-DSA-44 (VG) was faster than BLINCS at 3.2 µs.

*Fix:* recompute both claims from the `add0c8c` TSVs, name the implementation, and report cold/idle Verify too (9.88 µs on the 9700X per the bench notes).

**M-3. The design rationale (§5, decision 3) reports gains over 0x63 and omits the regressions.**

- KeyGen is 9.65–11.24× faster (verified).
- Sign got **slower**: 368 → 627 µs on the 9700X, about 1.7×.
- Verify got **slower**: 3.24 → 5.49 µs, about 1.7×.

These are user-visible regressions and the rationale should state them with their reasons. Also disclose that BLINCS KeyGen is 4.4× *more* Π calls than SLH-DSA-128s (1,253,376 vs 287,743).

**M-4. Image shrinkage still contradicts the companion.** This paper says −1.42 b at $w=4$ and −3.15 b at $w=16$; I verified both. The companion still says ≈1.1 b and ≈3.7 b in §1, §7 item 4, and the FIPS row. One contract must change everywhere at once, so update the companion.

**M5′. Literature table (Table 2) residue.**

- **CS21 complexity.** I believe CS21 reports $2^{228.51}$ for ChaCha7. $2^{221.95}$ looks like a later Dey–Garai–Maitra result. Check both against the PDFs.
- **Salsa20/8 attribution.** I don't recall BLT20 attacking Salsa20/8 at $2^{245.5}$. Verify the attribution and the "$2^{99}$–$2^{102}$ pairs" data claim.
- **EFK15.** ">2^240 on 256/512-b targets" merges two results; list each with its own target width.
- **BL12.** This is the non-uniform precomputation paper and has nothing to do with parallel quantum cost. Replace it with the NIST PQC Call for Proposals (2016) for MAXDEPTH.
- **AFK+08** is in the bibliography but uncited.

**M-6. The white-box evidence is still single-trail with $N=2^{18}$.** This is acceptable only as a disclosed diagnostic, which it now is. For a CRYPTO/FSE venue, at least one literature-grade result is expected: a division-property degree bound, or a MILP/SAT multi-trail bound at HR = 4..6 on the actual C₁/C₂ active-word patterns. Missing Science items #2 and #3 are still open.

### MINOR

- **m1. Table 5, h₁ row (C₃).** The R0 diagonal-only list "[8,9,11(,12,14,15)]" is wrong. For free words m[0..11] it is [8,9,10,11]; for m[0..15] it is [8..15]. Also, the job `fixed_b40` (m[0..9] free) is not the `addr_8‖data` shape (m[2..9] free). Relabel the row or rerun.
- **m2. Quantum salting bound.** "O(ST/2^{320}+T/2^{128})": the address is deterministic, so salt entropy is 256 bits (from P). Use $2^{256}$.
- **m3. §4.3 route (a) misses the multi-target factor.** Cross-key search against any of $Q_s\approx2^{109.7}$ stored $h_1$ values costs about $2^{146}$, not $2^{256}$. It is still irrelevant next to $2^{129.24}$, but say so.
- **m4. One-wayness is 127-bit, not 128-bit.** Ideal single-target SM-PRE is $2^{-127}$ per query, by size bias, as §3.3 itself computes. Summing about 9 terms in companion Eq. 2 costs about 3 more bits. "≥128-bit classical" needs this qualification.
- **m5. The Sign count of 195,377 is not one number for all $|M|\le64$ B.** For $32<|M|\le64$, $\mathsf{opt\_rand}\|M$ exceeds 64 B, so $R$ takes 2 compressions and the total becomes 195,378. My decomposition: FORS 38,399 + layers 0–2 156,669 + layer-3 leaf 305 + 4 message calls = 195,377 for $|M|\le32$. Worst-case Verify 1,288 checks out (3 + 179 + 4·(201+67) + 34).
- **m6. "Single block even for SHA-256" (decision 5, companion).** This holds only if the key is the IV. With a key prefix, 32 + 40 + 9 = 81 B, which is two blocks.
- **m7. Companion heap-ID range.** The companion's $\mathsf{hid}\in[1,2^{h_{\max}-1}]$ is wrong; it should be $[1,2^{h_{\max}}-1]$. The companion's $N_{\mathrm{wots}}\approx2^{34.008}$ should be $2^{34.0113}$.
- **m8. Wrong table number.** "Table 5 of [SLINCS]" (decision 4 and §6) should be Table 6 (`tab:perf`).
- **m9. Dangling reference.** "Row W0" (decision 2) refers to nothing in this paper.
- **m10. Verify time range (§4.6).** "5.49–11.72 µs" omits Zen 3, Ice Lake and Ampere; the full range is 5.49–36.00 µs. The <0.9% ratio still holds.
- **m11. Wording about the SLH-DSA baseline.** The abstract and conclusion say "reference SHA-256 SLH-DSA" while §6 says SHA-NI-optimised `sphincsplus`. Make them agree, and state whether that code is SPHINCS+ 3.1 or FIPS 205-conformant.
- **m12. Cortex-M rows in Table 8.** They are cycle *models* sitting beside measurements, and their SLH-DSA speedup baselines have no stated source. Separate them or source them.
- **m13. Unsupported constant-time claim.** "Z3-proved branch- and address-independent" needs its method; bit-vector equivalence does not establish constant time. The RX figures "62/64 bits at r=14" need the computation shown.
- **m14. Instruction-skip fault.** Skipping the self-verify branch is the obvious single-fault bypass, and §4.6 does not address it (Missing Science #6).
- **m15. Residual-risk text.** "Step to 10-round BLAKE3" contradicts the "standard unmodified BLAKE3" principle. Say it would be a new PID with a non-standard primitive.

---

## 4. Readiness for ePrint / companion release

**Not ready yet; ready after one focused revision.** Fix these before ePrint:

1. Make Theorem 1 explicit: bounded quantities, $\binom{\sigma}{2}$ collision term, and the ROOT-only/prefix-free argument.
2. Correct both FIPS 205 facts, in both papers.
3. Fix the pillar overclaim.
4. Recheck the Ed25519 and ML-DSA claims against the raw TSVs.
5. Disclose the Sign and Verify regressions against 0x63.
6. Reconcile the image-shrinkage figures and the hid range in the companion.
7. Verify every citation flagged in M5′ and M8 against its PDF.
8. Name accountable human authors.

With those done, the paper is a sound, honestly scoped spec-and-rationale companion. Acceptance at CRYPTO, EUROCRYPT or FSE would additionally need at least one literature-grade automated bound on the actual C₁/C₂ shapes (M-6).
