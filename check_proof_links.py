#!/usr/bin/env python3
"""Generate and verify clickable Lean 4 + HOL Light proof links for BLINCS_SECURITY_REDUCTION.tex.

Usage:
  python3 check_proof_links.py --write   # regenerate proof_links.tex from live proof line numbers
  python3 check_proof_links.py --check   # verify proof_links.tex and BLINCS_SECURITY_REDUCTION.tex stay in sync
"""

import argparse
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
DEFAULT_BASE_URL = "https://github.com/servil-software-factory/blincs-paper/blob/main"
OUT_TEX = os.path.join(ROOT, "proof_links.tex")
PAPER_TEX = os.path.join(ROOT, "BLINCS_SECURITY_REDUCTION.tex")

# (key, kind, scope_label, lean_relpath, lean_theorem, hol_relpath, hol_theorem)
# kind == "full"    -> full mathematical statement proved from first principles
# kind == "partial" -> algebraic reduction / structural cut / exact-rational ledger proved;
#                      interactive oracle / QROM steps proved in paper prose
CONCORDANCE = [
    (
        "construction1",
        "full",
        "wire size, H=31, domains < 2^58",
        "lean/Blincs128/Params.lean",
        "sigBytes_eq",
        "hol_light/params.ml",
        "SIG_BYTES_EQ",
    ),
    (
        "lemma0",
        "full",
        "disjointness & within-domain injectivity",
        "lean/Blincs128/Params.lean",
        "packDom_disjoint",
        "hol_light/params.ml",
        "PACK_DOM_DISJOINT",
    ),
    (
        "wotsc_slice",
        "full",
        "exact finite-set cardinality & antichain",
        "lean/Blincs128/WotsC.lean",
        "slice72_card_exact",
        "hol_light/wots_c.ml",
        "SLICE72_SET_CARD_EXACT",
    ),
    (
        "thm1",
        "partial",
        "game-hop & union-bound algebra; Claims 1--6 in prose",
        "lean/Blincs128/StandardModel.lean",
        "theorem1_euf_cma",
        "hol_light/standard_model.ml",
        "THEOREM1_EUF_CMA",
    ),
    (
        "lemma1",
        "full",
        "tweaked arbitrary-index 0x63 trace reduction",
        "lean/Blincs128/TraceClassification.lean",
        "blincs0x63_forgery_forces_blake3_break_or_itsr",
        "hol_light/trace_classification.ml",
        "BLINCS0X63_FORGERY_FORCES_BLAKE3_BREAK_OR_ITSR",
    ),
    (
        "cor1",
        "full",
        "unused WOTS+C key immediate chain inversion",
        "lean/Blincs128/TraceClassification.lean",
        "wots_layer_cut_general",
        "hol_light/trace_classification.ml",
        "WOTS_LAYER_CUT_GENERAL",
    ),
    (
        "prop1",
        "partial",
        "parts (1) & (3) algebra; part (2) in prose",
        "lean/Blincs128/StandardModel.lean",
        "prop1_1_hybrid_telescope",
        "hol_light/standard_model.ml",
        "PROP1_1_HYBRID_TELESCOPE",
    ),
    (
        "prop2",
        "full",
        "single-call structured domains & raw-chunk isolation",
        "lean/Blincs128/Params.lean",
        "raw_chunk_disjoint_from_structured",
        "hol_light/params.ml",
        "RAW_CHUNK_DISJOINT_FROM_STRUCTURED",
    ),
    (
        "fors_binom",
        "full",
        "exact Binomial FORS occupancy (zero Poisson gap)",
        "lean/Blincs128/ForsOccupancy.lean",
        "fors_binom_A1_1e9_le_A1_ub",
        "hol_light/fors_occupancy.ml",
        "FORS_BINOM_A1_1E9_LE_A1_UB",
    ),
    (
        "thm2",
        "partial",
        "exact ledger & Binomial FORS; oracle coupling in prose",
        "lean/Blincs128/ForsOccupancy.lean",
        "theorem2_qc64_1MiB_binom_closed",
        "hol_light/fors_occupancy.ml",
        "THEOREM2_QC64_1MIB_BINOM_CLOSED",
    ),
    (
        "cor4",
        "partial",
        "exact multi-user ledger (U = 2^40, 10^15)",
        "lean/Blincs128/SecurityBounds.lean",
        "corollary4_U1e15_qc64_1MiB",
        "hol_light/security_bounds.ml",
        "COROLLARY4_U1E15_QC64_1MIB",
    ),
    (
        "thm5",
        "partial",
        "exact QROM ledger; quantum hybrids in prose",
        "lean/Blincs128/SecurityBounds.lean",
        "theorem5_U1e15_Q40_64B",
        "hol_light/security_bounds.ml",
        "THEOREM5_U1E15_Q40_64B",
    ),
    (
        "lemmaA1",
        "partial",
        "differing-signature SUF-CMA partition cut",
        "lean/Blincs128/Extensions.lean",
        "suf_cma_diff_partition",
        "hol_light/standard_model.ml",
        "SUF_CMA_DIFF_PARTITION",
    ),
    (
        "thmA1",
        "partial",
        "SUF-CMA advantage union-bound algebra",
        "lean/Blincs128/Extensions.lean",
        "suf_cma_advantage_bound",
        "hol_light/standard_model.ml",
        "SUF_CMA_ADVANTAGE_BOUND",
    ),
    (
        "thmB1",
        "partial",
        "DEO cut & EO exact ledger",
        "lean/Blincs128/SecurityBounds.lean",
        "eo_ledger_qc40",
        "hol_light/security_bounds.ml",
        "EO_LEDGER_QC40",
    ),
    (
        "thmB2",
        "partial",
        "BUFF MBS structural cut; DMV transfer in prose",
        "lean/Blincs128/Extensions.lean",
        "buff_mbs_cut",
        "hol_light/standard_model.ml",
        "BUFF_MBS_CUT",
    ),
    (
        "thmC1",
        "partial",
        "exact adaptive-corruption QROM ledger",
        "lean/Blincs128/SecurityBounds.lean",
        "theoremC1_U1e15_Q40_64B",
        "hol_light/security_bounds.ml",
        "THEOREM_C1_U1E15_Q40_64B",
    ),
    (
        "thmD3",
        "partial",
        "exact AI-QROM ledger (S = 2^40, 2^60)",
        "lean/Blincs128/SecurityBounds.lean",
        "theoremD3_AIQROM_S60",
        "hol_light/security_bounds.ml",
        "THEOREM_D3_AIQROM_S60",
    ),
]


