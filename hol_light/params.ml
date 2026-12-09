(* ========================================================================= *)
(* BLINCS-128 (PID = 0x63) Normative Parameters & Domain Disjointness        *)
(*                                                                           *)
(* Formalizes Table 1 and Table 2 of BLINCS_SPEC.tex and Construction 1 /    *)
(* Proposition 2 (domain bit-packing disjointness and within-domain          *)
(* injectivity) of BLINCS_SECURITY_REDUCTION.tex in HOL Light.               *)
(*                                                                           *)
(* Standard HOL Light axioms only (ETA_AX, SELECT_AX, INFINITY_AX).          *)
(* ========================================================================= *)

open Hol_lib;;

(* ------------------------------------------------------------------------- *)
(* Normative 0x63 Constants (BLINCS_SPEC.tex, Table 1)                       *)
(* ------------------------------------------------------------------------- *)

let BLINCS_PID = new_definition `blincs_pid = 99`;;            (* 0x63 *)
let N_BYTES = new_definition `n_bytes = 16`;;
let PK_SEED_BYTES = new_definition `pk_seed_bytes = 24`;;
let KAPPA_BYTES = new_definition `kappa_bytes = 32`;;
let HT_HEIGHT = new_definition `ht_height = 31`;;
let H0_DEF = new_definition `blincs_h0 = 7`;;
let H1_DEF = new_definition `blincs_h1 = 8`;;
let H2_DEF = new_definition `blincs_h2 = 16`;;
let FORS_K = new_definition `fors_k = 16`;;
let FORS_A = new_definition `fors_a = 10`;;
let FORS_GRIND = new_definition `fors_grind = 8`;;
let WOTS_W = new_definition `wots_w = 4`;;
let WOTS_L = new_definition `wots_l = 64`;;
let WOTS_SIGMA = new_definition `wots_sigma = 72`;;
let MAX_SIGS = new_definition `max_sigs = 10 EXP 9`;;

(* ------------------------------------------------------------------------- *)
(* Exact Wire Format Size (BLINCS_SPEC.tex, Table 3)                         *)
(* ------------------------------------------------------------------------- *)

let WIRE_HEADER_BYTES = new_definition
  `wire_header_bytes = 32 + pk_seed_bytes + 4 + 3 * 4 + 4 * n_bytes`;;

let WIRE_FORS_LEAVES_BYTES = new_definition
  `wire_fors_leaves_bytes = fors_k * n_bytes`;;

let WIRE_WOTS_BYTES = new_definition
  `wire_wots_bytes = 3 * wots_l * n_bytes`;;

let WIRE_SIBLINGS_BYTES = new_definition
  `wire_siblings_bytes = (fors_k * fors_a + ht_height) * n_bytes`;;

let SIG_BYTES = new_definition
  `sig_bytes = wire_header_bytes + wire_fors_leaves_bytes +
               wire_wots_bytes + wire_siblings_bytes`;;

let SIG_BYTES_EQ = prove
 (`sig_bytes = 6520`,
  REWRITE_TAC[SIG_BYTES; WIRE_HEADER_BYTES; WIRE_FORS_LEAVES_BYTES;
              WIRE_WOTS_BYTES; WIRE_SIBLINGS_BYTES;
              PK_SEED_BYTES; N_BYTES; FORS_K; FORS_A; WOTS_L; HT_HEIGHT] THEN
  ARITH_TAC);;

let HT_HEIGHT_EQ = prove
 (`blincs_h0 + blincs_h1 + blincs_h2 = ht_height`,
  REWRITE_TAC[H0_DEF; H1_DEF; H2_DEF; HT_HEIGHT] THEN ARITH_TAC);;

(* ------------------------------------------------------------------------- *)
(* 64-Bit Counter-Tweak Packing (BLINCS_SPEC.tex, Table 2)                   *)
(* Every structured domain places dom in {1..13} in bits [57:54] with        *)
(* bits [63:58] = 0, so t < 2^58 and byte seek 64 * t < 2^64.                *)
(* ------------------------------------------------------------------------- *)

let DOM_TAG = new_definition `dom_tag t = (t DIV (2 EXP 54)) MOD 16`;;
let PACK_DOM = new_definition `pack_dom dom pay = dom * 2 EXP 54 + pay`;;

let POW2_54 = NUM_REDUCE_CONV `2 EXP 54`;;
let POW2_58 = NUM_REDUCE_CONV `2 EXP 58`;;
let POW2_64 = NUM_REDUCE_CONV `2 EXP 64`;;

