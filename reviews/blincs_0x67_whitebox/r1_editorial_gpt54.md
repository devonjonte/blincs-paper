Below is an editorial review of `BLINCS_WHITEBOX_AND_RATIONALE.tex` as a standalone companion to `SLINCS_GENERIC_REDUCTION.tex`, from the three requested reader perspectives.

## Executive verdict

This draft has **strong technical substance** and a **clear underlying architecture**, but in its current form it reads more like a compressed evidence dump than a paper optimized for top-venue readers. Its main risks are:

1. **The abstract and opening pages overrun the reader’s working memory.**
2. **The paper does not yet stand fully on its own for a newcomer.**
3. **Normative specification, cryptanalytic evidence, design rationale, and performance advocacy are too interleaved.**
4. **The rationale section reads more like a ledger than an argument.**
5. **The tone sometimes sounds promotional or adversarial rather than calm, standards-grade, and reviewer-friendly.**

The fix is not “cut more facts.” The fix is to **reorder**, **stage definitions**, and **make each section do one job**.

---

# Priority-ordered revisions

## P0: Restructure the first 2 pages
Highest impact.

### Current problem
The abstract and introduction front-load:
- scheme definition,
- parameter table prose,
- reduction refinements,
- five barrier claims,
- cryptanalysis survey,
- performance results,
- implementation verification,
- quantum bounds,
- fault defense,

all before the reader has a mental model of the scheme.

### Recommendation
Rewrite the abstract to answer only four questions:
1. What is BLINCS?
2. Why does this paper exist in addition to the generic reduction paper?
3. What are the main white-box findings?
4. What are the concrete implementation/performance takeaways?

Then rewrite the intro to:
- give a **one-paragraph BLINCS recap**,
- explain the companion relationship,
- state **three contributions**,
- include a **reader’s guide**.

### Suggested abstract shape
Current abstract is technically impressive but too dense for all three audiences. A better structure:

- **Sentence 1–2:** define BLINCS and relation to SLINCS/BLAKE3.
- **Sentence 3–4:** what this paper adds beyond the generic reduction.
- **Sentence 5–7:** main security result in plain language: “any forgery must realize one of five tightly constrained single-call breaks of standard BLAKE3, and the BLINCS interface removes key freedoms used by known attacks.”
- **Sentence 8–9:** main design-rationale result: “we explain each major design choice and quantify its effect on security, code simplicity, and speed.”
- **Sentence 10:** one compact performance claim.

Do **not** try to fit the five barriers, exact theorem refinements, several attack classes, Z3 counts, seven CPU numbers, and microcontroller results into the abstract.

---

## P1: Add a short standalone “scheme recap” section before deep notation
Highest impact for newcomer and standards reviewer.

### Current problem
A newcomer holding only this paper hits undefined or under-motivated terms immediately:
- FORS
- WOTS+
- hypertree
- domain \texttt{0x5}, \texttt{0x9}, etc.
- \(C_1, C_2, \BinFold\)
- \(H_{\mathrm{msg}}\)
- \(P\), \(\addr\), \(\roottt\)
- \(\SMUD\), \(\ITSR\), \(\SMoPRE\), etc.

The intro says “companion paper” so often that the paper feels dependent on it.

### Recommendation
Insert a subsection after the introduction:

**“BLINCS in one page”** or **“Standalone recap of the scheme”**  
Include:
- what the public key contains,
- what the secret seed contains,
- how signing works at a high level,
- where BLAKE3 is used,
- what the 64-bit address is for,
- where FORS and WOTS+ appear,
- what the fixed internal widths are.

A small figure or boxed summary would help enormously.

---

## P2: Separate “normative specification” from “analysis and advocacy”
Highest impact for systems engineers.

### Current problem
The specification section mixes:
- normative constants and byte layouts,
- compression-count discussion,
- caching choices,
- implementation names,
- KAT coverage,
- performance-adjacent commentary.

That makes it harder for an implementer to answer: **what exactly must I implement?**

### Recommendation
In `\section{Concrete Specification...}`, keep only:
- primitive instantiation,
- exact parameters,
- address/domain rules,
- call mapping,
- wire format,
- KAT identifiers.

Move these out:
- cache notes,
- host/microcontroller caching strategy,
- “mean with separate batched pass,”
- implementation parity narrative beyond one sentence,
- performance counts unless clearly labeled as informative.

Add explicit labels:
- **Normative**
- **Informative**