def find_line(relpath: str, pattern: str, label: str) -> int:
    abspath = os.path.join(ROOT, relpath)
    if not os.path.isfile(abspath):
        raise SystemExit(f"ERROR: proof file not found: {relpath}")
    rx = re.compile(pattern)
    matches = []
    with open(abspath, "r", encoding="utf-8") as fh:
        for lineno, line in enumerate(fh, 1):
            if rx.match(line):
                matches.append(lineno)
    if len(matches) != 1:
        raise SystemExit(
            f"ERROR: expected 1 definition of {label} in {relpath}, found {len(matches)} ({matches})"
        )
    return matches[0]


def tex_escape(s: str) -> str:
    s = s.replace("\\", r"\textbackslash{}")
    s = s.replace("_", r"\_")
    s = re.sub(r"2\^(\d+)", r"\(2^{\1}\)", s)
    s = re.sub(r"10\^(\d+)", r"\(10^{\1}\)", s)
    s = s.replace("&", r"\&")
    return s


def render_proof_links_tex(base_url: str, hol_base_url: str) -> str:
    lines = [
        "% Auto-generated by check_proof_links.py — do not hand-edit line numbers.",
        "% Run: python3 check_proof_links.py --write",
        "",
        rf"\providecommand{{\blincsLeanBaseUrl}}{{{base_url}}}",
        rf"\providecommand{{\blincsHolBaseUrl}}{{{hol_base_url}}}",
        "",
        "% Subtle verification footer bar inside thmframe boxes.",
        "% #1 = icon+color ('full' or 'partial'), #2 = scope text,",
        "% #3 = lean relpath, #4 = lean short name, #5 = lean line,",
        "% #6 = hol relpath, #7 = hol short name, #8 = hol line",
        r"\newcommand{\blincsProofBar}[8]{%",
        r"  \par\vspace{4pt}%",
        r"  \begingroup\parskip=0pt\baselineskip=9.5pt\raggedright\scriptsize\sffamily\color{muted}%",
        r"  {\color{rulecol}\hrule height 0.35pt}\vspace{3pt}%",
        r"  \noindent\ifnum#1=1\relax\textcolor{safecolor}{$\checkmark$}\hspace{0.25em}\textbf{\color{safecolor}Proved}\else\textcolor{accent}{$\circ$}\hspace{0.25em}\textbf{\color{accent}Checked}\fi",
        r"  \hspace{0.25em}(#2)\par\vspace{1pt}%",
        r"  \noindent\href{\blincsLeanBaseUrl/#3\#L#5}{\textcolor{accent}{\textbf{Lean~4}\hspace{0.3em}\texttt{#4:L#5}}}%",
        r"  \hspace{0.55em}\textperiodcentered\hspace{0.55em}%",
        r"  \href{\blincsHolBaseUrl/#6\#L#8}{\textcolor{accent}{\textbf{HOL~Light}\hspace{0.3em}\texttt{#7:L#8}}}%",
        r"  \par\endgroup%",
        r"}",
        "",
        "% Compact inline verification link for prose paragraphs.",
        r"\newcommand{\blincsInlineProof}[6]{%",
        r"  {\footnotesize\sffamily\color{muted}(%",
        r"    \href{\blincsLeanBaseUrl/#1\#L#3}{\textcolor{accent}{Lean~4\hspace{0.25em}\texttt{#2:L#3}}}%",
        r"    \hspace{0.35em}\textperiodcentered\hspace{0.35em}\allowbreak%",
        r"    \href{\blincsHolBaseUrl/#4\#L#6}{\textcolor{accent}{HOL~Light\hspace{0.25em}\texttt{#5:L#6}}}%",
        r"  )}%",
        r"}",
        "",
        r"\makeatletter",
    ]

    for key, kind, scope, lean_rel, lean_thm, hol_rel, hol_thm in CONCORDANCE:
        lean_line = find_line(
            lean_rel,
            rf"^(?:theorem|lemma)\s+{re.escape(lean_thm)}\b",
            f"Lean `{lean_thm}`",
        )
        hol_line = find_line(
            hol_rel,
            rf"^let\s+{re.escape(hol_thm)}\s*=",
            f"HOL Light `{hol_thm}`",
        )
        lean_short = os.path.basename(lean_rel)
        hol_short = os.path.basename(hol_rel)
        kind_num = 1 if kind == "full" else 0
        lines.append(
            rf"\@namedef{{blincs@proofbar@{key}}}{{"
            rf"\blincsProofBar{{{kind_num}}}{{{tex_escape(scope)}}}"
            rf"{{{lean_rel}}}{{{tex_escape(lean_short)}}}{{{lean_line}}}"
            rf"{{{hol_rel}}}{{{tex_escape(hol_short)}}}{{{hol_line}}}"
            rf"}}"
        )
        lines.append(
            rf"\@namedef{{blincs@inlineproof@{key}}}{{"
            rf"\blincsInlineProof"
            rf"{{{lean_rel}}}{{{tex_escape(lean_short)}}}{{{lean_line}}}"
            rf"{{{hol_rel}}}{{{tex_escape(hol_short)}}}{{{hol_line}}}"
            rf"}}"
        )

    lines += [
        r"\newcommand{\prooflinkbar}[1]{\@nameuse{blincs@proofbar@#1}}",
        r"\newcommand{\inlineprooflinks}[1]{\@nameuse{blincs@inlineproof@#1}}",
        r"\makeatother",
        "",
    ]
    return "\n".join(lines)


