## 1. Overall editorial verdict

**Verdict: Needs revision**  
**Round-1 → Round-2 progress: substantial and real.**

This V2 is **much closer** to a standards-ready companion paper than the Round-1 draft. The biggest Round-1 requests were largely addressed:

- **Opening architecture improved**: the paper now has a real introduction spine, a standalone recap, and a reader’s guide.
- **Section 2 is more spec-like**: the normative/informative split is now explicit.
- **Section 5 is materially better**: the rationale is now organized decision-by-decision.
- **A FIPS 205 delta section now exists**.
- **Tone is calmer overall**, and I found **zero occurrences** of the banned `tr-u-s-t` stem.

What still blocks a “Minor polish” verdict is narrower but important:

1. **Section 2 is still not fully self-contained** for a reader holding only this paper.  
   The largest gaps are the **exact address bit layout**, the **explicit WOTS+ checksum formula**, the **exact BinFold rule**, and one more explicit sentence on **LSB-first bit parsing**.

2. **Several of the nine rationale items still read as one-sided advocacy rather than balanced trade-off statements.**

3. **A few paragraphs, especially the abstract and performance prose, still over-compress too many claims and sound more forceful than a standards reviewer will like.**

So: **strong revision**, **good trajectory**, **one more editorial pass still warranted**.

---

## 2. Remaining fixes

### P1 — important structural / clarity fixes

#### P1.1 — Abstract still carries too much density and too much implementation boasting
**Section:** Abstract  
**Quote:**  
> “Across seven desktop, server, and ARM64 CPUs, our single-core Rust implementation (2,336 shipped lines, zero \texttt{unsafe} outside OS CSPRNG syscalls, backed by Z3-proved standard $t=0$ SIMD kernels) signs $53\times$--$144\times$ faster...”

**Issue:**  
The abstract still asks the reader to absorb scheme definition, literature scope, side-channel scope, proof scope, implementation assurance, and benchmark headlines all at once. Round-1 asked for a calmer 4-question abstract; V2 is better, but still crowded.

**Suggested rewrite:**  
> “We define and analyze \(\BLINCS := \SLINCS\text{-}128[\mathrm{BLAKE3}]\), a concrete 128-bit stateless hash-based signature scheme built from standard BLAKE3 keyed hashing. This paper complements the generic \(\SLINCS\) reduction in two ways: it maps the abstract assumptions onto the exact BLAKE3 call interfaces used by BLINCS and evaluates those interfaces against the published ARX/BLAKE cryptanalysis literature; and it explains the concrete design choices behind the scheme. Internally, BLINCS restricts tree and chain calls to single-block 8-, 24-, and 40-byte keyed BLAKE3 inputs with fixed counter \(t=0\), leaving the inner message-hash call \(h_1\) as the main multi-block known-key surface. On the measured hosts, BLINCS produces smaller signatures than FIPS 205 \(\SLHDSA\text{-}128\mathrm{s}\) and substantially faster signing and verification.”

That version keeps the scientific point and drops the boast stack.

---

#### P1.2 — Section 2 still is not fully self-contained on address encoding
**Section:** Table `\ref{tab:regmap}` note  
**Quote:**  
> “In \(\addr\), bits \(63..52\) hold \((16\cdot\texttt{0x67}+\mathsf{dom})\); low 52 bits match Table 1 of~\cite{SLINCSGeneric}.”

**Issue:**  
This is the clearest remaining self-containedness failure. A newcomer, implementer, or standards reviewer should not need to open the companion paper to recover the low 52 bits.

**Suggested rewrite:**  
Replace the cross-reference with a **local bitfield table** giving:
- byte order,
- bit ranges,
- field names,
- valid ranges,
- which algorithms write each field.

At minimum, add prose like:
> “\(\addr\) is an 8-byte little-endian word. Bits \(63..52\) encode \(16\cdot\texttt{0x67}+\mathsf{dom}\). The remaining 52 bits encode the layer, subtree/leaf coordinates, and local chain/node indices as listed in Table X. Bit 0 is the least significant bit of byte 0.”

Right now the spec is precise only for readers who already know the companion layout.

---

#### P1.3 — WOTS+ checksum formula is named but not defined
**Section:** Table `\ref{tab:notation}` and “Normative algorithms (compact summary)”  
**Quotes:**  
> “Checksummed Winternitz one-time signature: 64 base-4 message digits + 4 base-4 checksum digits...”  
> “decode base-4 digits \(d_{0..67}\) of \(\mathsf{ckpts}[\ell]\)”

**Issue:**  
The paper says there are 64 message digits and 4 checksum digits, but it never gives the checksum formula. For a standalone paper, that is still missing.

