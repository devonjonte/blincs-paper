(* ========================================================================= *)
(* Deterministic Classification of Forgery Traces (Lemma 1, §3.1)            *)
(* & Full Tweaked Arbitrary-Index BLINCS-128 (0x63) Structural Reduction     *)
(*                                                                           *)
(* Formalizes Lemma 1 of BLINCS_SECURITY_REDUCTION.tex in HOL Light:         *)
(*   - MERKLE_SAME_ROOT_IMP_EQ_OR_COLL                                       *)
(*   - ADVANCE_CHAIN_ADD, WOTS_LAYER_CUT, FORS_FOREST_CUT                    *)
(*   - HYPERTREE_3LAYER_CUT (3-layer hypertree composition)                  *)
(*   - TWEAKED_MERKLE_VS_HONEST_TREE (arbitrary forged index vs full tree)   *)
(*   - WOTS_LAYER_CUT_GENERAL (handles both used & never-used WOTS+C keys)   *)
(*   - BLINCS0X63_FORGERY_FORCES_BLAKE3_BREAK_OR_ITSR (end-to-end 0x63       *)
(*     tweaked structural reduction from vk = K_V down to all 16 FORS leaves)*)
(*                                                                           *)
(* Standard HOL Light axioms only (ETA_AX, SELECT_AX, INFINITY_AX).          *)
(* ========================================================================= *)

open Hol_lib;;
open Params;;
open Wots_c;;

(* ------------------------------------------------------------------------- *)
(* Untweaked Merkle Path Evaluation & Pair-Collision Cut                     *)
(* ------------------------------------------------------------------------- *)

let EVAL_MERKLE = define
  `(eval_merkle (H:A->A->A) (leaf:A) [] = leaf) /\
   (eval_merkle H leaf (CONS (is_right, sib) rest) =
      eval_merkle H (if is_right then H sib leaf else H leaf sib) rest)`;;

let HAS_PAIR_COLLISION = new_definition
  `has_pair_collision (H:A->A->A) <=>
     ?a1 b1 a2 b2. (~(a1 = a2) \/ ~(b1 = b2)) /\ H a1 b1 = H a2 b2`;;

let MERKLE_SAME_ROOT_IMP_EQ_OR_COLL = prove
 (`!(H:A->A->A) p1 p2 leaf1 leaf2.
     MAP FST p1 = MAP FST p2 /\
     eval_merkle H leaf1 p1 = eval_merkle H leaf2 p2
     ==> leaf1 = leaf2 \/ has_pair_collision H`,
  GEN_TAC THEN LIST_INDUCT_TAC THENL
  [LIST_INDUCT_TAC THENL
   [REWRITE_TAC[EVAL_MERKLE] THEN MESON_TAC[];
    REWRITE_TAC[MAP; NOT_CONS_NIL]];
   POP_ASSUM (LABEL_TAC "ih") THEN
   LIST_INDUCT_TAC THENL
   [REWRITE_TAC[MAP; NOT_CONS_NIL];
    POP_ASSUM (K ALL_TAC) THEN
    REPEAT GEN_TAC THEN
    SPEC_TAC (`h:bool#A`, `h1:bool#A`) THEN REWRITE_TAC[FORALL_PAIR_THM] THEN
    MAP_EVERY X_GEN_TAC [`d1:bool`; `s1:A`] THEN
    SPEC_TAC (`h':bool#A`, `h2:bool#A`) THEN REWRITE_TAC[FORALL_PAIR_THM] THEN
    MAP_EVERY X_GEN_TAC [`d2:bool`; `s2:A`] THEN
    REWRITE_TAC[MAP; CONS_11; FST; EVAL_MERKLE] THEN
    STRIP_TAC THEN
    USE_THEN "ih" (MP_TAC o SPECL
      [`t':(bool#A)list`;
       `(if d1 then H s1 leaf1 else H leaf1 s1):A`;
       `(if d2 then H s2 leaf2 else H leaf2 s2):A`]) THEN
    ASM_REWRITE_TAC[] THEN
    BOOL_CASES_TAC `d2:bool` THEN ASM_MESON_TAC[HAS_PAIR_COLLISION]]]);;

(* ------------------------------------------------------------------------- *)
(* Iterated WOTS Chain Advancement & WOTS+C Layer Cut                        *)
(* ------------------------------------------------------------------------- *)

let ADVANCE_CHAIN = define
  `(advance_chain (step_fn:num->A->A) start 0 x = x) /\
   (advance_chain step_fn start (SUC k) x =
      advance_chain step_fn (start + 1) k (step_fn start x))`;;

let ADVANCE_CHAIN_ADD = prove
 (`!(step_fn:num->A->A) k1 k2 start x.
     advance_chain step_fn start (k1 + k2) x =
     advance_chain step_fn (start + k1) k2 (advance_chain step_fn start k1 x)`,
  GEN_TAC THEN INDUCT_TAC THENL
  [REWRITE_TAC[ADD_CLAUSES; ADVANCE_CHAIN];
   REPEAT GEN_TAC THEN
   REWRITE_TAC[ADD_CLAUSES; ADVANCE_CHAIN] THEN
   ASM_REWRITE_TAC[] THEN
   AP_THM_TAC THEN AP_THM_TAC THEN AP_TERM_TAC THEN ARITH_TAC]);;

let ADVANCE_CHAIN_COLL_STEP = prove
 (`!(f:num->A->A) k start a b.
     ~(a = b) /\ advance_chain f start k a = advance_chain f start k b
     ==> ?s x y. start <= s /\ s < start + k /\ ~(x = y) /\ f s x = f s y`,
  GEN_TAC THEN INDUCT_TAC THENL
  [REWRITE_TAC[ADVANCE_CHAIN] THEN MESON_TAC[];
   REPEAT STRIP_TAC THEN
   POP_ASSUM MP_TAC THEN REWRITE_TAC[ADVANCE_CHAIN] THEN DISCH_TAC THEN
   ASM_CASES_TAC `(f:num->A->A) start a = f start b` THENL
   [MAP_EVERY EXISTS_TAC [`start:num`; `a:A`; `b:A`] THEN
    ASM_REWRITE_TAC[LE_REFL] THEN ARITH_TAC;
    FIRST_X_ASSUM (MP_TAC o SPECL [`start + 1`; `(f:num->A->A) start a`; `(f:num->A->A) start b`]) THEN
    ASM_REWRITE_TAC[] THEN STRIP_TAC THEN
    MAP_EVERY EXISTS_TAC [`s:num`; `x:A`; `y:A`] THEN
    ASM_REWRITE_TAC[] THEN ASM_ARITH_TAC]]);;

let ADVANCE_CHAIN_PREIMAGE_STEP = prove
 (`!(f:num->A->A) k start y.
     0 < k ==> ?z. f (start + k - 1) z = advance_chain f start k y`,
  GEN_TAC THEN INDUCT_TAC THENL
  [ARITH_TAC;
   REPEAT STRIP_TAC THEN
   REWRITE_TAC[ADVANCE_CHAIN] THEN
   ASM_CASES_TAC `k = 0` THENL
   [ASM_REWRITE_TAC[ADVANCE_CHAIN] THEN EXISTS_TAC `y:A` THEN
    AP_THM_TAC THEN AP_TERM_TAC THEN ARITH_TAC;
    FIRST_X_ASSUM (MP_TAC o SPECL [`start + 1`; `(f:num->A->A) start y`]) THEN
    ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
    EXISTS_TAC `z:A` THEN
    SUBGOAL_THEN `start + SUC k - 1 = (start + 1) + k - 1` SUBST1_TAC THENL
    [ASM_ARITH_TAC; ASM_REWRITE_TAC[]]]]);;