def check_paper_references() -> None:
    if not os.path.isfile(PAPER_TEX):
        return
    text = open(PAPER_TEX, "r", encoding="utf-8").read()
    valid_keys = {row[0] for row in CONCORDANCE}
    used = set(re.findall(r"\\(?:prooflinkbar|inlineprooflinks)\{([^}]+)\}", text))
    unknown = used - valid_keys
    if unknown:
        raise SystemExit(f"ERROR: unknown proof link key(s) in {PAPER_TEX}: {sorted(unknown)}")
    unused = valid_keys - used
    if unused:
        print(f"WARNING: concordance keys not yet referenced in paper: {sorted(unused)}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true", help="Write proof_links.tex")
    ap.add_argument("--check", action="store_true", help="Verify proof_links.tex matches live proof lines")
    ap.add_argument("--base-url", default=DEFAULT_BASE_URL)
    ap.add_argument("--hol-base-url", default=None)
    args = ap.parse_args()

    hol_base = args.hol_base_url or args.base_url
    generated = render_proof_links_tex(args.base_url, hol_base)

    if args.write:
        with open(OUT_TEX, "w", encoding="utf-8") as fh:
            fh.write(generated)
        print(f"Wrote {OUT_TEX} ({len(CONCORDANCE)} theorem anchors resolved from live Lean 4 + HOL Light files).")
        check_paper_references()
        return

    if args.check:
        if not os.path.isfile(OUT_TEX):
            raise SystemExit(f"ERROR: {OUT_TEX} missing. Run: python3 check_proof_links.py --write")
        current = open(OUT_TEX, "r", encoding="utf-8").read()
        if current != generated:
            raise SystemExit(
                f"ERROR: {OUT_TEX} is out of date with live Lean 4 / HOL Light line numbers. "
                "Run: python3 check_proof_links.py --write"
            )
        check_paper_references()
        print(f"PASS: all {len(CONCORDANCE)} Lean 4 + HOL Light proof links match live line numbers.")
        return

    ap.print_help()
    sys.exit(2)


if __name__ == "__main__":
    main()