Even a short note helps:
> “This section is normative except where marked informative.”

---

# Perspective 1: newcomer cryptographer holding only this paper

## Overall assessment
As written, this paper is **not yet fully self-sufficient** for a newcomer. The technical claims may be right, but the exposition assumes too much of the companion paper’s vocabulary and proof culture.

## What works
- The three-pillar framing is good.
- The register-level table is concrete.
- The five-barrier structure is memorable.
- The paper repeatedly distinguishes formal theorems, empirical evidence, and structural arguments; that is excellent.

## Main newcomer blockers

### 1. Terms appear before they are defined
Most acute in the abstract and first two sections. Examples:
- “universal four-layer hypertree”
- “FORS \(15\times 2^{10}\)”
- “standard checksummed WOTS+”
- “odd-lift folding”
- “\(\SMUD\), \(\SMOW\), \(\ITSR\), \(\SMPRE\)”
- “free-start,” “DL bias,” “cube saturation,” “Value-SAT preimage cliff”

A newcomer reader should not need the companion paper to decode the first page.

### 2. The argument does not yet stand cleanly on its own
The paper says what it adds beyond the generic reduction paper, but it does not yet give enough local background to let this paper stand alone.

### 3. Too many local names too early
B1–B5, \(C_1\), \(C_2\), \(h_1\), \(K_{\mathrm{msg}}\), \(\HR\), \(\Diag\), \(\Sigma\), “active slice,” “outer-key flags,” “continuation-CV flags”: these are all manageable individually, but not at current density.

## Concrete edits for newcomer accessibility

### Add a “Definitions and notation used in this paper” box
Near the end of the introduction:
- `P`: 32-byte public seed
- `root32`: 32-byte top root
- `addr8`: 8-byte domain-separated address
- `C1`: 16-byte compression on `data || addr8`
- `C2`: 16-byte or 32-byte two-input compression
- `H_msg`: three-call message digest pipeline
- FORS, WOTS+, hypertree: one-line definitions

### Add a reader’s guide
Example:
> Sections 2–3 define the concrete scheme and the exact interfaces that any forgery must break. Section 4 evaluates those break interfaces against existing BLAKE3 cryptanalysis. Section 5 explains the design choices and implementation consequences. Readers interested primarily in implementation can read Sections 2 and 5 first.

### Reduce theorem statement load in body prose
Theorems are fine, but the prose before Theorem 1 is overloaded. Add a one-sentence gloss before each theorem:
- what the theorem says,
- why the reader should care.

Example:
> “The next theorem reduces variable-length message hashing to a bounded set of single-call BLAKE3 compression assumptions, so that the white-box analysis can focus on one compression interface at a time.”

---

# Perspective 2: systems engineer implementing or auditing the library

## Overall assessment
This paper already contains much of what an implementer wants, but it needs a **cleaner contract surface**.

## What works
- Table `regmap` is excellent and probably the strongest implementation-facing element.
- The wire layout is concrete.
- KAT mention is useful.
- Explicit output widths and input shapes are strong.
- Fault-hardening discussion is valuable.

## Main implementation gaps

### 1. Missing end-to-end pseudocode
The implementer sees pieces, but not a compact execution flow.

### Recommendation
Add pseudocode or a flow diagram for:
- `KeyGen`
- `Sign`
- `Verify`

Even half a page would help more than another dense paragraph.

### 2. Normative vs implementation-specific behavior is blurred
Examples:
- default-on self-verification,
- glitch-hardening,
- thread-local scratch,
- lockstep waves,
- cache sizes,
- host vs MCU choices.

A library engineer needs to know:
- what is part of the scheme,
- what is required for conformance,
- what is only one implementation strategy.

### Recommendation
Mark implementation-specific defenses clearly:
> “The following measures are implementation recommendations rather than part of the BLINCS wire-level specification.”

### 3. Wire format paragraph is hard to audit
The interleaved signature layout is precise, but hard to mentally parse.

### Recommendation
Replace the current layout formula with:
- one compact prose sentence,
- one table with columns: field, count, bytes each, total bytes, signing stage, verification stage.

That will help both implementers and reviewers.

### 4. KAT paragraph is too compressed
Implementation readers need reproducibility.

### Recommendation
Split it into:
- KAT file identity,
- message classes covered,
- negative tests covered,
- reference implementations used.

## Implementation-focused line edits

### Current
> “Five independent implementations... achieve bit-exact parity on the frozen KAT file...”

