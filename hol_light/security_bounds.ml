(* ========================================================================= *)
(* Exact-Rational Concrete Security Ledger Verification                      *)
(* (Theorems 2 & 5, Corollary 4, Appendix B EO, Theorem C.1, Theorem D.3)    *)
(*                                                                           *)
(* Kernel-checked exact-rational verification over HOL Light's real numbers  *)
(* of every concrete 0x63 classical, QROM, EO, adaptive-corruption, and      *)
(* AI-QROM security ledger in BLINCS_SECURITY_REDUCTION.tex (§§4-5, App B-D).*)
(*                                                                           *)
(* Standard HOL Light axioms only; zero floating-point arithmetic.           *)
(* ========================================================================= *)

open Hol_lib;;
open Params;;

(* ------------------------------------------------------------------------- *)
(* Exact Scheme & Verifier Constants                                         *)
(* ------------------------------------------------------------------------- *)

let N128_DEF = new_definition `n128 = 2 EXP 128`;;
let PSEED192_DEF = new_definition `pseed192 = 2 EXP 192`;;
let D256_DEF = new_definition `d256 = 2 EXP 256`;;
let C128_DEF = new_definition `c128 = 494`;;
let W128_DEF = new_definition `w128 = 208`;;
let VBASE_DEF = new_definition `vbase = 497`;;
let CMAX_1MIB_DEF = new_definition `cmax_1mib = 17407`;;

let CHOOSE2_DEF = new_definition `choose2 n = (n * (n - 1)) DIV 2`;;

let C128_EXACT = prove
 (`fors_k + fors_k * fors_a + 5 + 3 + 3 * wots_sigma + 3 * 21 + ht_height = c128`,
  REWRITE_TAC[FORS_K; FORS_A; WOTS_SIGMA; HT_HEIGHT; C128_DEF] THEN ARITH_TAC);;

let CMAX_1MIB_EXACT = prove
 (`2 EXP 20 DIV 64 + 2 EXP 20 DIV 1024 - 1 = cmax_1mib`,
  REWRITE_TAC[CMAX_1MIB_DEF] THEN CONV_TAC NUM_REDUCE_CONV);;

(* Certified exact rational upper bounds on A_1 (<= 2^{-141.77}),
   A_{2^40} (<= 2^{-133.07}), and A_{10^15} (<= 2^{-130.77}), each closed
   directly inside HOL Light's kernel by fors_occupancy.ml. *)
let A1_UB = new_definition `a1_ub = &5864 / (&10000 * &(2 EXP 141))`;;
let AU40_UB = new_definition `au40_ub = &9514 / (&10000 * &(2 EXP 133))`;;
let A1E15_UB = new_definition `a1e15_ub = &5862 / (&10000 * &(2 EXP 130))`;;

let SC_UB = new_definition `sc_ub = &23`;;

let SC_UB_VALID = prove
 (`&c128 <= sc_ub * sc_ub`,
  REWRITE_TAC[C128_DEF; SC_UB] THEN REAL_ARITH_TAC);;

(* ------------------------------------------------------------------------- *)
(* Security Ledger Formulas (Exact Real-Valued Definitions)                  *)
(* ------------------------------------------------------------------------- *)

(* Theorem 2 classical ledger (§4.3; +1 target on 256-bit 0x1 K_V) *)
let THM2_CLASSICAL = new_definition
  `thm2_classical qc qs cm (a1:real) =
     let q0 = qc + 3 + cm in
     let r1 = 2 + qs * (2 * cm + 2) in
     let rpriv = 1 + qs * cm in
     let t128 = &(2 * qc + c128 + w128) / &n128 in
     let tfors = &(qc + 1) * a1 in
     let t256 = &(choose2 r1 + 2 * r1 + q0 * (rpriv + qs * (cm + 1) + 4) +
                  qs * (cm + 2) * qc) / &d256 in
     (t128 + tfors) + t256`;;

let THM2_CLASSICAL_MONO_A1 = prove
 (`!qc qs cm a1 a2:real.
     a1 <= a2 ==> thm2_classical qc qs cm a1 <= thm2_classical qc qs cm a2`,
  REPEAT STRIP_TAC THEN REWRITE_TAC[THM2_CLASSICAL; LET_DEF; LET_END_DEF] THEN
  SUBGOAL_THEN `&(qc + 1) * a1 <= &(qc + 1) * a2` ASSUME_TAC THENL
  [MATCH_MP_TAC REAL_LE_LMUL THEN ASM_REWRITE_TAC[REAL_POS];
   ASM_REAL_ARITH_TAC]);;

(* Corollary 4 multi-user classical ledger (§4.4; 192-bit pk_seed) *)
let COR4_MULTI_USER = new_definition
  `cor4_multi_user u qc s cm (au:real) =
     let q0 = qc + 3 + cm in
     let ru = 2 * u + s * (2 * cm + 2) in
     let rpriv = u + s * cm in
     let tpk = &(choose2 u) / &pseed192 in
     let t128 = &(2 * qc + c128 + w128) / &n128 in
     let tfors = &(qc + 1) * au in
     let t256 = &(choose2 ru + 2 * u * ru + q0 * (rpriv + s * (cm + 1) + 4 * u) +
                  s * (cm + 2) * qc) / &d256 in
     ((tpk + t128) + tfors) + t256`;;

(* Theorem 5 QROM radicand L + b (§5.3) *)
let THM5_RADICAND = new_definition
  `thm5_radicand u s q_cap cm (au:real) (sc:real) =
     let q0 = q_cap + 3 + cm in
     let q = q_cap + vbase + cm in
     let r = 2 * u + s * (2 * cm + 2) in
     let b = &(choose2 r + 2 * u * r) / &d256 in
     let term1 = &(4 * q * q) / &n128 in
     let q2sc = &(2 * q) + sc in
     let term2 = (q2sc * q2sc) / &n128 in
     let term3 = &(4 * q * q) * au in
     let term4 = &(4 * q0 * q0 * (s * (cm + 1) + 4 * u)) / &d256 in
     (((term1 + term2) + term3) + term4) + b`;;

(* Theorem 5 sharp QROM bound with certified rational square-root witnesses *)
let THM5_SHARP_WITH_WITNESS = new_definition
  `thm5_sharp_with_witness u s q_cap cm (s_lb:real) (s_q:real) (s_rpriv:real) =
     let q0 = q_cap + 3 + cm in
     let a = &(choose2 u) / &pseed192 in
     let e0 = &(2 * s * (4 + 2 * cm)) * s_q + &(2 * q0) * s_rpriv in
     let s_tot = s_lb + e0 in
     a + s_tot * s_tot`;;

(* Appendix B full-budget Exclusive Ownership (EO) ledger *)
let EO_LEDGER = new_definition
  `eo_ledger qc s cm (a1:real) =
     let sig_hon = 15073280 + 2 EXP 16 + 2 EXP 18 + s * (125538 + 2 * cm + 512 + 4980) in
     let qext = qc + vbase + cm in
     let sig = sig_hon + qext in
     let n0a = 2 EXP 16 + (2 EXP 7 + 2 EXP 8) * s in
     let eps_suf = thm2_classical qc s cm a1 in
     let p_eo_cap = &1 / &(2 EXP 184) in
     let t128 = &(6 * qext * (qext + 1) + 24 * qext * sig_hon + 5 * sig_hon +
                  (qext + 2490 * s) * (qext + n0a)) / &n128 in
     let t189 = &(qext * (qext + s) * s) / &(2 EXP 189) in
     let t256 = &(choose2 sig + 3 * sig * (sig + 1) + (s + 1) * (qc + 2 * s + 4) +
                  384 * n0a * n0a) / &d256 in
     (((eps_suf + p_eo_cap) + t128) + t189) + t256`;;

(* Appendix C adaptive-corruption QROM radicand (Theorem C.1) *)
let THM_C1_RADICAND = new_definition
  `thm_c1_radicand u s q_cap cm (au:real) (sc:real) =
     let q0 = q_cap + 3 + cm in
     let q = q_cap + vbase + cm in
     let r = 2 * u + s * (2 * cm + 2) in
     let b = &(choose2 r + 2 * u * r) / &d256 in
     let term1 = &(4 * q * q) / &n128 in
     let q2sc = &(2 * q) + sc in
     let term2 = (q2sc * q2sc) / &n128 in
     let term3 = &(4 * q * q) * au in
     let term4 = &(4 * q0 * q0 * (r + 3 * u)) / &d256 in
     (((term1 + term2) + term3) + term4) + b`;;

(* Appendix D AI-QROM preprocessing radicand, eta0, and final bound (Theorem D.3) *)
let AI_QROM_SINGLE_RADICAND = new_definition
  `ai_qrom_single_radicand s_adv s q_cap cm (a1:real) (sc:real) (s_eta:real) (s_msg:real) =
     let q = q_cap + vbase + cm in
     let q0 = q_cap + 3 + cm in
     let r_res1 = 2 + s * (2 * cm + 2) in
     let b1 = &(choose2 r_res1 + 2 * r_res1) / &d256 in
     let p_msg_base = (s_eta + (&272 / &100) * &q0 * s_msg) + &1 / &(2 EXP 128) in
     let p_msg = p_msg_base * p_msg_base in
     let term1 = &(4 * q * q) / &n128 in
     let q2sc = &(2 * q) + sc in
     let term2 = (q2sc * q2sc) / &n128 in
     let term3 = &(4 * q * q) * a1 in
     let p_cf = &1 / &(2 EXP 154) in
     ((((term1 + term2) + term3) + p_msg) + b1) + p_cf`;;

let AI_QROM_SINGLE_ETA0 = new_definition
  `ai_qrom_single_eta0 s_adv s q_cap cm =
     let q = q_cap + vbase + cm in
     let sign_cap = 125538 + vbase + 3 * cm + 2 EXP 15 + 3 * 2 EXP 17 in
     let k_rm1 = (s_adv - 1) * (q + 15073280 + s * sign_cap) in
     let t1 = &(k_rm1 * (s * (cm + 1) + 1)) / &d256 in
     let t2 = &k_rm1 / &(pseed192 - (s_adv - 1)) in
     let t3 = &k_rm1 / &(pseed192 * (n128 - (s_adv - 1))) in
     (t1 + t2) + t3`;;

let AI_QROM_SINGLE_WITH_WITNESS = new_definition
  `ai_qrom_single_with_witness s_adv s q_cap cm (s_rad:real) (s_qm:real) (s_rpriv:real) (s_kv:real) (s_seed:real) =
     let q0 = q_cap + 3 + cm in
     let e_ai = &(2 * (1 + s * (4 + 2 * cm))) * s_qm + &(2 * q0) * s_rpriv in
     let tot = ((s_rad + e_ai) + s_kv) + s_seed in
     &(s_adv - 1) / &pseed192 + &2 * (tot * tot)`;;

(* Exact-rational decision tactic for all concrete ledger inequalities:
   unfolds definitions + lets, evaluates all ground num subterms via
   NUM_REDUCE_CONV, then evaluates exact real/rational arithmetic via
   REAL_RAT_REDUCE_CONV inside HOL Light's LCF kernel. *)
let LEDGER_DEFS =
  [THM2_CLASSICAL; COR4_MULTI_USER; THM5_RADICAND; THM5_SHARP_WITH_WITNESS;
   EO_LEDGER; THM_C1_RADICAND; AI_QROM_SINGLE_RADICAND; AI_QROM_SINGLE_ETA0;
   AI_QROM_SINGLE_WITH_WITNESS; CHOOSE2_DEF;
   N128_DEF; PSEED192_DEF; D256_DEF; C128_DEF; W128_DEF; VBASE_DEF;
   CMAX_1MIB_DEF; MAX_SIGS; A1_UB; AU40_UB; A1E15_UB; SC_UB];;

let LEDGER_TAC =
  PURE_REWRITE_TAC LEDGER_DEFS THEN
  REWRITE_TAC [LET_DEF; LET_END_DEF] THEN
  REPEAT CONJ_TAC THEN
  CONV_TAC (NUM_REDUCE_CONV THENC REAL_RAT_REDUCE_CONV);;

(* ------------------------------------------------------------------------- *)
(* Machine-Checked Headline Concrete Security Bounds                         *)
(* ------------------------------------------------------------------------- *)

(* Theorem 2 (q_c = 2^64, q_s = 10^9, |M| <= 1 MiB): Adv < 2^{-62.99} *)
let THEOREM2_QC64_1MIB = prove
 (`thm2_classical (2 EXP 64) max_sigs cmax_1mib a1_ub <
   &100695 / (&100000 * &(2 EXP 63))`,
  LEDGER_TAC);;

(* Theorem 2 (q_c = 2^126, q_s = 10^9, |M| <= 1 MiB): Adv < 2^{-0.99} *)
let THEOREM2_QC126_1MIB = prove
 (`thm2_classical (2 EXP 126) max_sigs cmax_1mib a1_ub <
   &100695 / (&100000 * &(2 EXP 1))`,
  LEDGER_TAC);;

(* Corollary 4 (U = 2^40, q_c = 2^64, |M| <= 1 MiB): Adv < 2^{-62.97} *)
let COROLLARY4_U40_QC64_1MIB = prove
 (`cor4_multi_user (2 EXP 40) (2 EXP 64) (2 EXP 40 * max_sigs) cmax_1mib au40_ub <
   &102101 / (&100000 * &(2 EXP 63))`,
  LEDGER_TAC);;

(* Theorem 5 (U = 1, Q = 2^40, |M| <= 1 MiB): Adv < 2^{-44.99} *)
let THEOREM5_U1_Q40_1MIB = prove
 (`let s_q = &65536 / &(2 EXP 124) in
   let s_rpriv = &130381 / &(2 EXP 123) in
   let s_lb = &92684 / &(2 EXP 39) in
   &(2 EXP 40) / &d256 <= s_q * s_q /\
   &(1 + max_sigs * cmax_1mib) / &d256 <= s_rpriv * s_rpriv /\
   thm5_radicand 1 max_sigs (2 EXP 40) cmax_1mib a1_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness 1 max_sigs (2 EXP 40) cmax_1mib s_lb s_q s_rpriv <
     &100695 / (&100000 * &(2 EXP 45))`,
  LEDGER_TAC);;

(* Theorem 5 (U = 1, Q = 2^60, |M| <= 64 B): Adv < 2^{-4.99} *)
let THEOREM5_U1_Q60_64B = prove
 (`let s_q = &65536 / &(2 EXP 114) in
   let s_rpriv = &126492 / &(2 EXP 130) in
   let s_lb = &92684 / &(2 EXP 19) in
   &(2 EXP 60) / &d256 <= s_q * s_q /\
   &(1 + max_sigs * 1) / &d256 <= s_rpriv * s_rpriv /\
   thm5_radicand 1 max_sigs (2 EXP 60) 1 a1_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness 1 max_sigs (2 EXP 60) 1 s_lb s_q s_rpriv <
     &100695 / (&100000 * &(2 EXP 5))`,
  LEDGER_TAC);;

(* Theorem 5 (U = 2^40, Q = 2^40, |M| <= 64 B): Adv < 2^{-44.97} *)
let THEOREM5_U40_Q40_64B = prove
 (`let s = 2 EXP 40 * max_sigs in
   let s_q = &65536 / &(2 EXP 124) in
   let s_rpriv = &126492 / &(2 EXP 110) in
   let s_lb = &46687 / &(2 EXP 38) in
   &(2 EXP 40) / &d256 <= s_q * s_q /\
   &(2 EXP 40 + s * 1) / &d256 <= s_rpriv * s_rpriv /\
   thm5_radicand (2 EXP 40) s (2 EXP 40) 1 au40_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness (2 EXP 40) s (2 EXP 40) 1 s_lb s_q s_rpriv <
     &102101 / (&100000 * &(2 EXP 45))`,
  LEDGER_TAC);;

(* Appendix B (EO full budget, q_c = 0, q_s = 10^9, |M| <= 64 B): Adv < 2^{-48.33} *)
let EO_LEDGER_QC0 = prove
 (`eo_ledger 0 max_sigs 1 a1_ub < &159107 / (&100000 * &(2 EXP 49))`,
  LEDGER_TAC);;

(* Appendix B (EO full budget, q_c = 2^40, q_s = 10^9, |M| <= 64 B): Adv < 2^{-36.51} *)
let EO_LEDGER_QC40 = prove
 (`eo_ledger (2 EXP 40) max_sigs 1 a1_ub < &140444 / (&100000 * &(2 EXP 37))`,
  LEDGER_TAC);;

(* Appendix C (Theorem C.1, adaptive corruptions, U = 2^40, Q = 2^40, |M| <= 64 B): Adv < 2^{-44.97} *)
let THEOREM_C1_U40_Q40_64B = prove
 (`let s = 2 EXP 40 * max_sigs in
   let s_q = &65536 / &(2 EXP 124) in
   let s_rpriv = &126492 / &(2 EXP 110) in
   let s_lb = &46687 / &(2 EXP 38) in
   &(2 EXP 40) / &d256 <= s_q * s_q /\
   &(2 EXP 40 + s * 1) / &d256 <= s_rpriv * s_rpriv /\
   thm_c1_radicand (2 EXP 40) s (2 EXP 40) 1 au40_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness (2 EXP 40) s (2 EXP 40) 1 s_lb s_q s_rpriv <
     &102101 / (&100000 * &(2 EXP 45))`,
  LEDGER_TAC);;

(* Appendix D (Theorem D.3, AI-QROM preprocessing S_adv = 2^40, Q = 2^40, |M| <= 64 B): Adv < 2^{-43.99} *)
let THEOREM_D3_AIQROM_S40 = prove
 (`let s_adv = 2 EXP 40 in
   let q_cap = 2 EXP 40 in
   let q = q_cap + vbase + 1 in
   let r_res1 = 2 + max_sigs * 4 in
   let m_rm1 = (s_adv - 1) * (q + r_res1 + 2) in
   let s_eta = &91870 / &(2 EXP 68) in
   let s_msg = &70711 / &(2 EXP 127) in
   let s_seed = &65656 / &(2 EXP 72) in
   let s_kv = &65656 / &(2 EXP 104) in
   let s_qm = &65656 / &(2 EXP 104) in
   let s_rpriv = &126492 / &(2 EXP 130) in
   let s_rad = &92684 / &(2 EXP 39) in
   ai_qrom_single_eta0 s_adv max_sigs q_cap 1 <= s_eta * s_eta /\
   &(10 * (max_sigs * 2 + 4)) / &d256 <= s_msg * s_msg /\
   &((s_adv - 1) * (q + r_res1)) / &(pseed192 - (s_adv - 1)) <= s_seed * s_seed /\
   &m_rm1 / &d256 <= s_kv * s_kv /\
   &(q_cap + m_rm1) / &d256 <= s_qm * s_qm /\
   &(1 + max_sigs) / &d256 <= s_rpriv * s_rpriv /\
   ai_qrom_single_radicand s_adv max_sigs q_cap 1 a1_ub sc_ub s_eta s_msg <= s_rad * s_rad /\
   ai_qrom_single_with_witness s_adv max_sigs q_cap 1 s_rad s_qm s_rpriv s_kv s_seed <
     &100695 / (&100000 * &(2 EXP 44))`,
  LEDGER_TAC);;

(* Appendix D (Theorem D.3, AI-QROM preprocessing S_adv = 2^60, Q = 2^40, |M| <= 64 B): Adv < 2^{-43.99} *)
let THEOREM_D3_AIQROM_S60 = prove
 (`let s_adv = 2 EXP 60 in
   let q_cap = 2 EXP 40 in
   let q = q_cap + vbase + 1 in
   let r_res1 = 2 + max_sigs * 4 in
   let m_rm1 = (s_adv - 1) * (q + r_res1 + 2) in
   let s_eta = &91870 / &(2 EXP 58) in
   let s_msg = &70711 / &(2 EXP 127) in
   let s_seed = &65656 / &(2 EXP 62) in
   let s_kv = &65656 / &(2 EXP 94) in
   let s_qm = &65656 / &(2 EXP 94) in
   let s_rpriv = &126492 / &(2 EXP 130) in
   let s_rad = &92684 / &(2 EXP 39) in
   ai_qrom_single_eta0 s_adv max_sigs q_cap 1 <= s_eta * s_eta /\
   &(10 * (max_sigs * 2 + 4)) / &d256 <= s_msg * s_msg /\
   &((s_adv - 1) * (q + r_res1)) / &(pseed192 - (s_adv - 1)) <= s_seed * s_seed /\
   &m_rm1 / &d256 <= s_kv * s_kv /\
   &(q_cap + m_rm1) / &d256 <= s_qm * s_qm /\
   &(1 + max_sigs) / &d256 <= s_rpriv * s_rpriv /\
   ai_qrom_single_radicand s_adv max_sigs q_cap 1 a1_ub sc_ub s_eta s_msg <= s_rad * s_rad /\
   ai_qrom_single_with_witness s_adv max_sigs q_cap 1 s_rad s_qm s_rpriv s_kv s_seed <
     &100695 / (&100000 * &(2 EXP 44))`,
  LEDGER_TAC);;

(* ------------------------------------------------------------------------- *)
(* Quadrillion-Key (U = 10^{15}) Multi-Target Security Ledger                *)
(* ------------------------------------------------------------------------- *)

(* Corollary 4 (U = 10^15, q_c = 2^64, |M| <= 1 MiB): Adv < 2^{-62.83} *)
let COROLLARY4_U1E15_QC64_1MIB = prove
 (`cor4_multi_user (10 EXP 15) (2 EXP 64) (10 EXP 15 * max_sigs) cmax_1mib a1e15_ub <
   &112505 / (&100000 * &(2 EXP 63))`,
  LEDGER_TAC);;

(* Corollary 4 (U = 10^15, q_c = 2^120, |M| <= 1 MiB): Adv < 2^{-6.89} *)
let COROLLARY4_U1E15_QC120_1MIB = prove
 (`cor4_multi_user (10 EXP 15) (2 EXP 120) (10 EXP 15 * max_sigs) cmax_1mib a1e15_ub <
   &107922 / (&100000 * &(2 EXP 7))`,
  LEDGER_TAC);;

(* Theorem 5 (U = 10^15, Q = 2^40, |M| <= 64 B): Adv < 2^{-44.34} *)
let THEOREM5_U1E15_Q40_64B = prove
 (`let u = 10 EXP 15 in
   let s = u * max_sigs in
   let s_q = &65536 / &(2 EXP 124) in
   let s_rpriv = &119210 / &(2 EXP 105) in
   let s_lb = &48017 / &(2 EXP 38) in
   &(2 EXP 40) / &d256 <= s_q * s_q /\
   &(u + s * 1) / &d256 <= s_rpriv * s_rpriv /\
   thm5_radicand u s (2 EXP 40) 1 a1e15_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness u s (2 EXP 40) 1 s_lb s_q s_rpriv <
     &158008 / (&100000 * &(2 EXP 45))`,
  LEDGER_TAC);;

(* Theorem 5 (U = 10^15, Q = 2^60, |M| <= 64 B): Adv < 2^{-4.89} *)
let THEOREM5_U1E15_Q60_64B = prove
 (`let u = 10 EXP 15 in
   let s = u * max_sigs in
   let s_q = &65536 / &(2 EXP 114) in
   let s_rpriv = &119210 / &(2 EXP 105) in
   let s_lb = &48017 / &(2 EXP 18) in
   &(2 EXP 60) / &d256 <= s_q * s_q /\
   &(u + s * 1) / &d256 <= s_rpriv * s_rpriv /\
   thm5_radicand u s (2 EXP 60) 1 a1e15_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness u s (2 EXP 60) 1 s_lb s_q s_rpriv <
     &107922 / (&100000 * &(2 EXP 5))`,
  LEDGER_TAC);;

(* Appendix C (Theorem C.1, adaptive corruptions, U = 10^15, Q = 2^40, |M| <= 64 B): Adv < 2^{-44.34} *)
let THEOREM_C1_U1E15_Q40_64B = prove
 (`let u = 10 EXP 15 in
   let s = u * max_sigs in
   let s_q = &65536 / &(2 EXP 124) in
   let s_rpriv = &119210 / &(2 EXP 105) in
   let s_lb = &48017 / &(2 EXP 38) in
   &(2 EXP 40) / &d256 <= s_q * s_q /\
   &(u + s * 1) / &d256 <= s_rpriv * s_rpriv /\
   thm_c1_radicand u s (2 EXP 40) 1 a1e15_ub sc_ub <= s_lb * s_lb /\
   thm5_sharp_with_witness u s (2 EXP 40) 1 s_lb s_q s_rpriv <
     &158008 / (&100000 * &(2 EXP 45))`,
  LEDGER_TAC);;