let PACK_DOM_LT_2_58 = prove
 (`!dom pay. dom < 16 /\ pay < 2 EXP 54 ==> pack_dom dom pay < 2 EXP 58`,
  REWRITE_TAC[PACK_DOM; POW2_54; POW2_58] THEN ARITH_TAC);;

let PACK_DOM_BYTE_OFFSET_LT_2_64 = prove
 (`!dom pay. dom < 16 /\ pay < 2 EXP 54 ==> 64 * pack_dom dom pay < 2 EXP 64`,
  REWRITE_TAC[PACK_DOM; POW2_54; POW2_64] THEN ARITH_TAC);;

let DOM_TAG_PACK_DOM = prove
 (`!dom pay. dom < 16 /\ pay < 2 EXP 54 ==> dom_tag (pack_dom dom pay) = dom`,
  REPEAT STRIP_TAC THEN REWRITE_TAC[DOM_TAG; PACK_DOM] THEN
  SUBGOAL_THEN `(dom * 2 EXP 54 + pay) DIV (2 EXP 54) = dom` SUBST1_TAC THENL
  [MATCH_MP_TAC DIV_UNIQ THEN EXISTS_TAC `pay:num` THEN
   ASM_REWRITE_TAC[MULT_SYM];
   MATCH_MP_TAC MOD_LT THEN ASM_REWRITE_TAC[]]);;

let PACK_DOM_DISJOINT = prove
 (`!d1 d2 p1 p2.
     d1 < 16 /\ d2 < 16 /\ p1 < 2 EXP 54 /\ p2 < 2 EXP 54 /\ ~(d1 = d2)
     ==> ~(pack_dom d1 p1 = pack_dom d2 p2)`,
  REPEAT STRIP_TAC THEN
  MP_TAC (SPECL [`d1:num`; `p1:num`] DOM_TAG_PACK_DOM) THEN
  MP_TAC (SPECL [`d2:num`; `p2:num`] DOM_TAG_PACK_DOM) THEN
  ASM_REWRITE_TAC[] THEN DISCH_TAC THEN DISCH_TAC THEN
  ASM_MESON_TAC[]);;

let RAW_CHUNK_DISJOINT_FROM_STRUCTURED = prove
 (`!c dom pay.
     c < 2 EXP 54 /\ 1 <= dom /\ dom < 16 /\ pay < 2 EXP 54
     ==> ~(c = pack_dom dom pay)`,
  REWRITE_TAC[PACK_DOM; POW2_54] THEN ARITH_TAC);;

(* ------------------------------------------------------------------------- *)
(* Exact Counter Constructors for All 13 Structured Domains (0x1 - 0xD)      *)
(* ------------------------------------------------------------------------- *)

let T_KV = new_definition `t_kv = pack_dom 1 (blincs_pid * 2 EXP 46)`;;
let T_K1 = new_definition `t_k1 = pack_dom 2 (blincs_pid * 2 EXP 46)`;;
let T_H_SUBSET = new_definition
  `t_h_subset ctr_f = pack_dom 3 (blincs_pid * 2 EXP 46 + ctr_f)`;;
let T_FORS_PRF = new_definition
  `t_fors_prf j quad = pack_dom 4 (blincs_pid * 2 EXP 46 + j * 2 EXP 12 + quad)`;;
let T_FORS_LEAF = new_definition
  `t_fors_leaf j g = pack_dom 5 (j * 2 EXP 14 + g)`;;
let T_FORS_NODE = new_definition
  `t_fors_node j h u = pack_dom 6 (j * 2 EXP 17 + h * 2 EXP 13 + u)`;;
let T_H_COMMIT = new_definition
  `t_h_commit j lvl q = pack_dom 7 (j * 2 EXP 4 + lvl * 2 EXP 2 + q)`;;
let T_WOTS_PRF = new_definition
  `t_wots_prf l gi quad =
     pack_dom 8 (blincs_pid * 2 EXP 46 + l * 2 EXP 35 + gi * 2 EXP 4 + quad)`;;
let T_WOTS_CHAIN = new_definition
  `t_wots_chain l gi c step =
     pack_dom 9 (l * 2 EXP 39 + gi * 2 EXP 8 + c * 2 EXP 2 + step)`;;
let T_WOTS_OTK = new_definition
  `t_wots_otk l gi lvl q =
     pack_dom 10 (l * 2 EXP 37 + gi * 2 EXP 6 + lvl * 2 EXP 4 + q)`;;
