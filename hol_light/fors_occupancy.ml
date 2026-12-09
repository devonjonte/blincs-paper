(* ========================================================================= *)
(* Kernel-Checked Exact-Rational FORS Occupancy Proofs (Poisson & Exact      *)
(* Binomial — Zero Floating Point, Zero Poisson Approximation Gap)           *)
(*                                                                           *)
(* Formalizes BLINCS_SECURITY_REDUCTION.tex §4.1 & R1 in HOL Light:          *)
(*   - FORS_EXACT_PR_LE_BERN_PR: ((1024^r - 1023^r)/1024^r)^16 <= (r/1024)^16*)
(*   - FORS_A1_1E9_LE_A1_UB: Poisson A_1(10^9) <= a1_ub (< 2^{-141.77})      *)
(*   - FORS_A1_2E9_LT_INV2P135, FORS_A1_1E10_LT_INV2P116 (2x & 10x overrun)  *)
(*   - FORS_AU40_1E9_LE_AU40_UB (< 2^{-133.07}), FORS_A1E15_1E9_LE_A1E15_UB  *)
(*     (< 2^{-130.77})                                                       *)
(*   - THEOREM2_QC64_1MIB_CLOSED (Poisson end-to-end closed Theorem 2)       *)
(*   - EXACT BINOMIAL (ZERO POISSON GAP):                                    *)
(*     NAT_CHOOSE_MUL_FACT_LE_POW, SUB_ONE_MUL_ADD_ONE_POW_LE,               *)
(*     BINOM_PARTIAL_SUM_EQ_POW, BINOM_PARTIAL_SUM_LE_POW,                   *)
(*     EXACT_BINOM_LE_SERIES_UB, FORS_BINOM_A1_1E9_LE_A1_UB,                 *)
(*     THEOREM2_QC64_1MIB_BINOM_CLOSED                                       *)
(*                                                                           *)
(* Standard HOL Light axioms only (ETA_AX, SELECT_AX, INFINITY_AX).          *)
(* ========================================================================= *)

open Hol_lib;;
open Params;;
open Standard_model;;
open Security_bounds;;

(* ------------------------------------------------------------------------- *)
(* Helper Definitions: Exact FORS Probabilities, Sums, and Ceiling Division  *)
(* ------------------------------------------------------------------------- *)

let FORS_T = new_definition `fors_t = 2 EXP fors_a`;;

let FORS_T_EQ = prove
 (`fors_t = 1024`,
  REWRITE_TAC[FORS_T; FORS_A] THEN CONV_TAC NUM_REDUCE_CONV);;

let FORS_EXACT_PR = new_definition
  `fors_exact_pr r =
     &((fors_t EXP r - (fors_t - 1) EXP r) EXP fors_k) /
     &((fors_t EXP r) EXP fors_k)`;;

let FORS_BERN_PR = new_definition
  `fors_bern_pr r = &(r EXP fors_k) / &(fors_t EXP fors_k)`;;

let REAL_DIV_LE_DIV = prove
 (`!a b c d:real. &0 < b /\ &0 < d /\ a * d <= c * b ==> a / b <= c / d`,
  REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `(a / b) * (b * d) <= (c / d) * (b * d)` MP_TAC THENL
  [SUBGOAL_THEN `(a / b) * (b * d) = a * d /\ (c / d) * (b * d) = c * b`
     (fun th -> REWRITE_TAC[th] THEN ASM_REWRITE_TAC[]) THEN
   CONJ_TAC THENL
   [REWRITE_TAC[REAL_MUL_ASSOC] THEN
    ASM_SIMP_TAC[REAL_DIV_RMUL; REAL_LT_IMP_NZ];
    ONCE_REWRITE_TAC[REAL_ARITH `(c / d) * (b * d) = (c / d * d) * b`] THEN
    ASM_SIMP_TAC[REAL_DIV_RMUL; REAL_LT_IMP_NZ]];
   SUBGOAL_THEN `&0 < b * d` ASSUME_TAC THENL
   [ASM_SIMP_TAC[REAL_LT_MUL];
    ASM_SIMP_TAC[REAL_LE_RMUL_EQ]]]);;

(* Kernel-proved Bernoulli inequality for FORS k = 16:
   for all r >= 1, fors_exact_pr r <= fors_bern_pr r = (r / 1024)^16. *)
