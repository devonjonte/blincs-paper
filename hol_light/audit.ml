(* ========================================================================= *)
(* Automated Kernel & Axiom Audit for BLINCS-128 (PID = 0x63) HOL Light      *)
(*                                                                           *)
(* Verifies that:                                                            *)
(*   1. axioms () contains ONLY HOL Light's three standard axioms            *)
(*      (ETA_AX, SELECT_AX, INFINITY_AX) — zero custom axioms.               *)
(*   2. Every single headline security-reduction theorem has zero            *)
(*      undischarged hypotheses (hyp th = []).                               *)
(* ========================================================================= *)

open Hol_lib;;
open Params;;
open Wots_c;;
open Trace_classification;;
open Standard_model;;
open Security_bounds;;
open Fors_occupancy;;

let audited_theorems : (string * thm) list = [
  (* Params.ml — Construction 1 & Proposition 2 *)
  ("Params.SIG_BYTES_EQ", SIG_BYTES_EQ);
  ("Params.HT_HEIGHT_EQ", HT_HEIGHT_EQ);
  ("Params.PACK_DOM_LT_2_58", PACK_DOM_LT_2_58);
  ("Params.PACK_DOM_BYTE_OFFSET_LT_2_64", PACK_DOM_BYTE_OFFSET_LT_2_64);
  ("Params.DOM_TAG_PACK_DOM", DOM_TAG_PACK_DOM);
  ("Params.PACK_DOM_DISJOINT", PACK_DOM_DISJOINT);
  ("Params.RAW_CHUNK_DISJOINT_FROM_STRUCTURED", RAW_CHUNK_DISJOINT_FROM_STRUCTURED);
  ("Params.T_KV_LT", T_KV_LT);
  ("Params.T_K1_LT", T_K1_LT);
  ("Params.T_H_SUBSET_LT", T_H_SUBSET_LT);
  ("Params.T_FORS_PRF_LT", T_FORS_PRF_LT);
  ("Params.T_FORS_LEAF_LT", T_FORS_LEAF_LT);
  ("Params.T_FORS_NODE_LT", T_FORS_NODE_LT);
  ("Params.T_H_COMMIT_LT", T_H_COMMIT_LT);
  ("Params.T_WOTS_PRF_LT", T_WOTS_PRF_LT);
  ("Params.T_WOTS_CHAIN_LT", T_WOTS_CHAIN_LT);
  ("Params.T_WOTS_OTK_LT", T_WOTS_OTK_LT);
  ("Params.T_HT_NODE_LT", T_HT_NODE_LT);
  ("Params.T_H_WOTS_LT", T_H_WOTS_LT);
  ("Params.T_KDF_SALT_LT", T_KDF_SALT_LT);
  ("Params.T_H_SUBSET_INJ", T_H_SUBSET_INJ);
  ("Params.T_FORS_PRF_INJ", T_FORS_PRF_INJ);
  ("Params.T_FORS_LEAF_INJ", T_FORS_LEAF_INJ);
  ("Params.T_FORS_NODE_INJ", T_FORS_NODE_INJ);
  ("Params.T_H_COMMIT_INJ", T_H_COMMIT_INJ);
  ("Params.T_WOTS_PRF_INJ", T_WOTS_PRF_INJ);
  ("Params.T_WOTS_CHAIN_INJ", T_WOTS_CHAIN_INJ);
  ("Params.T_WOTS_OTK_INJ", T_WOTS_OTK_INJ);
  ("Params.T_HT_NODE_INJ", T_HT_NODE_INJ);
  ("Params.T_H_WOTS_INJ", T_H_WOTS_INJ);

  (* Wots_c.ml — WOTS+C Antichain & Exact Finite-Set Slice Cardinality *)
  ("Wots_c.WOTSC_ANTICHAIN", WOTSC_ANTICHAIN);
  ("Wots_c.WOTSC_REQUIRES_INVERSION", WOTSC_REQUIRES_INVERSION);
  ("Wots_c.WOTSC_EXISTS_POS_DIGIT", WOTSC_EXISTS_POS_DIGIT);
  ("Wots_c.SLICE72_CARD_EXACT", SLICE72_CARD_EXACT);
  ("Wots_c.SLICE72_CARD_BOUNDS", SLICE72_CARD_BOUNDS);
  ("Wots_c.WOTS_SLICE_SET_FINITE_AND_CARD", WOTS_SLICE_SET_FINITE_AND_CARD);
  ("Wots_c.SLICE72_SET_CARD_EXACT", SLICE72_SET_CARD_EXACT);

  (* Trace_classification.ml — Lemma 1 & Full Single-Step Concrete 0x63 Reduction *)
  ("Trace_classification.MERKLE_SAME_ROOT_IMP_EQ_OR_COLL", MERKLE_SAME_ROOT_IMP_EQ_OR_COLL);
  ("Trace_classification.ADVANCE_CHAIN_ADD", ADVANCE_CHAIN_ADD);
  ("Trace_classification.ADVANCE_CHAIN_COLL_STEP", ADVANCE_CHAIN_COLL_STEP);
  ("Trace_classification.ADVANCE_CHAIN_PREIMAGE_STEP", ADVANCE_CHAIN_PREIMAGE_STEP);
  ("Trace_classification.WOTS_CHAIN_INV_TO_SINGLE_STEP", WOTS_CHAIN_INV_TO_SINGLE_STEP);
  ("Trace_classification.WOTS_UNUSED_CHAIN_INV_TO_SINGLE_STEP", WOTS_UNUSED_CHAIN_INV_TO_SINGLE_STEP);
  ("Trace_classification.WOTS_LAYER_CUT", WOTS_LAYER_CUT);
  ("Trace_classification.WOTS_LAYER_CUT_EQ", WOTS_LAYER_CUT_EQ);
  ("Trace_classification.FORS_FOREST_CUT", FORS_FOREST_CUT);
  ("Trace_classification.HYPERTREE_3LAYER_CUT", HYPERTREE_3LAYER_CUT);
  ("Trace_classification.TWEAKED_MERKLE_VS_HONEST_TREE", TWEAKED_MERKLE_VS_HONEST_TREE);
  ("Trace_classification.WOTS_LAYER_CUT_GENERAL", WOTS_LAYER_CUT_GENERAL);
  ("Trace_classification.WOTS_CUT_TO_SINGLE_STEP", WOTS_CUT_TO_SINGLE_STEP);
  ("Trace_classification.BLINCS0X63_FORGERY_FORCES_BLAKE3_BREAK_OR_ITSR",
   BLINCS0X63_FORGERY_FORCES_BLAKE3_BREAK_OR_ITSR);

  (* Standard_model.ml — Theorem 1, Prop 1, SUF-CMA, BUFF, FORS Bernoulli *)
  ("Standard_model.GAME_HOP_7", GAME_HOP_7);
  ("Standard_model.THEOREM1_EUF_CMA", THEOREM1_EUF_CMA);
  ("Standard_model.PROP1_1_HYBRID_TELESCOPE", PROP1_1_HYBRID_TELESCOPE);
  ("Standard_model.PROP1_3_ITSR_DECOMPOSITION", PROP1_3_ITSR_DECOMPOSITION);
  ("Standard_model.SUF_CMA_DIFF_PARTITION", SUF_CMA_DIFF_PARTITION);
  ("Standard_model.SUF_CMA_ADVANTAGE_BOUND", SUF_CMA_ADVANTAGE_BOUND);
  ("Standard_model.BUFF_MBS_CUT", BUFF_MBS_CUT);
  ("Standard_model.BUFF_DEO_CUT", BUFF_DEO_CUT);
  ("Standard_model.FORS_BERNOULLI_NAT", FORS_BERNOULLI_NAT);
  ("Standard_model.FORS_0X63_LOAD_BOUNDS", FORS_0X63_LOAD_BOUNDS);

  (* Security_bounds.ml — Exact-Rational Concrete Security Ledgers *)
  ("Security_bounds.C128_EXACT", C128_EXACT);
  ("Security_bounds.CMAX_1MIB_EXACT", CMAX_1MIB_EXACT);
  ("Security_bounds.SC_UB_VALID", SC_UB_VALID);
  ("Security_bounds.THM2_CLASSICAL_MONO_A1", THM2_CLASSICAL_MONO_A1);
  ("Security_bounds.THEOREM2_QC64_1MIB", THEOREM2_QC64_1MIB);
  ("Security_bounds.THEOREM2_QC126_1MIB", THEOREM2_QC126_1MIB);
  ("Security_bounds.COROLLARY4_U40_QC64_1MIB", COROLLARY4_U40_QC64_1MIB);
  ("Security_bounds.THEOREM5_U1_Q40_1MIB", THEOREM5_U1_Q40_1MIB);
  ("Security_bounds.THEOREM5_U1_Q60_64B", THEOREM5_U1_Q60_64B);
  ("Security_bounds.THEOREM5_U40_Q40_64B", THEOREM5_U40_Q40_64B);
  ("Security_bounds.EO_LEDGER_QC0", EO_LEDGER_QC0);
  ("Security_bounds.EO_LEDGER_QC40", EO_LEDGER_QC40);
  ("Security_bounds.THEOREM_C1_U40_Q40_64B", THEOREM_C1_U40_Q40_64B);
  ("Security_bounds.THEOREM_D3_AIQROM_S40", THEOREM_D3_AIQROM_S40);
  ("Security_bounds.THEOREM_D3_AIQROM_S60", THEOREM_D3_AIQROM_S60);
  ("Security_bounds.COROLLARY4_U1E15_QC64_1MIB", COROLLARY4_U1E15_QC64_1MIB);
  ("Security_bounds.COROLLARY4_U1E15_QC120_1MIB", COROLLARY4_U1E15_QC120_1MIB);
  ("Security_bounds.THEOREM5_U1E15_Q40_64B", THEOREM5_U1E15_Q40_64B);
  ("Security_bounds.THEOREM5_U1E15_Q60_64B", THEOREM5_U1E15_Q60_64B);
  ("Security_bounds.THEOREM_C1_U1E15_Q40_64B", THEOREM_C1_U1E15_Q40_64B);

  (* Fors_occupancy.ml — Poisson & Exact Binomial FORS Occupancy *)
  ("Fors_occupancy.FORS_EXACT_PR_LE_BERN_PR", FORS_EXACT_PR_LE_BERN_PR);
  ("Fors_occupancy.CEIL_POW2_GE", CEIL_POW2_GE);
  ("Fors_occupancy.FORS_A1_1E9_LE_A1_UB", FORS_A1_1E9_LE_A1_UB);
  ("Fors_occupancy.FORS_A1_2E9_LT_INV2P135", FORS_A1_2E9_LT_INV2P135);
  ("Fors_occupancy.FORS_A1_1E10_LT_INV2P116", FORS_A1_1E10_LT_INV2P116);
  ("Fors_occupancy.THEOREM2_QC64_1MIB_CLOSED", THEOREM2_QC64_1MIB_CLOSED);
  ("Fors_occupancy.FORS_AU40_1E9_LE_AU40_UB", FORS_AU40_1E9_LE_AU40_UB);
  ("Fors_occupancy.FORS_A1E15_1E9_LE_A1E15_UB", FORS_A1E15_1E9_LE_A1E15_UB);
  ("Fors_occupancy.NAT_CHOOSE_MUL_FACT_LE_POW", NAT_CHOOSE_MUL_FACT_LE_POW);
  ("Fors_occupancy.SUB_ONE_MUL_ADD_ONE_POW_LE", SUB_ONE_MUL_ADD_ONE_POW_LE);
  ("Fors_occupancy.BINOM_PARTIAL_SUM_EQ_POW", BINOM_PARTIAL_SUM_EQ_POW);
  ("Fors_occupancy.BINOM_PARTIAL_SUM_LE_POW", BINOM_PARTIAL_SUM_LE_POW);
  ("Fors_occupancy.EXACT_BINOM_LE_SERIES_UB", EXACT_BINOM_LE_SERIES_UB);
  ("Fors_occupancy.FORS_BINOM_A1_1E9_LE_A1_UB", FORS_BINOM_A1_1E9_LE_A1_UB);
  ("Fors_occupancy.THEOREM2_QC64_1MIB_BINOM_CLOSED", THEOREM2_QC64_1MIB_BINOM_CLOSED);
];;

let () =
  (* 1. Strict axiom audit (order-independent): ONLY HOL Light's 3 standard axioms allowed. *)
  let axs = axioms () in
  let expected = [INFINITY_AX; SELECT_AX; ETA_AX] in
  let same_set =
    List.length axs = List.length expected &&
    List.for_all (fun a -> List.exists (equals_thm a) expected) axs &&
    List.for_all (fun e -> List.exists (equals_thm e) axs) expected
  in
  if not same_set then begin
    Printf.eprintf "FAIL: unexpected axioms! Found %d axiom(s).\n%!" (List.length axs);
    List.iter (fun a -> Printf.eprintf "  %s\n%!" (string_of_thm a)) axs;
    exit 1
  end;

  (* 2. Verify zero undischarged hypotheses on every audited theorem. *)
  List.iter (fun (name, th) ->
    if hyp th <> [] then begin
      Printf.eprintf "FAIL: %s has undischarged hypotheses!\n%!" name;
      exit 1
    end
  ) audited_theorems;

  Printf.printf "\n=========================================================================\n";
  Printf.printf "BLINCS-128 (PID = 0x63) HOL LIGHT KERNEL AUDIT: PASS\n";
  Printf.printf "=========================================================================\n";
  Printf.printf "Standard axioms (%d/3): INFINITY_AX, SELECT_AX, ETA_AX (0 custom axioms)\n"
    (List.length axs);
  Printf.printf "Audited theorems verified with hyp = []: %d\n"
    (List.length audited_theorems);
  List.iteri (fun i (name, _) ->
    Printf.printf "  [%2d] %s\n" (i + 1) name
  ) audited_theorems;
  Printf.printf "=========================================================================\n%!"
;;