let T_HT_NODE = new_definition
  `t_ht_node l tree h u =
     pack_dom 11 (l * 2 EXP 44 + tree * 2 EXP 20 + h * 2 EXP 15 + u)`;;
let T_H_WOTS = new_definition
  `t_h_wots l gi ctr_w =
     pack_dom 12 (l * 2 EXP 52 + gi * 2 EXP 21 + ctr_w)`;;
let T_KDF_SALT = new_definition
  `t_kdf_salt = pack_dom 13 (blincs_pid * 2 EXP 46)`;;

(* Helper tactic for linear bit-packed natural-number bounds *)
let BITPACK_TAC defs =
  REWRITE_TAC (defs @ [PACK_DOM; BLINCS_PID]) THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN
  ARITH_TAC;;

(* Integer division uniqueness for radix-b bitfield splitting:
   y1 < b /\ y2 < b /\ x1 * b + y1 = x2 * b + y2 ==> x1 = x2 /\ y1 = y2 *)
let BITPACK_SPLIT = prove
 (`!b x1 y1 x2 y2.
     y1 < b /\ y2 < b /\ x1 * b + y1 = x2 * b + y2 ==> x1 = x2 /\ y1 = y2`,
  REPEAT GEN_TAC THEN STRIP_TAC THEN
  SUBGOAL_THEN `x1:num = x2` ASSUME_TAC THENL
  [DISJ_CASES_TAC (ARITH_RULE `x1 < x2 \/ x2 < x1 \/ x1:num = x2`) THENL
   [SUBGOAL_THEN `(x1 + 1) * b <= x2 * b` MP_TAC THENL
    [REWRITE_TAC[LE_MULT_RCANCEL] THEN ASM_ARITH_TAC;
     REWRITE_TAC[RIGHT_ADD_DISTRIB; MULT_CLAUSES] THEN ASM_ARITH_TAC];
    DISJ_CASES_TAC (ASSUME `x2 < x1 \/ x1:num = x2`) THENL
    [SUBGOAL_THEN `(x2 + 1) * b <= x1 * b` MP_TAC THENL
     [REWRITE_TAC[LE_MULT_RCANCEL] THEN ASM_ARITH_TAC;
      REWRITE_TAC[RIGHT_ADD_DISTRIB; MULT_CLAUSES] THEN ASM_ARITH_TAC];
     ASM_REWRITE_TAC[]]];
   POP_ASSUM SUBST_ALL_TAC THEN ASM_REWRITE_TAC[] THEN ASM_ARITH_TAC]);;

(* ------------------------------------------------------------------------- *)
(* Bounds (t < 2^58) for Every Legal Domain Tuple                            *)
(* ------------------------------------------------------------------------- *)

let T_KV_LT = prove (`t_kv < 2 EXP 58`, BITPACK_TAC [T_KV]);;
let T_K1_LT = prove (`t_k1 < 2 EXP 58`, BITPACK_TAC [T_K1]);;
let T_KDF_SALT_LT = prove (`t_kdf_salt < 2 EXP 58`, BITPACK_TAC [T_KDF_SALT]);;

let T_H_SUBSET_LT = prove
 (`!ctr_f. ctr_f < 2 EXP 32 ==> t_h_subset ctr_f < 2 EXP 58`,
  BITPACK_TAC [T_H_SUBSET]);;

let T_FORS_PRF_LT = prove
 (`!j quad. j < 2 EXP 31 /\ quad < 4096 ==> t_fors_prf j quad < 2 EXP 58`,
  BITPACK_TAC [T_FORS_PRF]);;

let T_FORS_LEAF_LT = prove
 (`!j g. j < 2 EXP 31 /\ g < 16384 ==> t_fors_leaf j g < 2 EXP 58`,
  BITPACK_TAC [T_FORS_LEAF]);;

let T_FORS_NODE_LT = prove
 (`!j h u. j < 2 EXP 31 /\ h <= 10 /\ u < 8192 ==> t_fors_node j h u < 2 EXP 58`,
  BITPACK_TAC [T_FORS_NODE]);;

let T_H_COMMIT_LT = prove
 (`!j lvl q. j < 2 EXP 31 /\ lvl < 2 /\ q < 4 ==> t_h_commit j lvl q < 2 EXP 58`,
  BITPACK_TAC [T_H_COMMIT]);;

let T_WOTS_PRF_LT = prove
 (`!l gi quad. l < 3 /\ gi < 2 EXP 31 /\ quad < 16 ==> t_wots_prf l gi quad < 2 EXP 58`,
  BITPACK_TAC [T_WOTS_PRF]);;

