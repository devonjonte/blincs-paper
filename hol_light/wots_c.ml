(* ========================================================================= *)
(* Constant-Sum Winternitz (WOTS+C) Antichain & Exact Slice Cardinality      *)
(*                                                                           *)
(* Formalizes the constant-sum slice S_{64, 4, 72} of BLINCS_SPEC.tex §3.3   *)
(* and BLINCS_SECURITY_REDUCTION.tex §1.1 & Lemma 1 in HOL Light:            *)
(*   - WOTSC_ANTICHAIN: distinct vectors in S_{64,4,72} are incomparable     *)
(*   - WOTSC_REQUIRES_INVERSION: any distinct target forces a chain step     *)
(*     strictly earlier than the honest reveal (3 - v c < 3 - u c)           *)
(*   - WOTSC_EXISTS_POS_DIGIT: every valid vector has some chain with v c>0  *)
(*   - SLICE72_CARD_EXACT: exact cardinality 410356077965267834847013187094862224 *)
(*   - SLICE72_CARD_BOUNDS: 2^118 < |S_{64,4,72}| < 2^119                    *)
(*                                                                           *)
(* Standard HOL Light axioms only (ETA_AX, SELECT_AX, INFINITY_AX).          *)
(* ========================================================================= *)

open Hol_lib;;
open Params;;

(* ------------------------------------------------------------------------- *)
(* Finite prefix sum fin_sum f n = f 0 + ... + f (n - 1)                     *)
(* ------------------------------------------------------------------------- *)

let FIN_SUM = define
  `(fin_sum (f:num->num) 0 = 0) /\
   (fin_sum f (SUC n) = fin_sum f n + f n)`;;

let FIN_SUM_ZERO = prove
 (`!n. fin_sum (\i. 0) n = 0`,
  INDUCT_TAC THEN ASM_REWRITE_TAC[FIN_SUM; ADD_CLAUSES]);;

let FIN_SUM_LE = prove
 (`!n f g. (!i. i < n ==> f i <= g i) ==> fin_sum f n <= fin_sum g n`,
  INDUCT_TAC THENL
  [REWRITE_TAC[FIN_SUM; LE_REFL];
   REPEAT STRIP_TAC THEN REWRITE_TAC[FIN_SUM] THEN
   MATCH_MP_TAC LE_ADD2 THEN CONJ_TAC THENL
   [FIRST_X_ASSUM MATCH_MP_TAC THEN REPEAT STRIP_TAC THEN
    FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC;
    FIRST_X_ASSUM MATCH_MP_TAC THEN ARITH_TAC]]);;

