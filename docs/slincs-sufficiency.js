(function () {
  "use strict";

  // Physical 2D Planar Area x Time metric (Wiener 2004 / Bernstein 2009): rho=2^-8 cores/entry, beta=1, c_sort=4
  const DATA = {
    blake3: {
      full: 7, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 6, 7],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "naive", name: "SLH-DSA-128s BLAKE3 (FIPS 205 SHAKE-style PK||ADRS||SK puts 32 B ADRS in m[8..11], R0_Diag): N=1 O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
        { r: 2, y: 32,  t: 32,  ram: "<1 MiB",  status: "naive", name: "SLH-DSA-128s BLAKE3: N=2/7 live 33.91σ + 149/186b beam + 2^32 key recovery (two-block SHA2-style PK||0; ADRS^c||SK avoids m[8..11] in PRF but still exposes 64 B m[9] at 41.73σ in 9-block T_len)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
        { r: 3, y: 128, t: 128, ram: "N/A",     status: "naive-stop", name: "SLH-DSA-128s BLAKE3 reaches 2^128 single-user 2D A×T at N=3/7 (128b PK.seed lowers U=10^15 multi-user precomp to 2^78.2)", href: "slincs-blake3-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "broken", name: "BLINCS (64 B Pack + hidden-state floor + Double): 1.0r 64 B bijection (43 us) & 1.5r blind key recovery (0.31 ms)", href: "slincs-blake3-attack.html" },
        { r: 2, y: 128, t: 128, ram: "N/A",     status: "stopped", name: "Safe from 2/7: 64-byte Pack (31/56 sound active G for 1-child, 19/56 for 2-child; 3.6–4.6σ noise at 1.5r), two-pass Double (2.7–4.3σ noise at 1.5r/pass), 21-bit parameter-set binding and PK.root binding; 3r multi-block CR does not transfer to fixed-IV single-block calls", href: "slincs-blake3-stop.html" }
      ],
      cr: [
        { r: 1, y: 0,   t: 0,   ram: "<1 MiB",  status: "cr", name: "1-round BLAKE3 collision (closed-form O(1))", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
        { r: 2, y: 40,  t: 40,  ram: "Unpub.",  status: "cr", name: "2-round BLAKE3 collision: practical (<= 3r cost implied by Goldzweig's exhibited 3r collision)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/POSTMORTEM_BLAKE3_R3.md" },
        { r: 3, y: 40,  t: 40,  ram: "Unpub.",  status: "cr", name: "3-round BLAKE3 real-IV full collision exhibited (Omer Goldzweig / @omergoldz, Dec 17, 2026: 129 B / 3-block pair, kernel-verified in Lean 4 Spec.lean)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/POSTMORTEM_BLAKE3_R3.md" },
        { r: 4, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "4-round BLAKE3 collision unbroken (concrete-pair SAT UNSAT in 0.87s rules out full-state re-collision on {2,3,11,13}; r0_free signed-modular adp^xor >=12b free-CV / 15b same-len)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/BLAKE3_R4_WEAKNESS_AUDIT.md" }
      ]
    },
    blake2b: {
      full: 12, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 8, 12],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "naive", name: "SLH-DSA-128s BLAKE2b (ADRS / late child in m[8..15], R0_Diag): N=1 O(1)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 2, y: 16,  t: 16,  ram: "<1 MiB",  status: "naive", name: "SLH-DSA-128s BLAKE2b: N=2.0/12 live 857.1σ DL bias on m[15] flip (64-core verified)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 3, y: 36,  t: 36,  ram: "<1 MiB",  status: "naive", name: "SLH-DSA-128s BLAKE2b: N=3.0/12 live unknown-key 512-bit MAC break (8/8 keys, 38.95σ combined; 2.5r folded 124.8σ)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 4, y: 128, t: 128, ram: "N/A",     status: "naive-stop", name: "SLH-DSA-128s BLAKE2b reaches 2^128 single-user 2D A×T at N=4/12", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "broken", name: "SLINCS BLAKE2b (64-byte folded output, 512-bit hidden state, early Pack + Double): 1-round direct bijection", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 2, y: 24,  t: 24,  ram: "<1 MiB",  status: "broken", name: "SLINCS BLAKE2b: 1.5r 26.5σ residual bias; 2.0r clears to 3.3σ random noise", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 3, y: 128, t: 128, ram: "N/A",     status: "stopped", name: "Safe from 3/12 (2.0r already pure 3.3σ noise under Pack in R0_Col; 512 b hidden satisfies L_out <= W-2N with g=4/3/3 across N=128/144/160)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      cr: [
        { r: 1, y: 0,   t: 0,   ram: "<1 MiB",  status: "cr", name: "1.5-round BLAKE2b universal full 1024-bit state collision (O(1), Lean 4 verified)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 3, y: 56,  t: 56,  ram: "<1 MiB",  status: "cr", name: "2.5–3r BLAKE2b reduced-round collision / 393/512 near-collision frontier (64-bit sparse-diffusion lag vs BLAKE3)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 4, y: 112, t: 112, ram: "<1 MiB",  status: "cr", name: "4-round BLAKE2b reduced-round collision / semi-free-start literature frontier", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 5, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "5-round BLAKE2b real-IV collision unbroken", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" }
      ]
    },
    sha512_256: {
      full: 80, unit: "steps", xTicks: [1, 12, 15, 22, 32, 40, 60, 80],
      naive: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",  status: "naive", name: "FIPS 205 SLH-DSA-SHA2-512 style (late child in W[15] + pre-key ADRS^c): S1..16 O(1)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 16, y: 0,     t: 0,     ram: "O(1)",  status: "naive", name: "SLH-DSA SHA-512/256: S1..16 O(1); live 64-core W[15] DL hits 1024σ through 20/80 steps!", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "naive", name: "SLH-DSA SHA-512/256: S20 late-W[15] 2D parallel vOW (2^81.5 2D A×T; 1024σ DL live)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 21, y: 101.5, t: 80,    ram: "2D vOW", status: "naive", name: "SLH-DSA SHA-512/256: S21 2D parallel vOW (2^101.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 22, y: 121.5, t: 96,    ram: "2D vOW", status: "naive", name: "SLH-DSA SHA-512/256: S22 2D parallel vOW (b=192, 2^121.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 23, y: 128,   t: 128,   ram: "N/A",    status: "naive-stop", name: "SLH-DSA SHA-512/256 reaches 2^128 2D A×T at 23/80 (b=224 -> 2^141.5)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",  status: "broken", name: "SLINCS SHA-512/256 (Keyed-IV + Pack in W[1..8], 256–368-bit hidden state): steps 1–8 early-word bridge", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 8,  y: 0,     t: 0,     ram: "O(1)",  status: "broken", name: "SLINCS SHA-512/256: fixed padding in W[9..15] forces message bits into Steps 1–8", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 12, y: 64,    t: 64,    ram: "O(1)",  status: "broken", name: "SLINCS SHA-512/256: Step 12 clears differential-linear bias to 3.2σ noise (8 steps earlier than late W[15])", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 13, y: 81.5,  t: 64,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-512/256: S13 2D parallel vOW (2^81.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 14, y: 101.5, t: 80,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-512/256: S14 2D parallel vOW (2^101.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 15, y: 121.5, t: 96,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-512/256: S15 2D parallel vOW (b=192, 2^121.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 16, y: 128,   t: 128,   ram: "N/A",    status: "stopped", name: "Safe from 16/80 under 2D A×T (b=224 -> 2^141.5; +7 steps ahead of SLH-DSA)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      cr: [
        { r: 21, y: 0,     t: 0,     ram: "<1 MiB", status: "cr", name: "21-step SHA-512 full ordinary collision (Lean 4 verified; 22s 502/512 near-col)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 31, y: 64,    t: 64,    ram: "<1 MiB", status: "cr", name: "31-step SHA-512 reduced-round collision frontier", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 39, y: 108,   t: 108,   ram: "1 MiB",  status: "cr", name: "39-step SHA-512 theoretical collision frontier (< 2^128)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 40, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "40-step SHA-512 collision unbroken (drat-trim L=9 b=44..63 & L=10 b=42..63 UNSAT; 0/128 sigma_1 NAF 1->1)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" }
      ]
    },
    chacha: {
      full: 20, unit: "rounds", xTicks: [1, 2, 3, 4, 6, 7, 10, 15, 20],
      naive: [
        { r: 1, y: 0,    t: 0,    ram: "O(1)",   status: "naive", name: "SLH-DSA-128s ChaCha (standard 64 B unfolded RFC 8439 block, 0 hidden state bits): N=1..3 O(1)", href: "slincs-chacha-attacks.html" },
        { r: 3, y: 0,    t: 0,    ram: "O(1)",   status: "naive", name: "SLH-DSA-128s ChaCha: N=3 O(1) key recovery", href: "slincs-chacha-attacks.html" },
        { r: 4, y: 16,   t: 16,   ram: "<1 MiB", status: "naive", name: "SLH-DSA-128s ChaCha: N=4 differential-linear (~2^16 2D A×T)", href: "slincs-chacha-attacks.html" },
        { r: 5, y: 48,   t: 48,   ram: "<1 MiB", status: "naive", name: "SLH-DSA-128s ChaCha: N=5 live blind all-8-word key recovery (5.57 s)", href: "https://github.com/devonjonte/bench-hashes/issues/7" },
        { r: 6, y: 77.4, t: 77.4, ram: "<1 MiB", status: "naive", name: "SLH-DSA-128s ChaCha: N=6 midpoint-PNB key recovery (2^77.4 2D A×T)", href: "slincs-chacha-attacks.html" },
        { r: 7, y: 128,  t: 128,  ram: "N/A",    status: "naive-stop", name: "SLH-DSA-128s ChaCha reaches 2^128 2D A×T at N=7/20", href: "slincs-chacha-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,    t: 0,    ram: "O(1)",  status: "broken", name: "SLINCS Fold32-ChaCha (256 b hidden): 1 single round O(1) column inversion", href: "slincs-chacha-attacks.html" },
        { r: 3, y: 32.9, t: 26.9, ram: "4 MiB", status: "broken", name: "SLINCS Fold32-ChaCha: 2–3/20 live blind carry-peeling (4.7 s, 2^32.9 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/wave16_chacha3_full256_exact_v3.cpp" },
        { r: 4, y: 128,  t: 128,  ram: "N/A",   status: "stopped", name: "Safe from 4/20 single rounds (Diagonal-Fold Barrier W_min=4)", href: "slincs-chacha-stop.html" }
      ],
      cr: [
        { r: 2, y: 0,   t: 0,   ram: "<1 MiB",  status: "cr", name: "2-round ChaCha collision (O(1))", href: "slincs-chacha-stop.html" },
        { r: 4, y: 32,  t: 32,  ram: "<1 MiB",  status: "cr", name: "4-round ChaCha rebound collision (~2^32 2D A×T)", href: "slincs-chacha-stop.html" },
        { r: 6, y: 104, t: 104, ram: "<1 MiB",  status: "cr", name: "6-round ChaCha rebound collision (~2^104 2D A×T)", href: "slincs-chacha-stop.html" },
        { r: 7, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "7-round ChaCha collision safe", href: "slincs-chacha-stop.html" }
      ]
    },
    sha3: {
      full: 24, unit: "rounds", xTicks: [1, 4, 5, 6, 7, 8, 12, 18, 24],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHAKE-128s (SHA-3): N=1..4 O(1)", href: "#slhdsa-method" },
        { r: 5, y: 17,  t: 17,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-SHAKE-128s (even HEDGED!): live N=5/24 all-256-bit zero cube (2^17, 4/4 keys via alpha=26 in 32 B ADRS)", href: "#slhdsa-method" },
        { r: 6, y: 36,  t: 36,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-SHAKE-128s (det. PRF_msg, n=16: 13 attacker M lanes L4..L16 = 512 ker(theta) bits beside SK.prf): live N=6/24 (17.15 s)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
        { r: 7, y: 68,  t: 68,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-SHAKE-128s (det. PRF_msg): proved N=7/24 (2^68 2D A×T — inverts CR 7/24!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
        { r: 8, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "FIPS 205 SLH-DSA-SHAKE-128s reaches 2^128 2D A×T at N=8/24 (hedged: N=6/24)", href: "#slhdsa-method" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS SHA3-256: N=1 exact GF(2) linear D_msg (0.12 ms)", href: "slincs-sha3-attacks.html#k1" },
        { r: 2, y: 13,  t: 13,  ram: "<1 MiB", status: "broken", name: "SLINCS SHA3-256: N=2 2-D cube bootstrap (0.02 s)", href: "slincs-sha3-attacks.html#k2-4" },
        { r: 3, y: 18,  t: 18,  ram: "<1 MiB", status: "broken", name: "SLINCS SHA3-256: N=3 5-D cube bootstrap (0.02 s)", href: "slincs-sha3-attacks.html#k2-4" },
        { r: 4, y: 36,  t: 29,  ram: "16 MiB", status: "broken", name: "SLINCS SHA3-256: N=4 12-D cube bootstrap (2^36.0 2D A×T)", href: "slincs-sha3-attacks.html#k2-4" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 5/24 under duplicated 58-bit Row-0 tweak in (0,0)+(1,0) (exact cube dimension alpha=8, drat-trim verified)", href: "https://github.com/devonjonte/bench-hashes/tree/89c4e481927df0804e0f74011540eee26fab5a04/frontier-cryptanalysis-2026-12-13/wave70-tock5-lean4-magic-lane31-c8sq-and-keccak-dup-tweak-w2-drat" }
      ],
      cr: [
        { r: 4, y: 12,     t: 12,     ram: "<1 MiB",  status: "cr", name: "4-round SHA3-256 collision (practical)", href: "https://www.yukon.org/hashsmash" },
        { r: 5, y: 46,     t: 46,     ram: "<1 MiB",  status: "cr", name: "5-round SHA3-256 collision (QSLG EUROCRYPT 2017)", href: "https://www.yukon.org/hashsmash" },
        { r: 6, y: 111.87, t: 111.87, ram: "1 MiB",   status: "cr", name: "6-round SHA3-256 collision (6-round SHA3-256 collision (2^111.87 2D A×T); drat-trim & Lean 4 verified)", href: "https://github.com/devonjonte/bench-hashes/tree/b7d976703c206566161ad89f29ae6e0624c11fa9/frontier-cryptanalysis-2026-12-13/wave59-triple-drat-sha3r6-hw2-blincs2r-xlp-sha256r40-w36" },
        { r: 7, y: 128,    t: 128,    ram: "Unbroken",status: "cr-wall", name: "7-round SHA3-256 collision safe (blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
      ]
    },
    ascon: {
      full: 12, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 6, 8, 12],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SLH-DSA-128s Ascon (FIPS 205 128-bit SK.seed): N=1..2 O(1)", href: "slincs-ascon-attacks.html" },
        { r: 3, y: 14,  t: 14,  ram: "<1 MiB", status: "naive", name: "SLH-DSA-128s Ascon: N=3 live cube recovery (0.08 s)", href: "slincs-ascon-attacks.html" },
        { r: 4, y: 22,  t: 22,  ram: "<1 MiB", status: "naive", name: "SLH-DSA-128s Ascon: N=4 live cube recovery (4.6 s)", href: "slincs-ascon-attacks.html" },
        { r: 5, y: 109, t: 109, ram: "<1 MiB", status: "naive", name: "SLH-DSA-128s Ascon: N=5 sparse cube (2^109 2D A×T — inverts CR 5/12!)", href: "slincs-ascon-attacks.html" },
        { r: 6, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SLH-DSA-128s Ascon reaches 2^128 2D A×T at N=6/12", href: "slincs-ascon-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS Ascon-Hash256 (256-bit key, 256 b cap): N=1 direct inversion", href: "slincs-ascon-attacks.html" },
        { r: 2, y: 103, t: 103, ram: "O(1)", status: "broken", name: "SLINCS Ascon-Hash256: N=2 256-bit D_msg preimage (~2^103 2D A×T)", href: "slincs-ascon-attacks.html" },
        { r: 3, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 3/12 (256-bit sk_seed locality wall)", href: "slincs-ascon-stop.html" }
      ],
      cr: [
        { r: 2, y: 12,  t: 12,  ram: "<1 MiB",  status: "cr", name: "2-round Ascon-Hash collision", href: "slincs-ascon-stop.html" },
        { r: 3, y: 52,  t: 52,  ram: "<1 MiB",  status: "cr", name: "3-round Ascon-Hash collision (~2^52 2D A×T)", href: "slincs-ascon-stop.html" },
        { r: 4, y: 103, t: 103, ram: "<1 MiB",  status: "cr", name: "4-round Ascon-Hash collision (~2^103 2D A×T)", href: "slincs-ascon-stop.html" },
        { r: 5, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "5-round Ascon-Hash collision safe", href: "slincs-ascon-stop.html" }
      ]
    },
    aes256: {
      full: 14, unit: "rounds", xTicks: [1, 3, 4, 6, 7, 10, 14],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MMO-AES-256 (Haraka-style single-perm MMO, 0 hidden bits): N=1..3 O(1)", href: "slincs-aes256-attacks.html" },
        { r: 4, y: 13,  t: 13,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MMO-AES-256: 4r Square + MDS DDT (live 233 ms)", href: "slincs-aes256-attacks.html" },
        { r: 5, y: 42,  t: 42,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MMO-AES-256: 5r Square (2^42 2D A×T)", href: "slincs-aes256-attacks.html" },
        { r: 6, y: 120, t: 120, ram: "<1 KiB", status: "naive", name: "SLH-DSA-128s MMO-AES-256: 6r ShiftRows^2 MITM (2^120 2D A×T, <1 KiB RAM)", href: "slincs-aes256-attacks.html" },
        { r: 7, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SLH-DSA-128s MMO-AES-256 reaches 2^128 2D A×T at N=7/14 (ties CR 7/14)", href: "slincs-aes256-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS 4-Diag Sum-of-PRPs-AES-256 (128 b hidden): N=1 O(1)", href: "#summary-table" },
        { r: 2, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS Sum-of-PRPs-AES-256: N=2 255-XOR integral leaf forgery (2^8 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 3, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS Sum-of-PRPs-AES-256: N=3 255-XOR universal leaf forgery (2^8 2D A×T, 1000/1000 live)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 4, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from N=4/14 (270.6B AES-NI 5-for-5 verification; stateless SLINCS blocks 4r 2^32 integral)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
      ],
      cr: [
        { r: 4, y: 8,   t: 8,   ram: "<1 MiB",  status: "cr", name: "4-round MMO-AES-256 Rebound collision (practical)", href: "slincs-aes256-stop.html" },
        { r: 5, y: 32,  t: 32,  ram: "<1 MiB",  status: "cr", name: "5-round MMO-AES-256 Rebound collision (2^32 2D A×T)", href: "slincs-aes256-stop.html" },
        { r: 6, y: 63.5, t: 56, ram: "32 MiB",  status: "cr", name: "6-round MMO-AES-256 Rebound collision (Gilbert-Peyrin: 2^63.5 2D A×T)", href: "slincs-aes256-stop.html" },
        { r: 7, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "7-round real-IV MMO-AES-256 collision safe", href: "slincs-aes256-stop.html" }
      ]
    },
    aes: {
      full: 10, unit: "rounds", xTicks: [1, 3, 4, 6, 7, 8, 10],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MMO-AES-128 (single-perm MMO, 0 hidden bits): N=1..3 O(1)", href: "slincs-aes-attacks.html" },
        { r: 4, y: 12,  t: 12,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MMO-AES-128: 4r Square (live 67 ms)", href: "slincs-aes-attacks.html" },
        { r: 5, y: 40,  t: 40,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MMO-AES-128: 5r Square (2^40 2D A×T)", href: "slincs-aes-attacks.html" },
        { r: 6, y: 120, t: 120, ram: "<1 KiB", status: "naive", name: "SLH-DSA-128s MMO-AES-128: 6r ShiftRows^2 MITM (2^120 2D A×T, <1 KiB RAM)", href: "slincs-aes-attacks.html" },
        { r: 7, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SLH-DSA-128s MMO-AES-128 reaches 2^128 2D A×T at N=7/10 (ties CR 7/10)", href: "slincs-aes-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS DualKey-XOR-AES-128 (128 b hidden, 256 b key): N=1 O(1)", href: "#summary-table" },
        { r: 2, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS DualKey-XOR-AES-128: N=2 255-XOR forgery (2^8 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 3, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS DualKey-XOR-AES-128: N=3 255-XOR universal leaf forgery (2^8 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 4, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 4/10 (stateless SLINCS blocks 4r 2^32 integral)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
      ],
      cr: [
        { r: 4, y: 8,   t: 8,   ram: "<1 MiB",  status: "cr", name: "4-round MMO-AES-128 Rebound collision (practical)", href: "slincs-aes-stop.html" },
        { r: 5, y: 32,  t: 32,  ram: "<1 MiB",  status: "cr", name: "5-round MMO-AES-128 Rebound collision (2^32 2D A×T)", href: "slincs-aes-stop.html" },
        { r: 6, y: 63.5, t: 56, ram: "32 MiB",  status: "cr", name: "6-round MMO-AES-128 Rebound collision (2^63.5 2D A×T)", href: "slincs-aes-stop.html" },
        { r: 7, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "7-round real-IV MMO-AES-128 collision safe", href: "slincs-aes-stop.html" }
      ]
    },
    turboshake: {
      full: 12, unit: "rounds", xTicks: [1, 4, 5, 6, 8, 12],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-TurboSHAKE128: N=1..4 O(1)", href: "#slhdsa-method" },
        { r: 5, y: 17,  t: 17,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-TurboSHAKE128 (even HEDGED!): live N=5/12 all-256-bit zero cube (2^17, 4/4 keys via alpha=26 in 32 B ADRS)", href: "#slhdsa-method" },
        { r: 6, y: 36,  t: 36,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-TurboSHAKE128 (det. PRF_msg: 512 ker(theta) bits in L4..L16): live N=6/12 (22.7 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r6_live.cpp" },
        { r: 7, y: 68,  t: 68,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-TurboSHAKE128 (det. PRF_msg): proved N=7/12 (2^68 2D A×T — inverts CR 6/12!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r6_live.cpp" },
        { r: 8, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "FIPS 205 SLH-DSA-TurboSHAKE128 reaches 2^128 2D A×T at N=8/12 (hedged: N=6/12)", href: "#slhdsa-method" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS TurboSHAKE128: N=1 GF(2) linear D_msg", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 2, y: 13,  t: 13,  ram: "<1 MiB", status: "broken", name: "SLINCS TurboSHAKE128: N=2 2-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 3, y: 18,  t: 18,  ram: "<1 MiB", status: "broken", name: "SLINCS TurboSHAKE128: N=3 5-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 4, y: 36,  t: 29,  ram: "16 MiB", status: "broken", name: "SLINCS TurboSHAKE128: N=4/12 live sk_seed recovery (2^36.0 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 5/12 under duplicated 58-bit Row-0 tweak in (0,0)+(1,0) (exact cube dimension alpha=8, drat-trim verified)", href: "https://github.com/devonjonte/bench-hashes/tree/89c4e481927df0804e0f74011540eee26fab5a04/frontier-cryptanalysis-2026-12-13/wave70-tock5-lean4-magic-lane31-c8sq-and-keccak-dup-tweak-w2-drat" }
      ],
      cr: [
        { r: 3, y: 1,     t: 1,     ram: "<1 MiB",  status: "cr", name: "Live 3r TurboSHAKE128 collision (0.0002 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/solve_turbo_r3_r4_live.py" },
        { r: 4, y: 17.01, t: 17.01, ram: "<1 MiB",  status: "cr", name: "Live 4r TurboSHAKE128 320-bit collision (0.009 s, 2^17.01 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_turbo_r4_live.cpp" },
        { r: 5, y: 46,    t: 46,    ram: "<1 MiB",  status: "cr", name: "5-round Keccak[1344,256] collision benchmark (2^46 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
        { r: 6, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "6-round TurboSHAKE128 collision safe", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
      ]
    },
    minishake: {
      full: 12, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 6, 7, 12],
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-MiniSHAKE128 (32 B ADRS = 8 lanes > 5 cols -> 15 ker(theta) pairs in variable bits): N=1..4", href: "#slhdsa-method" },
        { r: 5, y: 17,  t: 17,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-MiniSHAKE128: live N=5/12 all-256-bit zero cube (2^17, 4/4 keys)", href: "#slhdsa-method" },
        { r: 6, y: 32,  t: 32,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-MiniSHAKE128: live N=6/12 conditional cube (43.8 s, 2^32 2D A×T — inverts CR 6/12!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
        { r: 7, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "FIPS 205 SLH-DSA-MiniSHAKE128 reaches 2^128 2D A×T at N=7/12", href: "#slhdsa-method" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS MiniSHAKE128: N=1 direct inversion", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 2, y: 13,  t: 13,  ram: "<1 MiB", status: "broken", name: "SLINCS MiniSHAKE128: N=2 2-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 3, y: 18,  t: 18,  ram: "<1 MiB", status: "broken", name: "SLINCS MiniSHAKE128: N=3 5-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 4, y: 36,  t: 29,  ram: "16 MiB", status: "broken", name: "SLINCS MiniSHAKE128: N=4/12 live sk_seed recovery (2^36.0 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 5/12 under duplicated Row-0 tweak (0,0)+(2,0) & (1,0)+(3,0): Lean 4 7-clique cover bounds cube dimension to <=7 (exact 4), eliminating all 9-D 4-round cubes and blocking 5-round cubes", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      cr: [
        { r: 2, y: 0,     t: 0,     ram: "<1 MiB",  status: "cr", name: "Live 2r MiniSHAKE128 320-bit collision (0.057 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
        { r: 3, y: 5.4,   t: 5.4,   ram: "<1 MiB",  status: "cr", name: "Live 3r MiniSHAKE128 256-bit collision (0.003 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/minishake_r3_exact_sat.py" },
        { r: 4, y: 19.81, t: 19.81, ram: "<1 MiB",  status: "cr", name: "Live 4r MiniSHAKE128 256-bit collision (0.007 s, 2^19.81 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_minishake_r4_live.cpp" },
        { r: 5, y: 34.01, t: 34.01, ram: "128 KiB", status: "cr", name: "Live 5r Keccak[800] 256-bit collision (415 s, scalar 34.01, 128 KiB RAM)", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
        { r: 6, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "6-round Keccak[800] / MiniSHAKE128 collision safe", href: "https://github.com/devonjonte/bench-hashes/issues/6" }
      ]
    },
    sha256: {
      full: 64, unit: "steps", xTicks: [1, 16, 22, 32, 39, 48, 64],
      naive: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",  status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S1..16 O(1) (plus PRF pre-key ADRS^c breaks 10–11s via 7-Lean-theorem Pre-Key Smuggler vs. Keyed-IV 9s)", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 16, y: 0,     t: 0,     ram: "O(1)",  status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S9..16 exact 8-step bridge (O(1))", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 17, y: 10,    t: 10,    ram: "O(1)",  status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S17 bridge [2..9] (13.5 ms live)", href: "slincs-sha256-attacks.html#s17" },
        { r: 18, y: 32,    t: 32,    ram: "O(1)",  status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S18 (2^32 2D A×T)", href: "slincs-sha256-attacks.html#s18" },
        { r: 19, y: 64,    t: 64,    ram: "O(1)",  status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S19 O(1)-RAM check (2^64 2D A×T)", href: "slincs-sha256-attacks.html#s18" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S20 2D parallel vOW (2^81.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 21, y: 101.5, t: 80,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S21 2D parallel vOW (2^101.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 22, y: 121.5, t: 96,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S22 2D parallel vOW (b=192, 2^121.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 23, y: 128,   t: 128,   ram: "N/A",    status: "naive-stop", name: "FIPS 205 SLH-DSA-SHA2-128s reaches 2^128 2D A×T at 23/64 (b=224 -> 2^141.5)", href: "slincs-sha256-stop.html" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",  status: "broken", name: "SLINCS SHA-256: S1..8 unread W[15] flip (O(1))", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 16, y: 0,     t: 0,     ram: "O(1)",  status: "broken", name: "SLINCS SHA-256: S9..16 exact 8-step bridge (O(1))", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 17, y: 10,    t: 10,    ram: "O(1)",  status: "broken", name: "SLINCS SHA-256: S17 bridge [2..9] (13.5 ms live)", href: "slincs-sha256-attacks.html#s17" },
        { r: 18, y: 32,    t: 32,    ram: "O(1)",  status: "broken", name: "SLINCS SHA-256: S18 (2^32 2D A×T)", href: "slincs-sha256-attacks.html#s18" },
        { r: 19, y: 64,    t: 64,    ram: "O(1)",  status: "broken", name: "SLINCS SHA-256: S19 O(1)-RAM check (2^64 2D A×T)", href: "slincs-sha256-attacks.html#s18" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-256 (baseline): S20 2D parallel vOW (2^81.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 21, y: 101.5, t: 80,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-256 (baseline): S21 2D parallel vOW (2^101.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 22, y: 121.5, t: 96,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-256 (baseline): S22 2D parallel vOW (b=192, 2^121.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 23, y: 128,   t: 128,   ram: "N/A",    status: "stopped", name: "Safe from 23/64 under 2D A×T (b=224 -> 2^141.5; raw single-pipe SHA-256 shown as baseline)", href: "slincs-sha256-stop.html" }
      ],
      cr: [
        { r: 24, y: 12,    t: 12,    ram: "<1 MiB",  status: "cr", name: "24-step SHA-256 collision (practical; 23-step O(1) Lean-verified)", href: "https://www.yukon.org/hashsmash" },
        { r: 31, y: 46.51, t: 31.61, ram: "32 GiB",  status: "cr", name: "31-step SHA-256 collision (HashSmash 2D A×T = 2^46.51)", href: "https://www.yukon.org/hashsmash" },
        { r: 37, y: 56.29, t: 56.29, ram: "1 MiB",   status: "cr", name: "37-step SHA-256 collision (HashSmash 2D A×T = 2^56.29)", href: "https://www.yukon.org/hashsmash" },
        { r: 38, y: 61.97, t: 54.80, ram: "1 MiB",   status: "cr", name: "38-step SHA-256 collision (HashSmash 1 MiB 2D A×T = 2^61.97)", href: "https://github.com/devonjonte/bench-hashes/issues/5" },
        { r: 39, y: 82.49, t: 82.49, ram: "1 MiB",   status: "cr", name: "39-step SHA-256 ordinary collision (2^82.49 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/issues/4" },
        { r: 40, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "40-step SHA-256 collision safe (all 27/27 shifts q=14 W<=20 UNSAT; s=6..13 drat-trim W<=20/24; s=12 drat-trim W<=28/36 UNSAT, Waves 56–59)", href: "https://github.com/devonjonte/bench-hashes/tree/b7d976703c206566161ad89f29ae6e0624c11fa9/frontier-cryptanalysis-2026-12-13/wave59-triple-drat-sha3r6-hw2-blincs2r-xlp-sha256r40-w36" }
      ]
    },
    sha1: {
      full: 80, unit: "steps", xTicks: [1, 18, 32, 48, 64, 80],
      naive: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",  status: "naive", name: "SLH-DSA-128s SHA-1 (single-pipe FIPS 205 SHA2 template): H1..17 O(1)", href: "slincs-sha1-attacks.html#h1-17" },
        { r: 17, y: 0,     t: 0,     ram: "O(1)",  status: "naive", name: "SLH-DSA-128s SHA-1: H17 O(1)", href: "slincs-sha1-attacks.html#h1-17" },
        { r: 18, y: 32,    t: 32,    ram: "O(1)",  status: "naive", name: "SLH-DSA-128s SHA-1: H18 (2^32 2D A×T)", href: "slincs-sha1-attacks.html#h18-20" },
        { r: 19, y: 64,    t: 64,    ram: "O(1)",  status: "naive", name: "SLH-DSA-128s SHA-1: H19 (2^64 2D A×T)", href: "slincs-sha1-attacks.html#h18-20" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "naive", name: "SLH-DSA-128s SHA-1: H20 2D parallel vOW (2^81.5 2D A×T)", href: "slincs-sha1-attacks.html#h18-20" },
        { r: 29, y: 117.0, t: 80,    ram: "2^80 ent.", status: "naive", name: "SLH-DSA-128s SHA-1: H21..29 2D mesh-sorted MITM (T=2^80, M=2^80 -> 2^117.0 2D A×T)", href: "slincs-sha1-attacks.html#h21-33" },
        { r: 30, y: 120.0, t: 86,    ram: "2^74 ent.", status: "naive", name: "SLH-DSA-128s SHA-1: H30 2D mesh-sorted MITM (T=2^86, M=2^74 -> 2^120.0 2D A×T)", href: "slincs-sha1-attacks.html#h21-33" },
        { r: 31, y: 125.0, t: 96,    ram: "2^64 ent.", status: "naive", name: "SLH-DSA-128s SHA-1: H31 2D mesh-sorted MITM (T=2^96, M=2^64 -> 2^125.0 2D A×T)", href: "slincs-sha1-attacks.html#h21-33" },
        { r: 32, y: 128,   t: 128,   ram: "N/A",       status: "naive-stop", name: "SLH-DSA-128s SHA-1 reaches 2^128 2D A×T at 32/80 (H32 mesh MITM costs 2^131.0)", href: "slincs-sha1-stop.html" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",  status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=1..15 O(1)", href: "#summary-table" },
        { r: 15, y: 0,     t: 0,     ram: "O(1)",  status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=15 O(1)", href: "#summary-table" },
        { r: 16, y: 101.5, t: 80,    ram: "2D vOW", status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=16 2D parallel vOW (b=160 -> 2^101.5 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
        { r: 17, y: 121.5, t: 96,    ram: "2D vOW", status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=17 2D parallel vOW (b=192 -> 2^121.5 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
        { r: 18, y: 128,   t: 128,   ram: "N/A",    status: "stopped", name: "Safe from 18/80 under 2D A×T (N=18 b=224 -> 2^141.5; +14 steps ahead of SLH-DSA)", href: "#summary-table" }
      ],
      cr: [
        { r: 58, y: 33,   t: 33,   ram: "<1 MiB", status: "cr", name: "58-step SHA-1 collision", href: "slincs-sha1-stop.html" },
        { r: 75, y: 57,   t: 57,   ram: "<1 MiB", status: "cr", name: "75-step SHA-1 collision", href: "slincs-sha1-stop.html" },
        { r: 80, y: 63.1, t: 63.1, ram: "<1 MiB", status: "cr", name: "FULL 80-step SHA-1 collision (SHAttered: 2^63.1 2D A×T)", href: "slincs-sha1-stop.html" }
      ]
    },
    md5: {
      full: 64, unit: "steps", xTicks: [1, 15, 23, 32, 47, 64],
      naive: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MD5 (single-pipe): M1..22 O(1)", href: "slincs-md5-attacks.html#m1-22" },
        { r: 22, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MD5: M22 O(1)", href: "slincs-md5-attacks.html#m1-22" },
        { r: 25, y: 32,  t: 32,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MD5: M23..25 (2^32 2D A×T)", href: "slincs-md5-attacks.html#m23-30" },
        { r: 28, y: 64,  t: 64,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MD5: M26..28 (2^64 2D A×T)", href: "slincs-md5-attacks.html#m23-30" },
        { r: 31, y: 96,  t: 96,  ram: "O(1)",   status: "naive", name: "SLH-DSA-128s MD5: M29..31 (2^96 2D A×T)", href: "slincs-md5-attacks.html#m23-30" },
        { r: 46, y: 108.5, t: 96, ram: "32 GiB", status: "naive", name: "SLH-DSA-128s MD5: M32..46 2D mesh-sorted MITM (2^108.5 2D A×T)", href: "slincs-md5-attacks.html#m44-46" },
        { r: 47, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SLH-DSA-128s MD5 reaches 2^128 2D A×T at N=47/64", href: "slincs-md5-stop.html" }
      ],
      slincs: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD5: N=1..15 O(1)", href: "#summary-table" },
        { r: 15, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD5: N=15 O(1)", href: "#summary-table" },
        { r: 22, y: 108.5, t: 96, ram: "32 GiB", status: "broken", name: "SLINCS Dual-Pipe MD5: N=16..22 2D mesh-sorted MITM (2^108.5 2D A×T)", href: "#summary-table" },
        { r: 23, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 23/64 under 2D A×T", href: "#summary-table" }
      ],
      cr: [
        { r: 48, y: 10, t: 10, ram: "<1 MiB", status: "cr", name: "48-step MD5 collision", href: "slincs-md5-stop.html" },
        { r: 64, y: 18, t: 18, ram: "<1 MiB", status: "cr", name: "FULL 64-step MD5 collision (2^18 2D A×T)", href: "slincs-md5-stop.html" }
      ]
    },
    md4: {
      full: 48, unit: "steps", xTicks: [1, 15, 20, 31, 48],
      naive: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD4 (single-pipe): D1..19 O(1)", href: "slincs-md4-attacks.html" },
        { r: 19, y: 0,   t: 0,   ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD4: D19 O(1)", href: "slincs-md4-attacks.html" },
        { r: 23, y: 32,  t: 32,  ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD4: D20..23 (2^32 2D A×T)", href: "slincs-md4-attacks.html" },
        { r: 27, y: 64,  t: 64,  ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD4: D24..27 (2^64 2D A×T)", href: "slincs-md4-attacks.html" },
        { r: 31, y: 96,  t: 96,  ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD4: D28..31 (2^96 2D A×T)", href: "slincs-md4-attacks.html" },
        { r: 48, y: 102, t: 102, ram: "O(1)", status: "naive", name: "SLH-DSA-128s FULL 48/48 MD4 broken (Leurent: 2^102 2D A×T)", href: "slincs-md4-attacks.html" }
      ],
      slincs: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD4: N=1..15 O(1)", href: "#summary-table" },
        { r: 15, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD4: N=15 O(1)", href: "#summary-table" },
        { r: 19, y: 108.5, t: 96, ram: "32 GiB", status: "broken", name: "SLINCS Dual-Pipe MD4: N=16..19 2D mesh-sorted MITM (2^108.5 2D A×T)", href: "#summary-table" },
        { r: 20, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 20/48 under 2D A×T (avoids single-pipe 48/48 break)", href: "#summary-table" }
      ],
      cr: [
        { r: 32, y: 0, t: 0, ram: "<1 MiB", status: "cr", name: "32-step MD4 collision", href: "slincs-md4-attacks.html" },
        { r: 48, y: 2, t: 2, ram: "<1 MiB", status: "cr", name: "FULL 48-step MD4 collision (~2^2 2D A×T)", href: "slincs-md4-attacks.html" }
      ]
    },
    md2: {
      full: 18, unit: "rounds", xTicks: [1, 2, 4, 6, 8, 9, 12, 16, 18],
      naive: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD2 (single-pipe): R=1 ignores M completely (O(1) key recovery, live 0.007 s)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 4,  y: 24,  t: 24,  ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD2: R=4 live exact 128-bit key recovery via t-carry peel (0.072 s)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 8,  y: 56,  t: 56,  ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD2: R=8 t-carry peel (2^56 O(1)-RAM key recovery)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 12, y: 88,  t: 88,  ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD2: R=12 t-carry peel (2^88 O(1)-RAM key recovery)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 14, y: 104, t: 104, ram: "O(1)", status: "naive", name: "SLH-DSA-128s MD2: R=14 t-carry peel reaches 2^104 O(1)-RAM (matching Muller's <=2^104 ceiling)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 18, y: 104, t: 104, ram: "O(1)", status: "naive", name: "SLH-DSA-128s FULL 18/18 MD2 broken (Muller 2^104 O(1)-RAM preimage; 128-bit PK.seed multi-user 2^78.2)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2 (256-bit key, 512 b hidden): R=1 constant output (O(1) universal forgery, Lean 4 verified)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 2, y: 16,  t: 16,  ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=2 live SM-TCR target collision (0.006 s, 2^16; Floyd PRF 2^8 in 0.2 ms)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 3, y: 32,  t: 32,  ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=3 live SM-TCR target collision (5.54 s, 893.7M evals; Floyd PRF 2^16 in 52 ms)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 5, y: 64,  t: 64,  ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=5 64-bit t-carry keyhole (SM-TCR 2^64 / PRF 2^32, O(1) RAM)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 8, y: 112, t: 112, ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=8 112-bit t-carry keyhole (SM-TCR 2^112 / PRF 2^56, O(1) RAM)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 9, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 9/18 under 2D A×T (16 carry bytes hit 128-bit entropy; avoids single-pipe 18/18 break)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" }
      ],
      cr: [
        { r: 10, y: 0,    t: 0,    ram: "<1 MiB", status: "cr", name: "Reduced-round MD2 collision", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 18, y: 63.3, t: 63.3, ram: "<1 MiB", status: "cr", name: "FULL 18/18 MD2 collision broken (Muller ASIACRYPT 2004: 2^63.3 / Knudsen et al. CRYPTO 2009)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" }
      ]
    }
  };
  const NS = "http://www.w3.org/2000/svg";
  const tip = document.getElementById("tooltip");

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function makeBoom(cx, cy, scale = 1.05) {
    const g = el("g", { transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale})`, class: "pt-click" });
    const outer = [], inner = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const rO = i % 2 === 0 ? 10.5 : 4.8;
      const rI = i % 2 === 0 ? 6.0 : 2.7;
      outer.push(`${(Math.cos(a) * rO).toFixed(1)},${(Math.sin(a) * rO).toFixed(1)}`);
      inner.push(`${(Math.cos(a) * rI).toFixed(1)},${(Math.sin(a) * rI).toFixed(1)}`);
    }
    g.appendChild(el("polygon", { points: outer.join(" "), fill: "#ef4444", stroke: "#991b1b", "stroke-width": 1.0 }));
    g.appendChild(el("polygon", { points: inner.join(" "), fill: "#fde047" }));
    return g;
  }

  function makeCheckBurst(cx, cy, scale = 1.05) {
    const g = el("g", { transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale})`, class: "pt-click" });
    const outer = [], inner = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const rO = i % 2 === 0 ? 10.6 : 7.5;
      const rI = i % 2 === 0 ? 7.4 : 5.4;
      outer.push(`${(Math.cos(a) * rO).toFixed(1)},${(Math.sin(a) * rO).toFixed(1)}`);
      inner.push(`${(Math.cos(a) * rI).toFixed(1)},${(Math.sin(a) * rI).toFixed(1)}`);
    }
    g.appendChild(el("polygon", { points: outer.join(" "), fill: "#22c55e", stroke: "#14532d", "stroke-width": 1.1, "stroke-linejoin": "round" }));
    g.appendChild(el("polygon", { points: inner.join(" "), fill: "#86efac" }));
    g.appendChild(el("path", { d: "M -4.4,0.5 L -1.2,3.8 L 4.8,-3.5", fill: "none", stroke: "#14532d", "stroke-width": 4.1, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    g.appendChild(el("path", { d: "M -4.4,0.5 L -1.2,3.8 L 4.8,-3.5", fill: "none", stroke: "#ffffff", "stroke-width": 2.3, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    return g;
  }

  function showTip(evt, pt, cfg) {
    const pct = ((pt.r / cfg.full) * 100).toFixed(1);
    const fmt = (v) => v >= 128 ? "≥ 128 (target ceiling)" : v.toFixed(v % 1 === 0 ? 0 : 2);
    tip.innerHTML =
      `<strong>${pt.r} / ${cfg.full} ${cfg.unit} (${pct}%)</strong><br>` +
      `log₂(A × T): <strong>${fmt(pt.y)}</strong> · Time: ${fmt(pt.t)} · RAM: ${pt.ram}<br>` +
      `${pt.name}<br><span style="color:#93c5fd">Click to open details</span>`;
    tip.style.display = "block";
    moveTip(evt);
  }
  function moveTip(evt) {
    tip.style.left = Math.min(window.innerWidth - 320, evt.clientX + 14) + "px";
    tip.style.top = Math.max(10, evt.clientY - 12) + "px";
  }
  function hideTip() { tip.style.display = "none"; }

  function renderChart(svgId, key) {
    const svg = document.getElementById(svgId);
    svg.innerHTML = "";
    const cfg = DATA[key];
    const W = 560, H = 350;
    const pad = { l: 54, r: 22, t: 24, b: 48 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b, yMax = 144;
    const xOf = (r) => pad.l + ((r - 0.5) / cfg.full) * pw;
    const yOf = (v) => pad.t + ph * (1 - v / yMax);

    for (const [y0, y1, col, op] of [[0,64,"#ff6565",0.055],[64,96,"#f38d7d",0.055],[96,120,"#efb46e",0.06],[120,144,"#8dd3ac",0.08]]) {
      svg.appendChild(el("rect", { x: pad.l, y: yOf(y1), width: pw, height: yOf(y0) - yOf(y1), fill: col, opacity: op }));
    }

    const slPts = cfg.slincs, crPts = cfg.cr, nvPts = cfg.naive || null;
    const stopR = slPts[slPts.length - 1].r;
    const crBroken = crPts.filter((p) => p.status === "cr");
    const lastCrR = crBroken[crBroken.length - 1].r;
    if (lastCrR >= stopR) {
      const gx1 = xOf(stopR), gx2 = xOf(lastCrR);
      svg.appendChild(el("rect", { x: gx1, y: yOf(128), width: Math.max(8, gx2 - gx1), height: yOf(0) - yOf(128), fill: "#0f766e", opacity: 0.07 }));
      if (key === "sha256") {
        const midX = (gx1 + gx2) / 2 - 2;
        svg.appendChild(el("text", { x: midX, y: yOf(88), "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, "SLINCS safe"));
        svg.appendChild(el("text", { x: midX, y: yOf(88) + 13, "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, "while CR falls"));
        svg.appendChild(el("text", { x: midX, y: yOf(88) + 26, "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, `(+${lastCrR - stopR + 1} steps)`));
      }
    }

    for (const yv of [0, 32, 64, 96, 128]) {
      const yy = yOf(yv);
      svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: yy, y2: yy, stroke: yv === 128 ? "#111827" : "#9ca3af", "stroke-opacity": yv === 128 ? 0.55 : 0.28, "stroke-dasharray": yv === 128 ? "5 4" : "none" }));
      svg.appendChild(el("text", { x: pad.l - 8, y: yy + 4, "text-anchor": "end", class: "chart-tick" }, yv));
    }
    svg.appendChild(el("text", { x: W - pad.r - 4, y: yOf(128) + 14, "text-anchor": "end", class: "chart-ann", fill: "#374151" }, "2¹²⁸ target 2D A×T"));

    for (const rv of cfg.xTicks) {
      const xx = xOf(rv);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: yOf(0), y2: yOf(0) + 5, stroke: "#6b7280" }));
      svg.appendChild(el("text", { x: xx, y: yOf(0) + 19, "text-anchor": "middle", class: "chart-tick" }, rv));
    }
    const xFull = xOf(cfg.full);
    svg.appendChild(el("line", { x1: xFull, x2: xFull, y1: pad.t, y2: yOf(0), stroke: "#6b7280", "stroke-dasharray": "3 4", "stroke-opacity": 0.45 }));
    svg.appendChild(el("line", { x1: pad.l, x2: pad.l, y1: pad.t, y2: yOf(0), stroke: "#4b5563" }));
    svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: yOf(0), y2: yOf(0), stroke: "#4b5563" }));
    svg.appendChild(el("text", { transform: `translate(15 ${pad.t + ph / 2}) rotate(-90)`, "text-anchor": "middle", class: "chart-label" }, "log₂(A × T)  [2D planar silicon, ρ=2⁻⁸]"));
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - 8, "text-anchor": "middle", class: "chart-label" }, `${cfg.unit} attacked → (full = ${cfg.full})`));

    const nvStopR = nvPts && nvPts[nvPts.length - 1].status === "naive-stop" ? nvPts[nvPts.length - 1].r : null;
    const slStopR = slPts[slPts.length - 1].status === "stopped" ? slPts[slPts.length - 1].r : null;
    const crWallPt = crPts.find((p) => p.status === "cr-wall") || null;
    const sameStopCrNv = nvStopR !== null && crWallPt !== null && nvStopR === crWallPt.r;
    const sameStopSlNv = nvStopR !== null && slStopR !== null && nvStopR === slStopR;

    const crPath = crPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) - (sameStopCrNv && p.status === "cr-wall" ? 9 : 0)).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: crPath, fill: "none", stroke: "#dc2626", "stroke-width": 2.2, "stroke-dasharray": "6 4" }));
    if (nvPts) {
      const nvPath = nvPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) + (sameStopCrNv && p.status === "naive-stop" ? 9 : (sameStopSlNv ? 4 : 0))).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
      svg.appendChild(el("path", { d: nvPath, fill: "none", stroke: "#2563eb", "stroke-width": 2.2, "stroke-dasharray": "3 3" }));
    }
    const slPath = slPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) - (sameStopSlNv ? 4 : 0)).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: slPath, fill: "none", stroke: "#047857", "stroke-width": 2.8 }));

    function bindNode(node, p) {
      node.addEventListener("mouseenter", (e) => showTip(e, p, cfg));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => { window.location.href = p.href; });
      svg.appendChild(node);
    }
    for (const p of crPts) {
      const cx = xOf(p.r), cy = yOf(p.y);
      const isFull = p.r === cfg.full && p.y < 128;
      bindNode(isFull ? makeBoom(cx, cy, 1.08) : (p.status === "cr-wall" ? makeCheckBurst(sameStopCrNv ? cx - 9 : cx, cy, 0.94) : el("circle", { cx, cy, r: 5, fill: "#fff", stroke: "#dc2626", "stroke-width": 2.2, class: "pt-click" })), p);
    }
    if (nvPts) {
      for (const p of nvPts) {
        const cx = xOf(p.r) + (sameStopSlNv ? 4 : 0), cy = yOf(p.y);
        const isFull = p.r === cfg.full && p.y < 128;
        bindNode(isFull ? makeBoom(cx, cy, 1.12) : (p.status === "naive-stop" ? makeCheckBurst(sameStopCrNv ? cx + 9 : (sameStopSlNv ? cx + 5 : cx), cy, 0.94) : el("polygon", { points: `${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`, fill: "#2563eb", stroke: "#fff", "stroke-width": 1.2, class: "pt-click" })), p);
      }
      const nvStop = nvPts[nvPts.length - 1];
      if (nvStop.status === "naive-stop") {
        const dx = sameStopCrNv ? 22 : (sameStopSlNv ? 30 : (key === "minishake" || key === "sha3" || key === "turboshake" ? 24 : (key === "ascon" ? 14 : (key === "sha1" ? 18 : (key === "sha512_256" ? 16 : 0)))));
        const ndy = key === "blake2b" ? 28 : 15;
        svg.appendChild(el("text", { x: xOf(nvStop.r) + dx, y: yOf(128) - ndy, "text-anchor": "middle", class: "chart-ann", fill: "#2563eb" }, `SLH-DSA ${nvStop.r}`));
      }
    }
    for (const p of slPts) {
      const cx = xOf(p.r) - (sameStopSlNv ? 4 : 0), cy = yOf(p.y);
      const isFull = p.r === cfg.full && p.y < 128;
      bindNode(isFull ? makeBoom(cx, cy, 1.15) : (p.status === "stopped" ? makeCheckBurst(sameStopSlNv ? cx - 5 : cx, cy, 1.12) : el("circle", { cx, cy, r: 5.5, fill: "#047857", stroke: "#fff", "stroke-width": 1.5, class: "pt-click" })), p);
    }

    const stopPt = slPts[slPts.length - 1];
    if (stopPt.status === "stopped") {
      const sdx = key === "sha1" ? -18 : (sameStopSlNv ? -30 : (key === "blake2b" ? -10 : (key === "sha512_256" ? -14 : 0)));
      svg.appendChild(el("text", { x: xOf(stopPt.r) + sdx, y: yOf(128) - 15, "text-anchor": "middle", class: "chart-ann", fill: "#047857" }, `SLINCS ${stopPt.r}`));
    }
    if (crWallPt) {
      const crX = xOf(crWallPt.r) - (sameStopCrNv ? 16 : (key === "blake2b" ? -10 : 0));
      const crY = yOf(128) - (sameStopCrNv || key === "sha3" || key === "minishake" || key === "turboshake" || key === "ascon" ? 28 : 15);
      svg.appendChild(el("text", { x: crX, y: crY, "text-anchor": "middle", class: "chart-ann", fill: "#dc2626" }, `CR safe ${crWallPt.r}`));
    }
    if (key === "blake3") {
      svg.appendChild(el("text", { x: xOf(3) + 10, y: yOf(40) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=2–3 (Goldzweig)"));
      svg.appendChild(el("text", { x: xOf(2) + 9, y: yOf(32) + 14, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=2 (32)"));
    } else if (key === "blake2b") {
      svg.appendChild(el("text", { x: xOf(4) + 9, y: yOf(112) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=4 (112)"));
      svg.appendChild(el("text", { x: xOf(3) + 9, y: yOf(36) + 4, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=3 (36)"));
    } else if (key === "sha512_256") {
      svg.appendChild(el("text", { x: xOf(39) + 8, y: yOf(108) + 4, class: "chart-ann", fill: "#dc2626" }, "CR s=39 (108)"));
      svg.appendChild(el("text", { x: xOf(22) + 8, y: yOf(121.5) + 14, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA s=22"));
    } else if (key === "sha3") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(111.87) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=6 (111.9)"));
      svg.appendChild(el("text", { x: xOf(7) + 9, y: yOf(68) + 4, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=7 (68)"));
    } else if (key === "chacha") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(104) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=6 (~104)"));
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(77.4) + 4, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=6 (77.4)"));
    } else if (key === "aes256" || key === "aes") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(63.5) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=6 (63.5)"));
      svg.appendChild(el("text", { x: xOf(6) - 9, y: yOf(120) + 4, "text-anchor": "end", class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=6 (120)"));
    } else if (key === "ascon") {
      svg.appendChild(el("text", { x: xOf(4) - 9, y: yOf(103) + 4, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "CR r=4 (103)"));
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(109) + 4, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=5 (109)"));
    } else if (key === "sha256") {
      svg.appendChild(el("text", { x: xOf(39) + 8, y: yOf(82.49) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=39 (82.5)"));
    } else if (key === "sha1") {
      svg.appendChild(el("text", { x: xOf(80) - 14, y: yOf(63.1) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 80/80 CR (63.1)"));
    } else if (key === "md5") {
      svg.appendChild(el("text", { x: xOf(64) - 14, y: yOf(18) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 64/64 CR (18)"));
    } else if (key === "turboshake") {
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(46) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=5 (46)"));
      svg.appendChild(el("text", { x: xOf(7) + 9, y: yOf(68) + 4, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=7 (68)"));
    } else if (key === "minishake") {
      svg.appendChild(el("text", { x: xOf(5) - 10, y: yOf(34.01) - 6, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "CR r=5 (34.0)"));
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(32) + 4, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA r=6 (32)"));
    } else if (key === "md4") {
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(102) - 10, "text-anchor": "end", class: "chart-ann", fill: "#2563eb" }, "SLH-DSA FULL 48/48 (102)"));
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(2) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 48/48 CR (2)"));
    } else if (key === "md2") {
      svg.appendChild(el("text", { x: xOf(18) - 14, y: yOf(104) - 10, "text-anchor": "end", class: "chart-ann", fill: "#2563eb" }, "SLH-DSA FULL 18/18 (104)"));
      svg.appendChild(el("text", { x: xOf(18) - 14, y: yOf(63.3) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 18/18 CR (63.3)"));
    }
  }
  function renderOverview() {
    const svg = document.getElementById("svg-overview");
    if (!svg) return;
    svg.innerHTML = "";
    // Uniform 3 sub-rows per family (CR, SLH-DSA, SLINCS), generous row spacing, high-contrast red/blue/green palette
    const items = [
      { key: "md4",        label: "MD4 (48 s)",            full: 48, cr: 48, naive: 48, hard: 19 },
      { key: "md5",        label: "MD5 (64 s)",            full: 64, cr: 64, naive: 46, hard: 22 },
      { key: "sha1",       label: "SHA-1 (80 s)",          full: 80, cr: 80, naive: 31, hard: 17 },
      { key: "blake3",     label: "BLAKE3 (7 r)",          full: 7,  cr: 3,  naive: 2,  hard: 1  },
      { key: "blake2b",    label: "BLAKE2b (12 r)",        full: 12, cr: 4,  naive: 3,  hard: 2  },
      { key: "sha512_256", label: "SHA-512/256 (80 s)",    full: 80, cr: 39, naive: 22, hard: 15 },
      { key: "md2",        label: "MD2 (18 r, RFC 1319)",  full: 18, cr: 18, naive: 18, hard: 8  },
      { key: "chacha",     label: "ChaCha (20 r)",         full: 20, cr: 6,  naive: 6,  hard: 3  },
      { key: "sha3",       label: "SHA-3 (24 r)",          full: 24, cr: 6,  naive: 7,  hard: 4  },
      { key: "ascon",      label: "Ascon (12 r)",          full: 12, cr: 4,  naive: 5,  hard: 2  },
      { key: "aes256",     label: "AES-256 (14 r)",        full: 14, cr: 6,  naive: 6,  hard: 3  },
      { key: "aes",        label: "AES-128 (10 r)",        full: 10, cr: 6,  naive: 6,  hard: 3  },
      { key: "sha256",     label: "SHA-256 (64 s)",        full: 64, cr: 39, naive: 22, hard: 22 },
      { key: "turboshake", label: "TurboSHAKE128 (12 r)",  full: 12, cr: 5,  naive: 7,  hard: 4  },
      { key: "minishake",  label: "MiniSHAKE128 (12 r)",   full: 12, cr: 5,  naive: 6,  hard: 4  }
    ];
    const W = 1120, H = 960, pad = { l: 162, r: 150, t: 44, b: 40 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b, rowH = ph / items.length;
    const xOf = (pct) => pad.l + (pct / 100) * pw;

    const leg = [["#dc2626", "Collision Resistance (CR)"], ["#2563eb", "FIPS 205 SLH-DSA-128s"], ["#047857", "SLINCS"]];
    let lx = pad.l;
    for (const [col, txt] of leg) {
      svg.appendChild(el("rect", { x: lx, y: 12, width: 14, height: 11, rx: 2, fill: col }));
      svg.appendChild(el("text", { x: lx + 20, y: 22, class: "chart-ann", fill: "#1f2937" }, txt));
      lx += txt.length * 6.8 + 38;
    }
    svg.appendChild(makeCheckBurst(lx + 7, 17, 0.72));
    svg.appendChild(el("text", { x: lx + 20, y: 22, class: "chart-ann", fill: "#047857" }, "Reaches 2¹²⁸ A×T"));
    lx += 148;
    svg.appendChild(makeBoom(lx + 7, 17, 0.72));
    svg.appendChild(el("text", { x: lx + 20, y: 22, class: "chart-ann", fill: "#b91c1c" }, "Full-round break"));

    for (const pct of [0, 20, 40, 60, 80, 100]) {
      const xx = xOf(pct);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: pad.t, y2: H - pad.b, stroke: pct === 100 ? "#dc2626" : "#d1d5db", "stroke-dasharray": pct === 100 ? "4 3" : "none", "stroke-opacity": pct === 100 ? 0.5 : 0.75 }));
      svg.appendChild(el("text", { x: xx, y: H - pad.b + 18, "text-anchor": "middle", class: "chart-tick" }, `${pct}%`));
    }
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - 6, "text-anchor": "middle", class: "chart-label" }, "Highest round broken (< 2¹²⁸ single-user 2D A×T), as % of full rounds  —  shorter bar = wider safety margin"));
    svg.appendChild(el("rect", { x: pad.l, y: pad.t, width: xOf(45) - pad.l, height: ph, fill: "#047857", opacity: 0.045 }));

    items.forEach((it, idx) => {
      const cy = pad.t + idx * rowH;
      if (idx % 2 === 1) svg.appendChild(el("rect", { x: pad.l, y: cy, width: pw, height: rowH, fill: "#f8fafc" }));
      if (idx > 0) svg.appendChild(el("line", { x1: 12, x2: W - 12, y1: cy, y2: cy, stroke: "#e5e7eb", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: pad.l - 12, y: cy + rowH / 2 + 4, "text-anchor": "end", class: "chart-label", fill: "#111827" }, it.label));
      const bars = [
        { val: it.cr,    col: "#dc2626", tag: "CR" },
        { val: it.naive, col: "#2563eb", tag: "SLH-DSA" },
        { val: it.hard,  col: "#047857", tag: "SLINCS" }
      ];
      const bh = 11, gap = 4.5, totH = 3 * bh + 2 * gap;
      let by = cy + (rowH - totH) / 2;
      for (const b of bars) {
        const pct = (b.val / it.full) * 100, bw = Math.max(3, xOf(pct) - pad.l), endX = pad.l + bw;
        svg.appendChild(el("rect", { x: pad.l, y: by, width: bw, height: bh, rx: 2.5, fill: b.col, opacity: 0.90 }));
        if (b.val === it.full) {
          svg.appendChild(makeBoom(endX, by + bh / 2, 0.72));
          svg.appendChild(el("text", { x: endX + 12, y: by + bh - 1.5, class: "chart-ann", fill: b.col, "font-size": 10.5 }, `${b.tag} ${b.val}/${it.full} (100%)`));
        } else {
          svg.appendChild(makeCheckBurst(endX, by + bh / 2, 0.56));
          svg.appendChild(el("text", { x: endX + 10, y: by + bh - 1.5, class: "chart-ann", fill: b.col, "font-size": 10.5 }, `${b.tag} ${b.val}/${it.full} (${pct.toFixed(1)}%)`));
        }
        by += bh + gap;
      }
    });
  }

  function renderTable() {
    const rows = [
      ["BLAKE3", "BLINCS (SLINCS[BLAKE3])", "1 / 7", "14.3%", "0", "O(1)", "0", "broken", "1.0r 64 B bijection & 1.5r blind key recovery (0.31 ms)", "slincs-blake3-attack.html"],
      ["BLAKE3", "BLINCS (SLINCS[BLAKE3])", "2 / 7", "28.6%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 2/7: 64-byte Pack (31/56 sound active G 1-child, 19/56 2-child; 3.6–4.6σ noise at 1.5r), two-pass Double (2.7–4.3σ at 1.5r/pass), 21-bit parameter-set binding and PK.root binding", "slincs-blake3-stop.html"],
      ["BLAKE3", "SLH-DSA-128s (FIPS 205)", "2 / 7", "28.6%", "32", "< 1 MiB", "32", "broken", "SHAKE-style PK||ADRS||SK puts 32 B ADRS in m[8..11] -> live 2/7 key recovery (2^32); safe at 3/7", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp"],
      ["BLAKE3", "Collision (CR)", "2–3 / 7", "42.9%", "Prac.", "Unpub.", "Prac.", "cr", "Omer Goldzweig (Dec 2026) exhibited 129 B / 3-block real-IV collision (Lean 4 verified); 4r concrete-pair full-state UNSAT on {2,3,11,13} (0.87s) and r0_free signed adp^xor >=12b free-CV / 15b same-len", "https://github.com/devonjonte/hash-collision-frontier/blob/main/POSTMORTEM_BLAKE3_R3.md"],
      ["BLAKE2b", "SLINCS (BLAKE2b, 512-bit hidden)", "3 / 12", "25.0%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 3/12 (live 2.0r clears to 3.3σ pure noise; 512 b hidden satisfies L_out<=W-2N across N=128..160 with g=4/3/3)", "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md"],
      ["BLAKE2b", "SLH-DSA-128s (late m[8..15])", "3 / 12", "25.0%", "36", "< 1 MiB", "36", "broken", "Live 2.0r 857.1σ, 2.5r folded 124.8σ, and 3.0r unknown-key MAC break on 8/8 keys (38.95σ); safe at 4/12", "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md"],
      ["SHA-512/256", "SLINCS (SHA-512/256, Keyed-IV + Pack)", "16 / 80", "20.0%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 16/80 under 2D A×T (15/80 2D vOW = 2^121.5; early Pack shifts noise to Step 12 at 3.2σ; +7 steps ahead of SLH-DSA)", "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md"],
      ["SHA-512/256", "SLH-DSA-SHA2 (late W[15])", "22 / 80", "27.5%", "96", "2D vOW", "121.5", "broken", "Late W[15] yields live 1024σ DL through 20/80 + 2D parallel vOW through 22/80; safe from 23/80", "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md"],
      ["ChaCha (32 B folded)", "SLINCS", "1–3 / 20", "15.0%", "0–26.9", "4 MiB", "0–32.9", "broken", "3/20 live blind carry-peeling (4.7 s/key)", "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/wave16_chacha3_full256_exact_v3.cpp"],
      ["ChaCha (32 B folded)", "SLINCS", "4 / 20", "20.0%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 4/20 (Diagonal-Fold Barrier; unfolded midpoint-PNB breaks 6r < 2^128)", "slincs-chacha-stop.html"],
      ["ChaCha", "Collision (CR)", "6 / 20", "30.0%", "~104", "< 1 MiB", "~104", "cr", "6r rebound collision; 7r safe", "slincs-chacha-stop.html"],
      ["SHA-3 (SHA3-256)", "SLINCS", "1–4 / 24", "16.7%", "0–29", "16 MiB", "0–36.0", "broken", "1r GF(2) linear D_msg & 2r–4r cube bootstrap (3.62 s live)", "slincs-sha3-attacks.html#k2-4"],
      ["SHA-3 (SHA3-256)", "SLINCS", "5 / 24", "20.8%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 5/24 under duplicated 58-bit Row-0 tweak (exact cube dimension alpha=8, drat-trim & Lean 4 verified)", "https://github.com/devonjonte/bench-hashes/tree/89c4e481927df0804e0f74011540eee26fab5a04/frontier-cryptanalysis-2026-12-13/wave70-tock5-lean4-magic-lane31-c8sq-and-keccak-dup-tweak-w2-drat"],
      ["SHA-3 (SHA3-256)", "Collision (CR)", "6 / 24", "25.0%", "111.87", "1 MiB", "111.87", "cr", "6-round SHA3-256 collision (< 2^128); safe from 7/24", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["Ascon-Hash256", "SLINCS", "1–2 / 12", "16.7%", "0–~103", "O(1)", "0–~103", "broken", "1r inversion & 2r 256-bit D_msg preimage", "slincs-ascon-attacks.html"],
      ["Ascon-Hash256", "SLINCS", "3 / 12", "25.0%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 3/12 (256-bit sk_seed locality wall; 128-bit Ascon-128 inverts at 5/12)", "slincs-ascon-stop.html"],
      ["Ascon-Hash256", "Collision (CR)", "4 / 12", "33.3%", "~103", "< 1 MiB", "~103", "cr", "4r collision; 5r safe", "slincs-ascon-stop.html"],
      ["SHA-1", "SLINCS (Dual-Pipe)", "1–17 / 80", "21.3%", "0–96", "2D vOW", "0–121.5", "broken", "2D parallel vOW Double-Bridge through 17/80 (single-pipe SLH-DSA breaks 31/80 at 2^125.0 under 2D mesh MITM)", "slincs-sha1-attacks.html"],
      ["SHA-1", "SLINCS (Dual-Pipe)", "18 / 80", "22.5%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 18/80 under 2D A×T (+14 steps ahead of single-pipe SLH-DSA safe 32/80)", "slincs-sha1-stop.html"],
      ["SHA-1", "Collision (CR)", "80 / 80", "100.0%", "63.1", "< 1 MiB", "63.1", "cr", "Full 80-step SHA-1 collision broken (SHAttered)", "slincs-sha1-stop.html"],
      ["AES-256 (Sum-of-PRPs)", "SLINCS", "1–3 / 14", "21.4%", "0–8", "O(1)", "0–8", "broken", "3r universal 255-XOR WOTS leaf forgery", "slincs-aes256-attacks.html"],
      ["AES-256 (Sum-of-PRPs)", "SLINCS", "4 / 14", "28.6%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 4/14 under Sum-of-PRPs AES-256 (empirical AES-NI verification across 270.6B evaluations)", "slincs-aes256-stop.html"],
      ["AES-256", "Collision (CR)", "6 / 14", "42.9%", "56", "32 MiB", "63.5", "cr", "6r real-IV rebound collision (Gilbert–Peyrin); 7r safe (ties SLH-DSA MMO 7/14)", "slincs-aes256-stop.html"],
      ["AES-128 (DualKey-XOR)", "SLINCS", "1–3 / 10", "30.0%", "0–8", "O(1)", "0–8", "broken", "3r universal 255-XOR WOTS leaf forgery", "slincs-aes-attacks.html"],
      ["AES-128 (DualKey-XOR)", "SLINCS", "4 / 10", "40.0%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 4/10; CR & SLH-DSA MMO both safe at 7/10", "slincs-aes-stop.html"],
      ["AES-128", "Collision (CR)", "6 / 10", "60.0%", "56", "32 MiB", "63.5", "cr", "6r real-IV rebound collision; 7r safe", "slincs-aes-stop.html"],
      ["SHA-256", "SLINCS (baseline)", "1–22 / 64", "34.4%", "0–96", "2D vOW", "0–121.5", "broken", "2D parallel vOW Double-Bridge through 22/64 (baseline raw SHA-256)", "slincs-sha256-attacks.html"],
      ["SHA-256", "SLINCS (baseline)", "23 / 64", "35.9%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 23/64 under 2D A×T (Keyed-IV stops pre-key differential bias at 9/64; raw single-pipe SHA-256 shown as baseline)", "https://github.com/devonjonte/bench-hashes/tree/efa265ee1c6cb6513bc148a5b970bb70d23650d7/frontier-cryptanalysis-2026-12-13/wave68-tock4-lean4-prekey-smuggler-keyed-iv-countermeasure-and-blincs-1r-w2-drat"],
      ["SHA-256", "Collision (CR)", "37–39 / 64", "60.9%", "56.29–82.49", "1 MiB", "56.29–82.49", "cr", "37–39-step SHA-256 ordinary collision frontier (< 2^128); 40-step ordinary collision unbroken", "https://github.com/devonjonte/bench-hashes/tree/40acb0be848da6c8e88ae3671aed11323eb34d16/frontier-cryptanalysis-2026-12-13/wave66-tock3-lean4-sha256-q14-wall-quad-drat-and-sha512-s1-reversal"],
      ["TurboSHAKE128", "SLINCS", "1–4 / 12", "33.3%", "0–29", "16 MiB", "0–36.0", "broken", "Live 4/12 256-bit sk_seed recovery (4.18 s)", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp"],
      ["TurboSHAKE128", "SLINCS", "5 / 12", "41.7%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 5/12 under duplicated 58-bit Row-0 tweak (exact cube dimension alpha=8, drat-trim & Lean 4 verified)", "https://github.com/devonjonte/bench-hashes/tree/89c4e481927df0804e0f74011540eee26fab5a04/frontier-cryptanalysis-2026-12-13/wave70-tock5-lean4-magic-lane31-c8sq-and-keccak-dup-tweak-w2-drat"],
      ["TurboSHAKE128", "Collision (CR)", "4–5 / 12", "41.7%", "17.01 / 46", "< 1 MiB", "17.01 / 46", "cr", "Live 4r collision (0.009 s) + QSLG 5r; 6r safe", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_turbo_r4_live.cpp"],
      ["MiniSHAKE128", "SLINCS", "1–4 / 12", "33.3%", "0–29", "16 MiB", "0–36.0", "broken", "Live 4/12 256-bit sk_seed recovery (3.52 s)", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp"],
      ["MiniSHAKE128", "SLINCS", "5 / 12", "41.7%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 5/12 under duplicated Row-0 tweak (7-clique Lean 4 bound alpha<=7, exact 4; no 5r cube bias observed)", "https://github.com/devonjonte/bench-hashes/tree/89c4e481927df0804e0f74011540eee26fab5a04/frontier-cryptanalysis-2026-12-13/wave70-tock5-lean4-magic-lane31-c8sq-and-keccak-dup-tweak-w2-drat"],
      ["MiniSHAKE128 / Keccak[800]", "Collision (CR)", "4–5 / 12", "41.7%", "19.81 / 34.01", "128 KiB", "34.01", "cr", "Live 4r MiniSHAKE128 & live 5r Keccak[800] 256-bit collision; 6r safe", "https://github.com/devonjonte/bench-hashes/issues/6"],
      ["MD5 (Dual-Pipe)", "SLINCS", "1–22 / 64", "34.4%", "0–96", "32 GiB", "0–108.5", "broken", "Double-Bridge meet-in-the-middle through 22/64", "slincs-md5-attacks.html"],
      ["MD5 (Dual-Pipe)", "SLINCS", "23 / 64", "35.9%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 23/64 under 2D A×T", "slincs-md5-stop.html"],
      ["MD5", "Collision (CR)", "64 / 64", "100.0%", "18", "< 1 MiB", "18", "cr", "Full 64-step MD5 collision broken", "slincs-md5-stop.html"],
      ["MD4 (Dual-Pipe)", "SLINCS", "1–19 / 48", "39.6%", "0–96", "32 GiB", "0–108.5", "broken", "Double-Bridge meet-in-the-middle through 19/48", "slincs-md4-attacks.html"],
      ["MD4 (Dual-Pipe)", "SLINCS", "20 / 48", "41.7%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 20/48 under 2D A×T (avoids single-pipe 48/48 break)", "slincs-md4-attacks.html"],
      ["MD4", "Collision (CR)", "48 / 48", "100.0%", "2", "< 1 MiB", "2", "cr", "Full 48-step MD4 collision broken", "slincs-md4-attacks.html"],
      ["MD2 (Dual-Pipe)", "SLINCS", "1–8 / 18", "44.4%", "0–112", "O(1)", "0–112", "broken", "t-Carry Entropy Bottleneck (Lean 4 proved): live R=1..3 SM-TCR & R=2..4 PRF; R=8 SM-TCR 2^112 / PRF 2^56", "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4"],
      ["MD2 (Dual-Pipe)", "SLINCS", "9 / 18", "50.0%", "≥ 128", "—", "≥ 128", "stopped", "Safe from 9/18 under 2D A×T (16 carry bytes hit 128-bit entropy; avoids single-pipe 18/18 break)", "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4"],
      ["MD2", "Collision (CR)", "18 / 18", "100.0%", "63.3", "< 1 MiB", "63.3", "cr", "Full 18-round RFC 1319 MD2 collision broken (Muller 2004 / Knudsen et al. 2009); single-pipe SLH-DSA-128s MD2 broken 18/18", "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4"]
    ];
    const tb = document.querySelector("#ledger-table tbody");
    for (const r of rows) {
      const tr = document.createElement("tr");
      const badgeCls = r[7] === "broken" ? "badge-broken" : r[7] === "stopped" ? "badge-stopped" : "badge-cr";
      const badgeTxt = r[7] === "broken" ? "Broken" : r[7] === "stopped" ? "Safe ≥2¹²⁸" : "CR Broken";
      tr.innerHTML =
        `<td><strong>${r[0]}</strong></td><td>${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td>` +
        `<td class="num">${r[4]}</td><td class="num">${r[5]}</td><td class="num">${r[6]}</td>` +
        `<td><span class="badge ${badgeCls}">${badgeTxt}</span> <a href="${r[9]}">${r[8]}</a></td>`;
      tb.appendChild(tr);
    }
  }

  renderTable();
  renderOverview();
  for (const key of Object.keys(DATA)) renderChart("svg-" + key, key);
})();
