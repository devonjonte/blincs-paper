(* ========================================================================= *)
(* Standard-Model Security Reduction (Theorem 1 & Proposition 1, §§3.2-3.3), *)
(* SUF-CMA (Appendix A), BUFF MBS/DEO (Appendix B), and FORS Bernoulli (§4.1)*)
(*                                                                           *)
(* Formalizes BLINCS_SECURITY_REDUCTION.tex in HOL Light over exact reals:   *)
(*   - THEOREM1_EUF_CMA: exact 9-term EUF-CMA game-hopping & union bound     *)
(*     (Claims 1-6 themselves are proved on paper in §3.2; this theorem      *)
(*     machine-checks the game-hopping and residual union-bound algebra)     *)
(*   - PROP1_1_HYBRID_TELESCOPE, PROP1_3_ITSR_DECOMPOSITION                  *)
(*   - SUF_CMA_DIFF_PARTITION, SUF_CMA_ADVANTAGE_BOUND                       *)
(*   - BUFF_MBS_CUT, BUFF_DEO_CUT                                            *)
(*   - FORS_BERNOULLI_NAT: T^(r+1) <= (T-1)^(r+1) + (r+1)*T^r                *)
(*   - FORS_0X63_LOAD_BOUNDS: 10^9, 10^10, 10^11 vs 2^31                     *)
(*                                                                           *)
(* Standard HOL Light axioms only (ETA_AX, SELECT_AX, INFINITY_AX).          *)
(* ========================================================================= *)

open Hol_lib;;
open Params;;
open Wots_c;;
open Trace_classification;;

(* ------------------------------------------------------------------------- *)
(* Real-Valued Probability Measure Predicate (Zero New Axioms)               *)
(* ------------------------------------------------------------------------- *)

let IS_PROB_MEASURE = new_definition
  `is_prob_measure (mu:(A->bool)->real) <=>
     (!E. &0 <= mu E) /\
     (!E1 E2. (!w. E1 w ==> E2 w) ==> mu E1 <= mu E2) /\
     (!E1 E2. mu (\w. E1 w \/ E2 w) <= mu E1 + mu E2)`;;

let PROB_UNION3_LE = prove
 (`!(mu:(A->bool)->real) E1 E2 E3.
     is_prob_measure mu
     ==> mu (\w. E1 w \/ E2 w \/ E3 w) <= mu E1 + mu E2 + mu E3`,
  REWRITE_TAC[IS_PROB_MEASURE] THEN REPEAT STRIP_TAC THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E1:A->bool`; `(\w. E2 w \/ E3 w):A->bool`]) THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E2:A->bool`; `E3:A->bool`]) THEN
  REAL_ARITH_TAC);;

let PROB_UNION6_LE = prove
 (`!(mu:(A->bool)->real) E1 E2 E3 E4 E5 E6.
     is_prob_measure mu
     ==> mu (\w. E1 w \/ E2 w \/ E3 w \/ E4 w \/ E5 w \/ E6 w) <=
         mu E1 + mu E2 + mu E3 + mu E4 + mu E5 + mu E6`,
  REWRITE_TAC[IS_PROB_MEASURE] THEN REPEAT STRIP_TAC THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E1:A->bool`; `(\w. E2 w \/ E3 w \/ E4 w \/ E5 w \/ E6 w):A->bool`]) THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E2:A->bool`; `(\w. E3 w \/ E4 w \/ E5 w \/ E6 w):A->bool`]) THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E3:A->bool`; `(\w. E4 w \/ E5 w \/ E6 w):A->bool`]) THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E4:A->bool`; `(\w. E5 w \/ E6 w):A->bool`]) THEN
  FIRST_ASSUM (MP_TAC o SPECL [`E5:A->bool`; `E6:A->bool`]) THEN
  REAL_ARITH_TAC);;

(* ------------------------------------------------------------------------- *)
(* Theorem 1 (Standard-Model 9-Term EUF-CMA Game-Hopping Arithmetic, §3.2)   *)
(* ------------------------------------------------------------------------- *)

let GAME_HOP_7 = prove
 (`!g0 g1 g2 g2b g3 g4 g4b g5 d1 d2 d2b d3 d4 d4b d5 b:real.
     g0 <= g1 + d1 /\ g1 <= g2 + d2 /\ g2 <= g2b + d2b /\
     g2b <= g3 + d3 /\ g3 <= g4 + d4 /\ g4 <= g4b + d4b /\
     g4b <= g5 + d5 /\ g5 <= b
     ==> g0 <= d1 + d2 + d2b + d3 + d4 + d4b + d5 + b`,
  REAL_ARITH_TAC);;