### Better
> “We validated the specification against five independent implementations: host Rust `Signet`, `#![no_std] CompactSignet`, the `blincs-verify` slice and streaming verifiers, a Python reference, and a C11 generator. All five reproduce the frozen KAT file `blincs_0x67_kat.json` bit-for-bit.”

This reads as an audit claim, not a boast.

---

# Perspective 3: skeptical standards reviewer comparing to NIST FIPS 205

## Overall assessment
This is the perspective most likely to resist the current draft’s tone.

A standards reviewer will ask:
1. Is BLINCS clearly defined as a **new scheme**, not a FIPS 205 instance?
2. Are all departures from FIPS 205 explicit and justified?
3. Are security claims scoped carefully across classical / quantum / multi-user / overuse settings?
4. Are benchmark comparisons fair, reproducible, and non-misleading?
5. Does the rationale argue from reviewer-relevant criteria, or mainly from internal preferences?

## Current friction points

### 1. Comparison to FIPS 205 is spread across the paper
You compare against `SLH-DSA-128s` repeatedly, but the reader never gets one clean delta sheet.

### Recommendation
Add a dedicated section or appendix:
**“BLINCS vs. FIPS 205 SLH-DSA: exact deltas”**
with rows:
- primitive family,
- public key format,
- address format,
- message hashing structure,
- chain width,
- hypertree height/layers,
- internal compression shape,
- signature size,
- conformance/interoperability status,
- assumptions removed/changed,
- security caveats.

### 2. Tone sometimes overstates certainty
Phrases like:
- “statically kills”
- “trivially opt-in”
- “honest residual boundary”
- “standout”
- “flagship”
- “dramatically widen”
- “best-studied”
- “cleanly”
- “literally UNSAT”

read less like a standards submission and more like internal advocacy.

### Recommendation
Use reviewer-safe verbs:
- “rules out the preconditions of”
- “prevents”
- “removes”
- “isolates”
- “we observed”
- “we measured”
- “within our model”
- “under these assumptions”

### 3. Quantum claims need framing discipline
The current text is thoughtful, but a standards reviewer will want:
- exact security notion,
- what “\(\ge 2^{128}\)” means,
- whether it is query complexity, time-area product, or attack cost,
- whether the comparison is apples-to-apples with FIPS/NIST language.

### Recommendation
Add a framing sentence before the quantum subsection:
> “This subsection discusses physical parallel quantum attack cost in the \(AT\) model; it does not replace the standard \(N/2\)-query generic quantum security statement used in the companion reduction paper.”

### 4. Performance comparisons need one fairness sentence
Standards reviewers are sensitive here.

Add:
- compiler settings,
- quiet-machine controls,
- benchmark source availability,
- whether verification includes message hashing,
- whether comparisons use published reference or optimized implementations.

---

# Macro-structure and narrative arc

## What the current arc is
1. Define BLINCS.
2. Tighten generic reduction to single-call BLAKE3.
3. Survey attacks and extract five barriers.
4. Explain rationale.
5. Show performance.

This is a sound scientific arc.

## What is missing
The reader needs one earlier answer to:
**“What exactly is the concrete design before you start refining its proof obligations?”**

## Recommended structure
I would reorder to:

1. **Introduction**
   - problem
   - what this paper contributes beyond the generic paper
   - one-paragraph scheme recap
   - reader’s guide

2. **Concrete BLINCS specification**
   - primitive instantiation
   - parameters
   - address/domain map
   - wire format
   - KATs
   - short signing/verifying pseudocode

3. **From BLINCS forgery to five single-call BLAKE3 break classes**
   - theorem-level decomposition
   - very short plain-language summary after each theorem

4. **Integrated white-box analysis of those five break classes**
   - a summary table first
   - then five barrier subsections

5. **Design rationale**
   - organized by decisions, not by abstract criteria

6. **Performance and implementation evidence**
   - host and MCU results
   - verification of kernels
   - implementation notes

7. **BLINCS vs FIPS 205 / SPHINCS+**
   - optional but strongly recommended

8. **Conclusion**

The main change: move performance details out of the rationale section and add a dedicated FIPS-comparison section.

---

# Section-by-section editorial review

## Title
### Current
> Concrete Specification, Integrated White-Box Cryptanalysis, and Design Rationale

Good and descriptive.

### Suggestion
Consider shortening slightly:
> Concrete Specification, White-Box Cryptanalysis, and Design Rationale