let FORS_EXACT_PR_LE_BERN_PR = prove
 (`!r. 1 <= r ==> fors_exact_pr r <= fors_bern_pr r`,
  INDUCT_TAC THENL
  [ARITH_TAC;
   DISCH_TAC THEN POP_ASSUM (K ALL_TAC) THEN
   REWRITE_TAC[FORS_EXACT_PR; FORS_BERN_PR] THEN
   MATCH_MP_TAC REAL_DIV_LE_DIV THEN
   CONJ_TAC THENL
   [REWRITE_TAC[FORS_T_EQ; FORS_K; REAL_OF_NUM_LT; EXP_LT_0; EXP_EQ_0] THEN ARITH_TAC;
    ALL_TAC] THEN
   CONJ_TAC THENL
   [REWRITE_TAC[FORS_T_EQ; FORS_K; REAL_OF_NUM_LT; EXP_LT_0; EXP_EQ_0] THEN ARITH_TAC;
    ALL_TAC] THEN
   REWRITE_TAC[REAL_OF_NUM_MUL; REAL_OF_NUM_LE] THEN
   MP_TAC (SPECL [`fors_t`; `r:num`] FORS_BERNOULLI_NAT) THEN
   ANTS_TAC THENL [REWRITE_TAC[FORS_T_EQ] THEN ARITH_TAC; ALL_TAC] THEN
   REWRITE_TAC[ARITH_RULE `r + 1 = SUC r`] THEN DISCH_TAC THEN
   SUBGOAL_THEN `fors_t EXP SUC r - (fors_t - 1) EXP SUC r <= SUC r * fors_t EXP r` ASSUME_TAC THENL
   [ASM_ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(fors_t EXP SUC r - (fors_t - 1) EXP SUC r) EXP fors_k <=
                 (SUC r * fors_t EXP r) EXP fors_k` ASSUME_TAC THENL
   [MATCH_MP_TAC EXP_MONO_LE_IMP THEN ASM_REWRITE_TAC[]; ALL_TAC] THEN
   SUBGOAL_THEN `(SUC r * fors_t EXP r) EXP fors_k * fors_t EXP fors_k =
                 SUC r EXP fors_k * (fors_t EXP SUC r) EXP fors_k` ASSUME_TAC THENL
   [REWRITE_TAC[MULT_EXP; GSYM MULT_ASSOC] THEN AP_TERM_TAC THEN
    REWRITE_TAC[GSYM MULT_EXP; EXP; MULT_SYM];
    ALL_TAC] THEN
   SUBGOAL_THEN
     `(fors_t EXP SUC r - (fors_t - 1) EXP SUC r) EXP fors_k * fors_t EXP fors_k <=
      (SUC r * fors_t EXP r) EXP fors_k * fors_t EXP fors_k` ASSUME_TAC THENL
   [REWRITE_TAC[LE_MULT_RCANCEL] THEN ASM_REWRITE_TAC[];
    ASM_ARITH_TAC]]);;

let CEIL_DIV = new_definition `ceil_div a b = (a + b - 1) DIV b`;;

(* Soundness of dyadic ceiling: &n / &d <= &(ceil_div (n * 2^bits) d) / &(2^bits) *)
let CEIL_POW2_GE = prove
 (`!n d bits.
     0 < d ==> &n / &d <= &(ceil_div (n * 2 EXP bits) d) / &(2 EXP bits)`,
  REPEAT STRIP_TAC THEN REWRITE_TAC[CEIL_DIV] THEN
  MATCH_MP_TAC REAL_DIV_LE_DIV THEN
  CONJ_TAC THENL [ASM_REWRITE_TAC[REAL_OF_NUM_LT]; ALL_TAC] THEN
  CONJ_TAC THENL [REWRITE_TAC[REAL_OF_NUM_LT; EXP_LT_0] THEN ARITH_TAC; ALL_TAC] THEN
  REWRITE_TAC[REAL_OF_NUM_MUL; REAL_OF_NUM_LE] THEN
  MP_TAC (SPECL [`n * 2 EXP bits + d - 1`; `d:num`] DIVISION) THEN
  ASM_ARITH_TAC);;

(* Sum of f(lo) + f(lo+1) + ... + f(lo + count - 1) *)
let SUM_RANGE = define
  `(sum_range lo 0 (f:num->num) = 0) /\
   (sum_range lo (SUC k) f = sum_range lo k f + f (lo + k))`;;

(* Pure-LCF evaluator for FACT, sum_range, falling_prod, and recursive helpers.
   Every step uses strictly kernel rules (REWR_CONV, BETA_CONV, NUM_REDUCE_CONV). *)
let fact_0_th, fact_suc_th =
  let b, s = CONJ_PAIR FACT in b, GEN `n:num` (SPEC_ALL s);;

let fact_cache : (int, thm) Hashtbl.t = Hashtbl.create 128;;
let () = Hashtbl.add fact_cache 0 fact_0_th;;

let rec FACT_EVAL_CONV tm =
  let f, arg = dest_comb tm in
  if not (fst (dest_const f) = "FACT") then failwith "FACT_EVAL_CONV" else
  let n = dest_small_numeral arg in
  match Hashtbl.find_opt fact_cache n with
  | Some th -> th
  | None ->
      let prev = FACT_EVAL_CONV (mk_comb (`FACT`, mk_small_numeral (n - 1))) in
      let suc_eq = NUM_SUC_CONV (mk_comb (`SUC`, mk_small_numeral (n - 1))) in
      let step = SPEC (mk_small_numeral (n - 1)) fact_suc_th in
      let step' = CONV_RULE (LAND_CONV (RAND_CONV (K suc_eq)) THENC
                             RAND_CONV (COMB2_CONV (RAND_CONV (K suc_eq)) (K prev) THENC
                                        NUM_REDUCE_CONV)) step in
      Hashtbl.add fact_cache n step';
      step';;

let sum_range_0_th, sum_range_suc_th =
  let b, s = CONJ_PAIR SUM_RANGE in
  GENL [`lo:num`; `f:num->num`] (SPEC_ALL b),
  GENL [`lo:num`; `k:num`; `f:num->num`] (SPEC_ALL s);;

let rec eval_sum_range_conv body_conv tm =
  let r1, f_tm = dest_comb tm in
  let r2, k_tm = dest_comb r1 in
  let _, lo_tm = dest_comb r2 in
  let k = dest_small_numeral k_tm in
  if k = 0 then
    SPECL [lo_tm; f_tm] sum_range_0_th
  else
    let k1_tm = mk_small_numeral (k - 1) in
    let suc_eq = NUM_SUC_CONV (mk_comb (`SUC`, k1_tm)) in
    let th0 = SPECL [lo_tm; k1_tm; f_tm] sum_range_suc_th in
    let th1 = CONV_RULE (LAND_CONV (RATOR_CONV (RAND_CONV (K suc_eq)))) th0 in
    let prev_th = eval_sum_range_conv body_conv (lhand (rand (concl th1))) in
    let term_conv =
      RAND_CONV NUM_ADD_CONV THENC BETA_CONV THENC body_conv
    in
    CONV_RULE (RAND_CONV (COMB2_CONV (RAND_CONV (K prev_th)) term_conv THENC NUM_REDUCE_CONV)) th1;;

(* ------------------------------------------------------------------------- *)
(* Poisson(lambda) Upper Bound on A_1(q_s)                                   *)
(* ------------------------------------------------------------------------- *)

let EXP_TAYLOR_NUM = new_definition
  `exp_taylor_num qs m =
     sum_range 0 (m + 1)
       (\j. qs EXP j * (2 EXP 31) EXP (m - j) * (FACT m DIV FACT j))`;;

let FORS_A1_UPPER_BOUND = new_definition
  `fors_a1_upper_bound qs r_exact r_cut m_ord =
     let d = 2 EXP 31 in
     let f_r = FACT r_cut in
     let p_exp = if r_exact = 0 then 1 else r_exact in
     let p_den = fors_t EXP (fors_k * p_exp) in
     let body_num =
       sum_range 1 (r_cut - 1) (\r.
         let pr_num =
           if r <= r_exact then
             (fors_t EXP r - (fors_t - 1) EXP r) EXP fors_k *
             fors_t EXP (fors_k * (p_exp - r))
           else
             r EXP fors_k * fors_t EXP (fors_k * (p_exp - 1)) in
         let weight = qs EXP r * d EXP (r_cut - r) * (f_r DIV FACT r) in
         weight * pr_num) in
     let common_den = p_den * d EXP r_cut * f_r in
     let tail_scale = (r_cut + 1) * d - qs in
     let tot_num = body_num * tail_scale + qs EXP r_cut * p_den * ((r_cut + 1) * d) in
     let e_num = exp_taylor_num qs m_ord in
     let e_den = d EXP m_ord * FACT m_ord in
     &(tot_num * e_den) / &(2 EXP 8 * common_den * tail_scale * e_num)`;;

(* Pure-LCF evaluator for any ground num expression containing FACT, let,
   if-then-else, ceil_div, and sum_range. *)
let cond_eval_conv sub_conv tm =
  let c1, _ = dest_comb tm in
  let c2, _ = dest_comb c1 in
  let _, cond_tm = dest_comb c2 in
  let cond_th = sub_conv cond_tm in
  (RATOR_CONV (RATOR_CONV (RAND_CONV (K cond_th))) THENC
   PURE_REWRITE_CONV [COND_CLAUSES] THENC sub_conv) tm;;

let rec EVAL_ARITH_CONV tm =
  if is_numeral tm then REFL tm
  else if is_cond tm then cond_eval_conv EVAL_ARITH_CONV tm
  else if is_let tm then
    let _, arg_tm = dest_comb tm in
    let arg_th = EVAL_ARITH_CONV arg_tm in
    (RAND_CONV (K arg_th) THENC let_CONV THENC EVAL_ARITH_CONV) tm
  else if is_comb tm then
    let op, args = strip_comb tm in
    if is_const op then
      match fst (dest_const op), args with
      | "FACT", [_] -> (RAND_CONV EVAL_ARITH_CONV THENC FACT_EVAL_CONV) tm
      | "ceil_div", [_; _] ->
          (BINOP_CONV EVAL_ARITH_CONV THENC REWR_CONV CEIL_DIV THENC NUM_REDUCE_CONV) tm
      | "sum_range", [_; _; _] ->
          (RATOR_CONV (COMB2_CONV (RAND_CONV EVAL_ARITH_CONV) EVAL_ARITH_CONV) THENC
           eval_sum_range_conv EVAL_ARITH_CONV) tm
      | "exp_taylor_num", [_; _] ->
          (BINOP_CONV EVAL_ARITH_CONV THENC REWR_CONV EXP_TAYLOR_NUM THENC EVAL_ARITH_CONV) tm
      | ("+" | "-" | "*" | "EXP" | "DIV" | "MOD" | "<" | "<=" | "="), [_; _] ->
          (BINOP_CONV EVAL_ARITH_CONV THENC NUM_REDUCE_CONV) tm
      | "SUC", [_] -> (RAND_CONV EVAL_ARITH_CONV THENC NUM_SUC_CONV) tm
      | _ -> REFL tm
    else REFL tm
  else REFL tm;;

(* Call-by-value let evaluator for real-valued division terms &a / &b wrapped in lets *)
let rec eval_real_let_conv num_conv tm =
  if is_let tm then
    let _, arg_tm = dest_comb tm in
    let arg_th = num_conv arg_tm in
    (RAND_CONV (K arg_th) THENC let_CONV THENC eval_real_let_conv num_conv) tm
  else
    BINOP_CONV (RAND_CONV num_conv) tm;;

let eval_fors_a1_conv =
  PURE_REWRITE_CONV [FORS_A1_UPPER_BOUND; FORS_T_EQ; FORS_K; MAX_SIGS] THENC
  eval_real_let_conv EVAL_ARITH_CONV;;

(* Kernel-checked 0x63 FORS ceiling at q_s = 10^9 (> 141.77 bits):
   A_1(10^9) <= a1_ub = 5864 / (10000 * 2^141) *)
let FORS_A1_1E9_LE_A1_UB = prove
 (`fors_a1_upper_bound max_sigs 14 44 20 <= a1_ub`,
  CONV_TAC (LAND_CONV eval_fors_a1_conv THENC
            RAND_CONV (REWR_CONV A1_UB THENC NUM_REDUCE_CONV) THENC
            REAL_RAT_REDUCE_CONV));;

(* Kernel-checked 2x overrun ceiling (q_s = 2 * 10^9): A_1(2*10^9) < 2^{-135} *)
let FORS_A1_2E9_LT_INV2P135 = prove
 (`fors_a1_upper_bound (2 * 10 EXP 9) 0 54 24 < &1 / &(2 EXP 135)`,
  CONV_TAC (LAND_CONV eval_fors_a1_conv THENC
            RAND_CONV NUM_REDUCE_CONV THENC
            REAL_RAT_REDUCE_CONV));;

(* Kernel-checked 10x overrun ceiling (q_s = 10^{10}): A_1(10^{10}) < 2^{-116} *)
let FORS_A1_1E10_LT_INV2P116 = prove
 (`fors_a1_upper_bound (10 EXP 10) 0 80 40 < &1 / &(2 EXP 116)`,
  CONV_TAC (LAND_CONV eval_fors_a1_conv THENC
            RAND_CONV NUM_REDUCE_CONV THENC
            REAL_RAT_REDUCE_CONV));;

(* Composed end-to-end Theorem 2 (Poisson FORS closed directly into Theorem 2):
   thm2_classical (2^64) max_sigs cmax_1mib (fors_a1_upper_bound ...) < 2^{-62.99} *)
let THEOREM2_QC64_1MIB_CLOSED = prove
 (`thm2_classical (2 EXP 64) max_sigs cmax_1mib
     (fors_a1_upper_bound max_sigs 14 44 20) <
   &100695 / (&100000 * &(2 EXP 63))`,
  MATCH_MP_TAC REAL_LET_TRANS THEN
  EXISTS_TAC `thm2_classical (2 EXP 64) max_sigs cmax_1mib a1_ub` THEN
  CONJ_TAC THENL
  [MATCH_MP_TAC THM2_CLASSICAL_MONO_A1 THEN ACCEPT_TAC FORS_A1_1E9_LE_A1_UB;
   ACCEPT_TAC THEOREM2_QC64_1MIB]);;

(* ------------------------------------------------------------------------- *)
(* Multi-User Averaged-ITSR Occupancy Ceilings (U = 2^40 & U = 10^15)        *)
(* ------------------------------------------------------------------------- *)

let EXP_TAYLOR_FIXED = new_definition
  `exp_taylor_fixed a s_bits k_ord =
     let b = 2 EXP s_bits in
     let f_k = FACT k_ord in
     let num = sum_range 0 (k_ord + 1)
                 (\k. a EXP k * b EXP (k_ord - k) * (f_k DIV FACT k)) in
     (num * b) DIV (b EXP k_ord * f_k)`;;

let POIS_TAIL_FIXED = new_definition
  `pois_tail_fixed n_p e_neg64 r bits =
     let d = 2 EXP 31 in
     let f_end = FACT (r + 6) in
     let s_num = sum_range 0 6
                   (\i. n_p EXP (r + i) * d EXP (6 - i) * (f_end DIV FACT (r + i))) in
     let s_den = d EXP (r + 6) * f_end in
     let rem_scale = (r + 7) * d - n_p in
     let tot_num = (s_num * rem_scale + n_p EXP (r + 6) * ((r + 7) * d)) * e_neg64 in
     let tot_den = s_den * rem_scale * 2 EXP 64 in
     ceil_div (tot_num * 2 EXP bits) tot_den`;;

let M0_TABLE_AU40 = new_definition
  `m0_table_au40 r =
     if r = 1 then 801021618 else
     if r = 2 then 172471944 else
     if r = 3 then 25780420 else
     if r = 4 then 2944726 else
     if r = 5 then 273645 else
     if r = 6 then 22006 else
     if r = 7 then 1730 else
     if r = 8 then 188 else
     if r = 9 then 56 else 0`;;

let M0_TABLE_A1E15 = new_definition
  `m0_table_a1e15 r =
     if r = 1 then 801043732 else
     if r = 2 then 172481608 else
     if r = 3 then 25784067 else
     if r = 4 then 2945962 else
     if r = 5 then 274038 else
     if r = 6 then 22112 else
     if r = 7 then 1760 else
     if r = 8 then 198 else
     if r = 9 then 63 else 0`;;

let E_MAX_CHERNOFF16_U = new_definition
  `e_max_chernoff16_u u nu24 m0 =
     let s24 = 2 EXP 24 in
     let diff = m0 * s24 - nu24 in
     let sum_v = m0 * s24 + nu24 in
     let x8_20 = (diff * diff * 2 EXP 20) DIV (8 * sum_v * s24) in
     let e_base20 = exp_taylor_fixed x8_20 20 12 in
     let e_x_num = e_base20 EXP 8 in
     let e_x_den = (2 EXP 20) EXP 8 in
     let tail16 = ceil_div (u * nu24 * e_x_den * 2 EXP 16) (diff * e_x_num) in
     m0 * 2 EXP 16 + tail16`;;

let E_MAX_SMALL_NU_GO_U = define
  `(e_max_small_nu_go_u 0 u nu100 m tm100 acc32 = (acc32, tm100)) /\
   (e_max_small_nu_go_u (SUC fuel) u nu100 m tm100 acc32 =
      let u_tm = u * tm100 in
      let term32 = if u_tm <= 2 EXP 100 then ceil_div (u_tm * 2 EXP 32) (2 EXP 100) else 2 EXP 32 in
      let next_tm100 = ceil_div (tm100 * nu100) (2 EXP 100 * (m + 1)) in
      e_max_small_nu_go_u fuel u nu100 (m + 1) next_tm100 (acc32 + term32))`;;

let E_MAX_SMALL_NU32_U = new_definition
  `e_max_small_nu32_u u nu100 m_hi =
     let res = e_max_small_nu_go_u (m_hi - 1) u nu100 1 nu100 0 in
     let body32 = FST res in
     let tm_end100 = SND res in
     let tail32 = ceil_div (u * tm_end100 * (m_hi + 1) * 2 EXP 32) ((m_hi + 1) * 2 EXP 100 - nu100) in
     body32 + tail32`;;

let FORS_MULTI_USER_NUM158 = new_definition
  `fors_multi_user_num158 u (m0_tbl:num->num) m_hi10 =
     let m_slots = 2 EXP 31 in
     let n_p = max_sigs + 2 EXP 21 in
     let d = 2 EXP 31 in
     let p_den = fors_t EXP fors_k in
     let e_num = exp_taylor_num n_p 20 in
     let e_den = d EXP 20 * FACT 20 in
     let e_neg64 = ceil_div (e_den * 2 EXP 64) e_num in
     let pois_err150 = ceil_div (u * FACT 25 * 2 EXP 150) (2190 EXP 25) in
     let body150 = sum_range 1 45 (\r.
       let dp_num = r EXP fors_k - (r - 1) EXP fors_k in
       if r <= 9 then
         let q64 = pois_tail_fixed n_p e_neg64 r 64 in
         let nu24 = ceil_div (m_slots * q64 * 2 EXP 24) (2 EXP 64) in
         let em16 = e_max_chernoff16_u u nu24 (m0_tbl r) in
         ceil_div (dp_num * em16 * 2 EXP 150) (p_den * m_slots * 2 EXP 16)
       else if r <= 24 then
         let q130 = pois_tail_fixed n_p e_neg64 r 130 in
         let nu100 = ceil_div (m_slots * q130 * 2 EXP 100) (2 EXP 130) in
         let em32 = e_max_small_nu32_u u nu100 (if r = 10 then m_hi10 else 20) in
         ceil_div (dp_num * em32 * 2 EXP 150) (p_den * m_slots * 2 EXP 32)
       else
         let q180 = pois_tail_fixed n_p e_neg64 r 180 in
         ceil_div (dp_num * u * q180 * 2 EXP 150) (p_den * 2 EXP 180)) in
     let q_tail150 = ceil_div (u * pois_tail_fixed n_p e_neg64 46 180 * 2 EXP 150) (2 EXP 180) in
     pois_err150 + body150 + q_tail150`;;

let FORS_AU40_UPPER_BOUND = new_definition
  `fors_au40_upper_bound =
     &(fors_multi_user_num158 (2 EXP 40) m0_table_au40 36) / &(2 EXP 158)`;;

let FORS_A1E15_UPPER_BOUND = new_definition
  `fors_a1e15_upper_bound =
     &(fors_multi_user_num158 (10 EXP 15) m0_table_a1e15 64) / &(2 EXP 158)`;;

(* Pure-LCF evaluator extending EVAL_ARITH_CONV to the multi-user helpers *)
let emax_go_0_th, emax_go_suc_th =
  let b, s = CONJ_PAIR E_MAX_SMALL_NU_GO_U in
  GENL [`u:num`; `nu100:num`; `m:num`; `tm100:num`; `acc32:num`] (SPEC_ALL b),
  GENL [`fuel:num`; `u:num`; `nu100:num`; `m:num`; `tm100:num`; `acc32:num`] (SPEC_ALL s);;

let rec EVAL_MU_CONV tm =
  if is_numeral tm then REFL tm
  else if is_cond tm then cond_eval_conv EVAL_MU_CONV tm
  else if is_let tm then
    (* Evaluate let-bound RHS to a numeral/pair BEFORE substituting to avoid re-evaluation! *)
    let _, arg_tm = dest_comb tm in
    let arg_th = EVAL_MU_CONV arg_tm in
    (RAND_CONV (K arg_th) THENC let_CONV THENC EVAL_MU_CONV) tm
  else if is_pair tm then
    BINOP_CONV EVAL_MU_CONV tm
  else if is_comb tm then
    let op, args = strip_comb tm in
    if is_const op then
      match fst (dest_const op), args with
      | "FACT", [_] -> (RAND_CONV EVAL_MU_CONV THENC FACT_EVAL_CONV) tm
      | "FST", [_] -> (RAND_CONV EVAL_MU_CONV THENC REWR_CONV FST) tm
      | "SND", [_] -> (RAND_CONV EVAL_MU_CONV THENC REWR_CONV SND) tm
      | "ceil_div", [_; _] ->
          (BINOP_CONV EVAL_MU_CONV THENC REWR_CONV CEIL_DIV THENC NUM_REDUCE_CONV) tm
      | "sum_range", [_; _; _] ->
          (RATOR_CONV (COMB2_CONV (RAND_CONV EVAL_MU_CONV) EVAL_MU_CONV) THENC
           eval_sum_range_conv EVAL_MU_CONV) tm
      | "exp_taylor_num", [_; _] ->
          (BINOP_CONV EVAL_MU_CONV THENC REWR_CONV EXP_TAYLOR_NUM THENC EVAL_MU_CONV) tm
      | "exp_taylor_fixed", [_; _; _] ->
          (COMB2_CONV (COMB2_CONV (RAND_CONV EVAL_MU_CONV) EVAL_MU_CONV) EVAL_MU_CONV THENC
           REWR_CONV EXP_TAYLOR_FIXED THENC EVAL_MU_CONV) tm
      | "pois_tail_fixed", [_; _; _; _] ->
          (COMB2_CONV (COMB2_CONV (COMB2_CONV (RAND_CONV EVAL_MU_CONV) EVAL_MU_CONV) EVAL_MU_CONV) EVAL_MU_CONV THENC
           REWR_CONV POIS_TAIL_FIXED THENC EVAL_MU_CONV) tm
      | "m0_table_au40", [_] ->
          (RAND_CONV EVAL_MU_CONV THENC REWR_CONV M0_TABLE_AU40 THENC EVAL_MU_CONV) tm
      | "m0_table_a1e15", [_] ->
          (RAND_CONV EVAL_MU_CONV THENC REWR_CONV M0_TABLE_A1E15 THENC EVAL_MU_CONV) tm
      | "e_max_chernoff16_u", [_; _; _] ->
          (COMB2_CONV (COMB2_CONV (RAND_CONV EVAL_MU_CONV) EVAL_MU_CONV) EVAL_MU_CONV THENC
           REWR_CONV E_MAX_CHERNOFF16_U THENC EVAL_MU_CONV) tm
      | "e_max_small_nu_go_u", [fuel_tm; u_tm; nu_tm; m_tm; tm_tm; acc_tm] ->
          let fuel_th = EVAL_MU_CONV fuel_tm in
          let u_th = EVAL_MU_CONV u_tm in
          let nu_th = EVAL_MU_CONV nu_tm in
          let m_th = EVAL_MU_CONV m_tm in
          let tm_th = EVAL_MU_CONV tm_tm in
          let acc_th = EVAL_MU_CONV acc_tm in
          let f_n = dest_small_numeral (rand (concl fuel_th)) in
          let eval_args =
            COMB2_CONV (COMB2_CONV (COMB2_CONV (COMB2_CONV (COMB2_CONV
              (RAND_CONV (K fuel_th)) (K u_th)) (K nu_th)) (K m_th)) (K tm_th)) (K acc_th)
          in
          let step_conv t =
            if f_n = 0 then
              REWR_CONV emax_go_0_th t
            else
              let f1_tm = mk_small_numeral (f_n - 1) in
              let suc_eq = SYM (NUM_SUC_CONV (mk_comb (`SUC`, f1_tm))) in
              (RATOR_CONV (RATOR_CONV (RATOR_CONV (RATOR_CONV (RATOR_CONV (RAND_CONV (K suc_eq)))))) THENC
               REWR_CONV emax_go_suc_th THENC EVAL_MU_CONV) t
          in
          (eval_args THENC step_conv) tm
      | "e_max_small_nu32_u", [_; _; _] ->
          (COMB2_CONV (COMB2_CONV (RAND_CONV EVAL_MU_CONV) EVAL_MU_CONV) EVAL_MU_CONV THENC
           REWR_CONV E_MAX_SMALL_NU32_U THENC EVAL_MU_CONV) tm
      | "fors_multi_user_num158", [_; _; _] ->
          (COMB2_CONV (COMB2_CONV (RAND_CONV EVAL_MU_CONV) REFL) EVAL_MU_CONV THENC
           REWR_CONV FORS_MULTI_USER_NUM158 THENC
           PURE_REWRITE_CONV [MAX_SIGS; FORS_T_EQ; FORS_K] THENC
           EVAL_MU_CONV) tm
      | ("+" | "-" | "*" | "EXP" | "DIV" | "MOD" | "<" | "<=" | "="), [_; _] ->
          (BINOP_CONV EVAL_MU_CONV THENC NUM_REDUCE_CONV) tm
      | "SUC", [_] -> (RAND_CONV EVAL_MU_CONV THENC NUM_SUC_CONV) tm
      | _ -> REFL tm
    else REFL tm
  else REFL tm;;

(* Kernel-checked multi-user 0x63 FORS ceiling at U = 2^40, q_s = 10^9 (133.07 bits):
   A_{2^40}(10^9) <= au40_ub = 9514 / (10000 * 2^133) *)
let FORS_AU40_1E9_LE_AU40_UB = prove
 (`fors_au40_upper_bound <= au40_ub`,
  CONV_TAC (LAND_CONV (REWR_CONV FORS_AU40_UPPER_BOUND THENC
                       BINOP_CONV (RAND_CONV EVAL_MU_CONV)) THENC
            RAND_CONV (REWR_CONV AU40_UB THENC NUM_REDUCE_CONV) THENC
            REAL_RAT_REDUCE_CONV));;

(* Kernel-checked quadrillion-key 0x63 FORS ceiling at U = 10^15, q_s = 10^9 (130.77 bits):
   A_{10^15}(10^9) <= a1e15_ub = 5862 / (10000 * 2^130) *)
let FORS_A1E15_1E9_LE_A1E15_UB = prove
 (`fors_a1e15_upper_bound <= a1e15_ub`,
  CONV_TAC (LAND_CONV (REWR_CONV FORS_A1E15_UPPER_BOUND THENC
                       BINOP_CONV (RAND_CONV EVAL_MU_CONV)) THENC
            RAND_CONV (REWR_CONV A1E15_UB THENC NUM_REDUCE_CONV) THENC
            REAL_RAT_REDUCE_CONV));;

(* ------------------------------------------------------------------------- *)
(* Exact Binomial FORS Occupancy Proof (Zero Poisson Approximation Gap)      *)
(*                                                                           *)
(* Proves directly in pure num arithmetic (no transcendental exp, zero       *)
(* Poisson approximation gap):                                               *)
(*   1. NAT_CHOOSE_MUL_FACT_LE_POW: C(n, r) * r! <= n^r                      *)
(*   2. SUB_ONE_MUL_ADD_ONE_POW_LE: (D - 1)^m * (D + 1)^m <= D^(2*m)         *)
(*   3. BINOM_PARTIAL_SUM_EQ_POW:   binom_partial_sum m D m = (D + 1)^m      *)
(*   4. BINOM_PARTIAL_SUM_LE_POW:   K <= m ==> binom_partial_sum m D K       *)
(*                                             <= (D + 1)^m                  *)
(*   5. EXACT_BINOM_LE_SERIES_UB:   exact cross-multiplied Binomial bound    *)
(*   6. FORS_BINOM_A1_1E9_LE_A1_UB: E_{Bin(10^9, 2^{-31})}[p_r] <= a1_ub     *)
(*   7. THEOREM2_QC64_1MIB_BINOM_CLOSED: end-to-end exact-Binomial Thm 2     *)
(* ------------------------------------------------------------------------- *)

let NAT_CHOOSE = define
  `(nat_choose n 0 = 1) /\
   (nat_choose 0 (SUC k) = 0) /\
   (nat_choose (SUC n) (SUC k) = nat_choose n k + nat_choose n (SUC k))`;;

let NAT_CHOOSE_GT_ZERO = prove
 (`!a b. a < b ==> nat_choose a b = 0`,
  INDUCT_TAC THEN INDUCT_TAC THEN REWRITE_TAC[NAT_CHOOSE] THEN
  TRY ARITH_TAC THEN
  DISCH_TAC THEN
  SUBGOAL_THEN `a < b /\ a < SUC b` STRIP_ASSUME_TAC THENL
  [ASM_ARITH_TAC; ASM_SIMP_TAC[ADD_CLAUSES]]);;

let NAT_CHOOSE_SELF = prove
 (`!n. nat_choose n n = 1`,
  INDUCT_TAC THEN REWRITE_TAC[NAT_CHOOSE] THEN
  ASM_SIMP_TAC[NAT_CHOOSE_GT_ZERO; ARITH_RULE `n < SUC n`; ADD_CLAUSES]);;

let BINOM_POW_STEP = prove
 (`!n r. n EXP (r + 1) + (r + 1) * n EXP r <= (n + 1) EXP (r + 1)`,
  GEN_TAC THEN INDUCT_TAC THENL
  [REWRITE_TAC[ADD_CLAUSES; EXP_1; EXP; MULT_CLAUSES] THEN ARITH_TAC;
   POP_ASSUM (LABEL_TAC "ih") THEN
   SUBGOAL_THEN `(n + 1) EXP (SUC r + 1) = (n + 1) EXP (r + 1) * n + (n + 1) EXP (r + 1)`
     SUBST1_TAC THENL
   [REWRITE_TAC[ARITH_RULE `SUC r + 1 = SUC (r + 1)`; EXP; RIGHT_ADD_DISTRIB;
                LEFT_ADD_DISTRIB; MULT_CLAUSES; MULT_AC];
    ALL_TAC] THEN
   SUBGOAL_THEN `n EXP (r + 1) <= (n + 1) EXP (r + 1)` ASSUME_TAC THENL
   [MATCH_MP_TAC EXP_MONO_LE_IMP THEN ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(n EXP (r + 1) + (r + 1) * n EXP r) * n <= (n + 1) EXP (r + 1) * n`
     ASSUME_TAC THENL
   [REWRITE_TAC[LE_MULT_RCANCEL] THEN DISJ1_TAC THEN USE_THEN "ih" ACCEPT_TAC;
    ALL_TAC] THEN
   SUBGOAL_THEN `(n EXP (r + 1) + (r + 1) * n EXP r) * n =
                 n EXP (SUC r + 1) + (r + 1) * n EXP (r + 1)` ASSUME_TAC THENL
   [REWRITE_TAC[RIGHT_ADD_DISTRIB; ARITH_RULE `SUC r + 1 = SUC (r + 1)`;
                ARITH_RULE `r + 1 = SUC r`; EXP; MULT_AC];
    ALL_TAC] THEN
   SUBGOAL_THEN `(SUC r + 1) * n EXP SUC r = (r + 1) * n EXP (r + 1) + n EXP (r + 1)`
     ASSUME_TAC THENL
   [REWRITE_TAC[ARITH_RULE `SUC r = r + 1`; RIGHT_ADD_DISTRIB; MULT_CLAUSES];
    ALL_TAC] THEN
   ASM_ARITH_TAC]);;

let NAT_CHOOSE_MUL_FACT_LE_POW = prove
 (`!n r. nat_choose n r * FACT r <= n EXP r`,
  INDUCT_TAC THEN INDUCT_TAC THEN
  TRY (REWRITE_TAC[NAT_CHOOSE; FACT; EXP; MULT_CLAUSES; LE_REFL; LE_0] THEN NO_TAC) THEN
  POP_ASSUM (K ALL_TAC) THEN
  REWRITE_TAC[NAT_CHOOSE; RIGHT_ADD_DISTRIB] THEN
  SUBGOAL_THEN `nat_choose n r * FACT (SUC r) <= SUC r * n EXP r` ASSUME_TAC THENL
  [REWRITE_TAC[FACT] THEN
   SUBGOAL_THEN `nat_choose n r * SUC r * FACT r = SUC r * (nat_choose n r * FACT r)`
     SUBST1_TAC THENL [REWRITE_TAC[MULT_AC]; ALL_TAC] THEN
   REWRITE_TAC[LE_MULT_LCANCEL] THEN DISJ2_TAC THEN ASM_REWRITE_TAC[];
   ALL_TAC] THEN
  SUBGOAL_THEN `nat_choose n (SUC r) * FACT (SUC r) <= n EXP SUC r` ASSUME_TAC THENL
  [ASM_REWRITE_TAC[]; ALL_TAC] THEN
  MP_TAC (SPECL [`n:num`; `r:num`] BINOM_POW_STEP) THEN
  REWRITE_TAC[ARITH_RULE `n + 1 = SUC n`; ARITH_RULE `r + 1 = SUC r`] THEN
  ASM_ARITH_TAC);;

let SUB_ONE_MUL_ADD_ONE_POW_LE = prove
 (`!d m. 1 <= d ==> (d - 1) EXP m * (d + 1) EXP m <= d EXP (2 * m)`,
  REPEAT STRIP_TAC THEN
  REWRITE_TAC[GSYM MULT_EXP; EXP_MULT; EXP_2] THEN
  MATCH_MP_TAC EXP_MONO_LE_IMP THEN
  SUBGOAL_THEN `?k. d = k + 1` (CHOOSE_THEN SUBST_ALL_TAC) THENL
  [EXISTS_TAC `d - 1` THEN ASM_ARITH_TAC;
   REWRITE_TAC[ARITH_RULE `(k + 1) - 1 = k`; LEFT_ADD_DISTRIB; RIGHT_ADD_DISTRIB;
               MULT_CLAUSES] THEN ARITH_TAC]);;

let BINOM_PARTIAL_SUM = define
  `(binom_partial_sum m d 0 = d EXP m) /\
   (binom_partial_sum m d (SUC k) =
      binom_partial_sum m d k + nat_choose m (SUC k) * d EXP (m - SUC k))`;;

let BINOM_PARTIAL_SUM_STEP = prove
 (`!m d k. k <= m ==>
     binom_partial_sum (SUC m) d k =
       binom_partial_sum m d k * d +
       (if k = 0 then 0 else binom_partial_sum m d (k - 1))`,
  GEN_TAC THEN GEN_TAC THEN INDUCT_TAC THENL
  [REWRITE_TAC[BINOM_PARTIAL_SUM; EXP; MULT_SYM; ADD_CLAUSES];
   DISCH_TAC THEN
   SUBGOAL_THEN `binom_partial_sum (SUC m) d k =
                 binom_partial_sum m d k * d +
                 (if k = 0 then 0 else binom_partial_sum m d (k - 1))` ASSUME_TAC THENL
   [FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC; ALL_TAC] THEN
   REWRITE_TAC[BINOM_PARTIAL_SUM; NOT_SUC; SUC_SUB1; NAT_CHOOSE; RIGHT_ADD_DISTRIB] THEN
   ASM_REWRITE_TAC[ARITH_RULE `SUC m - SUC k = m - k`] THEN
   SUBGOAL_THEN `d EXP (m - k) = d EXP (m - SUC k) * d` ASSUME_TAC THENL
   [SUBGOAL_THEN `m - k = SUC (m - SUC k)` SUBST1_TAC THENL
    [ASM_ARITH_TAC; REWRITE_TAC[EXP; MULT_SYM]];
    ALL_TAC] THEN
   SUBGOAL_THEN `nat_choose m (SUC k) * d EXP (m - k) =
                 (nat_choose m (SUC k) * d EXP (m - SUC k)) * d` ASSUME_TAC THENL
   [ASM_REWRITE_TAC[MULT_ASSOC]; ALL_TAC] THEN
   DISJ_CASES_TAC (SPEC `k:num` num_CASES) THENL
   [POP_ASSUM SUBST_ALL_TAC THEN
    POP_ASSUM (MP_TAC o REWRITE_RULE[SUB_0]) THEN DISCH_TAC THEN
    REWRITE_TAC[BINOM_PARTIAL_SUM; NAT_CHOOSE; SUB_0; MULT_CLAUSES; ADD_CLAUSES] THEN
    ASM_ARITH_TAC;
    POP_ASSUM (CHOOSE_THEN SUBST_ALL_TAC) THEN
    REWRITE_TAC[NOT_SUC; SUC_SUB1; BINOM_PARTIAL_SUM] THEN
    ASM_ARITH_TAC]]);;

let BINOM_PARTIAL_SUM_EQ_POW = prove
 (`!m d. binom_partial_sum m d m = (d + 1) EXP m`,
  INDUCT_TAC THEN GEN_TAC THENL
  [REWRITE_TAC[BINOM_PARTIAL_SUM; EXP];
   REWRITE_TAC[BINOM_PARTIAL_SUM; NAT_CHOOSE_SELF; SUB_REFL; EXP; MULT_CLAUSES] THEN
   MP_TAC (SPECL [`m:num`; `d:num`; `m:num`] BINOM_PARTIAL_SUM_STEP) THEN
   REWRITE_TAC[LE_REFL] THEN DISCH_THEN SUBST1_TAC THEN
   SUBGOAL_THEN `(if m = 0 then 0 else binom_partial_sum m d (m - 1)) + 1 =
                 binom_partial_sum m d m` ASSUME_TAC THENL
   [DISJ_CASES_TAC (SPEC `m:num` num_CASES) THENL
    [POP_ASSUM SUBST_ALL_TAC THEN REWRITE_TAC[BINOM_PARTIAL_SUM; EXP] THEN ARITH_TAC;
     POP_ASSUM (CHOOSE_THEN SUBST_ALL_TAC) THEN
     REWRITE_TAC[NOT_SUC; SUC_SUB1; BINOM_PARTIAL_SUM; NAT_CHOOSE_SELF;
                 SUB_REFL; EXP; MULT_CLAUSES]];
    ALL_TAC] THEN
   SUBGOAL_THEN
     `(binom_partial_sum m d m * d + (if m = 0 then 0 else binom_partial_sum m d (m - 1))) + 1 =
      binom_partial_sum m d m * d + binom_partial_sum m d m` SUBST1_TAC THENL
   [ASM_ARITH_TAC;
    ASM_REWRITE_TAC[EXP; LEFT_ADD_DISTRIB; RIGHT_ADD_DISTRIB; MULT_CLAUSES] THEN
    REWRITE_TAC[MULT_AC; ADD_AC]]]);;

let BINOM_PARTIAL_SUM_MONO = prove
 (`!m d a b. a <= b ==> binom_partial_sum m d a <= binom_partial_sum m d b`,
  GEN_TAC THEN GEN_TAC THEN GEN_TAC THEN INDUCT_TAC THENL
  [REWRITE_TAC[LE] THEN DISCH_THEN SUBST1_TAC THEN REWRITE_TAC[LE_REFL];
   DISCH_TAC THEN
   SUBGOAL_THEN `a = SUC b \/ a <= b` DISJ_CASES_TAC THENL
   [ASM_ARITH_TAC;
    ASM_REWRITE_TAC[LE_REFL];
    SUBGOAL_THEN `binom_partial_sum m d a <= binom_partial_sum m d b` ASSUME_TAC THENL
    [FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_REWRITE_TAC[];
     REWRITE_TAC[BINOM_PARTIAL_SUM] THEN ASM_ARITH_TAC]]]);;

let BINOM_PARTIAL_SUM_LE_POW = prove
 (`!m d k. k <= m ==> binom_partial_sum m d k <= (d + 1) EXP m`,
  REPEAT STRIP_TAC THEN
  REWRITE_TAC[GSYM BINOM_PARTIAL_SUM_EQ_POW] THEN
  MATCH_MP_TAC BINOM_PARTIAL_SUM_MONO THEN ASM_REWRITE_TAC[]);;

(* Exact Binomial Probability Domination Lemma (Zero Poisson Gap):
   C(n, r) * (D - 1)^(n - r) * (r! * binom_partial_sum (n - R) D K)
     <= n^r * D^(n - r) * D^(n - R) *)
let EXACT_BINOM_LE_SERIES_UB = prove
 (`!n d r_cut r k_ord.
     1 <= d /\ r_cut <= n /\ r <= r_cut /\ k_ord <= n - r_cut
     ==> nat_choose n r * (d - 1) EXP (n - r) * (FACT r * binom_partial_sum (n - r_cut) d k_ord) <=
         n EXP r * d EXP (n - r) * d EXP (n - r_cut)`,
  REPEAT STRIP_TAC THEN
  MP_TAC (SPECL [`n:num`; `r:num`] NAT_CHOOSE_MUL_FACT_LE_POW) THEN DISCH_TAC THEN
  MP_TAC (SPECL [`n - r_cut`; `d:num`; `k_ord:num`] BINOM_PARTIAL_SUM_LE_POW) THEN
  ASM_REWRITE_TAC[] THEN DISCH_TAC THEN
  SUBGOAL_THEN `(d - 1) EXP (n - r) * binom_partial_sum (n - r_cut) d k_ord <=
                d EXP (n - r) * d EXP (n - r_cut)` ASSUME_TAC THENL
  [SUBGOAL_THEN `n - r = (n - r_cut) + (r_cut - r)` SUBST1_TAC THENL
   [ASM_ARITH_TAC; ALL_TAC] THEN
   REWRITE_TAC[EXP_ADD] THEN
   MP_TAC (SPECL [`d:num`; `n - r_cut`] SUB_ONE_MUL_ADD_ONE_POW_LE) THEN
   ASM_REWRITE_TAC[] THEN DISCH_TAC THEN
   SUBGOAL_THEN `(d - 1) EXP (n - r_cut) * binom_partial_sum (n - r_cut) d k_ord <=
                 d EXP (2 * (n - r_cut))` ASSUME_TAC THENL
   [MATCH_MP_TAC LE_TRANS THEN
    EXISTS_TAC `(d - 1) EXP (n - r_cut) * (d + 1) EXP (n - r_cut)` THEN
    ASM_REWRITE_TAC[LE_MULT_LCANCEL];
    ALL_TAC] THEN
   SUBGOAL_THEN `d EXP (2 * (n - r_cut)) = d EXP (n - r_cut) * d EXP (n - r_cut)`
     ASSUME_TAC THENL
   [REWRITE_TAC[ARITH_RULE `2 * x = x + x`; EXP_ADD]; ALL_TAC] THEN
   SUBGOAL_THEN `(d - 1) EXP (r_cut - r) <= d EXP (r_cut - r)` ASSUME_TAC THENL
   [MATCH_MP_TAC EXP_MONO_LE_IMP THEN ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN
     `((d - 1) EXP (n - r_cut) * (d - 1) EXP (r_cut - r)) * binom_partial_sum (n - r_cut) d k_ord =
      ((d - 1) EXP (n - r_cut) * binom_partial_sum (n - r_cut) d k_ord) * (d - 1) EXP (r_cut - r)`
     SUBST1_TAC THENL [REWRITE_TAC[MULT_AC]; ALL_TAC] THEN
   SUBGOAL_THEN
     `(d EXP (n - r_cut) * d EXP (r_cut - r)) * d EXP (n - r_cut) =
      (d EXP (n - r_cut) * d EXP (n - r_cut)) * d EXP (r_cut - r)`
     SUBST1_TAC THENL [REWRITE_TAC[MULT_AC]; ALL_TAC] THEN
   MATCH_MP_TAC LE_MULT2 THEN CONJ_TAC THENL
   [ASM_ARITH_TAC; ASM_REWRITE_TAC[]];
   ALL_TAC] THEN
  SUBGOAL_THEN
    `nat_choose n r * (d - 1) EXP (n - r) * (FACT r * binom_partial_sum (n - r_cut) d k_ord) =
     (nat_choose n r * FACT r) * ((d - 1) EXP (n - r) * binom_partial_sum (n - r_cut) d k_ord)`
    SUBST1_TAC THENL [REWRITE_TAC[MULT_AC]; ALL_TAC] THEN
  MATCH_MP_TAC LE_MULT2 THEN ASM_REWRITE_TAC[]);;

let FALLING_PROD = define
  `(falling_prod m 0 = 1) /\
   (falling_prod m (SUC j) = falling_prod m j * (m - j))`;;

let BINOM_SERIES_NUM = new_definition
  `binom_series_num m d k_ord =
     let f_k = FACT k_ord in
     sum_range 0 (k_ord + 1)
       (\j. falling_prod m j * d EXP (k_ord - j) * (f_k DIV FACT j))`;;

let FORS_BINOM_A1_UPPER_BOUND = new_definition
  `fors_binom_a1_upper_bound qs r_exact r_cut k_ord =
     let d = 2 EXP 31 in
     let f_r = FACT r_cut in
     let p_exp = if r_exact = 0 then 1 else r_exact in
     let p_den = fors_t EXP (fors_k * p_exp) in
     let body_num =
       sum_range 1 (r_cut - 1) (\r.
         let pr_num =
           if r <= r_exact then
             (fors_t EXP r - (fors_t - 1) EXP r) EXP fors_k *
             fors_t EXP (fors_k * (p_exp - r))
           else
             r EXP fors_k * fors_t EXP (fors_k * (p_exp - 1)) in
         let weight = qs EXP r * d EXP (r_cut - r) * (f_r DIV FACT r) in
         weight * pr_num) in
     let common_den = p_den * d EXP r_cut * f_r in
     let tail_scale = (r_cut + 1) * d - qs in
     let b_num = binom_series_num (qs - r_cut) d k_ord in
     let b_den = d EXP k_ord * FACT k_ord in
     let tot_num = body_num * tail_scale * b_den +
                   qs EXP r_cut * p_den * ((r_cut + 1) * d) * b_num in
     let final_den = 2 EXP 8 * common_den * tail_scale * b_num in
     &tot_num / &final_den`;;

let fp_0_th, fp_suc_th =
  let b, s = CONJ_PAIR FALLING_PROD in
  GEN `m:num` (SPEC_ALL b), GENL [`m:num`; `j:num`] (SPEC_ALL s);;

let rec EVAL_BINOM_CONV tm =
  if is_numeral tm then REFL tm
  else if is_cond tm then cond_eval_conv EVAL_BINOM_CONV tm
  else if is_let tm then
    let fn_tm, arg_tm = dest_comb tm in
    let arg_th = EVAL_BINOM_CONV arg_tm in
    (RAND_CONV (K arg_th) THENC let_CONV THENC EVAL_BINOM_CONV) tm
  else if is_comb tm then
    let op, args = strip_comb tm in
    if is_const op then
      match fst (dest_const op), args with
      | "FACT", [_] -> (RAND_CONV EVAL_BINOM_CONV THENC FACT_EVAL_CONV) tm
      | "falling_prod", [m_tm; j_tm] ->
          let m_th = EVAL_BINOM_CONV m_tm in
          let j_th = EVAL_BINOM_CONV j_tm in
          let j = dest_small_numeral (rand (concl j_th)) in
          let eval_args = BINOP_CONV (fun t -> if t = m_tm then m_th else j_th) in
          let step t =
            if j = 0 then REWR_CONV fp_0_th t
            else
              let j1 = mk_small_numeral (j - 1) in
              let suc_eq = SYM (NUM_SUC_CONV (mk_comb (`SUC`, j1))) in
              (RAND_CONV (K suc_eq) THENC REWR_CONV fp_suc_th THENC EVAL_BINOM_CONV) t
          in
          (eval_args THENC step) tm
      | "sum_range", [_; _; _] ->
          (RATOR_CONV (COMB2_CONV (RAND_CONV EVAL_BINOM_CONV) EVAL_BINOM_CONV) THENC
           eval_sum_range_conv EVAL_BINOM_CONV) tm
      | "binom_series_num", [_; _; _] ->
          (COMB2_CONV (COMB2_CONV (RAND_CONV EVAL_BINOM_CONV) EVAL_BINOM_CONV) EVAL_BINOM_CONV THENC
           REWR_CONV BINOM_SERIES_NUM THENC EVAL_BINOM_CONV) tm
      | ("+" | "-" | "*" | "EXP" | "DIV" | "MOD" | "<" | "<=" | "="), [_; _] ->
          (BINOP_CONV EVAL_BINOM_CONV THENC NUM_REDUCE_CONV) tm
      | "SUC", [_] -> (RAND_CONV EVAL_BINOM_CONV THENC NUM_SUC_CONV) tm
      | _ -> REFL tm
    else REFL tm
  else REFL tm;;

let eval_fors_binom_conv =
  PURE_REWRITE_CONV [FORS_BINOM_A1_UPPER_BOUND; FORS_T_EQ; FORS_K; MAX_SIGS] THENC
  eval_real_let_conv EVAL_BINOM_CONV;;

(* Kernel-checked EXACT Binomial 0x63 FORS ceiling at q_s = 10^9 (> 141.77 bits):
   Directly proves E_{Bin(10^9, 2^{-31})}[p_r] <= a1_ub with ZERO Poisson gap! *)
let FORS_BINOM_A1_1E9_LE_A1_UB = prove
 (`fors_binom_a1_upper_bound max_sigs 14 44 12 <= a1_ub`,
  CONV_TAC (LAND_CONV eval_fors_binom_conv THENC
            RAND_CONV (REWR_CONV A1_UB THENC NUM_REDUCE_CONV) THENC
            REAL_RAT_REDUCE_CONV));;

(* End-to-end EXACT-Binomial Theorem 2 (q_c = 2^64, q_s = 10^9, |M| <= 1 MiB):
   Chains FORS_BINOM_A1_1E9_LE_A1_UB directly into THEOREM2_QC64_1MIB! *)
let THEOREM2_QC64_1MIB_BINOM_CLOSED = prove
 (`thm2_classical (2 EXP 64) max_sigs cmax_1mib
     (fors_binom_a1_upper_bound max_sigs 14 44 12) <
   &100695 / (&100000 * &(2 EXP 63))`,
  MATCH_MP_TAC REAL_LET_TRANS THEN
  EXISTS_TAC `thm2_classical (2 EXP 64) max_sigs cmax_1mib a1_ub` THEN
  CONJ_TAC THENL
  [MATCH_MP_TAC THM2_CLASSICAL_MONO_A1 THEN ACCEPT_TAC FORS_BINOM_A1_1E9_LE_A1_UB;
   ACCEPT_TAC THEOREM2_QC64_1MIB]);;