(* Theorem 1: Given Claims 1-6 across the exact game sequence
   GAME.0 -> GAME.1 (PRF) -> GAME.2 (PRF_salt) -> GAME.2b (vkColl / tcr(H_vk))
   -> GAME.3 (ITSR) -> GAME.4 (sm-tcr) -> GAME.4b (S-TCR(+C))
   -> GAME.4b(1) -> GAME.4b(2) = GAME.5 ((w-2)*sm-ud)
   and Lemma 1's residual preimage split in GAME.5 (sm-ow for WOTS cut and
   sm-ow-open for unopened FORS leaves), the EUF-CMA forging probability is
   bounded by the exact 9-term sum of Theorem 1.
   (Claims 1-6 themselves are proved on paper in §3.2.) *)
let THEOREM1_EUF_CMA = prove
 (`!(mu:(A->bool)->real)
    pGame0 pGame1 pGame2 pGame2b pGame3 pGame4 pGame4b pGame4b1
    Forge5 E_ow_wots E_ow_open
    advPRF advPRFsalt advTCR_vk advITSR advSM_tcr advSTCR_C advUD_wots advOW_wots advOW_open.
     is_prob_measure mu /\
     (!w. Forge5 w ==> E_ow_wots w \/ E_ow_open w) /\
     pGame0 <= pGame1 + advPRF /\
     pGame1 <= pGame2 + advPRFsalt /\
     pGame2 <= pGame2b + advTCR_vk /\
     pGame2b <= pGame3 + advITSR /\
     pGame3 <= pGame4 + advSM_tcr /\
     pGame4 <= pGame4b + advSTCR_C /\
     pGame4b <= pGame4b1 + advUD_wots /\
     pGame4b1 <= mu Forge5 + advUD_wots /\
     mu E_ow_wots <= advOW_wots /\
     mu E_ow_open <= advOW_open
     ==> pGame0 <=
           advPRF + advPRFsalt + advTCR_vk + advITSR + advSM_tcr + advSTCR_C +
           &(wots_w - 2) * advUD_wots + (advOW_wots + advOW_open)`,
  REWRITE_TAC[IS_PROB_MEASURE; WOTS_W; ARITH_RULE `4 - 2 = 2`] THEN
  REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `(mu:(A->bool)->real) (Forge5:A->bool) <= mu (\w. (E_ow_wots:A->bool) w \/ (E_ow_open:A->bool) w)` ASSUME_TAC THENL
  [FIRST_ASSUM MATCH_MP_TAC THEN ASM_REWRITE_TAC[]; ALL_TAC] THEN
  SUBGOAL_THEN `(mu:(A->bool)->real) (\w. (E_ow_wots:A->bool) w \/ (E_ow_open:A->bool) w) <= mu E_ow_wots + mu E_ow_open` ASSUME_TAC THENL
  [FIRST_ASSUM (ACCEPT_TAC o SPECL [`E_ow_wots:A->bool`; `E_ow_open:A->bool`]); ALL_TAC] THEN
  ASM_REAL_ARITH_TAC);;

(* ------------------------------------------------------------------------- *)
(* Proposition 1(1) (Salt-Collection Hybrid Telescoping) & 1(3) (ITSR Split) *)
(* ------------------------------------------------------------------------- *)

let PROP1_1_HYBRID_TELESCOPE = prove
 (`!(H:num->real) eps q.
     (!j. j < q ==> H j <= H (j + 1) + eps)
     ==> H 0 <= H q + &q * eps`,
  GEN_TAC THEN GEN_TAC THEN INDUCT_TAC THENL
  [REWRITE_TAC[REAL_MUL_LZERO; REAL_ADD_RID; REAL_LE_REFL];
   DISCH_TAC THEN
   SUBGOAL_THEN `(H:num->real) 0 <= H q + &q * eps` ASSUME_TAC THENL
   [FIRST_X_ASSUM MATCH_MP_TAC THEN REPEAT STRIP_TAC THEN
    FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC;
    ALL_TAC] THEN
   SUBGOAL_THEN `(H:num->real) q <= H (q + 1) + eps` ASSUME_TAC THENL
   [FIRST_X_ASSUM MATCH_MP_TAC THEN ARITH_TAC; ALL_TAC] THEN
   REWRITE_TAC[ADD1; GSYM REAL_OF_NUM_ADD] THEN
   ASM_REAL_ARITH_TAC]);;