“Integrated” can stay if important, but the current title is already long.

---

## Abstract

## Strengths
- Ambitious and technically rich.
- Distinguishes this paper from the generic reduction paper.
- Conveys that this is not just “BLAKE3 plugged in.”

## Problems
- Too long and too dense.
- Too many parentheticals and numerics.
- Assumes reader already knows the framework.
- Reads more like compressed notes than a polished abstract.

## Specific edit guidance
Cut or move from the abstract:
- exact PID,
- exact layer vector,
- exact WOTS checksum digit count,
- theorem numbers,
- oracle-separation details,
- empirical bias factors,
- per-device timing triplets,
- Z3 kernel counts,
- “2.0/7 rounds” style details.

Keep:
- concrete instantiation,
- standalone BLAKE3 claim,
- any forgery reduces to five constrained single-call break classes,
- five structural barriers,
- rationale + measured speedup.

### Example opening rewrite
Current opening sentence is overloaded. A calmer version:
> We define and analyze \(\BLINCS = \SLINCS\text{-}128[\mathrm{BLAKE3}]\), a concrete stateless hash-based signature scheme that instantiates the primitive-agnostic \(\SLINCS\) framework with standard, unmodified BLAKE3 keyed hashing.

Then:
> This paper complements the generic reduction paper in two ways. First, it maps every relevant security assumption for BLINCS onto tightly constrained single-call uses of the BLAKE3 compression function and evaluates those uses against the published ARX and hash-function cryptanalysis literature. Second, it explains the concrete design choices behind BLINCS and their effects on security, implementation simplicity, and measured performance.

That immediately opens the door for all three reader types.

---

## Introduction and companion scope

## Strengths
- The three-pillar structure is good.
- “Why integrated analysis matters” is conceptually strong.
- “Epistemic discipline” is excellent in principle.

## Problems
- It still presumes too much prior knowledge.
- It starts at high abstraction, then dives quickly into details.
- `Epistemic discipline` would land better after the reader knows the scheme.

## Edit recommendations
- After the three pillars, add a one-paragraph scheme recap.
- Consider moving `Epistemic discipline` to the end of the introduction or to the beginning of the white-box section.
- Add a short sentence stating:
  > “This paper is self-contained for the concrete 128-bit BLAKE3 instantiation; the companion paper supplies the primitive-agnostic reduction framework.”

That sentence matters.

---

## Concrete specification section

## Strengths
- Substantive.
- `regmap` table is highly valuable.
- Exactness is strong.

## Problems
- The BLAKE3 compression recap is too long for the main narrative unless the paper truly needs register-by-register reasoning immediately.
- The section mixes spec with explanatory burden.
- The “locked parameters” subsection could use a summary table before the register map.

## Recommendation
Add a small overview table before `regmap`:
- node width,
- public key bytes,
- signature bytes,
- hypertree,
- FORS,
- WOTS+,
- internal compression shapes,
- message hash structure.

Then keep `regmap` as the definitive low-level table.

### Paragraph-flow fix
The paragraph beginning:
> “Table~\ref{tab:regmap} maps every single \(\BLINCS\) domain...”
is strong. Move more of the interpretive load there and shorten the earlier BLAKE3 mechanics unless later proofs depend on every stated detail.

---

## Decomposition section

## Strengths
- Scientifically important.
- Theorems are meaningful.
- The “failure immunity” theorem is a good differentiator.

## Problems
- The narrative bridge into the theorems is thin.
- The theorems are large and read like destination text, not paper text.
- A skeptical reader will want a plain-language summary after each theorem.

## Recommendation
After each theorem, add a one-sentence takeaway:
- Theorem 1: variable-length message hashing reduces to bounded single-call classes.
- Theorem 2: message-hash collisions extract to aligned single-call events.
- Theorem 3: BLINCS does not need CR or decisional SMUD in the strong form common in generic proofs.
- Theorem 4: catastrophic failures outside the active slice do not affect BLINCS.

That will stabilize comprehension.

---

## White-box cryptanalysis section

## Strengths
- This is the paper’s intellectual center.
- The five barriers are memorable and plausibly persuasive.
- You distinguish theorem-backed and empirical observations.

## Problems
- The section is still very dense.
- Table `lit` and the subsections partially repeat each other.
- Some phrasing sounds like debate-club triumph rather than measured cryptanalytic writing.