let T_WOTS_CHAIN_LT = prove
 (`!l gi c step.
     l < 3 /\ gi < 2 EXP 31 /\ c < 64 /\ step < 3
     ==> t_wots_chain l gi c step < 2 EXP 58`,
  BITPACK_TAC [T_WOTS_CHAIN]);;

let T_WOTS_OTK_LT = prove
 (`!l gi lvl q.
     l < 3 /\ gi < 2 EXP 31 /\ lvl < 3 /\ q < 16
     ==> t_wots_otk l gi lvl q < 2 EXP 58`,
  BITPACK_TAC [T_WOTS_OTK]);;

let T_HT_NODE_LT = prove
 (`!l tree h u.
     l < 3 /\ tree < 2 EXP 24 /\ h <= 16 /\ u < 2 EXP 15
     ==> t_ht_node l tree h u < 2 EXP 58`,
  BITPACK_TAC [T_HT_NODE]);;

let T_H_WOTS_LT = prove
 (`!l gi ctr_w.
     l < 3 /\ gi < 2 EXP 31 /\ ctr_w < 2 EXP 21
     ==> t_h_wots l gi ctr_w < 2 EXP 58`,
  BITPACK_TAC [T_H_WOTS]);;

(* ------------------------------------------------------------------------- *)
(* Within-Domain Injectivity (Zero Bitfield Overlap, Proposition 2)          *)
(*                                                                           *)
(* Note: Each *_INJ theorem proves injectivity over the full width of every  *)
(* packed bitfield (e.g., h < 16 for FORS_NODE, lvl < 4 for H_COMMIT /       *)
(* WOTS_OTK, step < 4 for WOTS_CHAIN, h < 32 for HT_NODE). Because these     *)
(* bitfield widths strictly contain the narrower 0x63 runtime ranges proved  *)
(* in the *_LT theorems above (h <= 10, lvl < 2 / < 3, step < 3, h <= 16),   *)
(* injectivity on the exact 0x63 ranges follows immediately.                 *)
(* ------------------------------------------------------------------------- *)

let T_H_SUBSET_INJ = prove
 (`!c1 c2. t_h_subset c1 = t_h_subset c2 ==> c1 = c2`,
  BITPACK_TAC [T_H_SUBSET]);;

let T_FORS_PRF_INJ = prove
 (`!j1 q1 j2 q2.
     q1 < 4096 /\ q2 < 4096 /\ t_fors_prf j1 q1 = t_fors_prf j2 q2
     ==> j1 = j2 /\ q1 = q2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_FORS_PRF; PACK_DOM; BLINCS_PID] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`4096`; `j1:num`; `q1:num`; `j2:num`; `q2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; SIMP_TAC[]]);;

let T_FORS_LEAF_INJ = prove
 (`!j1 g1 j2 g2.
     g1 < 16384 /\ g2 < 16384 /\ t_fors_leaf j1 g1 = t_fors_leaf j2 g2
     ==> j1 = j2 /\ g1 = g2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_FORS_LEAF; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`16384`; `j1:num`; `g1:num`; `j2:num`; `g2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; SIMP_TAC[]]);;