let WOTS_CHAIN_INV_TO_SINGLE_STEP = prove
 (`!(f:num->A->A) u v sk y.
     u < 4 /\ v < 4 /\ 3 - v < 3 - u /\
     advance_chain f (3 - v) v y = advance_chain f 0 3 sk
     ==> (?z. f (2 - u) z = advance_chain f 0 (3 - u) sk) \/
         (?s a b. 3 - u <= s /\ s < 3 /\ ~(a = b) /\ f s a = f s b)`,
  REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `v = (v - u) + u /\ 3 = (3 - u) + u` STRIP_ASSUME_TAC THENL
  [ASM_ARITH_TAC; ALL_TAC] THEN
  SUBGOAL_THEN
    `advance_chain (f:num->A->A) (3 - u) u (advance_chain f (3 - v) (v - u) y) =
     advance_chain f (3 - u) u (advance_chain f 0 (3 - u) sk)`
    ASSUME_TAC THENL
  [SUBGOAL_THEN `3 - u = (3 - v) + (v - u)` (fun th -> ONCE_REWRITE_TAC[th]) THENL
   [ASM_ARITH_TAC; ALL_TAC] THEN
   REWRITE_TAC[GSYM ADVANCE_CHAIN_ADD] THEN
   SUBGOAL_THEN `0 + (3 - u) = 3 - u` (fun th -> REWRITE_TAC[th]) THENL
   [ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `(3 - v) + (v - u) = 3 - u` (fun th -> REWRITE_TAC[th]) THENL
   [ASM_ARITH_TAC; ALL_TAC] THEN
   SUBGOAL_THEN `advance_chain (f:num->A->A) (3 - u) u (advance_chain f 0 (3 - u) sk) =
                 advance_chain f 0 ((3 - u) + u) sk`
     SUBST1_TAC THENL
   [REWRITE_TAC[ADVANCE_CHAIN_ADD; ADD_CLAUSES]; ALL_TAC] THEN
   ASM_MESON_TAC[];
   ALL_TAC] THEN
  ASM_CASES_TAC `advance_chain (f:num->A->A) (3 - v) (v - u) y = advance_chain f 0 (3 - u) sk` THENL
  [DISJ1_TAC THEN
   MP_TAC (ISPECL [`f:num->A->A`; `v - u`; `3 - v`; `y:A`] ADVANCE_CHAIN_PREIMAGE_STEP) THEN
   ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
   EXISTS_TAC `z:A` THEN
   SUBGOAL_THEN `2 - u = (3 - v) + (v - u) - 1` SUBST1_TAC THENL
   [ASM_ARITH_TAC; ASM_REWRITE_TAC[]];
   DISJ2_TAC THEN
   MP_TAC (ISPECL [`f:num->A->A`; `u:num`; `3 - u`;
                   `advance_chain (f:num->A->A) (3 - v) (v - u) y`;
                   `advance_chain (f:num->A->A) 0 (3 - u) sk`] ADVANCE_CHAIN_COLL_STEP) THEN
   ASM_REWRITE_TAC[] THEN STRIP_TAC THEN
   MAP_EVERY EXISTS_TAC [`s:num`; `x:A`; `y':A`] THEN
   ASM_REWRITE_TAC[] THEN ASM_ARITH_TAC]);;

let WOTS_UNUSED_CHAIN_INV_TO_SINGLE_STEP = prove
 (`!(f:num->A->A) v pk y.
     v < 4 /\ 0 < v /\ advance_chain f (3 - v) v y = pk
     ==> ?z. f 2 z = pk`,
  REPEAT STRIP_TAC THEN
  MP_TAC (ISPECL [`f:num->A->A`; `v:num`; `3 - v`; `y:A`] ADVANCE_CHAIN_PREIMAGE_STEP) THEN
  ASM_REWRITE_TAC[] THEN STRIP_TAC THEN
  EXISTS_TAC `z:A` THEN
  SUBGOAL_THEN `2 = (3 - v) + v - 1` SUBST1_TAC THENL
  [ASM_ARITH_TAC; ASM_REWRITE_TAC[]]);;

let HAS_WOTS_SINGLE_STEP_BREAK = new_definition
  `has_wots_single_step_break (step_fn:num->num->A->A)
      (sk_honest:num->A) (u_honest:num->num) <=>
     ?c. c < 64 /\
         ((?z. step_fn c (2 - u_honest c) z =
               advance_chain (step_fn c) 0 (3 - u_honest c) (sk_honest c)) \/
          (?s a b. 3 - u_honest c <= s /\ s < 3 /\ ~(a = b) /\
                   step_fn c s a = step_fn c s b))`;;

let HAS_UNUSED_WOTS_SINGLE_STEP_PREIMAGE = new_definition
  `has_unused_wots_single_step_preimage (step_fn:num->num->A->A) (pk_honest:num->A) <=>
     ?c z. c < 64 /\ step_fn c 2 z = pk_honest c`;;

let HAS_WOTS_CHAIN_INVERSION = new_definition
  `has_wots_chain_inversion (step_fn:num->num->A->A)
      (pk_honest:num->A) (u_honest:num->num) (v_forg:num->num) (sig_forg:num->A) <=>
     ?c. c < 64 /\
         3 - v_forg c < 3 - u_honest c /\
         advance_chain (step_fn c) (3 - v_forg c) (v_forg c) (sig_forg c) = pk_honest c`;;

let WOTS_INV_IMP_SINGLE_STEP_BREAK = prove
 (`!(step_fn:num->num->A->A) sk_h pk_h u_h v_f sig_f.
     in_slice_72 u_h /\ in_slice_72 v_f /\
     (!c. c < 64 ==> pk_h c = advance_chain (step_fn c) 0 3 (sk_h c)) /\
     has_wots_chain_inversion step_fn pk_h u_h v_f sig_f
     ==> has_wots_single_step_break step_fn sk_h u_h`,
  REWRITE_TAC[IN_SLICE_72; IS_WOTS_DIGITS; HAS_WOTS_CHAIN_INVERSION; HAS_WOTS_SINGLE_STEP_BREAK] THEN
  REPEAT STRIP_TAC THEN EXISTS_TAC `c:num` THEN ASM_REWRITE_TAC[] THEN
  MATCH_MP_TAC WOTS_CHAIN_INV_TO_SINGLE_STEP THEN
  MAP_EVERY EXISTS_TAC [`(v_f:num->num) c`; `(sig_f:num->A) c`] THEN
  REPEAT CONJ_TAC THENL
  [ASM_SIMP_TAC[];
   ASM_SIMP_TAC[];
   ASM_REWRITE_TAC[];
   SUBGOAL_THEN `(pk_h:num->A) c = advance_chain ((step_fn:num->num->A->A) c) 0 3 (sk_h c)`
     (fun th -> ASM_REWRITE_TAC[GSYM th]) THEN
   ASM_SIMP_TAC[]]);;

let WOTS_LAYER_CUT = prove
 (`!(step_fn:num->num->A->A) (otk:(num->A)->A) val_h val_f u_h v_f pk_h pk_f sig_f.
     in_slice_72 u_h /\ in_slice_72 v_f /\
     (!c. c < 64 ==> advance_chain (step_fn c) (3 - v_f c) (v_f c) (sig_f c) = pk_f c) /\
     otk pk_f = otk pk_h
     ==> val_f = val_h \/
         ((?c. c < 64 /\ ~(pk_f c = pk_h c)) /\ otk pk_f = otk pk_h) \/
         (~(val_f = val_h) /\ (!c. c < 64 ==> v_f c = u_h c)) \/
         has_wots_chain_inversion step_fn pk_h u_h v_f sig_f`,
  REWRITE_TAC[HAS_WOTS_CHAIN_INVERSION] THEN
  MESON_TAC[WOTSC_REQUIRES_INVERSION]);;

(* Note: the full-function equality form when pk_f, pk_h are compared directly *)
let WOTS_LAYER_CUT_EQ = prove
 (`!(step_fn:num->num->A->A) (otk:(num->A)->A) val_h val_f u_h v_f pk_h pk_f sig_f.
     in_slice_72 u_h /\ in_slice_72 v_f /\
     (!c. c < 64 ==> advance_chain (step_fn c) (3 - v_f c) (v_f c) (sig_f c) = pk_f c) /\
     otk pk_f = otk pk_h
     ==> val_f = val_h \/
         (~(pk_f = pk_h) /\ otk pk_f = otk pk_h) \/
         (~(val_f = val_h) /\ (!c. c < 64 ==> v_f c = u_h c)) \/
         has_wots_chain_inversion step_fn pk_h u_h v_f sig_f`,
  MESON_TAC[WOTS_LAYER_CUT]);;

(* ------------------------------------------------------------------------- *)
(* FORS Forest Cut Lemma                                                     *)
(* ------------------------------------------------------------------------- *)

let FORS_FOREST_CUT = prove
 (`!(H_fors:A->A->A) (commit:(num->A)->A) roots_f roots_h x_f opened
    leaf_f leaf_h path_f path_h.
     commit roots_f = commit roots_h /\
     (!m. m < 16 ==> MAP FST (path_f m) = MAP FST (path_h m)) /\
     (!m. m < 16 ==> eval_merkle H_fors (leaf_f m) (path_f m) = roots_f m) /\
     (!m. m < 16 ==> eval_merkle H_fors (leaf_h m) (path_h m) = roots_h m)
     ==> (~(roots_f = roots_h) /\ commit roots_f = commit roots_h) \/
         has_pair_collision H_fors \/
         (?m. m < 16 /\ ~(opened m (x_f m)) /\ leaf_f m = leaf_h m) \/
         (!m. m < 16 ==> opened m (x_f m))`,
  MESON_TAC[MERKLE_SAME_ROOT_IMP_EQ_OR_COLL]);;

(* ------------------------------------------------------------------------- *)
(* Three-Layer Hypertree Cut Theorem (Lemma 1, §3.1)                         *)
(* ------------------------------------------------------------------------- *)

let HYPERTREE_3LAYER_CUT = prove
 (`!(H_ht:A->A->A) (step_fn:num->num->num->A->A) (otk:num->(num->A)->A)
    val_h val_f u_h v_f pk_h pk_f sig_f path_h path_f pk_root.
     (!l. l < 3 ==> in_slice_72 (u_h l)) /\
     (!l. l < 3 ==> in_slice_72 (v_f l)) /\
     (!l c. l < 3 /\ c < 64 ==>
        advance_chain (step_fn l c) (3 - v_f l c) (v_f l c) (sig_f l c) = pk_f l c) /\
     (!l. l < 3 ==> MAP FST (path_f l) = MAP FST (path_h l)) /\
     eval_merkle H_ht (otk 2 (pk_f 2)) (path_f 2) = pk_root /\
     eval_merkle H_ht (otk 2 (pk_h 2)) (path_h 2) = pk_root /\
     eval_merkle H_ht (otk 1 (pk_f 1)) (path_f 1) = val_f 2 /\
     eval_merkle H_ht (otk 1 (pk_h 1)) (path_h 1) = val_h 2 /\
     eval_merkle H_ht (otk 0 (pk_f 0)) (path_f 0) = val_f 1 /\
     eval_merkle H_ht (otk 0 (pk_h 0)) (path_h 0) = val_h 1
     ==> has_pair_collision H_ht \/
         (?l. l < 3 /\ ~(pk_f l = pk_h l) /\ otk l (pk_f l) = otk l (pk_h l)) \/
         (?l. l < 3 /\ ~(val_f l = val_h l) /\ (!c. c < 64 ==> v_f l c = u_h l c)) \/
         (?l. l < 3 /\ has_wots_chain_inversion (step_fn l) (pk_h l) (u_h l) (v_f l) (sig_f l)) \/
         val_f 0 = val_h 0`,
  REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `(otk:num->(num->A)->A) 2 (pk_f 2) = otk 2 (pk_h 2) \/ has_pair_collision (H_ht:A->A->A)`
    DISJ_CASES_TAC THENL
  [MATCH_MP_TAC MERKLE_SAME_ROOT_IMP_EQ_OR_COLL THEN
   MAP_EVERY EXISTS_TAC [`(path_f:num->(bool#A)list) 2`; `(path_h:num->(bool#A)list) 2`] THEN
   ASM_SIMP_TAC[ARITH_RULE `2 < 3`];
   ALL_TAC; ASM_REWRITE_TAC[]] THEN
  SUBGOAL_THEN
    `(val_f:num->A) 2 = val_h 2 \/
     (~((pk_f:num->num->A) 2 = pk_h 2) /\ (otk:num->(num->A)->A) 2 (pk_f 2) = otk 2 (pk_h 2)) \/
     (~(val_f 2 = val_h 2) /\ (!c. c < 64 ==> (v_f:num->num->num) 2 c = u_h 2 c)) \/
     has_wots_chain_inversion ((step_fn:num->num->num->A->A) 2) (pk_h 2) (u_h 2) (v_f 2) (sig_f 2)`
    STRIP_ASSUME_TAC THENL
  [MATCH_MP_TAC WOTS_LAYER_CUT_EQ THEN ASM_SIMP_TAC[ARITH_RULE `2 < 3`];
   ALL_TAC;
   DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `2` THEN ASM_REWRITE_TAC[ARITH_RULE `2 < 3`];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `2` THEN ASM_REWRITE_TAC[ARITH_RULE `2 < 3`];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `2` THEN ASM_REWRITE_TAC[ARITH_RULE `2 < 3`]] THEN
  SUBGOAL_THEN `(otk:num->(num->A)->A) 1 (pk_f 1) = otk 1 (pk_h 1) \/ has_pair_collision (H_ht:A->A->A)`
    DISJ_CASES_TAC THENL
  [MATCH_MP_TAC MERKLE_SAME_ROOT_IMP_EQ_OR_COLL THEN
   MAP_EVERY EXISTS_TAC [`(path_f:num->(bool#A)list) 1`; `(path_h:num->(bool#A)list) 1`] THEN
   ASM_SIMP_TAC[ARITH_RULE `1 < 3`];
   ALL_TAC; ASM_REWRITE_TAC[]] THEN
  SUBGOAL_THEN
    `(val_f:num->A) 1 = val_h 1 \/
     (~((pk_f:num->num->A) 1 = pk_h 1) /\ (otk:num->(num->A)->A) 1 (pk_f 1) = otk 1 (pk_h 1)) \/
     (~(val_f 1 = val_h 1) /\ (!c. c < 64 ==> (v_f:num->num->num) 1 c = u_h 1 c)) \/
     has_wots_chain_inversion ((step_fn:num->num->num->A->A) 1) (pk_h 1) (u_h 1) (v_f 1) (sig_f 1)`
    STRIP_ASSUME_TAC THENL
  [MATCH_MP_TAC WOTS_LAYER_CUT_EQ THEN ASM_SIMP_TAC[ARITH_RULE `1 < 3`];
   ALL_TAC;
   DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `1` THEN ASM_REWRITE_TAC[ARITH_RULE `1 < 3`];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `1` THEN ASM_REWRITE_TAC[ARITH_RULE `1 < 3`];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `1` THEN ASM_REWRITE_TAC[ARITH_RULE `1 < 3`]] THEN
  SUBGOAL_THEN `(otk:num->(num->A)->A) 0 (pk_f 0) = otk 0 (pk_h 0) \/ has_pair_collision (H_ht:A->A->A)`
    DISJ_CASES_TAC THENL
  [MATCH_MP_TAC MERKLE_SAME_ROOT_IMP_EQ_OR_COLL THEN
   MAP_EVERY EXISTS_TAC [`(path_f:num->(bool#A)list) 0`; `(path_h:num->(bool#A)list) 0`] THEN
   ASM_SIMP_TAC[ARITH_RULE `0 < 3`];
   ALL_TAC; ASM_REWRITE_TAC[]] THEN
  SUBGOAL_THEN
    `(val_f:num->A) 0 = val_h 0 \/
     (~((pk_f:num->num->A) 0 = pk_h 0) /\ (otk:num->(num->A)->A) 0 (pk_f 0) = otk 0 (pk_h 0)) \/
     (~(val_f 0 = val_h 0) /\ (!c. c < 64 ==> (v_f:num->num->num) 0 c = u_h 0 c)) \/
     has_wots_chain_inversion ((step_fn:num->num->num->A->A) 0) (pk_h 0) (u_h 0) (v_f 0) (sig_f 0)`
    STRIP_ASSUME_TAC THENL
  [MATCH_MP_TAC WOTS_LAYER_CUT_EQ THEN ASM_SIMP_TAC[ARITH_RULE `0 < 3`];
   ASM_REWRITE_TAC[];
   DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `0` THEN ASM_REWRITE_TAC[ARITH_RULE `0 < 3`];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `0` THEN ASM_REWRITE_TAC[ARITH_RULE `0 < 3`];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN EXISTS_TAC `0` THEN ASM_REWRITE_TAC[ARITH_RULE `0 < 3`]]);;

(* ------------------------------------------------------------------------- *)
(* Full Tweaked Arbitrary-Index BLINCS-128 (0x63) Structural Reduction       *)
(*                                                                           *)
(* Strengthens Lemma 1 to the exact 0x63 verification pipeline:              *)
(*   - Every Merkle merge carries its exact Params.ml 58-bit tweak           *)
(*     (t_ht_node / t_fors_node).                                            *)
(*   - Arbitrary forged leaf index idx_f (NO idx_f = idx_h assumption).      *)
(*   - Handles BOTH used WOTS+C keys (antichain) and never-used keys         *)
(*     (WOTSC_EXISTS_POS_DIGIT -> chain endpoint inversion sm-ow).           *)
(*   - Starts from vk = K_V(P, honest_root2) with arbitrary forged P_F.      *)
(* ------------------------------------------------------------------------- *)

let HONEST_TWEAKED_TREE = define
  `(honest_tweaked_tree (H:num->A->A->A) (tweak_fn:num->num->num) (honest_leaf:num->A) 0 pos =
      honest_leaf pos) /\
   (honest_tweaked_tree H tweak_fn honest_leaf (SUC h) pos =
      H (tweak_fn (SUC h) pos)
        (honest_tweaked_tree H tweak_fn honest_leaf h (2 * pos))
        (honest_tweaked_tree H tweak_fn honest_leaf h (2 * pos + 1)))`;;

let EVAL_TWEAKED_MERKLE = define
  `(eval_tweaked_merkle (H:num->A->A->A) (tweak_fn:num->num->num) h idx cur [] = cur) /\
   (eval_tweaked_merkle H tweak_fn h idx cur (CONS sib rest) =
      eval_tweaked_merkle H tweak_fn (SUC h) (idx DIV 2)
        (if idx MOD 2 = 1 then
           H (tweak_fn (SUC h) (idx DIV 2)) sib cur
         else
           H (tweak_fn (SUC h) (idx DIV 2)) cur sib)
        rest)`;;

let HAS_TWEAKED_TREE_SECOND_PREIMAGE = new_definition
  `has_tweaked_tree_second_preimage (H:num->A->A->A) (tweak_fn:num->num->num)
      (honest_leaf:num->A) max_depth <=>
     ?h pos l_node r_node.
       h < max_depth /\
       (~(l_node = honest_tweaked_tree H tweak_fn honest_leaf h (2 * pos)) \/
        ~(r_node = honest_tweaked_tree H tweak_fn honest_leaf h (2 * pos + 1))) /\
       H (tweak_fn (SUC h) pos) l_node r_node =
       H (tweak_fn (SUC h) pos)
         (honest_tweaked_tree H tweak_fn honest_leaf h (2 * pos))
         (honest_tweaked_tree H tweak_fn honest_leaf h (2 * pos + 1))`;;

let DIV_DIV_POW2 = prove
 (`!idx k. idx DIV (2 EXP (SUC k)) = (idx DIV 2) DIV (2 EXP k)`,
  REPEAT GEN_TAC THEN REWRITE_TAC[EXP; DIV_DIV; MULT_SYM]);;

let TWEAKED_MERKLE_VS_HONEST_TREE_AUX = prove
 (`!(H:num->A->A->A) tweak_fn honest_leaf sibs depth_h idx cur.
     eval_tweaked_merkle H tweak_fn depth_h idx cur sibs =
       honest_tweaked_tree H tweak_fn honest_leaf (depth_h + LENGTH sibs) (idx DIV (2 EXP (LENGTH sibs)))
     ==> cur = honest_tweaked_tree H tweak_fn honest_leaf depth_h idx \/
         has_tweaked_tree_second_preimage H tweak_fn honest_leaf (depth_h + LENGTH sibs)`,
  GEN_TAC THEN GEN_TAC THEN GEN_TAC THEN LIST_INDUCT_TAC THENL
  [REWRITE_TAC[EVAL_TWEAKED_MERKLE; LENGTH; ADD_CLAUSES; EXP; DIV_1] THEN
   MESON_TAC[];
   POP_ASSUM (LABEL_TAC "ih") THEN
   MAP_EVERY X_GEN_TAC [`depth_h:num`; `idx:num`; `cur:A`] THEN
   REWRITE_TAC[EVAL_TWEAKED_MERKLE; LENGTH; ADD_CLAUSES; DIV_DIV_POW2] THEN
   DISCH_TAC THEN
   USE_THEN "ih" (MP_TAC o SPECL
     [`SUC depth_h`; `idx DIV 2`;
      `(if idx MOD 2 = 1 then
          (H:num->A->A->A) ((tweak_fn:num->num->num) (SUC depth_h) (idx DIV 2)) (h:A) cur
        else
          (H:num->A->A->A) ((tweak_fn:num->num->num) (SUC depth_h) (idx DIV 2)) cur h):A`]) THEN
   ANTS_TAC THENL [ASM_REWRITE_TAC[ADD_CLAUSES]; DISCH_THEN DISJ_CASES_TAC] THENL
   [ASM_CASES_TAC `cur:A = honest_tweaked_tree (H:num->A->A->A) (tweak_fn:num->num->num) (honest_leaf:num->A) depth_h idx` THENL
    [ASM_REWRITE_TAC[];
     DISJ2_TAC THEN REWRITE_TAC[HAS_TWEAKED_TREE_SECOND_PREIMAGE] THEN
     SUBGOAL_THEN `idx MOD 2 = 1 \/ idx MOD 2 = 0` DISJ_CASES_TAC THENL
     [MP_TAC (SPECL [`idx:num`; `2`] DIVISION) THEN ARITH_TAC;
      SUBGOAL_THEN `idx = 2 * (idx DIV 2) + 1` ASSUME_TAC THENL
      [MP_TAC (SPECL [`idx:num`; `2`] DIVISION) THEN ASM_ARITH_TAC;
       MAP_EVERY EXISTS_TAC [`depth_h:num`; `idx DIV 2`; `h:A`; `cur:A`] THEN
       ASM_MESON_TAC[HONEST_TWEAKED_TREE; ARITH_RULE `depth_h < SUC (depth_h + n)`]];
      SUBGOAL_THEN `idx = 2 * (idx DIV 2)` ASSUME_TAC THENL
      [MP_TAC (SPECL [`idx:num`; `2`] DIVISION) THEN ASM_ARITH_TAC;
       MAP_EVERY EXISTS_TAC [`depth_h:num`; `idx DIV 2`; `cur:A`; `h:A`] THEN
       ASM_MESON_TAC[HONEST_TWEAKED_TREE; ARITH_RULE `~(0 = 1) /\ depth_h < SUC (depth_h + n)`]]]];
    POP_ASSUM MP_TAC THEN REWRITE_TAC[ADD_CLAUSES] THEN SIMP_TAC[]]]);;

let TWEAKED_MERKLE_VS_HONEST_TREE = prove
 (`!(H:num->A->A->A) tweak_fn honest_leaf depth idx leaf sibs.
     LENGTH sibs = depth /\ idx < 2 EXP depth /\
     eval_tweaked_merkle H tweak_fn 0 idx leaf sibs =
       honest_tweaked_tree H tweak_fn honest_leaf depth 0
     ==> leaf = honest_leaf idx \/
         has_tweaked_tree_second_preimage H tweak_fn honest_leaf depth`,
  REPEAT STRIP_TAC THEN
  SUBGOAL_THEN `idx DIV (2 EXP depth) = 0` ASSUME_TAC THENL
  [MATCH_MP_TAC DIV_LT THEN ASM_REWRITE_TAC[]; ALL_TAC] THEN
  MP_TAC (SPECL [`H:num->A->A->A`; `tweak_fn:num->num->num`; `honest_leaf:num->A`;
                 `sibs:A list`; `0`; `idx:num`; `leaf:A`]
                TWEAKED_MERKLE_VS_HONEST_TREE_AUX) THEN
  ASM_REWRITE_TAC[ADD_CLAUSES; HONEST_TWEAKED_TREE]);;

let HAS_UNUSED_WOTS_CHAIN_INVERSION = new_definition
  `has_unused_wots_chain_inversion (step_fn:num->num->A->A)
      (pk_h:num->A) (v_f:num->num) (sig_f:num->A) <=>
     ?c. c < 64 /\ 0 < v_f c /\
         advance_chain (step_fn c) (3 - v_f c) (v_f c) (sig_f c) = pk_h c`;;

let WOTS_UNUSED_INV_IMP_SINGLE_STEP = prove
 (`!(step_fn:num->num->A->A) pk_h v_f sig_f.
     in_slice_72 v_f /\
     has_unused_wots_chain_inversion step_fn pk_h v_f sig_f
     ==> has_unused_wots_single_step_preimage step_fn pk_h`,
  REWRITE_TAC[IN_SLICE_72; IS_WOTS_DIGITS; HAS_UNUSED_WOTS_CHAIN_INVERSION; HAS_UNUSED_WOTS_SINGLE_STEP_PREIMAGE] THEN
  REPEAT STRIP_TAC THEN
  MP_TAC (ISPECL [`(step_fn:num->num->A->A) c`; `(v_f:num->num) c`; `(pk_h:num->A) c`; `(sig_f:num->A) c`]
                 WOTS_UNUSED_CHAIN_INV_TO_SINGLE_STEP) THEN
  ASM_SIMP_TAC[] THEN STRIP_TAC THEN
  MAP_EVERY EXISTS_TAC [`c:num`; `z:A`] THEN ASM_REWRITE_TAC[]);;

let WOTS_LAYER_CUT_GENERAL = prove
 (`!(step_fn:num->num->A->A) (otk:(num->A)->A) used val_h val_f u_h v_f pk_h pk_f sig_f.
     (used ==> in_slice_72 u_h) /\ in_slice_72 v_f /\
     (!c. c < 64 ==> advance_chain (step_fn c) (3 - v_f c) (v_f c) (sig_f c) = pk_f c) /\
     otk pk_f = otk pk_h
     ==> (used /\ val_f = val_h) \/
         (~(pk_f = pk_h) /\ otk pk_f = otk pk_h) \/
         (used /\ ~(val_f = val_h) /\ (!c. c < 64 ==> v_f c = u_h c)) \/
         (used /\ has_wots_chain_inversion step_fn pk_h u_h v_f sig_f) \/
         (~used /\ has_unused_wots_chain_inversion step_fn pk_h v_f sig_f)`,
  REWRITE_TAC[HAS_UNUSED_WOTS_CHAIN_INVERSION] THEN
  MESON_TAC[WOTS_LAYER_CUT_EQ; WOTSC_EXISTS_POS_DIGIT]);;

let WOTS_CUT_TO_SINGLE_STEP = prove
 (`!(step_fn:num->num->A->A) (otk:(num->A)->A) (hd_h:A->num->num) (hd_f:A->num->num)
    used val_h val_f u_h v_f sk_h pk_h pk_f sig_f.
     (used ==> u_h = hd_h val_h /\ in_slice_72 u_h) /\
     v_f = hd_f val_f /\ in_slice_72 v_f /\
     (!c. c < 64 ==> pk_h c = advance_chain (step_fn c) 0 3 (sk_h c)) /\
     (!c. c < 64 ==> advance_chain (step_fn c) (3 - v_f c) (v_f c) (sig_f c) = pk_f c) /\
     otk pk_f = otk pk_h
     ==> (used /\ val_f = val_h) \/
         (~(pk_f = pk_h) /\ otk pk_f = otk pk_h) \/
         (used /\ ~(val_f = val_h) /\ (!c. c < 64 ==> hd_f val_f c = hd_h val_h c)) \/
         (used /\ has_wots_single_step_break step_fn sk_h u_h) \/
         (~used /\ has_unused_wots_single_step_preimage step_fn pk_h)`,
  REPEAT STRIP_TAC THEN
  MP_TAC (ISPECL [`step_fn:num->num->A->A`; `otk:(num->A)->A`; `used:bool`;
                  `val_h:A`; `val_f:A`; `u_h:num->num`; `v_f:num->num`;
                  `pk_h:num->A`; `pk_f:num->A`; `sig_f:num->A`]
                 WOTS_LAYER_CUT_GENERAL) THEN
  ANTS_TAC THENL
  [ASM_MESON_TAC[];
   STRIP_TAC THENL
   [ASM_REWRITE_TAC[];
    ASM_REWRITE_TAC[];
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN ASM_REWRITE_TAC[] THEN
    SUBGOAL_THEN `u_h:num->num = (hd_h:A->num->num) val_h` ASSUME_TAC THENL
    [ASM_MESON_TAC[];
     REPEAT STRIP_TAC THEN
     SUBGOAL_THEN `(v_f:num->num) c = (u_h:num->num) c` MP_TAC THENL
     [ASM_SIMP_TAC[]; ASM_REWRITE_TAC[]]];
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN ASM_REWRITE_TAC[] THEN
    MATCH_MP_TAC WOTS_INV_IMP_SINGLE_STEP_BREAK THEN
    MAP_EVERY EXISTS_TAC [`pk_h:num->A`; `v_f:num->num`; `sig_f:num->A`] THEN
    ASM_MESON_TAC[];
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN ASM_REWRITE_TAC[] THEN
    MATCH_MP_TAC WOTS_UNUSED_INV_IMP_SINGLE_STEP THEN
    MAP_EVERY EXISTS_TAC [`v_f:num->num`; `sig_f:num->A`] THEN
    ASM_REWRITE_TAC[]]]);;

(* Explicit 8-way classification of concrete single-call BLAKE3 compression
   violations (at their exact Params.ml 58-bit tweaks) or full 16-leaf FORS
   ITSR coverage forced by any BLINCS-128 (0x63) forgery:
     1. 0x1 K_V collision on (P, root2)
     2. 0xB HT_NODE second preimage at layer 2, 1, or 0
     3. 0xA WOTS_OTK collision at layer 2, 1, or 0
     4. 0xC H_WOTS S-TCR(+C) digit-vector collision on distinct signed targets
        with verified legal 58-bit tweaks (< 2^58 via Params.T_H_WOTS_LT)
     5. 0x9 WOTS_CHAIN single-step preimage (sm-ow) on an unrevealed node or
        single-step collision (sm-tcr) on a revealed suffix
     6. 0x7 H_COMMIT collision or 0x6 FORS_NODE second preimage
     7. 0x5 FORS_LEAF single-call preimage on an unopened leaf
     8. All 16 FORS leaves already opened (ITSR coverage) *)
let BLINCS0X63_BREAK = new_definition
  `blincs0x63_break
     (kv:S->A->V) (H_node:S->num->A->A->A) (wots_step:S->num->A->A)
     (wots_otk:S->num->(num->A)->A) (h_wots_digits:S->num->A->num->num)
     (fors_commit:S->num->(num->A)->A) (fors_leaf_hash:S->num->A->A)
     (p:S) (p_f:S) (j_f:num)
     (honest_leaf2:num->A) (honest_leaf1:num->A) (honest_leaf0:num->A)
     (sk_wots2:num->A) (sk_wots1:num->A) (sk_wots0:num->A)
     (honest_pk2:num->A) (honest_pk1:num->A) (honest_pk0:num->A)
     (honest_root2:A) (honest_root1:A) (honest_root0:A)
     (honest_fors_leaf:num->num->A) (honest_fors_root:num->A)
     (used2:bool) (used1:bool) (used0:bool)
     (ctr_w_h2:num) (ctr_w_h1:num) (ctr_w_h0:num)
     (ctr_w_f2:num) (ctr_w_f1:num) (ctr_w_f0:num)
     (u_h2:num->num) (u_h1:num->num) (u_h0:num->num)
     (pk_f2:num->A) (pk_f1:num->A) (pk_f0:num->A)
     (val_f0:A) (val_f1:A) (val_f2:A) (root2_f:A)
     (x_f:num->num) (raw_leaf_f_fors:num->A) (fors_roots_f:num->A)
     (opened:num->num->bool) <=>
     ((~(p_f = p) \/ ~(root2_f = honest_root2)) /\ kv p_f root2_f = kv p honest_root2) \/
     (has_tweaked_tree_second_preimage (H_node p) (\h u. t_ht_node 2 0 h u) honest_leaf2 16 \/
      has_tweaked_tree_second_preimage (H_node p) (\h u. t_ht_node 1 (j_f DIV (2 EXP 15)) h u) honest_leaf1 8 \/
      has_tweaked_tree_second_preimage (H_node p) (\h u. t_ht_node 0 (j_f DIV (2 EXP 7)) h u) honest_leaf0 7) \/
     ((~(pk_f2 = honest_pk2) /\ wots_otk p (t_wots_otk 2 (j_f DIV (2 EXP 15)) 0 0) pk_f2 =
                                wots_otk p (t_wots_otk 2 (j_f DIV (2 EXP 15)) 0 0) honest_pk2) \/
      (~(pk_f1 = honest_pk1) /\ wots_otk p (t_wots_otk 1 (j_f DIV (2 EXP 7)) 0 0) pk_f1 =
                                wots_otk p (t_wots_otk 1 (j_f DIV (2 EXP 7)) 0 0) honest_pk1) \/
      (~(pk_f0 = honest_pk0) /\ wots_otk p (t_wots_otk 0 j_f 0 0) pk_f0 =
                                wots_otk p (t_wots_otk 0 j_f 0 0) honest_pk0)) \/
     ((used2 /\ ~(val_f2 = honest_root1) /\
        t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_f2 < 2 EXP 58 /\
        t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_h2 < 2 EXP 58 /\
        (!c. c < 64 ==> h_wots_digits p (t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_f2) val_f2 c =
                        h_wots_digits p (t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_h2) honest_root1 c)) \/
      (used1 /\ ~(val_f1 = honest_root0) /\
        t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_f1 < 2 EXP 58 /\
        t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_h1 < 2 EXP 58 /\
        (!c. c < 64 ==> h_wots_digits p (t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_f1) val_f1 c =
                        h_wots_digits p (t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_h1) honest_root0 c)) \/
      (used0 /\ ~(val_f0 = fors_commit p (t_h_commit j_f 0 0) honest_fors_root) /\
        t_h_wots 0 j_f ctr_w_f0 < 2 EXP 58 /\
        t_h_wots 0 j_f ctr_w_h0 < 2 EXP 58 /\
        (!c. c < 64 ==> h_wots_digits p (t_h_wots 0 j_f ctr_w_f0) val_f0 c =
                        h_wots_digits p (t_h_wots 0 j_f ctr_w_h0) (fors_commit p (t_h_commit j_f 0 0) honest_fors_root) c))) \/
     ((used2 /\ has_wots_single_step_break (\c s x. wots_step p (t_wots_chain 2 (j_f DIV (2 EXP 15)) c s) x) sk_wots2 u_h2) \/
      (~used2 /\ has_unused_wots_single_step_preimage (\c s x. wots_step p (t_wots_chain 2 (j_f DIV (2 EXP 15)) c s) x) honest_pk2) \/
      (used1 /\ has_wots_single_step_break (\c s x. wots_step p (t_wots_chain 1 (j_f DIV (2 EXP 7)) c s) x) sk_wots1 u_h1) \/
      (~used1 /\ has_unused_wots_single_step_preimage (\c s x. wots_step p (t_wots_chain 1 (j_f DIV (2 EXP 7)) c s) x) honest_pk1) \/
      (used0 /\ has_wots_single_step_break (\c s x. wots_step p (t_wots_chain 0 j_f c s) x) sk_wots0 u_h0) \/
      (~used0 /\ has_unused_wots_single_step_preimage (\c s x. wots_step p (t_wots_chain 0 j_f c s) x) honest_pk0)) \/
     ((~(fors_roots_f = honest_fors_root) /\
        fors_commit p (t_h_commit j_f 0 0) fors_roots_f =
        fors_commit p (t_h_commit j_f 0 0) honest_fors_root) \/
      (?m. m < 16 /\ has_tweaked_tree_second_preimage (H_node p)
             (\h u. t_fors_node j_f h (m * (2 EXP (10 - h)) + u)) (honest_fors_leaf m) 10)) \/
     (?m. m < 16 /\ ~(opened m (x_f m)) /\
          fors_leaf_hash p (t_fors_leaf j_f (m * 1024 + x_f m)) (raw_leaf_f_fors m) =
          honest_fors_leaf m (x_f m)) \/
     (!m. m < 16 ==> opened m (x_f m))`;;

let BLINCS0X63_FORGERY_FORCES_BLAKE3_BREAK_OR_ITSR = prove
 (`!(kv:S->A->V) (H_node:S->num->A->A->A) (wots_step:S->num->A->A)
    (wots_otk:S->num->(num->A)->A) (h_wots_digits:S->num->A->num->num)
    (fors_commit:S->num->(num->A)->A) (fors_leaf_hash:S->num->A->A)
    p p_f j_f
    honest_leaf2 honest_leaf1 honest_leaf0
    sk_wots2 sk_wots1 sk_wots0
    honest_pk2 honest_pk1 honest_pk0
    honest_fors_leaf honest_fors_root
    used2 used1 used0
    ctr_w_h2 ctr_w_h1 ctr_w_h0 ctr_w_f2 ctr_w_f1 ctr_w_f0
    u_h2 u_h1 u_h0
    honest_root2 honest_root1 honest_root0
    x_f raw_leaf_f_fors leaf_f_fors sibs_f_fors
    v_f2 v_f1 v_f0 sig_f2 sig_f1 sig_f0 pk_f2 pk_f1 pk_f0
    sibs_f2 sibs_f1 sibs_f0 fors_roots_f
    val_f0 val_f1 val_f2 root2_f opened.
     j_f < 2 EXP 31 /\
     (!c. c < 64 ==> honest_pk2 c = advance_chain (\s x. wots_step p (t_wots_chain 2 (j_f DIV (2 EXP 15)) c s) x) 0 3 (sk_wots2 c)) /\
     (!c. c < 64 ==> honest_pk1 c = advance_chain (\s x. wots_step p (t_wots_chain 1 (j_f DIV (2 EXP 7)) c s) x) 0 3 (sk_wots1 c)) /\
     (!c. c < 64 ==> honest_pk0 c = advance_chain (\s x. wots_step p (t_wots_chain 0 j_f c s) x) 0 3 (sk_wots0 c)) /\
     honest_leaf2 (j_f DIV (2 EXP 15)) = wots_otk p (t_wots_otk 2 (j_f DIV (2 EXP 15)) 0 0) honest_pk2 /\
     honest_leaf1 ((j_f DIV (2 EXP 7)) MOD (2 EXP 8)) = wots_otk p (t_wots_otk 1 (j_f DIV (2 EXP 7)) 0 0) honest_pk1 /\
     honest_leaf0 (j_f MOD (2 EXP 7)) = wots_otk p (t_wots_otk 0 j_f 0 0) honest_pk0 /\
     (!m. m < 16 ==>
        honest_fors_root m =
          honest_tweaked_tree (H_node p) (\h u. t_fors_node j_f h (m * (2 EXP (10 - h)) + u))
            (honest_fors_leaf m) 10 0) /\
     (used2 ==> ctr_w_h2 < 2 EXP 21 /\ u_h2 = h_wots_digits p (t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_h2) honest_root1 /\ in_slice_72 u_h2) /\
     (used1 ==> ctr_w_h1 < 2 EXP 21 /\ u_h1 = h_wots_digits p (t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_h1) honest_root0 /\ in_slice_72 u_h1) /\
     (used0 ==> ctr_w_h0 < 2 EXP 21 /\ u_h0 = h_wots_digits p (t_h_wots 0 j_f ctr_w_h0) (fors_commit p (t_h_commit j_f 0 0) honest_fors_root) /\ in_slice_72 u_h0) /\
     honest_root2 = honest_tweaked_tree (H_node p) (\h u. t_ht_node 2 0 h u) honest_leaf2 16 0 /\
     honest_root1 = honest_tweaked_tree (H_node p) (\h u. t_ht_node 1 (j_f DIV (2 EXP 15)) h u) honest_leaf1 8 0 /\
     honest_root0 = honest_tweaked_tree (H_node p) (\h u. t_ht_node 0 (j_f DIV (2 EXP 7)) h u) honest_leaf0 7 0 /\
     (!m. m < 16 ==> x_f m < 2 EXP 10) /\
     (!m. m < 16 ==> LENGTH (sibs_f_fors m) = 10) /\
     (!m. m < 16 ==> leaf_f_fors m = fors_leaf_hash p_f (t_fors_leaf j_f (m * 1024 + x_f m)) (raw_leaf_f_fors m)) /\
     ctr_w_f2 < 2 EXP 21 /\ v_f2 = h_wots_digits p_f (t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_f2) val_f2 /\ in_slice_72 v_f2 /\
     ctr_w_f1 < 2 EXP 21 /\ v_f1 = h_wots_digits p_f (t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_f1) val_f1 /\ in_slice_72 v_f1 /\
     ctr_w_f0 < 2 EXP 21 /\ v_f0 = h_wots_digits p_f (t_h_wots 0 j_f ctr_w_f0) val_f0 /\ in_slice_72 v_f0 /\
     LENGTH sibs_f2 = 16 /\ LENGTH sibs_f1 = 8 /\ LENGTH sibs_f0 = 7 /\
     (!c. c < 64 ==> advance_chain (\s x. wots_step p_f (t_wots_chain 2 (j_f DIV (2 EXP 15)) c s) x) (3 - v_f2 c) (v_f2 c) (sig_f2 c) = pk_f2 c) /\
     (!c. c < 64 ==> advance_chain (\s x. wots_step p_f (t_wots_chain 1 (j_f DIV (2 EXP 7)) c s) x) (3 - v_f1 c) (v_f1 c) (sig_f1 c) = pk_f1 c) /\
     (!c. c < 64 ==> advance_chain (\s x. wots_step p_f (t_wots_chain 0 j_f c s) x) (3 - v_f0 c) (v_f0 c) (sig_f0 c) = pk_f0 c) /\
     (!m. m < 16 ==>
        eval_tweaked_merkle (H_node p_f) (\h u. t_fors_node j_f h (m * (2 EXP (10 - h)) + u))
          0 (x_f m) (leaf_f_fors m) (sibs_f_fors m) = fors_roots_f m) /\
     val_f0 = fors_commit p_f (t_h_commit j_f 0 0) fors_roots_f /\
     val_f1 = eval_tweaked_merkle (H_node p_f) (\h u. t_ht_node 0 (j_f DIV (2 EXP 7)) h u)
                0 (j_f MOD (2 EXP 7)) (wots_otk p_f (t_wots_otk 0 j_f 0 0) pk_f0) sibs_f0 /\
     val_f2 = eval_tweaked_merkle (H_node p_f) (\h u. t_ht_node 1 (j_f DIV (2 EXP 15)) h u)
                0 ((j_f DIV (2 EXP 7)) MOD (2 EXP 8)) (wots_otk p_f (t_wots_otk 1 (j_f DIV (2 EXP 7)) 0 0) pk_f1) sibs_f1 /\
     root2_f = eval_tweaked_merkle (H_node p_f) (\h u. t_ht_node 2 0 h u)
                 0 (j_f DIV (2 EXP 15)) (wots_otk p_f (t_wots_otk 2 (j_f DIV (2 EXP 15)) 0 0) pk_f2) sibs_f2 /\
     kv p_f root2_f = kv p honest_root2
     ==> blincs0x63_break kv H_node wots_step wots_otk h_wots_digits fors_commit fors_leaf_hash
           p p_f j_f
           honest_leaf2 honest_leaf1 honest_leaf0
           sk_wots2 sk_wots1 sk_wots0
           honest_pk2 honest_pk1 honest_pk0
           honest_root2 honest_root1 honest_root0
           honest_fors_leaf honest_fors_root
           used2 used1 used0
           ctr_w_h2 ctr_w_h1 ctr_w_h0 ctr_w_f2 ctr_w_f1 ctr_w_f0
           u_h2 u_h1 u_h0 pk_f2 pk_f1 pk_f0
           val_f0 val_f1 val_f2 root2_f x_f raw_leaf_f_fors fors_roots_f opened`,
  REPEAT STRIP_TAC THEN REWRITE_TAC[BLINCS0X63_BREAK] THEN
  (* Step 0: Check P_F = P /\ root2_f = honest_root2 *)
  ASM_CASES_TAC `p_f:S = p /\ root2_f:A = honest_root2` THENL
  [ALL_TAC;
   DISJ1_TAC THEN ASM_MESON_TAC[]] THEN
  POP_ASSUM (CONJUNCTS_THEN2 (fun th -> SUBST_ALL_TAC th) ASSUME_TAC) THEN
  (* Step 1: Layer 2 tweaked Merkle cut *)
  SUBGOAL_THEN `j_f DIV (2 EXP 15) < 2 EXP 16` ASSUME_TAC THENL
  [MP_TAC (SPECL [`j_f:num`; `2 EXP 15`] DIVISION) THEN
   UNDISCH_TAC `j_f < 2 EXP 31` THEN
   CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
   ALL_TAC] THEN
  MP_TAC (ISPECL [`(H_node:S->num->A->A->A) p`; `\h u. t_ht_node 2 0 h u`;
                  `honest_leaf2:num->A`; `16`; `j_f DIV (2 EXP 15)`;
                  `(wots_otk:S->num->(num->A)->A) p (t_wots_otk 2 (j_f DIV (2 EXP 15)) 0 0) pk_f2`;
                  `sibs_f2:A list`] TWEAKED_MERKLE_VS_HONEST_TREE) THEN
  ANTS_TAC THENL [ASM_MESON_TAC[]; STRIP_TAC THENL [ALL_TAC; ASM_REWRITE_TAC[]]] THEN
  (* Step 2: Layer 2 WOTS+C single-step cut *)
  MP_TAC (ISPECL [`\c s x. (wots_step:S->num->A->A) p (t_wots_chain 2 (j_f DIV (2 EXP 15)) c s) x`;
                  `(wots_otk:S->num->(num->A)->A) p (t_wots_otk 2 (j_f DIV (2 EXP 15)) 0 0)`;
                  `(h_wots_digits:S->num->A->num->num) p (t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_h2)`;
                  `(h_wots_digits:S->num->A->num->num) p (t_h_wots 2 (j_f DIV (2 EXP 15)) ctr_w_f2)`;
                  `used2:bool`; `honest_root1:A`; `val_f2:A`;
                  `u_h2:num->num`; `v_f2:num->num`;
                  `sk_wots2:num->A`; `honest_pk2:num->A`; `pk_f2:num->A`; `sig_f2:num->A`]
                 WOTS_CUT_TO_SINGLE_STEP) THEN
  ANTS_TAC THENL
  [ASM_REWRITE_TAC[] THEN ASM_MESON_TAC[];
   STRIP_TAC THENL
   [ALL_TAC;
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h3 -> POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 ->
      CONJ_TAC THENL [ACCEPT_TAC h1; CONJ_TAC THENL [ACCEPT_TAC h2;
        CONJ_TAC THENL
        [MATCH_MP_TAC T_H_WOTS_LT THEN ASM_REWRITE_TAC[ARITH_RULE `2 < 3`] THEN
         UNDISCH_TAC `j_f DIV (2 EXP 15) < 2 EXP 16` THEN CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
         CONJ_TAC THENL
         [MATCH_MP_TAC T_H_WOTS_LT THEN REWRITE_TAC[ARITH_RULE `2 < 3`] THEN
          CONJ_TAC THENL
          [UNDISCH_TAC `j_f DIV (2 EXP 15) < 2 EXP 16` THEN CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
           ASM_MESON_TAC[h1]];
          ACCEPT_TAC h3]]]])));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]))]] THEN
  (* Step 3: Layer 1 tweaked Merkle cut *)
  SUBGOAL_THEN `(j_f DIV (2 EXP 7)) MOD (2 EXP 8) < 2 EXP 8` ASSUME_TAC THENL
  [MP_TAC (SPECL [`j_f DIV (2 EXP 7)`; `2 EXP 8`] DIVISION) THEN
   CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
   ALL_TAC] THEN
  MP_TAC (ISPECL [`(H_node:S->num->A->A->A) p`; `\h u. t_ht_node 1 (j_f DIV (2 EXP 15)) h u`;
                  `honest_leaf1:num->A`; `8`; `(j_f DIV (2 EXP 7)) MOD (2 EXP 8)`;
                  `(wots_otk:S->num->(num->A)->A) p (t_wots_otk 1 (j_f DIV (2 EXP 7)) 0 0) pk_f1`;
                  `sibs_f1:A list`] TWEAKED_MERKLE_VS_HONEST_TREE) THEN
  ANTS_TAC THENL [ASM_MESON_TAC[]; STRIP_TAC THENL [ALL_TAC; ASM_REWRITE_TAC[]]] THEN
  (* Step 4: Layer 1 WOTS+C single-step cut *)
  MP_TAC (ISPECL [`\c s x. (wots_step:S->num->A->A) p (t_wots_chain 1 (j_f DIV (2 EXP 7)) c s) x`;
                  `(wots_otk:S->num->(num->A)->A) p (t_wots_otk 1 (j_f DIV (2 EXP 7)) 0 0)`;
                  `(h_wots_digits:S->num->A->num->num) p (t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_h1)`;
                  `(h_wots_digits:S->num->A->num->num) p (t_h_wots 1 (j_f DIV (2 EXP 7)) ctr_w_f1)`;
                  `used1:bool`; `honest_root0:A`; `val_f1:A`;
                  `u_h1:num->num`; `v_f1:num->num`;
                  `sk_wots1:num->A`; `honest_pk1:num->A`; `pk_f1:num->A`; `sig_f1:num->A`]
                 WOTS_CUT_TO_SINGLE_STEP) THEN
  ANTS_TAC THENL
  [ASM_REWRITE_TAC[] THEN ASM_MESON_TAC[];
   STRIP_TAC THENL
   [ALL_TAC;
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h3 -> POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 ->
      CONJ_TAC THENL [ACCEPT_TAC h1; CONJ_TAC THENL [ACCEPT_TAC h2;
        CONJ_TAC THENL
        [MATCH_MP_TAC T_H_WOTS_LT THEN ASM_REWRITE_TAC[ARITH_RULE `1 < 3`] THEN
         MP_TAC (SPECL [`j_f:num`; `2 EXP 7`] DIVISION) THEN UNDISCH_TAC `j_f < 2 EXP 31` THEN
         CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
         CONJ_TAC THENL
         [MATCH_MP_TAC T_H_WOTS_LT THEN REWRITE_TAC[ARITH_RULE `1 < 3`] THEN
          CONJ_TAC THENL
          [MP_TAC (SPECL [`j_f:num`; `2 EXP 7`] DIVISION) THEN UNDISCH_TAC `j_f < 2 EXP 31` THEN
           CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
           ASM_MESON_TAC[h1]];
          ACCEPT_TAC h3]]]])));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]))]] THEN
  (* Step 5: Layer 0 tweaked Merkle cut *)
  SUBGOAL_THEN `j_f MOD (2 EXP 7) < 2 EXP 7` ASSUME_TAC THENL
  [MP_TAC (SPECL [`j_f:num`; `2 EXP 7`] DIVISION) THEN
   CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN ARITH_TAC;
   ALL_TAC] THEN
  MP_TAC (ISPECL [`(H_node:S->num->A->A->A) p`; `\h u. t_ht_node 0 (j_f DIV (2 EXP 7)) h u`;
                  `honest_leaf0:num->A`; `7`; `j_f MOD (2 EXP 7)`;
                  `(wots_otk:S->num->(num->A)->A) p (t_wots_otk 0 j_f 0 0) pk_f0`;
                  `sibs_f0:A list`] TWEAKED_MERKLE_VS_HONEST_TREE) THEN
  ANTS_TAC THENL [ASM_MESON_TAC[]; STRIP_TAC THENL [ALL_TAC; ASM_REWRITE_TAC[]]] THEN
  (* Step 6: Layer 0 WOTS+C single-step cut *)
  MP_TAC (ISPECL [`\c s x. (wots_step:S->num->A->A) p (t_wots_chain 0 j_f c s) x`;
                  `(wots_otk:S->num->(num->A)->A) p (t_wots_otk 0 j_f 0 0)`;
                  `(h_wots_digits:S->num->A->num->num) p (t_h_wots 0 j_f ctr_w_h0)`;
                  `(h_wots_digits:S->num->A->num->num) p (t_h_wots 0 j_f ctr_w_f0)`;
                  `used0:bool`; `(fors_commit:S->num->(num->A)->A) p (t_h_commit j_f 0 0) honest_fors_root`;
                  `val_f0:A`; `u_h0:num->num`; `v_f0:num->num`;
                  `sk_wots0:num->A`; `honest_pk0:num->A`; `pk_f0:num->A`; `sig_f0:num->A`]
                 WOTS_CUT_TO_SINGLE_STEP) THEN
  ANTS_TAC THENL
  [ASM_REWRITE_TAC[] THEN ASM_MESON_TAC[];
   STRIP_TAC THENL
   [ALL_TAC;
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
    POP_ASSUM (fun h3 -> POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 ->
      CONJ_TAC THENL [ACCEPT_TAC h1; CONJ_TAC THENL [ACCEPT_TAC h2;
        CONJ_TAC THENL
        [MATCH_MP_TAC T_H_WOTS_LT THEN ASM_REWRITE_TAC[ARITH_RULE `0 < 3`];
         CONJ_TAC THENL
         [MATCH_MP_TAC T_H_WOTS_LT THEN ASM_REWRITE_TAC[ARITH_RULE `0 < 3`] THEN
          ASM_MESON_TAC[h1];
          ACCEPT_TAC h3]]]])));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]));
    DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ1_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
    POP_ASSUM (fun h2 -> POP_ASSUM (fun h1 -> CONJ_TAC THENL [ACCEPT_TAC h1; ACCEPT_TAC h2]))]] THEN
  (* Step 7: FORS H_COMMIT + 16 tweaked FORS trees + 0x5 FORS_LEAF *)
  ASM_CASES_TAC `fors_roots_f:num->A = honest_fors_root` THENL
  [ASM_CASES_TAC `!m. m < 16 ==> (opened:num->num->bool) m (x_f m)` THENL
   [DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
    POP_ASSUM ACCEPT_TAC;
    POP_ASSUM (MP_TAC o REWRITE_RULE[NOT_FORALL_THM; NOT_IMP]) THEN
    STRIP_TAC THEN
    MP_TAC (ISPECL [`(H_node:S->num->A->A->A) p`;
                    `\h u. t_fors_node j_f h (m * (2 EXP (10 - h)) + u)`;
                    `(honest_fors_leaf:num->num->A) m`; `10`; `(x_f:num->num) m`;
                    `(leaf_f_fors:num->A) m`; `(sibs_f_fors:num->A list) m`]
                   TWEAKED_MERKLE_VS_HONEST_TREE) THEN
    ANTS_TAC THENL
    [ASM_SIMP_TAC[] THEN ASM_MESON_TAC[];
     STRIP_TAC THENL
     [DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
      DISJ1_TAC THEN EXISTS_TAC `m:num` THEN ASM_REWRITE_TAC[] THEN
      SUBGOAL_THEN `(leaf_f_fors:num->A) m = (fors_leaf_hash:S->num->A->A) p (t_fors_leaf j_f (m * 1024 + x_f m)) (raw_leaf_f_fors m)`
        (fun th -> REWRITE_TAC[GSYM th] THEN ASM_REWRITE_TAC[]) THEN
      POP_ASSUM (K ALL_TAC) THEN ASM_SIMP_TAC[];
      DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
      DISJ1_TAC THEN DISJ2_TAC THEN EXISTS_TAC `m:num` THEN ASM_REWRITE_TAC[]]]];
   DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN DISJ2_TAC THEN
   DISJ1_TAC THEN DISJ1_TAC THEN ASM_MESON_TAC[]]);;
