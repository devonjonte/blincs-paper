# Round-3 referee verdict on V3 (`BLINCS_WHITEBOX_AND_RATIONALE.tex`)

**Verdict: Accept with minor revisions.** V3 is not ready to post as it stands. One factual problem blocks release (item A below); the rest are small edits. I checked everything by hand from the `.tex` and the Round-2 report. I did not compile the paper or open the raw benchmark tables (TSVs).

## 1. Round-2 items

| Item | Status | Note |
|---|---|---|
| **C-1** Theorem 1 | **Fixed** | Theorem 1 now defines $Q_{\mathrm{out}}$, $Q_{\mathrm{blk}}$ and $\sigma$, uses one $\binom{\sigma}{2}/2^{256}$ collision term, and gives the ROOT-only argument for prefix-freeness. $D_{\max}$ and the `opt_rand` sentence are gone. One nit remains: the proof says the 2nd and 3rd terms "vanish identically" when $\lvert M\rvert\le32$. With $Q_{\mathrm{blk}}=15Q_sC_{\max}$ defined as an equality, they don't vanish (the collision term keeps $\sigma\ge Q_s$). Define these quantities as upper bounds ($\le$), with $Q_{\mathrm{blk}}=0$ for inputs of one block. |
| **C-2** FIPS 205 facts | **Fixed in V3** | Table 9 is now right on SHA-512 (used only in categories 3 and 5) and on $\mathsf{PK.root}$, which $H_{msg}$ always binds. I could not check the companion paper's "$2^{115.5}$ without PK.root" sentence. |
| **M-1** pillar numbering | **Fixed** | The paper now cites companion §6 and claims Pillar (3) only. |
| **M-2** Ed25519 / ML-DSA claims | **Not resolved: blocker A** | See §2.A. |
| **M-3** regressions vs 0x63 | **Fixed** | 368→627 µs Sign and 3.24→5.49 µs Verify are disclosed. The KeyGen count is 4.4× SLH-DSA's (I verified 287,743 and 1,253,376). |
| **M-4** image-shrinkage figures | **Partial** | V3 is correct ($I_3=0.3741$, −1.42 b; $I_{15}$, −3.15 b). The companion still says ≈1.1/3.7 b, and V3 only says it "tracks harmonization". One contract should hold in both papers before release. |
| **M5′** literature table | **Mostly fixed** | BL12 is replaced by NIST16. AFK+08 is now cited. Salsa20/8 is now attributed to AFK+08. EFK15 is still listed as one merged entry, but it now carries a target-width note. |
| **M-6** division property / HR=4..8 | **Scoped as future work** | Acceptable for ePrint. It is disclosed in §4.7 and in the conclusion. |
| **m1–m3** | **Fixed** | Diagonal-only words are now [8,9] and [8..15], and the `fixed_b40` superset is labelled. The salt bound is now $2^{256}$. The multi-target cost is $2^{256}/2^{79.73}=2^{176.3}$, which is correct; Round-2's "$2^{109.7}$" was itself an error. |
| **m4–m12, m14, m15** | **Fixed** | I checked 195,377/195,378, the 81 B two-block case, Table 6, the removed "Row W0", the 5.49–36.00 µs range with its <0.9% ratio, and the 3.1-versus-FIPS 205 wording. The Cortex-M models now sit in their own paragraph. Instruction-skip and the PID wording are addressed. m7 lives in the companion, so I could not check it. |
| **m13** constant time | **Still wrong** | See §2.D. |

## 2. Remaining errors in V3

**A. The cross-family Verify claims (§6, last paragraph) contradict the project's own records. This blocks release.**

The project's notes record ML-DSA-44 (VG) at **5.38 µs** on the 9700X. BLINCS 0x67 takes 5.49 µs there. Yet V3 says BLINCS is "1.15–1.28× faster on all 4 x86 hosts". Two more claims conflict the same way:

- **Ed25519 (VG):** the faster 0x60 (≈3.2 µs) beat it by only 1.2–1.6×. V3 says the 1.7× slower 0x67 beats it by 1.36–2.11×.
- **mldsa-native:** 0x60 trailed it on both Macs. V3 says 0x67 beats it "on all 7 hosts".