**Suggested rewrite:**  
Add one short normative sentence or displayed formula:
> “Let \(m_0,\ldots,m_{63}\in\{0,1,2,3\}\) be the 64 base-4 digits of the 256-bit checkpoint, least-significant digit first. Define  
> \[
> \mathrm{csum}=\sum_{i=0}^{63}(3-m_i)\in[0,192].
> \]
> Encode \(\mathrm{csum}\) as four base-4 digits \(m_{64},\ldots,m_{67}\), again least-significant digit first. The 68 chain lengths are \(d_c=m_c\).”

That one addition would close a real standalone gap.

---

#### P1.4 — BinFold is referenced often but never fully defined
**Section:** Table `\ref{tab:notation}` and Section 2 algorithms  
**Quotes:**  
> “canonical binary odd-lift fold”  
> “set \(\mathsf{ckpts}[0] = \BinFold_{\texttt{0x7}}(\mathsf{fors\_roots})\)”  
> “fold via \(\BinFold_{\texttt{0xA}}\)”

**Issue:**  
The term is suggestive, but the exact rule is still not fully local. A reader should not have to infer whether odd nodes are duplicated, carried upward unchanged, or handled another way.

**Suggested rewrite:**  
Add a one-paragraph local definition:
> “For a list \(z_0,\ldots,z_{m-1}\) of nodes, one \(\BinFold\) layer hashes each full adjacent pair left-to-right: \(z'_i=C_2(z_{2i},z_{2i+1},\addr_i)\). If \(m\) is odd, the final unpaired node is carried upward unchanged. Iterate until one node remains.”

If the exact rule differs, spell out the actual recurrence just as explicitly.

---

#### P1.5 — Bit parsing of \(D\) should be stated once, explicitly
**Section:** Normative algorithms  
**Quote:**  
> “Parse LSB-first \(\mathsf{leaf} = D[0..33]\) and \(\mathsf{idx}_r = D[34{+}10r..43{+}10r]\)”

**Issue:**  
“LSB-first” is close, but a standalone spec should say what bit 0 means in the byte string.

**Suggested rewrite:**  
> “Parse bits LSB-first, with bit 0 the least significant bit of byte 0 of \(D\). Then  
> \[
> \mathsf{leaf}=\sum_{i=0}^{33} D_i 2^i,\qquad
> \mathsf{idx}_r=\sum_{j=0}^{9} D_{34+10r+j} 2^j.
> \]”

That removes any byte/bit-order ambiguity.

---

#### P1.6 — Three of the nine rationale items still need explicit costs, not only benefits
**Section:** Section 5  
**Quotes:**  
> “Choosing \(H=34\) targets realistic operational signing budgets ...”  
> “Grouping \(\mathsf{ckpts}[0..3]\) up front ... lets a single wire format simultaneously serve...”  
> “our host Rust library requires mixing fresh OS CSPRNG bytes ... with a persisted fast-key-erasure ratcheting state file...”

**Issue:**  
Section 5 is much improved, but several decisions still read as “here is why our choice is good” rather than “here is the cost we accept, and why we accept it.”

**Suggested rewrites:**

For **Decision 3**:
> “Choosing \(H=34\) gives up the \(2^{64}\)-signature upper bound offered by FIPS 205 profiles and narrows headroom for extreme long-lived deployments. We accept that cost because our target operating point is \(q_s \le 10^9\) signatures per key, and at that operating point the shorter top tree materially improves reduction setup cost, overuse behavior, and key-generation cache size.”

For **Decision 8**:
> “This interleaved wire layout is less tree-local to inspect by eye than a tree-major layout and makes manual byte-level debugging somewhat less direct. We accept that cost because the same layout supports both host-side lockstep SIMD verification and low-RAM streaming verification without a second wire contract.”

For **Decision 9**:
> “Dual-source randomness adds persistence, state-management, and deployment complexity that a pure OS-CSPRNG design avoids. We accept that operational cost because nonce unpredictability holds whenever either the platform source or the persisted ratchet remains sound.”

Those additions would make the rationale feel genuinely balanced.

---

### P2 — prose / precision polish

#### P2.1 — Intro tone is mostly good, but one paragraph still leans rhetorical
**Section:** Introduction  
**Quote:**  
> “...surfaces both genuine strengths ... and genuine weak points that require explicit analysis...”

**Issue:**  
This is readable, but a calmer scientific tone would help.

**Suggested rewrite:**  
> “...surfaces both strengths relevant to the published attack record and surfaces that deserve explicit scrutiny...”

---

#### P2.2 — Table 6 discussion is strong, but one phrase remains punchier than necessary
**Section:** `\S\ref{sec:internal_wb}`  
**Quote:**  
> “Why \texttt{data\,||\,addr\_8} beats SPHINCS-order \texttt{addr\_8\,||\,data}...”

**Issue:**  
“beats” sounds a bit colloquial for a spec/analysis paper.

**Suggested rewrite:**  
> “Why \texttt{data\,||\,addr\_8} gives stronger early-round diffusion than \texttt{addr\_8\,||\,data}...”

---

#### P2.3 — The performance prose still over-claims relative to the table’s main comparison
**Section:** Section 6 final paragraph  
**Quote:**  
> “...beating Ed25519 on all 7 hosts, matching/beating FN-DSA-512 on 6/7 hosts, and beating ML-DSA-44 on Zen~5...”

**Issue:**  
Section 6 is presented mainly as a BLINCS-vs-SLH-DSA section. This extra cross-family brag line weakens standards-readiness and fairness, especially because the table itself is keyed to \(\SLHDSA\text{-}128\mathrm{s}\).

**Suggested rewrite:**  
> “Across the seven measured hosts, BLINCS signs \(53.2\times\)–\(143.6\times\) faster and verifies 64 B messages \(13.7\times\)–\(21.9\times\) faster than the reference \(\SLHDSA\text{-}128\mathrm{s}\) implementation. Table~\ref{tab:silicon} gives the per-host medians. Additional cross-family comparisons are informative context rather than direct standards-equivalent comparisons.”

---

#### P2.4 — One explicit fairness sentence would help Section 6
**Section:** “Benchmark methodology and fairness disclosure.”  
**Issue:**  
This section is already much better than Round-1, but it would benefit from one sentence saying plainly what is and is not being compared.

**Suggested addition:**  
> “These measurements compare BLINCS against the upstream reference \(\SLHDSA\text{-}128\mathrm{s}\) implementation rather than against architecture-specific third-party forks; all reported Verify timings include full message hashing and start from verifying-key bytes.”

That gives standards reviewers less room to wonder.

---

#### P2.5 — Table 9 has one apples-to-oranges row
**Section:** Table `\ref{tab:fips}`  
**Quote:**  
> “Formal verification & Lean~4 + HOL Light core lemmas ... ; 115 Z3 asm proofs & EasyCrypt stateful pRHL interactive reduction...”

**Issue:**  
This row mixes formal toolchains, proof scope, and implementation proof artifacts in a way that is not directly comparable.

**Suggested rewrite:**  
Rename the row:
> “Published proof/mechanization style”

and rewrite the cells to emphasize scope, not winner/loser framing:
> “Framework reduction mechanized in Lean 4 / HOL Light; implementation kernels symbolically checked with Z3”  
> “Scheme reduction mechanized in EasyCrypt/pRHL”

That reads as informative rather than competitive.

---

#### P2.6 — Conclusion is solid, but one sentence still feels like an abstract reprise
**Section:** Conclusion  
**Quote:**  
> “Across seven real CPUs, the resulting 2,336-line Rust implementation signs \(53\times\)–\(144\times\) faster and verifies \(14\times\)–\(22\times\) faster...”

**Issue:**  
The conclusion can end a little more quietly.

**Suggested rewrite:**  
> “Our implementation results show that these design choices also translate into substantial concrete speedups over the measured \(\SLHDSA\text{-}128\mathrm{s}\) baseline, while keeping the wire format compact and the code base relatively small.”

---

## 3. Reader-perspective sign-off check

### (a) Newcomer cryptographer / engineer holding only this paper
**Status: not yet signed off**

Why:
- The paper is far more navigable than Round-1.
- The standalone recap works.
- The reader’s guide works.

What still blocks sign-off:
- address low bits still outsourced,
- WOTS+ checksum formula still implicit,
- BinFold rule still implicit,
- LSB-first parsing could be one sentence clearer.

Once those four items are fixed, this perspective is in good shape.

---

### (b) Standards reviewer comparing BLINCS to FIPS 205 SLH-DSA
**Status: close, with one more tone/precision pass**

Why:
- The new FIPS delta section is exactly the right move.
- The normative/informative labeling helps.
- The performance methodology is substantially fairer and clearer than Round-1.

What still blocks full sign-off:
- abstract still too dense,
- a few rationale items need explicit costs,
- Section 6 still includes some extra comparative salesmanship,
- Table 9 has one row that reads as slightly too competitive rather than simply descriptive.

With those edits, this becomes much more standards-ready.

---

### (c) Skeptical ARX / hash cryptanalyst checking scope and honesty
**Status: largely signed off**

Why:
- The manuscript is much more honest about the real surfaces now.
- It explicitly isolates \(h_1\) as the widest known-key surface.
- It separates formal reduction claims from empirical diagnostics better than Round-1.
- Table 6’s caption is especially good in scoping DRAT/Markov evidence.
- The physical-attacks subsection is candid and useful.

Remaining cautions:
- keep trimming emphatic wording,
- keep the distinction sharp between “rules out published preconditions” and “proves no attack exists,”
- keep rationale claims balanced with their costs.

This perspective is already the strongest of the three.

---

## Bottom line

**Round-1 findings were addressed well enough that the paper now has the right overall structure.**  
The remaining work is **not** a redesign. It is one targeted pass for:

1. **true standalone completeness in Section 2**,  
2. **balanced trade-off language in Section 5**, and  
3. **slightly calmer, more standards-grade prose in the abstract and Section 6**.

After that pass, I would expect this to move from **Needs revision** to **Minor polish**.