## Recommendation
Open the section with a short roadmap:
> “This section proceeds in two steps. Table X identifies the five single-call break classes that a forgery would need. The following subsections explain why the concrete BLINCS/BLAKE3 interface removes freedoms used in published attacks.”

That tells the reader how to use the section.

### Tone edits
Replace:
- “statically kills”
- “trivially”
- “exact cliff”
- “plunges”
- “straight into pure sampling noise”

with:
- “rules out”
- “prevents”
- “creates”
- “reduces”
- “reaches the noise floor of our experiment”

Much better for S&P/USENIX/IACR review culture.

---

## Design rationale section

## This is where the paper most needs restructuring.

### Current problem
The section promises “decision-by-decision design rationale,” but then organizes primarily by **criteria**:
- Security
- Value of reductions
- Simplicity
- Performance

That causes two issues:
1. It duplicates the ledger table.
2. It does not read like a persuasive design narrative.

### Why it feels checklist-like
Readers want to see:
- decision,
- alternatives,
- tradeoff,
- why the chosen point is best.

The current structure instead says:
- here is a criterion,
- here are many wins under that criterion.

That is informative, but not yet persuasive.

## Strong recommendation
Reorganize the rationale section by **design choice**, not by criterion.

### Better subsection structure
For example:
1. Why standard BLAKE3 keyed hashing at \(t=0\)
2. Why a 64-byte verification key \(P \| root\)
3. Why \([7,7,8,12]\) and FORS \(15 \times 2^{10}\)
4. Why \(w=4\) and zero grinding
5. Why binary folding and 40-byte internal caps
6. Why `data || addr8`
7. Why 3-call `H_msg`
8. Why the interleaved wire format
9. Why dual-source randomness for host signers

Each subsection can use the same pattern:
- **Choice**
- **Rejected alternative**
- **Security consequence**
- **Implementation consequence**
- **Performance consequence**

That would make the section feel argued rather than enumerated.

---

## Performance section

## Strengths
- Impressive evidence.
- Good breadth across CPUs and MCUs.
- Concrete controls are stated.

## Problems
- It arrives buried inside rationale.
- Too many results are repeated in prose and table.
- Abstract already spends too much budget on performance.

## Recommendation
Make performance its own section. In prose, state verdicts; let the table hold the numbers.

### Example
Instead of listing many individual timings in the paragraph, say:
> “Across seven benchmark hosts, BLINCS signs \(53\times\)–\(144\times\) faster and verifies \(14\times\)–\(22\times\) faster than FIPS 205 SLH-DSA-128s. Table~\ref{tab:silicon} gives per-host medians.”

That is all the paragraph needs.

---

# Tables and prose: reinforce, don’t repeat

## General issue
Several tables are good, but the prose often re-lists their contents rather than extracting the conclusion.

## Best table
`Table~\ref{tab:regmap}`: strong, unique value.

## Tables needing tighter prose coordination
- `tab:lit`
- `tab:orient`
- `tab:silicon`
- `tab:decisions`

## Recommendation pattern
For each table:
1. One sentence before it: what question the table answers.
2. One sentence after it: what conclusion the reader should take away.

### Example for `tab:orient`
Before:
> “Table~\ref{tab:orient} compares four input layouts to answer one design question: where should the 8-byte address sit within the BLAKE3 block?”

After:
> “The consistent result is that placing attacker-controlled data first removes round-0 diagonal-only attacker words and gives the strongest early-round diffusion in all three experiments.”

That is better than repeating every numeric cell.

---

# Positive/direct active phrasing

## Overall
The paper often uses active voice effectively. The main issue is not passivity; it is **excess compression plus combative phrasing**.

## Problematic style patterns
- “kills”
- “statically blocked”
- “trivially opt-in”
- “best-in-class”
- “flagship”
- “standout”
- “honest residual boundary”
- “exact cliff”
- “zero spare DoF collapse”

These phrases are memorable, but many will irritate standards reviewers and some security reviewers.

## Recommended style shift
Aim for:
- calm,
- direct,
- falsifiable,
- explicit about evidence type.

### Examples

#### Current
> “frozen \(V^0\) + \(\Delta m[9]=0\) statically kills~\cite{Hao23}”

#### Better
> “BLINCS fixes \(V^0\) and forces \(\Delta m[9]=0\) on all internal calls, removing the two preconditions used by Hao et al.’s 7-round boomerang distinguisher.”

---

#### Current
> “plunges by \(28.3\times\)”

