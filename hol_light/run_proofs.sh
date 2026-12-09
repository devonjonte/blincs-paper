#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v hol.sh >/dev/null 2>&1 || [ -z "${CAML_LD_LIBRARY_PATH:-}" ]; then
  if command -v opam >/dev/null 2>&1; then
    eval "$(opam env)"
  fi
fi

if ! command -v hol.sh >/dev/null 2>&1; then
  echo 'ERROR: hol.sh not found in PATH. Run: eval "$(opam env)" after opam install hol_light hol_light_module.' >&2
  exit 1
fi

echo "==> 1. Static check: zero mk_thm / new_axiom / cheat / Obj.magic in proof files"
if grep -En '\b(mk_thm|new_axiom|cheat|Obj\.magic)\b' params.ml wots_c.ml trace_classification.ml standard_model.ml security_bounds.ml fors_occupancy.ml audit.ml; then
  echo "FAIL: forbidden escape hatch found in proof source!" >&2
  exit 1
fi
echo "OK: 0 forbidden kernel escape hatches."

echo "==> 2. Compiling all 7 HOL Light modules against hol_lib"
for mod in params wots_c trace_classification standard_model security_bounds fors_occupancy audit; do
  hol.sh compile "${mod}.ml" -I .
done

echo "==> 3. Linking & running from-scratch LCF kernel verification"
hol.sh link params.cmx wots_c.cmx trace_classification.cmx standard_model.cmx security_bounds.cmx fors_occupancy.cmx audit.cmx -o blincs_hol_audit
./blincs_hol_audit | sed -n '/^=========================================================================/,$p'

echo "==> 4. Cleaning transient build artifacts"
rm -f ./*.cmi ./*.cmx ./*.o ./blincs_hol_audit