**Fix:** recompute this paragraph from the `add0c8c` TSVs, naming the implementation commits. If a VG or mldsa-native version changed between runs, say so. Otherwise delete the paragraph.

**B. The NIST Category 1 sentence in §4.6 is misleading.**

- With 2^14–2^15 gates per compression, BLINCS sits about 2^27–2^28 gates *below* the AES-128 threshold. "Sit within" softens that gap.
- The gap does not depend on $D$, so "at $D=2^{40}$" adds nothing.
- The per-compression gate count has no source and looks low; published quantum circuits for SHA-256 cost more.

**Fix:** cite a source or drop the gate count, and state the gap plainly, as SLH-DSA-128 has it too.

**C. One citation and one caveat are still missing.**

- **XLJWM22 (ePrint 2022/135):** the author list is unchanged since Round 2, both in the bibliography and in §4.4. To my knowledge the authors are Zhichao Xu, Hong Xu, Lin Tan and Wenfeng Qi. Check against the ePrint page.
- **BNR11:** the $2^{102}$ BLAKE-256 boomerang lacks a caveat. Leurent (EUROCRYPT 2012) showed the BNR11 boomerang trails are incompatible. Add the caveat or downgrade the row.

**D. The constant-time argument (§6) is circular.** Z3 bit-vector equivalence does not establish constant time. The straight-line, no-indexed-memory property is a separate check, either syntactic or on the binary. **Fix:** state that separate check as the evidence, and drop "symbolic equivalence … also confirms".

**E. Smaller nits.**

- **Hao23 complexities:** $2^{180}$/$2^{182}$/$2^{182}$ in Table 2 are still asserted rather than quoted with table numbers (Round-2 M-4).
- **§4.6 range:** "$AT\approx2^{88}$–$2^{89.2}$ at $D=2^{40}$" excludes the single-user FORS row, which is $2^{99.8}$. The sentence should say which rows it covers.
- **Decision 3:** "16× smaller host cache (64 KiB host / 4 KiB Flash)" needs the 0x63 baseline figures. Flash was already 4 KiB in earlier revisions.
- **Decision 5:** "67 vs 23 calls" doesn't match 0x63's 64-chain 4-ary fold, which needs 21 calls. State which fold the 23 refers to.
- **Baseline naming:** Table 8's caption says "SLH-DSA-128s control", but the baseline is SPHINCS+ 3.1 `sphincsplus`. Use one name.
- **Cortex-M speedups:** they compare BLINCS models for M33/M55 against measured STM32F407 (a Cortex-M4) cycles. Label this as a comparison across different cores.
- **Sign count:** "$+542.1$ mean with a separate batched WOTS pass" is undefined.

**F. Checks that pass.**

- Wire offsets and the 7,632 B total; −224 B and 2.9% against FIPS 205.
- Address bitfield widths and heap-ID ranges.
- Flag sets {17,19,20,27,28} and {16,18,26}.
- Output-fold diagonal mapping.
- Slide-slot pairs (spot-checked).
- All 15 cells of Table 7.
- $2^{-29.34}$ and $2^{-157.34}$ seed-collision figures.
- $2^{49.24}$/$2^{80.40}$/$2^{99.07}$.
- $2^{37.98}$ and $2^{33.8}$ PRF exposure counts.
- KeyGen speedup range 9.65–11.24×.
- Regression ratios ≈1.70×.
- 336 additions; $2^{92}$ MBS bound.
- The $I_r$ and 127.00/127.58-bit figures.
- Worst-case Verify 1,288; my mean estimate (≈892) matches 893.88.

## 3. Final verdict

**Accept with minor revisions for ePrint and companion release, once A is fixed.**

- **Must fix before posting:** A (recompute or remove the cross-family Verify claims) and C (the Xu et al. authors and the BNR11 caveat).
- **Should fix:** harmonize M-4 in the companion, and fix B and D.
- **Editorial:** the §2.E nits.

For CRYPTO, EUROCRYPT or FSE, the Round-2 position still holds: the paper would need at least one automated bound of literature grade on the $C_1$/$C_2$ shapes (M-6).