#### Better
> “drops by a factor of \(28.3\) in our experiment”

---

#### Current
> “straight into pure sampling noise”

#### Better
> “to the noise floor of our measurement”

---

#### Current
> “trivially opt-in at application layer”

#### Better
> “can be added at the application layer without changing the BLINCS wire format”

---

# Filler, jargon, and wall-of-text bloat

## Main diagnosis
The paper’s problem is not classic filler. It is **high-density jargon accumulation** and **multi-claim paragraphs**.

## Frequent wall-of-text locations
- abstract
- intro paragraphs after the three pillars
- theorem lead-ins
- Barrier 4 paragraph
- rationale section paragraphs
- performance paragraph before `tab:silicon`
- conclusion

## Fix pattern
Split whenever a paragraph currently does more than one job.

### Example: Barrier 4
The paragraph currently does:
1. explain why Markov misuse matters,
2. summarize Xu et al.,
3. describe reproduced experiments,
4. present key-dependent SAT/UNSAT result,
5. present tweak de-correlation result,
6. conclude across WOTS+ steps.

That should be at least **three paragraphs**.

---

# Concrete line-level edits by impact

## Abstract

### Current
> “We define and analyze \(\BLINCS := \SLINCS\text{-}128[\text{BLAKE3}]\) (\(\mathsf{PID}=\texttt{0x67}\)), the flagship concrete instantiation...”

### Edit
Replace “flagship concrete instantiation” with:
> “a concrete 128-bit instantiation”

Reason: more neutral, less promotional.

---

### Current
> “literal, unmodified standard BLAKE3”

### Edit
Use once, then shorten to:
> “standard BLAKE3 keyed hashing”

Reason: avoids rhetorical repetition.

---

### Current
> “This companion paper delivers two pillars that a primitive-agnostic reduction alone cannot provide.”

### Edit
Better:
> “This paper complements the primitive-agnostic reduction in two ways.”

Reason: cleaner and less grandiose.

---

### Current
Long sentence starting:
> “First, we perform an integrated white-box cryptanalysis...”

### Edit
Split into 3 sentences:
1. what analysis you perform,
2. what forgery reduces to,
3. what the five barriers are.

---

### Current
Long sentence starting:
> “Second, we present the complete decision-by-decision design rationale...”

### Edit
Trim the implementation boast stack. Move Z3 counts and exact timings to body.

---

## Introduction

### Current
> “Analyzing \(\SLINCS\text{-}128\) as a black-box tree and analyzing 7-round BLAKE3 as a standalone 64-byte-to-256-bit hash function both miss crucial interactions.”

### Edit
Strong sentence. Keep.

### Follow-up edit
After this paragraph, add:
> “We therefore describe the concrete BLINCS interface first, then reduce forgery to a small set of constrained BLAKE3 break classes, and only then compare those classes to the published cryptanalytic record.”

This gives the narrative map the paper currently lacks.

---

## Specification section

### Current subsection title
> “Locked Parameters, Register-Level Instantiation Map, and Canonical KATs”

### Edit
Split into:
- `Parameters`
- `Call map onto BLAKE3`
- `Signature format and KATs`

Reason: easier scanning.

---

### Current
> “Notice a defining structural invariant...”

### Edit
Keep the idea, but format as a displayed design invariant:
> **Invariant.** Every internal tree, chain, and secret-PRF call uses \(t=0\), \(d=27\), and \(b \in \{8,24,40\}\), so \(m[10..15]=0\) on all 40-byte calls and \(m[6..15]=0\) on all 24-byte calls.

Reason: this is a key recurring fact.

---

## Decomposition section

### Current section title
> “Single-Call \(f_B\) Decomposition and Non-Tautological Failure Immunity”

### Edit
Good technically, but consider:
> “Reducing BLINCS forgery to constrained single-call BLAKE3 breaks”

Reason: clearer to non-specialists.

---

### Current
> “Before performing white-box ARX cryptanalysis on 7-round \(f_B\), we tighten and lower that interface directly onto the single 64-byte compression function \(f_B\)...”

### Edit
Simplify:
> “Before analyzing BLAKE3 cryptanalytically, we reduce every relevant BLINCS assumption to a small set of single-call BLAKE3 compression interfaces.”

Reason: shorter and clearer.

---

## White-box section

### Current title
> “Integrated White-Box Cryptanalysis of BLINCS vs. Literature”

### Edit
Consider:
> “Integrated white-box analysis against the published BLAKE3/ARX literature”