let FIN_SUM_EQ_IMP_EQ = prove
 (`!n f g.
     (!i. i < n ==> f i <= g i) /\ fin_sum f n = fin_sum g n
     ==> (!i. i < n ==> f i = g i)`,
  INDUCT_TAC THENL
  [REPEAT STRIP_TAC THEN ASM_ARITH_TAC;
   POP_ASSUM (LABEL_TAC "ih") THEN
   REPEAT GEN_TAC THEN REWRITE_TAC[FIN_SUM] THEN
   DISCH_THEN (CONJUNCTS_THEN2 (LABEL_TAC "hle") (LABEL_TAC "hsum")) THEN
   SUBGOAL_THEN `!i. i < n ==> (f:num->num) i <= (g:num->num) i` (LABEL_TAC "hle_n") THENL
   [REPEAT STRIP_TAC THEN USE_THEN "hle" MATCH_MP_TAC THEN ASM_ARITH_TAC;
    ALL_TAC] THEN
   SUBGOAL_THEN `fin_sum (f:num->num) n <= fin_sum (g:num->num) n` ASSUME_TAC THENL
   [MATCH_MP_TAC FIN_SUM_LE THEN USE_THEN "hle_n" ACCEPT_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(f:num->num) n <= (g:num->num) n` ASSUME_TAC THENL
   [USE_THEN "hle" MATCH_MP_TAC THEN ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `fin_sum (f:num->num) n = fin_sum (g:num->num) n /\ (f:num->num) n = (g:num->num) n` STRIP_ASSUME_TAC THENL
   [ASM_ARITH_TAC; ALL_TAC] THEN
   GEN_TAC THEN DISCH_TAC THEN
   SUBGOAL_THEN `i < n \/ i:num = n` DISJ_CASES_TAC THENL
   [ASM_ARITH_TAC;
    USE_THEN "ih" (MP_TAC o SPECL [`f:num->num`; `g:num->num`]) THEN
    ASM_SIMP_TAC[];
    ASM_REWRITE_TAC[]]]);;

(* ------------------------------------------------------------------------- *)
(* WOTS+C Constant-Sum Slice S_{64, 4, 72}                                   *)
(* ------------------------------------------------------------------------- *)

let IS_WOTS_DIGITS = new_definition
  `is_wots_digits (d:num->num) <=> !c. c < 64 ==> d c < 4`;;

let IN_SLICE_72 = new_definition
  `in_slice_72 (d:num->num) <=> is_wots_digits d /\ fin_sum d 64 = 72`;;

let WOTSC_ANTICHAIN = prove
 (`!u v.
     in_slice_72 u /\ in_slice_72 v /\ (!c. c < 64 ==> u c <= v c)
     ==> (!c. c < 64 ==> u c = v c)`,
  REWRITE_TAC[IN_SLICE_72] THEN REPEAT STRIP_TAC THEN
  MP_TAC (SPECL [`64`; `u:num->num`; `v:num->num`] FIN_SUM_EQ_IMP_EQ) THEN
  ANTS_TAC THENL [ASM_REWRITE_TAC[]; ASM_SIMP_TAC[]]);;

let WOTSC_REQUIRES_INVERSION = prove
 (`!u v.
     in_slice_72 u /\ in_slice_72 v /\ (?c. c < 64 /\ ~(u c = v c))
     ==> (?c. c < 64 /\ u c < v c /\ 3 - v c < 3 - u c)`,
  REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `~(!c. c < 64 ==> v c <= u c)` MP_TAC THENL
  [DISCH_TAC THEN
   MP_TAC (SPECL [`v:num->num`; `u:num->num`] WOTSC_ANTICHAIN) THEN
   ASM_REWRITE_TAC[] THEN ASM_MESON_TAC[];
   REWRITE_TAC[NOT_FORALL_THM; NOT_IMP; NOT_LE] THEN
   STRIP_TAC THEN EXISTS_TAC `c':num` THEN
   UNDISCH_TAC `in_slice_72 v` THEN REWRITE_TAC[IN_SLICE_72; IS_WOTS_DIGITS] THEN
   STRIP_TAC THEN
   SUBGOAL_THEN `v (c':num) < 4` ASSUME_TAC THENL
   [FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_REWRITE_TAC[];
    ASM_ARITH_TAC]]);;

let WOTSC_EXISTS_POS_DIGIT = prove
 (`!v. in_slice_72 v ==> ?c. c < 64 /\ 0 < v c`,
  REPEAT STRIP_TAC THEN
  MATCH_MP_TAC (TAUT `(~p ==> F) ==> p`) THEN DISCH_TAC THEN
  POP_ASSUM (MP_TAC o REWRITE_RULE[NOT_EXISTS_THM; TAUT `~(a /\ b) <=> a ==> ~b`]) THEN
  DISCH_TAC THEN
  SUBGOAL_THEN `fin_sum (v:num->num) 64 <= fin_sum (\i. 0) 64` MP_TAC THENL
  [MATCH_MP_TAC FIN_SUM_LE THEN REPEAT STRIP_TAC THEN
   FIRST_X_ASSUM (MP_TAC o SPEC `i:num`) THEN ASM_ARITH_TAC;
   UNDISCH_TAC `in_slice_72 (v:num->num)` THEN
   REWRITE_TAC[IN_SLICE_72; FIN_SUM_ZERO] THEN ARITH_TAC]);;

(* ------------------------------------------------------------------------- *)
(* Exact Slice Cardinality |S_{64, 4, 72}| via Memoized Pure-LCF DP          *)
(*                                                                           *)
(* Mathematical recurrence matching [x^s](1 + x + x^2 + x^3)^l:              *)
(*   wots_slice_card 0 s = if s = 0 then 1 else 0                            *)
(*   wots_slice_card (SUC l) s =                                             *)
(*     wots_slice_card l s +                                                 *)
(*     (if 1 <= s then wots_slice_card l (s - 1) else 0) +                   *)
(*     (if 2 <= s then wots_slice_card l (s - 2) else 0) +                   *)
(*     (if 3 <= s then wots_slice_card l (s - 3) else 0)                     *)
(* ------------------------------------------------------------------------- *)

let WOTS_SLICE_CARD = define
  `(wots_slice_card 0 s = if s = 0 then 1 else 0) /\
   (wots_slice_card (SUC l) s =
      wots_slice_card l s +
      (if 1 <= s then wots_slice_card l (s - 1) else 0) +
      (if 2 <= s then wots_slice_card l (s - 2) else 0) +
      (if 3 <= s then wots_slice_card l (s - 3) else 0))`;;

let wots_card_base_th, wots_card_step_th =
  let b, st = CONJ_PAIR WOTS_SLICE_CARD in
  GEN `s:num` (SPEC_ALL b), GEN `l:num` (GEN `s:num` (SPEC_ALL st));;

(* Pure-LCF memoized evaluation: every step is derived strictly by
   SPECL / REWR_CONV / NUM_REDUCE_CONV inside HOL Light's kernel. *)
let prove_wots_slice_card l_max s_max =
  let tbl : (int * int, thm) Hashtbl.t = Hashtbl.create ((l_max + 1) * (s_max + 1)) in
  let mk_n k = mk_small_numeral k in
  let cond_conv =
    RATOR_CONV (RATOR_CONV (RAND_CONV NUM_REDUCE_CONV)) THENC
    PURE_REWRITE_CONV [COND_CLAUSES]
  in
  for s = 0 to s_max do
    let th0 = SPEC (mk_n s) wots_card_base_th in
    let th1 = CONV_RULE (RAND_CONV cond_conv) th0 in
    Hashtbl.add tbl (0, s) th1
  done;
  let eval_cond k s prev_l =
    if k <= s then
      let vth = Hashtbl.find tbl (prev_l, s - k) in
      cond_conv THENC RAND_CONV NUM_SUB_CONV THENC K vth
    else
      cond_conv
  in
  for l = 0 to l_max - 1 do
    let suc_eq = NUM_SUC_CONV (mk_comb (`SUC`, mk_n l)) in
    for s = 0 to s_max do
      let th_step = SPECL [mk_n l; mk_n s] wots_card_step_th in
      let th_lhs = CONV_RULE (LAND_CONV (RATOR_CONV (RAND_CONV (K suc_eq)))) th_step in
      let th_eval =
        CONV_RULE
          (RAND_CONV
             (COMB2_CONV
                (RAND_CONV (K (Hashtbl.find tbl (l, s))))
                (COMB2_CONV
                   (RAND_CONV (eval_cond 1 s l))
                   (COMB2_CONV
                      (RAND_CONV (eval_cond 2 s l))
                      (eval_cond 3 s l))) THENC
              NUM_REDUCE_CONV))
          th_lhs
      in
      Hashtbl.add tbl (l + 1, s) th_eval
    done
  done;
  Hashtbl.find tbl (l_max, s_max);;

let SLICE72_CARD_EXACT =
  let th = prove_wots_slice_card 64 72 in
  prove
   (`wots_slice_card 64 72 = 410356077965267834847013187094862224`,
    REWRITE_TAC[th]);;

let SLICE72_CARD_BOUNDS = prove
 (`2 EXP 118 < wots_slice_card 64 72 /\ wots_slice_card 64 72 < 2 EXP 119`,
  REWRITE_TAC[SLICE72_CARD_EXACT] THEN
  CONV_TAC NUM_REDUCE_CONV);;

(* ------------------------------------------------------------------------- *)
(* Formal Bridge: wots_slice_card l s = CARD (wots_slice_set l s)            *)
(*                                                                           *)
(* Connects the DP recurrence directly to the actual finite set of base-4    *)
(* digit vectors of length l summing to s (padded with 0 outside [0, l)),    *)
(* proving CARD (wots_slice_set 64 72) = 410356077965267834847013187094862224*)
(* with zero unproved combinatorial gap.                                     *)
(* ------------------------------------------------------------------------- *)

let WOTS_SLICE_SET = new_definition
  `wots_slice_set l s =
     {d:num->num | (!i. i < l ==> d i < 4) /\
                   (!i. l <= i ==> d i = 0) /\
                   fin_sum d l = s}`;;

let IN_WOTS_SLICE_SET = prove
 (`!d l s.
     d IN wots_slice_set l s <=>
     (!i. i < l ==> d i < 4) /\ (!i. l <= i ==> d i = 0) /\ fin_sum d l = s`,
  REWRITE_TAC[WOTS_SLICE_SET; IN_ELIM_THM] THEN MESON_TAC[]);;

let FIN_SUM_EQ_ON = prove
 (`!n f g. (!i. i < n ==> f i = g i) ==> fin_sum f n = fin_sum g n`,
  INDUCT_TAC THEN REWRITE_TAC[FIN_SUM] THEN REPEAT STRIP_TAC THEN
  BINOP_TAC THENL
  [FIRST_X_ASSUM MATCH_MP_TAC THEN REPEAT STRIP_TAC THEN
   FIRST_X_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC;
   FIRST_X_ASSUM MATCH_MP_TAC THEN ARITH_TAC]);;

let WOTS_SLICE_SET_0 = prove
 (`!s. wots_slice_set 0 s = if s = 0 then {(\i. 0)} else {}`,
  GEN_TAC THEN COND_CASES_TAC THEN
  REWRITE_TAC[EXTENSION; WOTS_SLICE_SET; IN_ELIM_THM; IN_SING; NOT_IN_EMPTY;
              FIN_SUM; LT; LE_0] THEN
  X_GEN_TAC `d:num->num` THEN ASM_REWRITE_TAC[FUN_EQ_THM] THEN
  MESON_TAC[]);;

let WOTS_EXTEND = new_definition
  `wots_extend l k (d:num->num) = (\i. if i = l then k else d i)`;;

let WOTS_EXTEND_INJ = prove
 (`!l k d1 d2.
     d1 IN wots_slice_set l s /\ d2 IN wots_slice_set l s /\
     wots_extend l k d1 = wots_extend l k d2
     ==> d1 = d2`,
  REWRITE_TAC[WOTS_SLICE_SET; WOTS_EXTEND; IN_ELIM_THM; FUN_EQ_THM] THEN
  REPEAT STRIP_TAC THEN
  ASM_CASES_TAC `x:num = l` THENL
  [ASM_MESON_TAC[LE_REFL];
   FIRST_X_ASSUM (MP_TAC o SPEC `x:num`) THEN ASM_REWRITE_TAC[]]);;

let WOTS_SLICE_BRANCH = new_definition
  `wots_slice_branch l s k =
     if k <= s then IMAGE (wots_extend l k) (wots_slice_set l (s - k)) else {}`;;

let IN_WOTS_SLICE_BRANCH = prove
 (`!d l s k.
     d IN wots_slice_branch l s k <=>
     k <= s /\ ?x. d = wots_extend l k x /\ x IN wots_slice_set l (s - k)`,
  REPEAT GEN_TAC THEN REWRITE_TAC[WOTS_SLICE_BRANCH] THEN
  COND_CASES_TAC THEN ASM_REWRITE_TAC[IN_IMAGE; NOT_IN_EMPTY]);;

let WOTS_SLICE_BRANCH_MEM = prove
 (`!d l s k.
     k < 4 /\ d IN wots_slice_branch l s k ==> d IN wots_slice_set (SUC l) s`,
  REWRITE_TAC[IN_WOTS_SLICE_BRANCH; IN_WOTS_SLICE_SET; WOTS_EXTEND; FIN_SUM] THEN
  REPEAT STRIP_TAC THEN ASM_REWRITE_TAC[] THENL
  [REPEAT STRIP_TAC THEN COND_CASES_TAC THEN ASM_REWRITE_TAC[] THEN
   FIRST_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC;
   REPEAT STRIP_TAC THEN COND_CASES_TAC THENL
   [ASM_ARITH_TAC; FIRST_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC];
   SUBGOAL_THEN `fin_sum (\i. if i = l then k else (x:num->num) i) l = fin_sum (x:num->num) l`
     SUBST1_TAC THENL
   [MATCH_MP_TAC FIN_SUM_EQ_ON THEN REPEAT STRIP_TAC THEN
    ASM_SIMP_TAC[ARITH_RULE `i < l ==> ~(i = l)`];
    ASM_ARITH_TAC]]);;

let WOTS_SLICE_SET_SUC = prove
 (`!l s.
     wots_slice_set (SUC l) s =
     wots_slice_branch l s 0 UNION
     wots_slice_branch l s 1 UNION
     wots_slice_branch l s 2 UNION
     wots_slice_branch l s 3`,
  REPEAT GEN_TAC THEN REWRITE_TAC[EXTENSION; IN_UNION] THEN
  X_GEN_TAC `d:num->num` THEN EQ_TAC THENL
  [REWRITE_TAC[IN_WOTS_SLICE_SET; FIN_SUM] THEN STRIP_TAC THEN
   SUBGOAL_THEN `(d:num->num) l < 4` ASSUME_TAC THENL
   [FIRST_ASSUM MATCH_MP_TAC THEN ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(d:num->num) l <= s` ASSUME_TAC THENL [ASM_ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(\i. if i < l then (d:num->num) i else 0) IN wots_slice_set l (s - d l)`
     (LABEL_TAC "hpref") THENL
   [REWRITE_TAC[IN_WOTS_SLICE_SET] THEN
    SUBGOAL_THEN `fin_sum (\i. if i < l then (d:num->num) i else 0) l = fin_sum (d:num->num) l`
      SUBST1_TAC THENL
    [MATCH_MP_TAC FIN_SUM_EQ_ON THEN SIMP_TAC[]; ALL_TAC] THEN
    REPEAT CONJ_TAC THENL
    [REPEAT STRIP_TAC THEN ASM_REWRITE_TAC[] THEN
     FIRST_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC;
     REPEAT STRIP_TAC THEN COND_CASES_TAC THENL [ASM_ARITH_TAC; REFL_TAC];
     ASM_ARITH_TAC];
    ALL_TAC] THEN
   SUBGOAL_THEN `(d:num->num) = wots_extend l (d l) (\i. if i < l then (d:num->num) i else 0)`
     (LABEL_TAC "heq") THENL
   [REWRITE_TAC[FUN_EQ_THM; WOTS_EXTEND] THEN X_GEN_TAC `j:num` THEN
    REPEAT COND_CASES_TAC THENL
    [ASM_REWRITE_TAC[]; REFL_TAC;
     FIRST_ASSUM MATCH_MP_TAC THEN ASM_ARITH_TAC];
    ALL_TAC] THEN
   SUBGOAL_THEN `(d:num->num) IN wots_slice_branch l s (d l)` ASSUME_TAC THENL
   [REWRITE_TAC[IN_WOTS_SLICE_BRANCH] THEN ASM_REWRITE_TAC[] THEN
    EXISTS_TAC `\i. if i < l then (d:num->num) i else 0` THEN ASM_MESON_TAC[];
    ALL_TAC] THEN
   SUBGOAL_THEN `(d:num->num) l = 0 \/ d l = 1 \/ d l = 2 \/ d l = 3` MP_TAC THENL
   [ASM_ARITH_TAC; ASM_MESON_TAC[]];
   MESON_TAC[WOTS_SLICE_BRANCH_MEM; ARITH_RULE `0 < 4 /\ 1 < 4 /\ 2 < 4 /\ 3 < 4`]]);;

let WOTS_SLICE_BRANCH_DISJOINT = prove
 (`!l s k1 k2. ~(k1 = k2) ==> DISJOINT (wots_slice_branch l s k1) (wots_slice_branch l s k2)`,
  REWRITE_TAC[DISJOINT; EXTENSION; IN_INTER; NOT_IN_EMPTY; WOTS_SLICE_BRANCH] THEN
  REPEAT GEN_TAC THEN DISCH_TAC THEN X_GEN_TAC `d:num->num` THEN
  REPEAT COND_CASES_TAC THEN REWRITE_TAC[NOT_IN_EMPTY; IN_IMAGE] THEN
  STRIP_TAC THEN
  SUBGOAL_THEN `(d:num->num) l = k1 /\ (d:num->num) l = k2` MP_TAC THENL
  [CONJ_TAC THENL
   [UNDISCH_TAC `(d:num->num) = wots_extend l k1 x` THEN REWRITE_TAC[WOTS_EXTEND] THEN
    DISCH_THEN (fun th -> REWRITE_TAC[th]);
    UNDISCH_TAC `(d:num->num) = wots_extend l k2 x'` THEN REWRITE_TAC[WOTS_EXTEND] THEN
    DISCH_THEN (fun th -> REWRITE_TAC[th])];
   ASM_ARITH_TAC]);;

let WOTS_SLICE_BRANCH_FINITE_CARD = prove
 (`!l s k.
     (!t. FINITE (wots_slice_set l t) /\ CARD (wots_slice_set l t) = wots_slice_card l t)
     ==> FINITE (wots_slice_branch l s k) /\
         CARD (wots_slice_branch l s k) = (if k <= s then wots_slice_card l (s - k) else 0)`,
  REPEAT GEN_TAC THEN DISCH_TAC THEN REWRITE_TAC[WOTS_SLICE_BRANCH] THEN
  COND_CASES_TAC THEN REWRITE_TAC[FINITE_EMPTY; CARD_CLAUSES] THEN
  CONJ_TAC THENL
  [MATCH_MP_TAC FINITE_IMAGE THEN ASM_REWRITE_TAC[];
   SUBGOAL_THEN `CARD (IMAGE (wots_extend l k) (wots_slice_set l (s - k))) = CARD (wots_slice_set l (s - k))`
     SUBST1_TAC THENL
   [MATCH_MP_TAC CARD_IMAGE_INJ THEN ASM_REWRITE_TAC[] THEN
    MESON_TAC[WOTS_EXTEND_INJ];
    ASM_REWRITE_TAC[]]]);;

let WOTS_SLICE_SET_FINITE_AND_CARD = prove
 (`!l s. FINITE (wots_slice_set l s) /\ CARD (wots_slice_set l s) = wots_slice_card l s`,
  INDUCT_TAC THEN GEN_TAC THENL
  [REWRITE_TAC[WOTS_SLICE_SET_0; WOTS_SLICE_CARD] THEN
   COND_CASES_TAC THEN REWRITE_TAC[FINITE_SING; FINITE_EMPTY; CARD_SING; CARD_CLAUSES];
   REWRITE_TAC[WOTS_SLICE_SET_SUC; WOTS_SLICE_CARD] THEN
   MP_TAC (SPECL [`l:num`; `s:num`; `0`] WOTS_SLICE_BRANCH_FINITE_CARD) THEN
   MP_TAC (SPECL [`l:num`; `s:num`; `1`] WOTS_SLICE_BRANCH_FINITE_CARD) THEN
   MP_TAC (SPECL [`l:num`; `s:num`; `2`] WOTS_SLICE_BRANCH_FINITE_CARD) THEN
   MP_TAC (SPECL [`l:num`; `s:num`; `3`] WOTS_SLICE_BRANCH_FINITE_CARD) THEN
   ASM_REWRITE_TAC[LE_0; SUB_0] THEN REPEAT (DISCH_THEN STRIP_ASSUME_TAC) THEN
   CONJ_TAC THENL
   [ASM_REWRITE_TAC[FINITE_UNION];
    SUBGOAL_THEN
      `DISJOINT (wots_slice_branch l s 0) (wots_slice_branch l s 1 UNION wots_slice_branch l s 2 UNION wots_slice_branch l s 3) /\
       DISJOINT (wots_slice_branch l s 1) (wots_slice_branch l s 2 UNION wots_slice_branch l s 3) /\
       DISJOINT (wots_slice_branch l s 2) (wots_slice_branch l s 3)`
      STRIP_ASSUME_TAC THENL
    [REPEAT CONJ_TAC THEN ONCE_REWRITE_TAC[DISJOINT_SYM] THEN
     REWRITE_TAC[DISJOINT_UNION] THEN
     REPEAT CONJ_TAC THEN MATCH_MP_TAC WOTS_SLICE_BRANCH_DISJOINT THEN ARITH_TAC;
     ALL_TAC] THEN
    ASM_SIMP_TAC[CARD_UNION; FINITE_UNION; GSYM DISJOINT; ADD_AC]]]);;

(* Exact cardinality of the actual finite set of WOTS+C vectors S_{64,4,72}:
   CARD (wots_slice_set 64 72) = 410356077965267834847013187094862224 *)
let SLICE72_SET_CARD_EXACT = prove
 (`FINITE (wots_slice_set 64 72) /\
   CARD (wots_slice_set 64 72) = 410356077965267834847013187094862224`,
  REWRITE_TAC[WOTS_SLICE_SET_FINITE_AND_CARD; SLICE72_CARD_EXACT]);;