let PROP1_3_ITSR_DECOMPOSITION = prove
 (`!(mu:(A->bool)->real) WinITSR MuHit advMetcr advFresh.
     is_prob_measure mu /\
     mu (\w. WinITSR w /\ MuHit w) <= advMetcr /\
     mu (\w. WinITSR w /\ ~(MuHit w)) <= advFresh
     ==> mu WinITSR <= advMetcr + advFresh`,
  REWRITE_TAC[IS_PROB_MEASURE] THEN REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `(mu:(A->bool)->real) (WinITSR:A->bool) <= mu (\w. (WinITSR w /\ (MuHit:A->bool) w) \/ (WinITSR w /\ ~(MuHit w)))`
    ASSUME_TAC THENL
  [FIRST_ASSUM MATCH_MP_TAC THEN MESON_TAC[]; ALL_TAC] THEN
  SUBGOAL_THEN
    `(mu:(A->bool)->real) (\w. ((WinITSR:A->bool) w /\ (MuHit:A->bool) w) \/ (WinITSR w /\ ~(MuHit w))) <=
     mu (\w. WinITSR w /\ MuHit w) + mu (\w. WinITSR w /\ ~(MuHit w))` ASSUME_TAC THENL
  [FIRST_ASSUM (ACCEPT_TAC o BETA_RULE o SPECL [`(\w. (WinITSR:A->bool) w /\ (MuHit:A->bool) w)`;
                                                `(\w. (WinITSR:A->bool) w /\ ~((MuHit:A->bool) w))`]);
   ALL_TAC] THEN
  ASM_REAL_ARITH_TAC);;

(* ------------------------------------------------------------------------- *)
(* Appendix A: Strong Unforgeability (SUF-CMA)                               *)
(* ------------------------------------------------------------------------- *)

let SUF_CMA_DIFF_PARTITION = prove
 (`!(salt_f:S) (ctr_f_f:num) (ctr_w_f:num->num) (ckpt_f:num->N) (fl_f:num->N) (ws_f:num->num->N)
    (salt_h:S) (ctr_f_h:num) (ctr_w_h:num->num) (ckpt_h:num->N) (fl_h:num->N) (ws_h:num->num->N).
     ~((salt_f, ctr_f_f, ctr_w_f, ckpt_f, fl_f, ws_f) =
       (salt_h, ctr_f_h, ctr_w_h, ckpt_h, fl_h, ws_h))
     ==> (~(salt_f = salt_h) \/ ~(ctr_f_f = ctr_f_h)) \/
         (salt_f = salt_h /\ ctr_f_f = ctr_f_h /\
          (~(ctr_w_f = ctr_w_h) \/ ~(ckpt_f = ckpt_h) \/
           ~(fl_f = fl_h) \/ ~(ws_f = ws_h)))`,
  REWRITE_TAC[PAIR_EQ] THEN MESON_TAC[]);;

let SUF_CMA_ADVANTAGE_BOUND = prove
 (`!(mu:(A->bool)->real) WinSUF FreshMsg advEUF advSameMsg.
     is_prob_measure mu /\
     mu (\w. WinSUF w /\ FreshMsg w) <= advEUF /\
     mu (\w. WinSUF w /\ ~(FreshMsg w)) <= advSameMsg
     ==> mu WinSUF <= advEUF + advSameMsg`,
  MESON_TAC[PROP1_3_ITSR_DECOMPOSITION]);;

(* ------------------------------------------------------------------------- *)
(* Appendix B: Beyond-Unforgeability Features (BUFF: MBS & DEO)              *)
(* ------------------------------------------------------------------------- *)

let BUFF_MBS_CUT = prove
 (`!(H_msg:M->D) (H_sel:D->Sel) M1 M2.
     ~(M1 = M2)
     ==> (~(M1 = M2) /\ H_msg M1 = H_msg M2) \/
         (~(H_msg M1 = H_msg M2) /\ H_sel (H_msg M1) = H_sel (H_msg M2)) \/
         ~(H_sel (H_msg M1) = H_sel (H_msg M2))`,
  MESON_TAC[]);;