Reason: more precise and less colloquial.

---

### Barrier 2
#### Current
> “Zero-DoF collapse of message modification...”

### Edit
Safer:
> “Why 24-byte \(C_1\) leaves no spare message freedom”

Reason: more explanatory, less sloganized.

---

### Barrier 3
Good substantive section. The orientation comparison is one of the most persuasive design-rationale pieces in the paper.

Add one setup sentence:
> “This section addresses a concrete design choice that a standards reviewer or implementer would otherwise treat as arbitrary: whether the 8-byte address precedes or follows the node data.”

That helps.

---

## Rationale section

### Current opening
> “Every significant decision in BLINCS... was weighed against four explicit criteria...”

### Edit
Good conceptually. But if you keep the current organization, add:
> “Table~\ref{tab:decisions} summarizes the decisions. The following subsections interpret that ledger from four reviewer-facing perspectives.”

That at least explains why the section is criteria-based.

Still, I recommend reorganization by decision.

---

## Conclusion

### Current
The conclusion reintroduces many precise claims and metrics.

### Edit
Tighten to:
- one sentence on what BLINCS shows,
- one sentence on the integrated analysis result,
- one sentence on implementation/performance,
- four concise future directions.

The current conclusion still feels like an abstract reprise.

---

# LaTeX and presentation

## Good choices
- clean package set
- `microtype`
- `booktabs`
- `tabularx`
- theorem environments
- `\texorpdfstring` used where needed

## Recommended LaTeX improvements

### 1. Add `enumitem`
The companion file already uses it. This paper should too. It will help trim list spacing and improve consistency.

### 2. Use `siunitx`
You have lots of units:
- ms
- µs
- bytes
- KiB
- MiB
- factors
- percentages

`siunitx` would improve consistency and table alignment.

### 3. Consider `cleveref`
You have many theorem/table/section references. `cleveref` would reduce manual phrasing noise and improve consistency.

### 4. Tone down hyperlink colors for printability
Blue/green links are fine for drafts, but top-venue submissions often prefer black or dark unobtrusive links.

### 5. Reduce boldface in body text
Right now bold is doing too much rhetorical work. Reserve it for section-level takeaways or theorem names, not many inline emphases.

### 6. Convert some `\paragraph{}` run-ins to actual subheadings
Several run-in paragraphs are too long. They create walls of text. Promote some to `\subsubsection*{...}` or short displayed headings.

### 7. Consider an appendix for extreme low-level detail
Candidates:
- full BLAKE3 mechanics recap,
- some exact attack-record numerics,
- extended performance methodology,
- some KAT detail.

Main paper benefits from a cleaner spine.

---

# Companion-paper cohesion

The two papers fit together conceptually, but this one currently leans too hard on the other.

## What already aligns well
- three-level distinction between abstract reduction and concrete instantiation
- shared terminology
- explicit reference to the generic proof obligations
- consistent emphasis on falsifiable assumptions

## What to improve
This paper should say, early and plainly:

- The generic paper proves security of the framework from abstract primitive properties.
- This paper does three concrete things:
  1. instantiate with standard BLAKE3,
  2. collapse the abstract assumptions to specific BLAKE3 interfaces,
  3. analyze those interfaces against known attacks and implementation constraints.

That relation should be visible in the intro and repeated in a one-sentence bridge at the start of Sections 2 and 3.

---

# Best next-edit plan

If you want the highest return with the fewest edits, do these five in order:

1. **Rewrite the abstract** to half its current density.
2. **Add a one-page standalone scheme recap** after the introduction.
3. **Mark normative vs informative content** in the specification section.
4. **Reorganize the design rationale by design decision** rather than by criterion.
5. **Normalize tone**: replace promotional or combative phrasing with calm, standards-grade claims.

---

# Bottom line

This draft has the ingredients of a strong companion paper:
- a clear purpose,
- real technical contributions beyond the generic reduction,
- concrete cryptanalytic framing,
- persuasive implementation evidence.

Its main need is **editorial staging**. Right now the paper often asks the reader to hold too many facts before giving them the map. Once you simplify the opening, separate the specification from the advocacy, and convert the rationale from ledger to argument, the paper will read as a deliberate scientific document rather than a dense repository export.

If you want, I can next produce either:
1. a **proposed revised abstract and introduction**, or
2. a **section-by-section rewrite plan with replacement prose** for the most important paragraphs.