let T_FORS_NODE_INJ = prove
 (`!j1 h1 u1 j2 h2 u2.
     h1 < 16 /\ h2 < 16 /\ u1 < 8192 /\ u2 < 8192 /\
     t_fors_node j1 h1 u1 = t_fors_node j2 h2 u2
     ==> j1 = j2 /\ h1 = h2 /\ u1 = u2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_FORS_NODE; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`8192`; `j1 * 16 + h1`; `u1:num`; `j2 * 16 + h2`; `u2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`16`; `j1:num`; `h1:num`; `j2:num`; `h2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;

let T_H_COMMIT_INJ = prove
 (`!j1 l1 q1 j2 l2 q2.
     l1 < 4 /\ l2 < 4 /\ q1 < 4 /\ q2 < 4 /\
     t_h_commit j1 l1 q1 = t_h_commit j2 l2 q2
     ==> j1 = j2 /\ l1 = l2 /\ q1 = q2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_H_COMMIT; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`4`; `j1 * 4 + l1`; `q1:num`; `j2 * 4 + l2`; `q2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`4`; `j1:num`; `l1:num`; `j2:num`; `l2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;

let T_WOTS_PRF_INJ = prove
 (`!l1 gi1 q1 l2 gi2 q2.
     gi1 < 2 EXP 31 /\ gi2 < 2 EXP 31 /\ q1 < 16 /\ q2 < 16 /\
     t_wots_prf l1 gi1 q1 = t_wots_prf l2 gi2 q2
     ==> l1 = l2 /\ gi1 = gi2 /\ q1 = q2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_WOTS_PRF; PACK_DOM; BLINCS_PID] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`16`; `l1 * 2147483648 + gi1`; `q1:num`; `l2 * 2147483648 + gi2`; `q2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`2147483648`; `l1:num`; `gi1:num`; `l2:num`; `gi2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;

let T_WOTS_CHAIN_INJ = prove
 (`!l1 gi1 c1 s1 l2 gi2 c2 s2.
     gi1 < 2 EXP 31 /\ gi2 < 2 EXP 31 /\ c1 < 64 /\ c2 < 64 /\
     s1 < 4 /\ s2 < 4 /\
     t_wots_chain l1 gi1 c1 s1 = t_wots_chain l2 gi2 c2 s2
     ==> l1 = l2 /\ gi1 = gi2 /\ c1 = c2 /\ s1 = s2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_WOTS_CHAIN; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`4`; `(l1 * 2147483648 + gi1) * 64 + c1`; `s1:num`;
                 `(l2 * 2147483648 + gi2) * 64 + c2`; `s2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`64`; `l1 * 2147483648 + gi1`; `c1:num`;
                 `l2 * 2147483648 + gi2`; `c2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`2147483648`; `l1:num`; `gi1:num`; `l2:num`; `gi2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;

let T_WOTS_OTK_INJ = prove
 (`!l1 gi1 lv1 q1 l2 gi2 lv2 q2.
     gi1 < 2 EXP 31 /\ gi2 < 2 EXP 31 /\ lv1 < 4 /\ lv2 < 4 /\
     q1 < 16 /\ q2 < 16 /\
     t_wots_otk l1 gi1 lv1 q1 = t_wots_otk l2 gi2 lv2 q2
     ==> l1 = l2 /\ gi1 = gi2 /\ lv1 = lv2 /\ q1 = q2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_WOTS_OTK; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`16`; `(l1 * 2147483648 + gi1) * 4 + lv1`; `q1:num`;
                 `(l2 * 2147483648 + gi2) * 4 + lv2`; `q2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`4`; `l1 * 2147483648 + gi1`; `lv1:num`;
                 `l2 * 2147483648 + gi2`; `lv2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`2147483648`; `l1:num`; `gi1:num`; `l2:num`; `gi2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;

let T_HT_NODE_INJ = prove
 (`!l1 tr1 h1 u1 l2 tr2 h2 u2.
     tr1 < 2 EXP 24 /\ tr2 < 2 EXP 24 /\ h1 < 32 /\ h2 < 32 /\
     u1 < 2 EXP 15 /\ u2 < 2 EXP 15 /\
     t_ht_node l1 tr1 h1 u1 = t_ht_node l2 tr2 h2 u2
     ==> l1 = l2 /\ tr1 = tr2 /\ h1 = h2 /\ u1 = u2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_HT_NODE; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`32768`; `(l1 * 16777216 + tr1) * 32 + h1`; `u1:num`;
                 `(l2 * 16777216 + tr2) * 32 + h2`; `u2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`32`; `l1 * 16777216 + tr1`; `h1:num`;
                 `l2 * 16777216 + tr2`; `h2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`16777216`; `l1:num`; `tr1:num`; `l2:num`; `tr2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;

let T_H_WOTS_INJ = prove
 (`!l1 gi1 c1 l2 gi2 c2.
     gi1 < 2 EXP 31 /\ gi2 < 2 EXP 31 /\ c1 < 2 EXP 21 /\ c2 < 2 EXP 21 /\
     t_h_wots l1 gi1 c1 = t_h_wots l2 gi2 c2
     ==> l1 = l2 /\ gi1 = gi2 /\ c1 = c2`,
  REPEAT GEN_TAC THEN REWRITE_TAC[T_H_WOTS; PACK_DOM] THEN
  CONV_TAC (DEPTH_CONV NUM_EXP_CONV) THEN STRIP_TAC THEN
  MP_TAC (SPECL [`2097152`; `l1 * 2147483648 + gi1`; `c1:num`;
                 `l2 * 2147483648 + gi2`; `c2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; STRIP_TAC] THEN
  MP_TAC (SPECL [`2147483648`; `l1:num`; `gi1:num`; `l2:num`; `gi2:num`] BITPACK_SPLIT) THEN
  ANTS_TAC THENL [ASM_ARITH_TAC; ASM_SIMP_TAC[]]);;