let BUFF_DEO_CUT = prove
 (`!(K_V:VK->K) (K_1:K->K) (H_msg:K->D) v1 v2.
     ~(v1 = v2)
     ==> (~(v1 = v2) /\ K_V v1 = K_V v2) \/
         (~(K_V v1 = K_V v2) /\ K_1 (K_V v1) = K_1 (K_V v2)) \/
         (~(K_1 (K_V v1) = K_1 (K_V v2)) /\ H_msg (K_1 (K_V v1)) = H_msg (K_1 (K_V v2))) \/
         ~(H_msg (K_1 (K_V v1)) = H_msg (K_1 (K_V v2)))`,
  MESON_TAC[]);;

(* ------------------------------------------------------------------------- *)
(* Section 4.1: FORS Single-Tree Bernoulli Bound & 0x63 Load Ceilings        *)
(* ------------------------------------------------------------------------- *)

let FORS_BERNOULLI_NAT = prove
 (`!t r. 1 <= t ==> t EXP (r + 1) <= (t - 1) EXP (r + 1) + (r + 1) * t EXP r`,
  GEN_TAC THEN INDUCT_TAC THEN DISCH_TAC THENL
  [REWRITE_TAC[ADD_CLAUSES; EXP_1; EXP; MULT_CLAUSES] THEN ASM_ARITH_TAC;
   SUBGOAL_THEN `t EXP (r + 1) <= (t - 1) EXP (r + 1) + (r + 1) * t EXP r` (LABEL_TAC "ih") THENL
   [FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_REWRITE_TAC[]; ALL_TAC] THEN
   SUBGOAL_THEN `t EXP (SUC r + 1) = t * t EXP (r + 1)` SUBST1_TAC THENL
   [REWRITE_TAC[ARITH_RULE `SUC r + 1 = SUC (r + 1)`; EXP]; ALL_TAC] THEN
   SUBGOAL_THEN `t * t EXP (r + 1) <= t * ((t - 1) EXP (r + 1) + (r + 1) * t EXP r)` ASSUME_TAC THENL
   [REWRITE_TAC[LE_MULT_LCANCEL] THEN DISJ2_TAC THEN USE_THEN "ih" ACCEPT_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `t * ((t - 1) EXP (r + 1) + (r + 1) * t EXP r) =
                 t * (t - 1) EXP (r + 1) + (r + 1) * t EXP (r + 1)` ASSUME_TAC THENL
   [REWRITE_TAC[LEFT_ADD_DISTRIB; ARITH_RULE `r + 1 = SUC r`; EXP] THEN
    REWRITE_TAC[MULT_AC]; ALL_TAC] THEN
   SUBGOAL_THEN `t * (t - 1) EXP (r + 1) = (t - 1) EXP (SUC r + 1) + (t - 1) EXP (r + 1)` ASSUME_TAC THENL
   [SUBGOAL_THEN `t = (t - 1) + 1` (fun th -> GEN_REWRITE_TAC (LAND_CONV o LAND_CONV) [th]) THENL
    [ASM_ARITH_TAC;
     REWRITE_TAC[RIGHT_ADD_DISTRIB; MULT_CLAUSES; ARITH_RULE `SUC r + 1 = SUC (r + 1)`; EXP]];
    ALL_TAC] THEN
   SUBGOAL_THEN `(t - 1) EXP (r + 1) <= t EXP (r + 1)` ASSUME_TAC THENL
   [MATCH_MP_TAC EXP_MONO_LE_IMP THEN ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(SUC r + 1) * t EXP (SUC r) = t EXP (r + 1) + (r + 1) * t EXP (r + 1)` ASSUME_TAC THENL
   [REWRITE_TAC[ARITH_RULE `SUC r = r + 1`; ARITH_RULE `(r + 1) + 1 = 1 + (r + 1)`;
                RIGHT_ADD_DISTRIB; MULT_CLAUSES];
    ALL_TAC] THEN
   ASM_ARITH_TAC]);;

let FORS_0X63_LOAD_BOUNDS = prove
 (`10 EXP 9 < 2 EXP 31 /\
   10 EXP 10 < 5 * 2 EXP 31 /\
   10 EXP 11 < 47 * 2 EXP 31`,
  CONV_TAC NUM_REDUCE_CONV);;
