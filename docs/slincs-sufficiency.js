(function () {
  "use strict";

  const DATA = {
    blake3: {
      full: 7,
      unit: "rounds",
      xTicks: [1, 2, 3, 4, 5, 6, 7],
      naive: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",    tm: 0,  status: "naive", name: "Naive BLAKE3_keyed(sk, P||adrs) (tweak in m[8..11], bypasses R0): N=1 O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
          { r: 2, y: 32, ram: "<1 MiB",  tm: 32, status: "naive", name: "Naive BLAKE3_keyed(sk, P||adrs): N=2/7 live 33.91σ + 149/186b beam + 2^32 HR0 recovery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
          { r: 3, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive BLAKE3_keyed(sk, P||adrs) stops at N=3/7", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",    tm: 0,  status: "naive", name: "Naive BLAKE3_keyed: N=1 O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
          { r: 2, y: 32, ram: "<1 MiB",  tm: 32, status: "naive", name: "Naive BLAKE3_keyed: N=2/7 (2^32 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
          { r: 3, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive BLAKE3_keyed stops at N=3/7", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0, ram: "O(1) (<1 MiB)", tm: 0, status: "broken", name: "BLINCS (32 B folded + 58-bit counter tweak): 1.0r exact bijection (43 us) & 1.5r (HR=3) live blind key recovery (Stage-3 100% beam + 0.31 ms algebraic closure)", href: "slincs-blake3-attack.html" },
          { r: 2, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "Stopped at N=2.0: drat-trim Diagonal-Fold Barrier (W>=6), 2.0r xlp+ UNSAT<=8, 1.5r->2.0r deg>=28 saturation; 2.5r internal-state DL (773.5σ) sits pre-feedforward, 3.5r boomerang >45b cliff", href: "slincs-blake3-stop.html" }
        ],
        tm: [
          { r: 1, y: 0, ram: "O(1) (<1 MiB)", tm: 0, status: "broken", name: "BLINCS: 1.0r exact bijection (43 us) & 1.5r blind key recovery", href: "slincs-blake3-attack.html" },
          { r: 2, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "Stopped at N=2.0 (drat-trim Even-Round Diagonal-Fold Barrier W>=6)", href: "slincs-blake3-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 1, y: 0, ram: "<1 MiB", tm: 0, status: "cr", name: "1-round BLAKE3 collision (closed-form O(1), verified on blake3-r1)", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
          { r: 2, y: 62.62, ram: "<1 MiB", tm: 62.62, status: "cr", name: "2-round BLAKE3 collision (HashSmash blake3-r2, 55B vs 63B K2 cancel)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
          { r: 3, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "3-round BLAKE3 collision wall (drat-trim w<=40 UNSAT, blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ],
        tm: [
          { r: 1, y: 0, ram: "<1 MiB", tm: 0, status: "cr", name: "1-round BLAKE3 collision (O(1))", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
          { r: 2, y: 62.62, ram: "<1 MiB", tm: 62.62, status: "cr", name: "2-round BLAKE3 collision (HashSmash blake3-r2)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
          { r: 3, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "3-round BLAKE3 collision wall (drat-trim w<=40 UNSAT)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ]
      }
    },
    sha3: {
      full: 24,
      unit: "rounds",
      xTicks: [1, 4, 6, 8, 12, 18, 24],
      naive: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "naive", name: "Co-column SHA3-256 (violates Rule 6): N=1..4", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 5, y: 20, ram: "<1 MiB", tm: 20, status: "naive", name: "Co-column NIST SHA3-256: LIVE N=5/24 (5/5 vs 0/123 in 1.14s, d=16!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 6, y: 36, ram: "<1 MiB", tm: 36, status: "naive", name: "Co-column NIST SHA3-256: LIVE N=6/24 (d=32, 256/256 ZERO in 17.15s!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 7, y: 68, ram: "<1 MiB", tm: 68, status: "naive", name: "Co-column NIST SHA3-256: PROVED N=7/24 (29.2% > 6/24 CR!! 65-dim d=64 cube, 2^68 << 2^128!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 8, y: 128, ram: "N/A",   tm: 128, status: "naive-stop", name: "Co-column SHA3-256 stops at N=8/24", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "naive", name: "Co-column SHA3-256: N=1", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 5, y: 20, ram: "<1 MiB", tm: 20, status: "naive", name: "Co-column SHA3-256 LIVE N=5/24 (2^20)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 6, y: 36, ram: "<1 MiB", tm: 36, status: "naive", name: "Co-column SHA3-256 LIVE N=6/24 (2^36)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 7, y: 68, ram: "<1 MiB", tm: 68, status: "naive", name: "Co-column SHA3-256 PROVED N=7/24 (2^68)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" },
          { r: 8, y: 128, ram: "N/A",   tm: 128, status: "naive-stop", name: "Co-column SHA3-256 stops at N=8/24", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_sha3_256_r6_r7_live.cpp" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",    tm: 0,  status: "broken", name: "K1: exact 320x512 GF(2) linear D_msg (0.12 ms live)", href: "slincs-sha3-attacks.html#k1" },
          { r: 2, y: 13, ram: "<1 MiB",  tm: 13, status: "broken", name: "K2: 2-D cube bootstrap -> 256/256 sk_seed (0.02s live)", href: "slincs-sha3-attacks.html#k2-4" },
          { r: 3, y: 18, ram: "<1 MiB",  tm: 18, status: "broken", name: "K3: 5-D cube bootstrap -> 256/256 sk_seed (0.02s live)", href: "slincs-sha3-attacks.html#k2-4" },
          { r: 4, y: 29, ram: "16 MiB",  tm: 33, status: "broken", name: "K4: 12-D Iterative Cube-Bootstrap -> 256/256 sk_seed (3.62s live)", href: "slincs-sha3-attacks.html#k2-4" },
          { r: 5, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "STOPPED at N=5: ker(theta) obstruction -> 0 R1-compatible tweak bits", href: "slincs-sha3-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",    tm: 0,  status: "broken", name: "K1: exact GF(2) linear D_msg (O(1) RAM)", href: "slincs-sha3-attacks.html#k1" },
          { r: 2, y: 13, ram: "<1 MiB",  tm: 13, status: "broken", name: "K2: 2-D cube bootstrap -> 256/256 sk_seed (<1 MiB)", href: "slincs-sha3-attacks.html#k2-4" },
          { r: 3, y: 18, ram: "<1 MiB",  tm: 18, status: "broken", name: "K3: 5-D cube bootstrap -> 256/256 sk_seed (<1 MiB)", href: "slincs-sha3-attacks.html#k2-4" },
          { r: 4, y: 33, ram: "16 MiB",  tm: 33, status: "broken", name: "K4: 12-D Iterative Cube-Bootstrap (2^29 * 16 MiB = 2^33 T*M')", href: "slincs-sha3-attacks.html#k2-4" },
          { r: 5, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "STOPPED at N=5: ker(theta) obstruction -> 0 R1-compatible tweak bits", href: "slincs-sha3-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 4, y: 12,     ram: "<1 MiB",  tm: 12,     status: "cr", name: "4-round SHA3-256 collision (Dinur-Dunkelman-Shamir, practical)", href: "https://www.yukon.org/hashsmash" },
          { r: 5, y: 46,     ram: "<1 MiB",  tm: 46,     status: "cr", name: "5-round SHA3-256 collision (Qiao-Song-Liu-Guo EUROCRYPT 2017)", href: "https://www.yukon.org/hashsmash" },
          { r: 6, y: 111.87, ram: "1 MiB",   tm: 111.87, status: "cr", name: "6-round SHA3-256 collision (HashSmash 8fdd5183, 2^111.87 in 1 MiB)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
          { r: 7, y: 128,    ram: "Unbroken", tm: 128,   status: "cr-wall", name: "7-round SHA3-256 collision wall (blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ],
        tm: [
          { r: 4, y: 12,     ram: "<1 MiB",  tm: 12,     status: "cr", name: "4-round SHA3-256 collision (practical)", href: "https://www.yukon.org/hashsmash" },
          { r: 5, y: 46,     ram: "<1 MiB",  tm: 46,     status: "cr", name: "5-round SHA3-256 collision (Qiao et al.)", href: "https://www.yukon.org/hashsmash" },
          { r: 6, y: 111.87, ram: "1 MiB",   tm: 111.87, status: "cr", name: "6-round SHA3-256 collision (HashSmash 8fdd5183, 2^111.87)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
          { r: 7, y: 128,    ram: "Unbroken", tm: 128,   status: "cr-wall", name: "7-round SHA3-256 collision wall (blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ]
      }
    },
    chacha: {
      full: 20,
      unit: "rounds",
      xTicks: [1, 2, 3, 6, 7, 10, 15, 20],
      naive: {
        time: [
          { r: 1, y: 0,    ram: "O(1)",    tm: 0,    status: "naive", name: "Naive 64 B unfolded ChaCha (r1, violates Req 2): O(1) R1-3 inversion", href: "slincs-chacha-attacks.html" },
          { r: 3, y: 0,    ram: "O(1)",    tm: 0,    status: "naive", name: "Naive 64 B unfolded ChaCha: N=3 O(1) key recovery", href: "slincs-chacha-attacks.html" },
          { r: 4, y: 16,   ram: "<1 MiB",  tm: 16,   status: "naive", name: "Naive 64 B unfolded ChaCha: N=4 differential-linear (~2^16)", href: "slincs-chacha-attacks.html" },
          { r: 5, y: 48,   ram: "<1 MiB",  tm: 48,   status: "naive", name: "Naive 64 B unfolded ChaCha: N=5 PNB key recovery (~2^48)", href: "slincs-chacha-attacks.html" },
          { r: 6, y: 77.4, ram: "<1 MiB",  tm: 77.4, status: "naive", name: "Naive 64 B unfolded ChaCha: N=6 PNB key recovery (2^77.4, <1 MiB RAM)", href: "slincs-chacha-attacks.html" },
          { r: 7, y: 128,  ram: "N/A",     tm: 128,  status: "naive-stop", name: "Naive 64 B unfolded ChaCha stops at N=7", href: "slincs-chacha-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,    ram: "O(1)",    tm: 0,    status: "naive", name: "Naive 64 B unfolded ChaCha: O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 3, y: 0,    ram: "O(1)",    tm: 0,    status: "naive", name: "Naive 64 B unfolded ChaCha: N=3 O(1)", href: "slincs-chacha-attacks.html" },
          { r: 4, y: 16,   ram: "<1 MiB",  tm: 16,   status: "naive", name: "Naive 64 B unfolded ChaCha: N=4 (~2^16)", href: "slincs-chacha-attacks.html" },
          { r: 5, y: 48,   ram: "<1 MiB",  tm: 48,   status: "naive", name: "Naive 64 B unfolded ChaCha: N=5 (~2^48)", href: "slincs-chacha-attacks.html" },
          { r: 6, y: 77.4, ram: "<1 MiB",  tm: 77.4, status: "naive", name: "Naive 64 B unfolded ChaCha: N=6 PNB (2^77.4 T*M')", href: "slincs-chacha-attacks.html" },
          { r: 7, y: 128,  ram: "N/A",     tm: 128,  status: "naive-stop", name: "Naive 64 B unfolded ChaCha stops at N=7", href: "slincs-chacha-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,    ram: "O(1)",    tm: 0,    status: "broken", name: "C1: O(1) independent column-round inversion (1 single round)", href: "slincs-chacha-attacks.html" },
          { r: 2, y: 34,   ram: "<16 KiB", tm: 34,   status: "broken", name: "C2 (Forward R1-PNB): 2-single-round 32 B folded key recovery (~2^34, <16 KiB RAM)", href: "slincs-chacha-attacks.html" },
          { r: 3, y: 26.9, ram: "4 MiB",   tm: 29.9, status: "broken", name: "C3 (3/20 single rounds, 32 B folded): live 4.7 s blind carry-peeling across 4 columns (~2^26.9 queries, 4 MiB RAM; 210/244 bits Key 2, 5/32 exact 30/30 words)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/wave16_chacha3_full256_exact_v3.cpp" },
          { r: 4, y: 128,  ram: "N/A",     tm: 128,  status: "stopped", name: "Stopped at N=4 single rounds: Even-Round Diagonal-Fold Barrier (W_min=4), 5r internal-state mask shielded by unknown-key feed-forward (58.3σ -> 1.8σ)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-13-frontier-wave25-blake3-2p5r-773sig-blake2b-3r-493sig-turboshake-dim3/README.md" }
        ],
        tm: [
          { r: 1, y: 0,    ram: "O(1)",    tm: 0,    status: "broken", name: "C1: O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 2, y: 34,   ram: "<16 KiB", tm: 34,   status: "broken", name: "C2 (Forward R1-PNB): ~2^34 in <16 KiB RAM (T*M'=2^34)", href: "slincs-chacha-attacks.html" },
          { r: 3, y: 29.9, ram: "4 MiB",   tm: 29.9, status: "broken", name: "C3 (3/20 single rounds): ~2^26.9 * 4 MiB = ~2^29.9 T*M' (live 4.7 s blind carry-peeling)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/wave16_chacha3_full256_exact_v3.cpp" },
          { r: 4, y: 128,  ram: "N/A",     tm: 128,  status: "stopped", name: "Stopped at N=4 single rounds (Even-Round Diagonal-Fold Barrier + unknown-key feed-forward)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-13-frontier-wave25-blake3-2p5r-773sig-blake2b-3r-493sig-turboshake-dim3/README.md" }
        ]
      },
      cr: {
        time: [
          { r: 2, y: 0,   ram: "<1 MiB",  tm: 0,   status: "cr", name: "2-round ChaCha permutation collision (trivial O(1))", href: "slincs-chacha-stop.html" },
          { r: 4, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "4-round ChaCha rebound / differential collision", href: "slincs-chacha-stop.html" },
          { r: 6, y: 104, ram: "<1 MiB",  tm: 104, status: "cr", name: "6-round ChaCha rebound collision baseline (~2^88-2^104)", href: "slincs-chacha-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round ChaCha collision wall", href: "slincs-chacha-stop.html" }
        ],
        tm: [
          { r: 2, y: 0,   ram: "<1 MiB",  tm: 0,   status: "cr", name: "2-round ChaCha collision (O(1))", href: "slincs-chacha-stop.html" },
          { r: 4, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "4-round ChaCha collision", href: "slincs-chacha-stop.html" },
          { r: 6, y: 104, ram: "<1 MiB",  tm: 104, status: "cr", name: "6-round ChaCha rebound collision", href: "slincs-chacha-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round ChaCha collision wall", href: "slincs-chacha-stop.html" }
        ]
      }
    },
    aes256: {
      full: 14,
      unit: "rounds",
      xTicks: [1, 3, 4, 6, 7, 10, 14],
      naive: {
        time: [
          { r: 1, y: 0,   ram: "O(1)",    tm: 0,   status: "naive", name: "Naive MMO-AES-256 (violates Req 2): A256_1..3 O(1)", href: "slincs-aes256-attacks.html" },
          { r: 4, y: 13,  ram: "O(1)",    tm: 13,  status: "naive", name: "Naive MMO-AES-256: A256_4 4r Square + MDS DDT -> 256/256b live in 233 ms", href: "slincs-aes256-attacks.html" },
          { r: 5, y: 42,  ram: "O(1)",    tm: 42,  status: "naive", name: "Naive MMO-AES-256: A256_5 5r Square (2^42 O(1) RAM)", href: "slincs-aes256-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB",  tm: 120, status: "naive", name: "Naive MMO-AES-256 (Pass-2 Advance): A256_6 ShiftRows^2 MITM (2^120, <1 KiB RAM, 100/100 live)", href: "slincs-aes256-attacks.html" },
          { r: 7, y: 128, ram: "N/A",     tm: 128, status: "naive-stop", name: "Naive MMO-AES-256 stops at N=7", href: "slincs-aes256-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)",    tm: 0,   status: "naive", name: "Naive MMO-AES-256: O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 4, y: 13,  ram: "O(1)",    tm: 13,  status: "naive", name: "Naive MMO-AES-256: 2^13 O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 5, y: 42,  ram: "O(1)",    tm: 42,  status: "naive", name: "Naive MMO-AES-256: 2^42 O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB",  tm: 120, status: "naive", name: "Naive MMO-AES-256: 2^120 in <1 KiB RAM (T*M'=2^120)", href: "slincs-aes256-attacks.html" },
          { r: 7, y: 128, ram: "N/A",     tm: 128, status: "naive-stop", name: "Naive MMO-AES-256 stops at N=7", href: "slincs-aes256-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,  ram: "O(1)", tm: 0,  status: "broken", name: "6-req 4-Diag Sum-of-PRPs-AES-256: N=1 O(1)", href: "#compliant-modes" },
          { r: 2, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "6-req 4-Diag Sum-of-PRPs-AES-256: N=2 255-XOR integral leaf forgery (T=2^8, O(1) RAM!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 3, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "WAVE-7 SLASH (2^112 -> 2^8!!): 3r 1-byte Lambda-set XOR-sum = 0 => 255-XOR universal WOTS leaf forgery (1000/1000 live, O(1) RAM!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 4, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=4 (PRF & stateful XMSS/LMS break at N=4 via live 0.92s 2^32 integral; stateless SLINCS safe via Req #4 R->idx_tree!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)", tm: 0,  status: "broken", name: "6-req Sum-of-PRPs-AES-256: N=1 O(1)", href: "#compliant-modes" },
          { r: 2, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "6-req Sum-of-PRPs-AES-256: N=2 (2^8 O(1))", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 3, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "WAVE-7 SLASH: N=3 255-XOR universal leaf forgery (2^8 T*M', 1000/1000 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 4, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=4 (stateless SLINCS safe via Req #4!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
        ]
      },
      cr: {
        time: [
          { r: 4, y: 8,   ram: "<1 MiB",  tm: 8,   status: "cr", name: "4-round MMO-AES-256 Rebound collision (Mendel et al. FSE 2009: practical)", href: "slincs-aes256-stop.html" },
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-256 Rebound collision", href: "slincs-aes256-stop.html" },
          { r: 6, y: 56,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-256 real-IV Rebound collision (Gilbert-Peyrin FSE 2010: 2^56)", href: "slincs-aes256-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV MMO-AES-256 collision wall", href: "slincs-aes256-stop.html" }
        ],
        tm: [
          { r: 4, y: 8,   ram: "<1 MiB",  tm: 8,   status: "cr", name: "4-round MMO-AES-256 collision (practical)", href: "slincs-aes256-stop.html" },
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-256 collision", href: "slincs-aes256-stop.html" },
          { r: 6, y: 61,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-256 Rebound collision (2^61 T*M')", href: "slincs-aes256-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV collision wall", href: "slincs-aes256-stop.html" }
        ]
      }
    },
    ascon: {
      full: 12,
      unit: "rounds",
      xTicks: [1, 2, 3, 4, 5, 6, 8, 12],
      naive: {
        time: [
          { r: 1, y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive 128-bit Ascon-128 (violates Req 1): O(1) R1-2", href: "slincs-ascon-attacks.html" },
          { r: 3, y: 14,  ram: "<1 MiB", tm: 14,  status: "naive", name: "Naive 128-bit Ascon-128: N=3 live 128/128b cube recovery (0.08 s)", href: "slincs-ascon-attacks.html" },
          { r: 4, y: 22,  ram: "<1 MiB", tm: 22,  status: "naive", name: "Naive 128-bit Ascon-128: N=4 live 128/128b cube recovery (4.6 s)", href: "slincs-ascon-attacks.html" },
          { r: 5, y: 109, ram: "<1 MiB", tm: 109, status: "naive", name: "Naive 128-bit Ascon-128: N=5 19/128b sparse cube -> 2^109 (20/20 live)", href: "slincs-ascon-attacks.html" },
          { r: 6, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive 128-bit Ascon-128 stops at N=6 (exceeded CR 4/12!)", href: "slincs-ascon-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive 128-bit Ascon-128: O(1)", href: "slincs-ascon-attacks.html" },
          { r: 3, y: 14,  ram: "<1 MiB", tm: 14,  status: "naive", name: "Naive 128-bit Ascon-128: N=3 (2^14)", href: "slincs-ascon-attacks.html" },
          { r: 4, y: 22,  ram: "<1 MiB", tm: 22,  status: "naive", name: "Naive 128-bit Ascon-128: N=4 (2^22)", href: "slincs-ascon-attacks.html" },
          { r: 5, y: 109, ram: "<1 MiB", tm: 109, status: "naive", name: "Naive 128-bit Ascon-128: N=5 (2^109 T*M')", href: "slincs-ascon-attacks.html" },
          { r: 6, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive 128-bit Ascon-128 stops at N=6", href: "slincs-ascon-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "As1: direct 1-round Ascon-p inversion on D_msg", href: "slincs-ascon-attacks.html" },
          { r: 2, y: 103, ram: "O(1)", tm: 103, status: "broken", name: "As2: 2-round 256-bit Ascon-Hash256 D_msg preimage (~2^103, 4 squeezes; ~2^40 on 128b Ascon-Xof)", href: "slincs-ascon-attacks.html" },
          { r: 3, y: 128, ram: "N/A",  tm: 128, status: "stopped", name: "STOPPED at N=3 (256-bit sk_seed: 0x8 leaks only 42/320 bits -> 2^278 rem! Note: 128-bit Ascon-128 falls through N=5!)", href: "slincs-ascon-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "As1: O(1) RAM", href: "slincs-ascon-attacks.html" },
          { r: 2, y: 103, ram: "O(1)", tm: 103, status: "broken", name: "As2: 2-round 256-bit Ascon-Hash256 D_msg preimage (~2^103)", href: "slincs-ascon-attacks.html" },
          { r: 3, y: 128, ram: "N/A",  tm: 128, status: "stopped", name: "STOPPED at N=3 (normative 256-bit Ascon-Hash256)", href: "slincs-ascon-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 2, y: 12,  ram: "<1 MiB",  tm: 12,  status: "cr", name: "2-round Ascon-Hash collision (practical)", href: "slincs-ascon-stop.html" },
          { r: 3, y: 52,  ram: "<1 MiB",  tm: 52,  status: "cr", name: "3-round Ascon-Hash collision (~2^52)", href: "slincs-ascon-stop.html" },
          { r: 4, y: 103, ram: "<1 MiB",  tm: 103, status: "cr", name: "4-round Ascon-Hash collision (~2^103, Gerault-Peyrin-Tan / Zong-Dong-Chen)", href: "slincs-ascon-stop.html" },
          { r: 5, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "5-round Ascon-Hash collision wall (unbroken!)", href: "slincs-ascon-stop.html" }
        ],
        tm: [
          { r: 2, y: 12,  ram: "<1 MiB",  tm: 12,  status: "cr", name: "2-round Ascon-Hash collision", href: "slincs-ascon-stop.html" },
          { r: 3, y: 52,  ram: "<1 MiB",  tm: 52,  status: "cr", name: "3-round Ascon-Hash collision", href: "slincs-ascon-stop.html" },
          { r: 4, y: 103, ram: "<1 MiB",  tm: 103, status: "cr", name: "4-round Ascon-Hash collision (~2^103)", href: "slincs-ascon-stop.html" },
          { r: 5, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "5-round Ascon-Hash collision wall", href: "slincs-ascon-stop.html" }
        ]
      }
    },
    aes: {
      full: 10,
      unit: "rounds",
      xTicks: [1, 3, 4, 6, 7, 8, 10],
      naive: {
        time: [
          { r: 1, y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive MMO-AES-128 (violates Reqs 1 & 2): E1..3 O(1)", href: "slincs-aes-attacks.html" },
          { r: 4, y: 12,  ram: "O(1)",   tm: 12,  status: "naive", name: "Naive MMO-AES-128: E4 4r Square -> 128/128b live in 67 ms", href: "slincs-aes-attacks.html" },
          { r: 5, y: 40,  ram: "O(1)",   tm: 40,  status: "naive", name: "Naive MMO-AES-128: E5 5r Square (2^40 O(1) RAM)", href: "slincs-aes-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB", tm: 120, status: "naive", name: "Naive MMO-AES-128 (Pass-2 Advance): E6 ShiftRows^2 MITM (2^120, <1 KiB RAM, 100/100 live)", href: "slincs-aes-attacks.html" },
          { r: 7, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive MMO-AES-128 stops at N=7", href: "slincs-aes-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive MMO-AES-128: O(1) RAM", href: "slincs-aes-attacks.html" },
          { r: 4, y: 12,  ram: "O(1)",   tm: 12,  status: "naive", name: "Naive MMO-AES-128: 2^12 O(1) RAM", href: "slincs-aes-attacks.html" },
          { r: 5, y: 40,  ram: "O(1)",   tm: 40,  status: "naive", name: "Naive MMO-AES-128: 2^40 O(1) RAM", href: "slincs-aes-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB", tm: 120, status: "naive", name: "Naive MMO-AES-128: 2^120 in <1 KiB RAM (T*M'=2^120)", href: "slincs-aes-attacks.html" },
          { r: 7, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive MMO-AES-128 stops at N=7", href: "slincs-aes-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,  ram: "O(1)", tm: 0,  status: "broken", name: "6-req DualKey-XOR-AES-128: N=1 O(1)", href: "#compliant-modes" },
          { r: 2, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "6-req DualKey-XOR-AES-128: N=2 255-XOR integral leaf forgery (T=2^8, O(1) RAM!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 3, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "WAVE-7 SLASH (2^112 -> 2^8!!): 3r 1-byte Lambda-set XOR-sum = 0 => 255-XOR universal WOTS leaf forgery (1000/1000 live, O(1) RAM!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 4, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=4 (PRF & stateful XMSS/LMS break at N=4 via live 0.87s 2^32 integral; stateless SLINCS safe via Req #4 R->idx_tree!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)", tm: 0,  status: "broken", name: "6-req DualKey-XOR-AES-128: N=1 O(1)", href: "#compliant-modes" },
          { r: 2, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "6-req DualKey-XOR-AES-128: N=2 (2^8 O(1))", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 3, y: 8,  ram: "O(1)", tm: 8,  status: "broken", name: "WAVE-7 SLASH: N=3 255-XOR universal leaf forgery (2^8 T*M', 1000/1000 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
          { r: 4, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=4 (stateless SLINCS safe via Req #4!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
        ]
      },
      cr: {
        time: [
          { r: 4, y: 8,   ram: "<1 MiB",  tm: 8,   status: "cr", name: "4-round MMO-AES-128 Rebound collision (Mendel et al. FSE 2009: practical)", href: "slincs-aes-stop.html" },
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-128 Rebound collision (Mendel et al. FSE 2009)", href: "slincs-aes-stop.html" },
          { r: 6, y: 56,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-128 real-IV Rebound collision (Gilbert-Peyrin FSE 2010: 2^56)", href: "slincs-aes-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV MMO-AES-128 collision wall (semi-free-start at r=7)", href: "slincs-aes-stop.html" }
        ],
        tm: [
          { r: 4, y: 8,   ram: "<1 MiB",  tm: 8,   status: "cr", name: "4-round MMO-AES-128 collision (practical)", href: "slincs-aes-stop.html" },
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-128 collision", href: "slincs-aes-stop.html" },
          { r: 6, y: 61,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-128 Rebound collision (2^56 * 32 MiB = 2^61)", href: "slincs-aes-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV collision wall", href: "slincs-aes-stop.html" }
        ]
      }
    },
    turboshake: {
      full: 12,
      unit: "rounds",
      xTicks: [1, 4, 5, 6, 8, 12],
      naive: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",    tm: 0,  status: "naive", name: "Co-column adrs TurboSHAKE128 (violates Rule 6): N=1..4 O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r5_live.cpp" },
          { r: 4, y: 10, ram: "<1 MiB",  tm: 10, status: "naive", name: "Co-column CP-kernel TurboSHAKE128: N=4 d=8 cube", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r5_live.cpp" },
          { r: 5, y: 20, ram: "<1 MiB",  tm: 20, status: "naive", name: "Co-column CP-kernel TurboSHAKE128: LIVE N=5 (9/9 vs 0/119 in 1.15s, d=16 conditional cube!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r5_live.cpp" },
          { r: 6, y: 36, ram: "<1 MiB",  tm: 36, status: "naive", name: "Co-column CP-kernel TurboSHAKE128: LIVE N=6 (50%!) d=32 conditional cube (256/256 ZERO in 22.7s!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r6_live.cpp" },
          { r: 7, y: 68, ram: "<1 MiB",  tm: 68, status: "naive", name: "Co-column CP-kernel TurboSHAKE128-MAC: N=7 (58.3%!) d=64 conditional cube (80>=63 vars proved!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r6_live.cpp" },
          { r: 8, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Co-column TurboSHAKE128 stops at N=8", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",    tm: 0,  status: "naive", name: "Co-column TurboSHAKE128: O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r5_live.cpp" },
          { r: 5, y: 20, ram: "<1 MiB",  tm: 20, status: "naive", name: "Co-column N=5 (2^20 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r5_live.cpp" },
          { r: 6, y: 36, ram: "<1 MiB",  tm: 36, status: "naive", name: "Co-column N=6 (2^36 T*M', LIVE!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r6_live.cpp" },
          { r: 7, y: 68, ram: "<1 MiB",  tm: 68, status: "naive", name: "Co-column N=7 (2^68 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/cond_cube_turbo_r6_live.cpp" },
          { r: 8, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Co-column TurboSHAKE128 stops at N=8", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "broken", name: "TurboSHAKE128 (RFC 9861, r0=12): N=1 GF(2) linear D_msg", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 2, y: 13, ram: "<1 MiB", tm: 13, status: "broken", name: "TurboSHAKE128 N=2: 2-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 3, y: 18, ram: "<1 MiB", tm: 18, status: "broken", name: "TurboSHAKE128 N=3: 5-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 4, y: 29, ram: "16 MiB", tm: 33, status: "broken", name: "TurboSHAKE128 N=4/12 (33.3%): live 256/256b sk_seed recovery in 4.18 s (7,318 eqs, 0 mismatches); 4r DL 143.6σ", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 5, y: 128, ram: "N/A",   tm: 128, status: "stopped", name: "Stopped at N=5/12 under non-co-column 16 B sponge test tweak (ker(theta) barrier; dim_2r=193 gives 9/12 zero-sums, not forgery; dim_3r>=3 UNSAT even at c=0)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-13-frontier-wave23-blake2b-1206sig-turboshake-opt193-sha256-r37-9995pct/README.md" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "broken", name: "TurboSHAKE128 N=1: O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 4, y: 33, ram: "16 MiB", tm: 33, status: "broken", name: "TurboSHAKE128 N=4/12: 2^33 T*M' (live 4.18 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 5, y: 128, ram: "N/A",   tm: 128, status: "stopped", name: "Stopped at N=5/12", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-13-frontier-wave23-blake2b-1206sig-turboshake-opt193-sha256-r37-9995pct/README.md" }
        ]
      },
      cr: {
        time: [
          { r: 3, y: 1,     ram: "<1 MiB",  tm: 1,     status: "cr", name: "LIVE 1-block 3r RFC 9861 TurboSHAKE128 collision (trial 2, 0.0002s!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/solve_turbo_r3_r4_live.py" },
          { r: 4, y: 17.01, ram: "<1 MiB",  tm: 17.01, status: "cr", name: "LIVE 1-block 4r RFC 9861 TurboSHAKE128 320-bit collision (0.009s, 2^17.01!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_turbo_r4_live.cpp" },
          { r: 5, y: 46,    ram: "<1 MiB",  tm: 46,    status: "cr", name: "5-round Keccak[1344,256] collision benchmark (QSLG EUROCRYPT 2017)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 6, y: 128,   ram: "Unbroken", tm: 128,  status: "cr-wall", name: "6-round TurboSHAKE128 (Keccak-p[1600,12] indexing) collision wall", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ],
        tm: [
          { r: 3, y: 1,     ram: "<1 MiB",  tm: 1,     status: "cr", name: "LIVE 3r TurboSHAKE128 collision (0.0002s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/solve_turbo_r3_r4_live.py" },
          { r: 4, y: 17.01, ram: "<1 MiB",  tm: 17.01, status: "cr", name: "LIVE 4r TurboSHAKE128 collision (0.009s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_turbo_r4_live.cpp" },
          { r: 5, y: 46,    ram: "<1 MiB",  tm: 46,    status: "cr", name: "5-round Keccak[1344,256] collision benchmark", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 6, y: 128,   ram: "Unbroken", tm: 128,  status: "cr-wall", name: "6-round TurboSHAKE128 collision wall", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ]
      }
    },
    minishake: {
      full: 12,
      unit: "rounds",
      xTicks: [1, 2, 3, 4, 5, 6, 7, 12],
      naive: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "naive", name: "Co-column SLH-DSA 32B ADRS on MiniSHAKE128 (violates Rule 6 Pigeonhole 8>5): N=1..4", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 4, y: 20, ram: "<1 MiB", tm: 20, status: "naive", name: "Co-column MiniSHAKE128: N=4", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 5, y: 16, ram: "<1 MiB", tm: 16, status: "naive", name: "WAVE-22 LIVE 5/12 (41.7%!) MiniSHAKE128 single-block cube break (0.00s, d=16!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 6, y: 32, ram: "<1 MiB", tm: 32, status: "naive", name: "WAVE-22 WORLD'S FIRST LIVE 6/12 (50.0%!! > 4/12 CR!) MiniSHAKE128 break (43.78s, 4.29B calls, 2^32 cube on SLH-DSA 32B ADRS!)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 7, y: 128, ram: "N/A",   tm: 128, status: "naive-stop", name: "Co-column MiniSHAKE128 stops at N=7/12", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "naive", name: "Co-column MiniSHAKE128: N=1", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 5, y: 16, ram: "<1 MiB", tm: 16, status: "naive", name: "LIVE 5/12 MiniSHAKE128 break (0.00s, 2^16 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 6, y: 32, ram: "<1 MiB", tm: 32, status: "naive", name: "WORLD'S FIRST LIVE 6/12 (50%!) MiniSHAKE128 break (43.78s, 2^32 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 7, y: 128, ram: "N/A",   tm: 128, status: "naive-stop", name: "Co-column MiniSHAKE128 stops at N=7/12", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ]
      },
      slincs: {
        time: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "broken", name: "MiniSHAKE128 (Keccak-p[800,12], r0=10): N=1 direct inversion", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 2, y: 13, ram: "<1 MiB", tm: 13, status: "broken", name: "MiniSHAKE128 N=2: 2-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 3, y: 18, ram: "<1 MiB", tm: 18, status: "broken", name: "MiniSHAKE128 N=3: 5-D cube bootstrap", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 4, y: 29, ram: "16 MiB", tm: 33, status: "broken", name: "WORLD'S FIRST MiniSHAKE128 N=4/12 (33.3%): LIVE 256/256 sk_seed recovery in 3.52s (29,862 eqs, 0 errors, rem=2^1!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 5, y: 128, ram: "N/A",   tm: 128, status: "stopped", name: "STOPPED at N=5/12 (non-co-column HRS16 ker(theta) barrier)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ],
        tm: [
          { r: 1, y: 0,  ram: "O(1)",   tm: 0,  status: "broken", name: "MiniSHAKE128 N=1: O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 4, y: 33, ram: "16 MiB", tm: 33, status: "broken", name: "MiniSHAKE128 N=4/12: 2^33 T*M' (LIVE 3.52s!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
          { r: 5, y: 128, ram: "N/A",   tm: 128, status: "stopped", name: "STOPPED at N=5/12", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ]
      },
      cr: {
        time: [
          { r: 2, y: 0,     ram: "<1 MiB",  tm: 0,     status: "cr", name: "Live 1-block 2r MiniSHAKE128 320-bit collision (0.057 s, O(1) GF(2))", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 3, y: 5.4,   ram: "<1 MiB",  tm: 5.4,   status: "cr", name: "Live 1-block 3r MiniSHAKE128 256-bit collision (0.003 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/minishake_r3_exact_sat.py" },
          { r: 4, y: 19.81, ram: "<1 MiB",  tm: 19.81, status: "cr", name: "Live 1-block 4r MiniSHAKE128 256-bit collision (0.007 s, 2^19.81 work)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_minishake_r4_live.cpp" },
          { r: 5, y: 34.01, ram: "128 KiB", tm: 34.01, status: "cr", name: "Live 5-round Keccak[800] (Keccak-p[800]) 256-bit collision (415 s, time_log2=34.01, 128 KiB RAM, devonjonte/bench-hashes#6)", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
          { r: 6, y: 128,   ram: "Unbroken", tm: 128,  status: "cr-wall", name: "6-round Keccak[800] / MiniSHAKE128 collision wall", href: "https://github.com/devonjonte/bench-hashes/issues/6" }
        ],
        tm: [
          { r: 2, y: 0,     ram: "<1 MiB",  tm: 0,     status: "cr", name: "Live 2r MiniSHAKE128 collision (0.057 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 3, y: 5.4,   ram: "<1 MiB",  tm: 5.4,   status: "cr", name: "Live 3r MiniSHAKE128 collision (0.003 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/minishake_r3_exact_sat.py" },
          { r: 4, y: 19.81, ram: "<1 MiB",  tm: 19.81, status: "cr", name: "Live 4r MiniSHAKE128 collision (0.007 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_minishake_r4_live.cpp" },
          { r: 5, y: 34.01, ram: "128 KiB", tm: 34.01, status: "cr", name: "Live 5r Keccak[800] 256-bit collision (scalar 34.01, 128 KiB RAM)", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
          { r: 6, y: 128,   ram: "Unbroken", tm: 128,  status: "cr-wall", name: "6-round Keccak[800] / MiniSHAKE128 collision wall", href: "https://github.com/devonjonte/bench-hashes/issues/6" }
        ]
      }
    },
    sha1dc: {
      full: 80,
      unit: "steps",
      xTicks: [1, 16, 33, 58, 75, 80],
      naive: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",     tm: 0,    status: "naive", name: "Naive SHA1DC: H1..17 O(1) bridge5 (0% UBC detection!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/sha1dc_live_verify.rs" },
          { r: 17, y: 0,   ram: "O(1)",     tm: 0,    status: "naive", name: "Naive SHA1DC: H17 O(1) bridge5 (0% UBC detection!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/sha1dc_live_verify.rs" },
          { r: 21, y: 80,  ram: "2^80 tbl", tm: 115.3,status: "naive", name: "Naive SHA1DC: H21..29 State-MITM (2^80; SHA1DC gives ZERO extra SLINCS protection!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/sha1dc_live_verify.rs" },
          { r: 33, y: 118, ram: "2^43 tbl", tm: 128,  status: "naive", name: "Naive SHA1DC: H33 Fractional-Word MITM (2^118; +12/32 DV UBC-bomb gives 7.47x p99 DoS!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/sha1dc_audit.py" },
          { r: 34, y: 128, ram: "N/A",      tm: 128,  status: "naive-stop", name: "Naive SHA1DC stops at N=34 (identical to SHA-1)", href: "slincs-sha1-stop.html" }
        ],
        tm: [
          { r: 1,  y: 0,    ram: "O(1)",  tm: 0,     status: "naive", name: "Naive SHA1DC: H1..17 O(1)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 17, y: 0,    ram: "O(1)",  tm: 0,     status: "naive", name: "Naive SHA1DC: H17 O(1)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 21, y: 115.3,ram: "1 MiB", tm: 115.3, status: "naive", name: "Naive SHA1DC: H21 + 1 MiB vOW (2^115.3 T*M')", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 22, y: 128,  ram: "N/A",   tm: 128,   status: "naive-stop", name: "Naive SHA1DC stops at N=22 under T*M'", href: "slincs-sha1-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,     status: "broken", name: "6-req Dual-Pipe SHA1DC: N=1..15 O(1) unread W[15] (+12-DV UBC-bomb 7.47x p99 caveat!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/sha1dc_live_verify.rs" },
          { r: 15, y: 0,   ram: "O(1)",      tm: 0,     status: "broken", name: "6-req Dual-Pipe SHA1DC: N=15 O(1)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/sha1dc_live_verify.rs" },
          { r: 16, y: 81,  ram: "2^80 tbl",  tm: 112.5, status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=16/80 (2^81; 2^112.5 in 1 MiB vOW, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 17, y: 97,  ram: "2^96 tbl",  tm: 128,   status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=17/80 (2^97, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 18, y: 113, ram: "2^112 tbl", tm: 128,   status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=18/80 (22.5%, 2^113, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 19, y: 128, ram: "N/A",       tm: 128,   status: "stopped", name: "Dual-Pipe SHA1DC STOPS at N=19/80 (exact sqrt(2^256)=2^128 wall!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" }
        ],
        tm: [
          { r: 1,  y: 0,     ram: "O(1)",  tm: 0,     status: "broken", name: "Dual-Pipe SHA1DC: N=1..15 O(1)", href: "#compliant-modes" },
          { r: 15, y: 0,     ram: "O(1)",  tm: 0,     status: "broken", name: "Dual-Pipe SHA1DC: N=15 O(1)", href: "#compliant-modes" },
          { r: 16, y: 112.5, ram: "1 MiB", tm: 112.5, status: "broken", name: "Dual-Pipe SHA1DC N=16 + 1 MiB vOW (2^112.5 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 17, y: 128,   ram: "N/A",   tm: 128,   status: "stopped", name: "Dual-Pipe SHA1DC STOPS at N=17/80 under T*M'", href: "#compliant-modes" }
        ]
      },
      cr: {
        time: [
          { r: 58, y: 33,  ram: "<1 MiB", tm: 33,  status: "cr", name: "58-step SHA1DC collision (below testt=58/65 UBC detector!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 75, y: 57,  ram: "<1 MiB", tm: 57,  status: "cr", name: "75-step SHA1DC collision (undetected below 80-step DV table!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 80, y: 74,  ram: "<1 MiB", tm: 74,  status: "cr", name: "FULL 80-step SHA1DC unmonitored-DV gap (~2^71-2^76 via I(42,0)/I(53,0)/b=1; SHAttered 2^63.1 blocked!)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ],
        tm: [
          { r: 58, y: 33,  ram: "<1 MiB", tm: 33,  status: "cr", name: "58-step SHA1DC collision", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 75, y: 57,  ram: "<1 MiB", tm: 57,  status: "cr", name: "75-step SHA1DC collision", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
          { r: 80, y: 74,  ram: "<1 MiB", tm: 74,  status: "cr", name: "FULL 80-step SHA1DC unmonitored-DV gap (~2^71-2^76)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
        ]
      }
    },
    md4: {
      full: 48,
      unit: "steps",
      xTicks: [1, 15, 20, 34, 48],
      naive: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive MD4 (violates Reqs 1 & 2): D1..19 O(1) disjoint bridge4", href: "slincs-md4-attacks.html" },
          { r: 19, y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive MD4: D19 O(1) disjoint bridge4 at m=9", href: "slincs-md4-attacks.html" },
          { r: 23, y: 32,  ram: "O(1)",   tm: 32,  status: "naive", name: "Naive MD4: D20..23 1-word overlap bridge4 (2^32)", href: "slincs-md4-attacks.html" },
          { r: 27, y: 64,  ram: "O(1)",   tm: 64,  status: "naive", name: "Naive MD4: D24..27 2-word overlap bridge4 (2^64)", href: "slincs-md4-attacks.html" },
          { r: 34, y: 96,  ram: "32 GiB", tm: 111, status: "naive", name: "Naive MD4: D28..34 State-MITM (2^96)", href: "slincs-md4-attacks.html" },
          { r: 48, y: 102, ram: "O(1)",   tm: 102, status: "naive", name: "Naive FULL 48/48 MD4 BROKEN! Leurent (FSE 2008): 2^102 O(1) RAM", href: "slincs-md4-attacks.html" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)", tm: 0,   status: "naive", name: "Naive MD4: D1..19 O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 19, y: 0,   ram: "O(1)", tm: 0,   status: "naive", name: "Naive MD4: D19 O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 23, y: 32,  ram: "O(1)", tm: 32,  status: "naive", name: "Naive MD4: D20..23 (2^32 O(1))", href: "slincs-md4-attacks.html" },
          { r: 27, y: 64,  ram: "O(1)", tm: 64,  status: "naive", name: "Naive MD4: D24..27 (2^64 O(1))", href: "slincs-md4-attacks.html" },
          { r: 31, y: 96,  ram: "O(1)", tm: 96,  status: "naive", name: "Naive MD4: D28..31 (2^96 O(1))", href: "slincs-md4-attacks.html" },
          { r: 48, y: 102, ram: "O(1)", tm: 102, status: "naive", name: "Naive FULL 48/48 MD4 BROKEN! Leurent (FSE 2008): 2^102 O(1) RAM", href: "slincs-md4-attacks.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",     tm: 0,   status: "broken", name: "6-req Dual-Pipe MD4 (256b key): N=1..15 O(1) unread M[15]", href: "#compliant-modes" },
          { r: 15, y: 0,   ram: "O(1)",     tm: 0,   status: "broken", name: "6-req Dual-Pipe MD4: N=15 O(1)", href: "#compliant-modes" },
          { r: 18, y: 64,  ram: "2^64 tbl", tm: 96,  status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=16..18 (2^64!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_md5_n23_md4_n22.py" },
          { r: 19, y: 80,  ram: "2^80 tbl", tm: 111, status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=19 (2^80!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_md5_n23_md4_n22.py" },
          { r: 22, y: 97,  ram: "2^64 tbl", tm: 128, status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=20..22/48 (45.8%, 2^97, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_md5_n23_md4_n22.py" },
          { r: 23, y: 128, ram: "N/A",      tm: 128, status: "stopped", name: "Dual-Pipe MD4 RESCUES MD4 — STOPS at N=23/48 (still kills Leurent 48/48!)", href: "#compliant-modes" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "Dual-Pipe MD4: N=1..15 O(1)", href: "#compliant-modes" },
          { r: 15, y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "Dual-Pipe MD4: N=15 O(1)", href: "#compliant-modes" },
          { r: 19, y: 111, ram: "32 GiB", tm: 111, status: "broken", name: "Dual-Pipe MD4: N=16..19 (2^111 T*M', 100/100 live)", href: "#compliant-modes" },
          { r: 20, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "Dual-Pipe MD4 STOPS at N=20/48 under T*M'", href: "#compliant-modes" }
        ]
      },
      cr: {
        time: [
          { r: 32, y: 0, ram: "<1 MiB", tm: 0, status: "cr", name: "32-step MD4 collision (instant)", href: "slincs-md4-attacks.html" },
          { r: 48, y: 2, ram: "<1 MiB", tm: 2, status: "cr", name: "FULL 48-step MD4 collision (Wang et al. 2005: ~2^2 compressions, microseconds!)", href: "slincs-md4-attacks.html" }
        ],
        tm: [
          { r: 32, y: 0, ram: "<1 MiB", tm: 0, status: "cr", name: "32-step MD4 collision", href: "slincs-md4-attacks.html" },
          { r: 48, y: 2, ram: "<1 MiB", tm: 2, status: "cr", name: "FULL 48-step MD4 collision (~2^2)", href: "slincs-md4-attacks.html" }
        ]
      }
    },
    sha256: {
      full: 64,
      unit: "steps",
      xTicks: [1, 16, 23, 32, 39, 48, 64],
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,   status: "broken", name: "S1..8: unread W[15] flip (0 compressions)", href: "slincs-sha256-attacks.html#s1-16" },
          { r: 16, y: 0,   ram: "O(1)",      tm: 0,   status: "broken", name: "S9..16: exact O(1) 8-step bridge (<20 us)", href: "slincs-sha256-attacks.html#s1-16" },
          { r: 17, y: 10,  ram: "O(1)",      tm: 10,  status: "broken", name: "S17: bridge [2..9] + W[1]-s0(W[1])=K (13.5 ms live)", href: "slincs-sha256-attacks.html#s17" },
          { r: 18, y: 32,  ram: "O(1)",      tm: 32,  status: "broken", name: "S18: bridge [3..10] + O(1) W[17] solver (2^32)", href: "slincs-sha256-attacks.html#s18" },
          { r: 19, y: 49,  ram: "2^48 tbl",  tm: 64,  status: "broken", name: "S19: 64-bit Bridge-MITM (2^49 time; 2^64 in O(1) RAM)", href: "slincs-sha256-attacks.html#s19" },
          { r: 20, y: 65,  ram: "2^64 tbl",  tm: 96,  status: "broken", name: "S20: Double-Bridge m=4 (2^65 time; 2^96 in O(1) RAM)", href: "slincs-sha256-attacks.html#s20-23" },
          { r: 21, y: 81,  ram: "2^80 tbl",  tm: 128, status: "broken", name: "S21: Double-Bridge m=4 (2^81 time, 2^80 RAM)", href: "slincs-sha256-attacks.html#s20-23" },
          { r: 22, y: 97,  ram: "2^96 tbl",  tm: 128, status: "broken", name: "S22: Double-Bridge m=5 (2^97 time, 2^96 RAM)", href: "slincs-sha256-attacks.html#s20-23" },
          { r: 23, y: 113, ram: "2^112 tbl", tm: 128, status: "broken", name: "S23: Double-Bridge m=5 (2^113 time, 2^112 RAM)", href: "slincs-sha256-attacks.html#s20-23" },
          { r: 24, y: 128, ram: "N/A",       tm: 128, status: "stopped", name: "STOPPED at N=24: hits exact sqrt(2^256)=2^128 wall", href: "slincs-sha256-stop.html" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "S1..8: unread W[15] flip (O(1) RAM)", href: "slincs-sha256-attacks.html#s1-16" },
          { r: 16, y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "S9..16: exact 8-step bridge (O(1) RAM)", href: "slincs-sha256-attacks.html#s1-16" },
          { r: 17, y: 10,  ram: "O(1)", tm: 10,  status: "broken", name: "S17: bridge [2..9] + W[1]-s0(W[1])=K (O(1) RAM)", href: "slincs-sha256-attacks.html#s17" },
          { r: 18, y: 32,  ram: "O(1)", tm: 32,  status: "broken", name: "S18: 2^32 time in O(1) RAM", href: "slincs-sha256-attacks.html#s18" },
          { r: 19, y: 64,  ram: "O(1)", tm: 64,  status: "broken", name: "S18-style O(1) RAM check of W[16],W[18] (2^64 T*M')", href: "slincs-sha256-attacks.html#s18" },
          { r: 20, y: 91.3, ram: "1 MiB", tm: 91.3, status: "broken", name: "S20 + 1 MiB vOW golden-collision search (2^91.3 T*M')", href: "slincs-sha256-attacks.html#s20-23" },
          { r: 21, y: 115.3, ram: "1 MiB", tm: 115.3, status: "broken", name: "S21 + 1 MiB vOW golden-collision search (2^115.3 T*M')", href: "slincs-sha256-attacks.html#s20-23" },
          { r: 22, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=22 under HashSmash T*M' scalar (1 MiB vOW = 2^139.3)", href: "slincs-sha256-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 24, y: 12,    ram: "<1 MiB",   tm: 12,    status: "cr", name: "24-step SHA-256 collision (Sanadhya-Sarkar 2008, practical)", href: "https://www.yukon.org/hashsmash" },
          { r: 31, y: 31.61, ram: "32 GiB",   tm: 46.51, status: "cr", name: "31-step SHA-256 collision (HashSmash sha256-r31: 2^31.61)", href: "https://www.yukon.org/hashsmash" },
          { r: 32, y: 39.96, ram: "256 GiB",  tm: 57.96, status: "cr", name: "32-step SHA-256 collision (HashSmash sha256-r32: 2^39.96)", href: "https://www.yukon.org/hashsmash" },
          { r: 37, y: 56.29, ram: "1 MiB",    tm: 56.29, status: "cr", name: "37-step SHA-256 collision (HashSmash sha256-r37: 2^56.29)", href: "https://www.yukon.org/hashsmash" },
          { r: 38, y: 54.80, ram: "7.4 GiB",  tm: 61.97, status: "cr", name: "38-step real collision (Goldzweig ePrint 2026/2913: 2^54.8; HashSmash 1 MiB: 2^61.97)", href: "https://github.com/devonjonte/bench-hashes/issues/5" },
          { r: 39, y: 85.33, ram: "1 MiB",    tm: 85.33, status: "cr", name: "39-step SHA-256 collision (HashSmash sha256-r39: 2^85.33; Porechna et al.)", href: "https://github.com/devonjonte/bench-hashes/issues/4" },
          { r: 40, y: 128,   ram: "Unbroken", tm: 128,   status: "cr-wall", name: "40-step SHA-256 collision wall (Lean 4 + 2^40 DP + drat-trim, blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ],
        tm: [
          { r: 24, y: 12,    ram: "<1 MiB",   tm: 12,    status: "cr", name: "24-step SHA-256 collision (practical)", href: "https://www.yukon.org/hashsmash" },
          { r: 31, y: 46.51, ram: "32 GiB",   tm: 46.51, status: "cr", name: "31-step SHA-256 collision (HashSmash T*M' = 46.51)", href: "https://www.yukon.org/hashsmash" },
          { r: 37, y: 56.29, ram: "1 MiB",    tm: 56.29, status: "cr", name: "37-step SHA-256 collision (HashSmash T*M' = 56.29)", href: "https://www.yukon.org/hashsmash" },
          { r: 38, y: 61.97, ram: "1.0 MiB",  tm: 61.97, status: "cr", name: "38-step SHA-256 collision (HashSmash T*M' = 61.97)", href: "https://github.com/devonjonte/bench-hashes/issues/5" },
          { r: 39, y: 85.33, ram: "1 MiB",    tm: 85.33, status: "cr", name: "39-step SHA-256 collision (HashSmash T*M' = 85.33)", href: "https://github.com/devonjonte/bench-hashes/issues/4" },
          { r: 40, y: 128,   ram: "Unbroken", tm: 128,   status: "cr-wall", name: "40-step SHA-256 collision wall (blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ]
      }
    },
    sha1: {
      full: 80,
      unit: "steps",
      xTicks: [1, 16, 33, 48, 64, 80],
      naive: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,    status: "naive", name: "Naive SHA-1 (violates Reqs 1 & 2): H1..17 O(1) bridge5", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 17, y: 0,   ram: "O(1)",      tm: 0,    status: "naive", name: "Naive SHA-1: H17 bridge5 [3..7] (<10 us live)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 18, y: 32,  ram: "O(1)",      tm: 32,   status: "naive", name: "Naive SHA-1: H18 Double-Bridge (2^32)", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 19, y: 49,  ram: "2^48 tbl",  tm: 64,   status: "naive", name: "Naive SHA-1: H19 Double-Bridge MITM (2^49)", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 20, y: 65,  ram: "2^64 tbl",  tm: 91.3, status: "naive", name: "Naive SHA-1: H20 Double-Bridge MITM (2^65)", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 21, y: 80,  ram: "2^80 tbl",  tm: 115.3,status: "naive", name: "Naive SHA-1: H21..29 160-bit State-MITM (2^80)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 29, y: 80,  ram: "2^80 tbl",  tm: 128,  status: "naive", name: "Naive SHA-1: H29 160-bit State-MITM (2^80)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 30, y: 86,  ram: "2^74 tbl",  tm: 128,  status: "naive", name: "Naive SHA-1: H30 Fractional-Word MITM (2^86)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 31, y: 96,  ram: "2^64 tbl",  tm: 128,  status: "naive", name: "Naive SHA-1: H31 Direct State-MITM (2^96)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 32, y: 108, ram: "2^52 tbl",  tm: 128,  status: "naive", name: "Naive SHA-1: H32 Fractional-Word MITM (2^108)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 33, y: 118, ram: "2^43 tbl",  tm: 128,  status: "naive", name: "Naive SHA-1: H33 Fractional-Word MITM (2^118)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 34, y: 128, ram: "N/A",       tm: 128,  status: "naive-stop", name: "Naive SHA-1 stops at N=34", href: "slincs-sha1-stop.html" }
        ],
        tm: [
          { r: 1,  y: 0,    ram: "O(1)",  tm: 0,     status: "naive", name: "Naive SHA-1: H1..17 O(1) RAM", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 17, y: 0,    ram: "O(1)",  tm: 0,     status: "naive", name: "Naive SHA-1: H17 O(1) RAM", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 18, y: 32,   ram: "O(1)",  tm: 32,    status: "naive", name: "Naive SHA-1: H18 (2^32 O(1))", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 19, y: 64,   ram: "O(1)",  tm: 64,    status: "naive", name: "Naive SHA-1: H19 (2^64 O(1))", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 20, y: 91.3, ram: "1 MiB", tm: 91.3,  status: "naive", name: "Naive SHA-1: H20 + 1 MiB vOW (2^91.3 T*M')", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 21, y: 115.3,ram: "1 MiB", tm: 115.3, status: "naive", name: "Naive SHA-1: H21 + 1 MiB vOW (2^115.3 T*M')", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 22, y: 128,  ram: "N/A",   tm: 128,   status: "naive-stop", name: "Naive SHA-1 stops at N=22 under T*M'", href: "slincs-sha1-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,     status: "broken", name: "6-req Dual-Pipe SHA-1: N=1..15 O(1) unread W[15]", href: "#compliant-modes" },
          { r: 15, y: 0,   ram: "O(1)",      tm: 0,     status: "broken", name: "6-req Dual-Pipe SHA-1: N=15 O(1)", href: "#compliant-modes" },
          { r: 16, y: 81,  ram: "2^80 tbl",  tm: 112.5, status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=16/80 (2^81; 2^112.5 in 1 MiB vOW, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 17, y: 97,  ram: "2^96 tbl",  tm: 128,   status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=17/80 (2^97, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 18, y: 113, ram: "2^112 tbl", tm: 128,   status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=18/80 (22.5%, 2^113, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 19, y: 128, ram: "N/A",       tm: 128,   status: "stopped", name: "Dual-Pipe SHA-1 STOPS at N=19/80 (exact sqrt(2^256)=2^128 wall!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" }
        ],
        tm: [
          { r: 1,  y: 0,     ram: "O(1)",  tm: 0,     status: "broken", name: "Dual-Pipe SHA-1: N=1..15 O(1)", href: "#compliant-modes" },
          { r: 15, y: 0,     ram: "O(1)",  tm: 0,     status: "broken", name: "Dual-Pipe SHA-1: N=15 O(1)", href: "#compliant-modes" },
          { r: 16, y: 112.5, ram: "1 MiB", tm: 112.5, status: "broken", name: "Dual-Pipe SHA-1 N=16 + 1 MiB vOW (2^112.5 T*M')", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
          { r: 17, y: 128,   ram: "N/A",   tm: 128,   status: "stopped", name: "Dual-Pipe SHA-1 STOPS at N=17/80 under T*M'", href: "#compliant-modes" }
        ]
      },
      cr: {
        time: [
          { r: 58, y: 33,   ram: "<1 MiB", tm: 33,   status: "cr", name: "58-step SHA-1 collision (Biham et al. / Wang et al.)", href: "slincs-sha1-stop.html" },
          { r: 75, y: 57,   ram: "<1 MiB", tm: 57,   status: "cr", name: "75-step SHA-1 freestart / collision (Stevens et al.)", href: "slincs-sha1-stop.html" },
          { r: 80, y: 63.1, ram: "<1 MiB", tm: 63.1, status: "cr", name: "FULL 80-step SHA-1 real collision (SHAttered CRYPTO 2017; Shambles 2^63.4)", href: "slincs-sha1-stop.html" }
        ],
        tm: [
          { r: 58, y: 33,   ram: "<1 MiB", tm: 33,   status: "cr", name: "58-step SHA-1 collision", href: "slincs-sha1-stop.html" },
          { r: 75, y: 57,   ram: "<1 MiB", tm: 57,   status: "cr", name: "75-step SHA-1 collision", href: "slincs-sha1-stop.html" },
          { r: 80, y: 63.1, ram: "<1 MiB", tm: 63.1, status: "cr", name: "FULL 80-step SHA-1 collision (SHAttered 2^63.1)", href: "slincs-sha1-stop.html" }
        ]
      }
    },
    md5: {
      full: 64,
      unit: "steps",
      xTicks: [1, 15, 23, 32, 46, 64],
      naive: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,   status: "naive", name: "Naive MD5 (violates Reqs 1 & 2): M1..22 O(1) bridge4", href: "slincs-md5-attacks.html#m1-22" },
          { r: 22, y: 0,   ram: "O(1)",      tm: 0,   status: "naive", name: "Naive MD5: M22 O(1) disjoint bridge4", href: "slincs-md5-attacks.html#m1-22" },
          { r: 25, y: 32,  ram: "O(1)",      tm: 32,  status: "naive", name: "Naive MD5: M23..25 1-word overlap bridge4 (2^32)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 28, y: 64,  ram: "O(1)",      tm: 64,  status: "naive", name: "Naive MD5: M26..28 2-word overlap bridge4 (2^64)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 30, y: 64,  ram: "2^64 tbl",  tm: 96,  status: "naive", name: "Naive MD5: M29..30 128-bit State-MITM (2^64)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 31, y: 96,  ram: "32 GiB",    tm: 111, status: "naive", name: "Naive MD5: M31..43 Q_15 State-MITM (2^96, 32 GiB)", href: "slincs-md5-attacks.html#m31-43" },
          { r: 46, y: 96,  ram: "32 GiB",    tm: 111, status: "naive", name: "Naive MD5 (Pass-2 Advance): M44..46 R1 IF-Abs + MITM (2^96, 100/100 live)", href: "slincs-md5-attacks.html#m44-46" },
          { r: 47, y: 128, ram: "N/A",       tm: 128, status: "naive-stop", name: "Naive MD5 stops at N=47 (-short 1-block; *2-block 64/64 falls at 2^123.4)", href: "slincs-md5-stop.html" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive MD5: M1..22 O(1) RAM", href: "slincs-md5-attacks.html#m1-22" },
          { r: 22, y: 0,   ram: "O(1)",   tm: 0,   status: "naive", name: "Naive MD5: M22 O(1) RAM", href: "slincs-md5-attacks.html#m1-22" },
          { r: 25, y: 32,  ram: "O(1)",   tm: 32,  status: "naive", name: "Naive MD5: M23..25 (2^32 O(1))", href: "slincs-md5-attacks.html#m23-30" },
          { r: 28, y: 64,  ram: "O(1)",   tm: 64,  status: "naive", name: "Naive MD5: M26..28 (2^64 O(1))", href: "slincs-md5-attacks.html#m23-30" },
          { r: 31, y: 96,  ram: "O(1)",   tm: 96,  status: "naive", name: "Naive MD5: M29..31 (2^96 O(1))", href: "slincs-md5-attacks.html#m23-30" },
          { r: 46, y: 111, ram: "32 GiB", tm: 111, status: "naive", name: "Naive MD5: M32..46 (2^111 T*M', 100/100 live)", href: "slincs-md5-attacks.html#m44-46" },
          { r: 47, y: 128, ram: "N/A",    tm: 128, status: "naive-stop", name: "Naive MD5 stops at N=47 (-short)", href: "slincs-md5-stop.html" }
        ]
      },
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",     tm: 0,   status: "broken", name: "6-req Dual-Pipe MD5 (256b key): N=1..15 O(1) unread M[15]", href: "#compliant-modes" },
          { r: 15, y: 0,   ram: "O(1)",     tm: 0,   status: "broken", name: "6-req Dual-Pipe MD5: N=15 O(1)", href: "#compliant-modes" },
          { r: 20, y: 64,  ram: "2^64 tbl", tm: 96,  status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=16..20 (2^64!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_md5_n23_md4_n22.py" },
          { r: 22, y: 80,  ram: "2^80 tbl", tm: 111, status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=21..22 (2^80!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_md5_n23_md4_n22.py" },
          { r: 23, y: 97,  ram: "2^64 tbl", tm: 128, status: "broken", name: "NEW CONST_A Double-Bridge MITM: N=23/64 (35.9%, 2^97, 100/100 live!)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_md5_n23_md4_n22.py" },
          { r: 24, y: 128, ram: "N/A",      tm: 128, status: "stopped", name: "Dual-Pipe MD5 STOPS at N=24/64 (still kills 2-block full 64/64!)", href: "#compliant-modes" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "Dual-Pipe MD5: N=1..15 O(1)", href: "#compliant-modes" },
          { r: 15, y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "Dual-Pipe MD5: N=15 O(1)", href: "#compliant-modes" },
          { r: 22, y: 111, ram: "32 GiB", tm: 111, status: "broken", name: "Dual-Pipe MD5: N=16..22 (2^111 T*M', 100/100 live)", href: "#compliant-modes" },
          { r: 23, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "Dual-Pipe MD5 STOPS at N=23/64 under T*M'", href: "#compliant-modes" }
        ]
      },
      cr: {
        time: [
          { r: 48, y: 10, ram: "<1 MiB", tm: 10, status: "cr", name: "48-step MD5 collision (instant)", href: "slincs-md5-stop.html" },
          { r: 64, y: 18, ram: "<1 MiB", tm: 18, status: "cr", name: "FULL 64-step MD5 collision (2^18, milliseconds; Wang-Yu / Xie-Feng / Stevens)", href: "slincs-md5-stop.html" }
        ],
        tm: [
          { r: 48, y: 10, ram: "<1 MiB", tm: 10, status: "cr", name: "48-step MD5 collision", href: "slincs-md5-stop.html" },
          { r: 64, y: 18, ram: "<1 MiB", tm: 18, status: "cr", name: "FULL 64-step MD5 collision (2^18, ms)", href: "slincs-md5-stop.html" }
        ]
      }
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

  function showTip(evt, pt, cfg, mode) {
    const pct = ((pt.r / cfg.full) * 100).toFixed(1);
    const metricLabel = mode === "time" ? "Time log₂(T)" : "HashSmash log₂(T × M′)";
    const costStr = pt.y >= 128 ? "≥ 128 (target ceiling)" : pt.y.toFixed(pt.y % 1 === 0 ? 0 : 2);
    tip.innerHTML =
      `<strong>${pt.r} / ${cfg.full} ${cfg.unit} (${pct}%)</strong><br>` +
      `${metricLabel}: <strong>${costStr}</strong> · RAM: ${pt.ram}<br>` +
      `${pt.name}<br><span style="color:#93c5fd">Click to open details</span>`;
    tip.style.display = "block";
    moveTip(evt);
  }
  function moveTip(evt) {
    const x = Math.min(window.innerWidth - 320, evt.clientX + 14);
    const y = Math.max(10, evt.clientY - 12);
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip() { tip.style.display = "none"; }

  function renderChart(svgId, key, mode) {
    const svg = document.getElementById(svgId);
    svg.innerHTML = "";
    const cfg = DATA[key];
    const W = 560, H = 350;
    const pad = { l: 54, r: 22, t: 22, b: 48 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    const yMax = 144;
    const xOf = (r) => pad.l + ((r - 0.5) / cfg.full) * pw;
    const yOf = (v) => pad.t + ph * (1 - v / yMax);

    const bands = [
      [0, 64, "#ff6565", 0.055],
      [64, 96, "#f38d7d", 0.055],
      [96, 120, "#efb46e", 0.06],
      [120, 144, "#8dd3ac", 0.08]
    ];
    for (const [y0, y1, col, op] of bands) {
      svg.appendChild(el("rect", { x: pad.l, y: yOf(y1), width: pw, height: yOf(y0) - yOf(y1), fill: col, opacity: op }));
    }

    const slPts = cfg.slincs[mode];
    const crPts = cfg.cr[mode];
    const stopR = slPts[slPts.length - 1].r;
    const crBroken = crPts.filter((p) => p.status === "cr");
    const lastCrR = crBroken[crBroken.length - 1].r;
    if (lastCrR >= stopR) {
      const gx1 = xOf(stopR), gx2 = xOf(lastCrR + (key === "blake3" ? 0.35 : 0));
      svg.appendChild(el("rect", {
        x: gx1, y: yOf(128), width: Math.max(8, gx2 - gx1), height: yOf(0) - yOf(128),
        fill: "#0f766e", opacity: 0.07
      }));
      if (key === "sha256") {
        const midX = (gx1 + gx2) / 2 - 2;
        svg.appendChild(el("text", { x: midX, y: yOf(88), "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, "SLINCS safe"));
        svg.appendChild(el("text", { x: midX, y: yOf(88) + 13, "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, "while CR falls"));
        svg.appendChild(el("text", { x: midX, y: yOf(88) + 26, "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, `(+${lastCrR - stopR + 1} steps)`));
      }
    }

    for (const yv of [0, 32, 64, 96, 128]) {
      const yy = yOf(yv);
      svg.appendChild(el("line", {
        x1: pad.l, x2: W - pad.r, y1: yy, y2: yy,
        stroke: yv === 128 ? "#111827" : "#9ca3af",
        "stroke-opacity": yv === 128 ? 0.55 : 0.28,
        "stroke-dasharray": yv === 128 ? "5 4" : "none"
      }));
      svg.appendChild(el("text", { x: pad.l - 8, y: yy + 4, "text-anchor": "end", class: "chart-tick" }, yv));
    }
    svg.appendChild(el("text", {
      x: W - pad.r - 4, y: yOf(128) + 14, "text-anchor": "end", class: "chart-ann", fill: "#374151"
    }, "2¹²⁸ target security level"));

    for (const rv of cfg.xTicks) {
      const xx = xOf(rv);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: yOf(0), y2: yOf(0) + 5, stroke: "#6b7280" }));
      svg.appendChild(el("text", { x: xx, y: yOf(0) + 19, "text-anchor": "middle", class: "chart-tick" }, rv));
    }
    const xFull = xOf(cfg.full);
    svg.appendChild(el("line", { x1: xFull, x2: xFull, y1: pad.t, y2: yOf(0), stroke: "#6b7280", "stroke-dasharray": "3 4", "stroke-opacity": 0.45 }));

    svg.appendChild(el("line", { x1: pad.l, x2: pad.l, y1: pad.t, y2: yOf(0), stroke: "#4b5563" }));
    svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: yOf(0), y2: yOf(0), stroke: "#4b5563" }));
    svg.appendChild(el("text", {
      transform: `translate(15 ${pad.t + ph / 2}) rotate(-90)`,
      "text-anchor": "middle", class: "chart-label"
    }, mode === "time" ? "log₂(T) compressions" : "log₂(T × M′)  [M′ ≥ 1 MiB]"));
    svg.appendChild(el("text", {
      x: pad.l + pw / 2, y: H - 8, "text-anchor": "middle", class: "chart-label"
    }, `${cfg.unit} attacked → (full = ${cfg.full})`));

    const nvPts = cfg.naive ? cfg.naive[mode] : null;
    const nvStopR = nvPts && nvPts[nvPts.length - 1].status === "naive-stop" ? nvPts[nvPts.length - 1].r : null;
    const crWallR = crPts.find((p) => p.status === "cr-wall") ? crPts.find((p) => p.status === "cr-wall").r : null;
    const sameStopCrNv = nvStopR !== null && crWallR !== null && nvStopR === crWallR;

    const crPath = crPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) - (sameStopCrNv && p.status === "cr-wall" ? 9 : 0)).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: crPath, fill: "none", stroke: "#c2410c", "stroke-width": 2.2, "stroke-dasharray": "6 4" }));

    if (nvPts) {
      const nvPath = nvPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) + (sameStopCrNv && p.status === "naive-stop" ? 9 : 0)).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
      svg.appendChild(el("path", { d: nvPath, fill: "none", stroke: "#7c3aed", "stroke-width": 2.2, "stroke-dasharray": "3 3" }));
    }

    const slPath = slPts.map((p, i) => `${i ? "L" : "M"} ${xOf(p.r).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: slPath, fill: "none", stroke: "#0f766e", "stroke-width": 2.8 }));

    for (const p of crPts) {
      const cx = xOf(p.r), cy = yOf(p.y);
      const isFullBreak = p.r === cfg.full && p.y < 128;
      const node = isFullBreak
        ? makeBoom(cx, cy, 1.08)
        : (p.status === "cr-wall"
          ? makeCheckBurst(sameStopCrNv ? cx - 9 : cx, cy, 0.94)
          : el("circle", { cx, cy, r: 5, fill: "#fff", stroke: "#c2410c", "stroke-width": 2.2, class: "pt-click" }));
      node.addEventListener("mouseenter", (e) => showTip(e, p, cfg, mode));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => { window.location.href = p.href; });
      svg.appendChild(node);
    }

    if (nvPts) {
      for (const p of nvPts) {
        const cx = xOf(p.r), cy = yOf(p.y);
        const isFullBreak = p.r === cfg.full && p.y < 128;
        const node = isFullBreak
          ? makeBoom(cx, cy, 1.12)
          : (p.status === "naive-stop"
            ? makeCheckBurst(sameStopCrNv ? cx + 9 : cx, cy, 0.94)
            : el("polygon", {
                points: `${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`,
                fill: "#7c3aed", stroke: "#fff", "stroke-width": 1.2, class: "pt-click"
              }));
        node.addEventListener("mouseenter", (e) => showTip(e, p, cfg, mode));
        node.addEventListener("mousemove", moveTip);
        node.addEventListener("mouseleave", hideTip);
        node.addEventListener("click", () => { window.location.href = p.href; });
        svg.appendChild(node);
      }
      const nvStop = nvPts[nvPts.length - 1];
      if (nvStop.status === "naive-stop") {
        const dx = (key === "chacha" || key === "aes256" || key === "aes") ? 20 : (key === "minishake" || key === "sha3" ? 24 : (sameStopCrNv ? 14 : 0));
        const dy = -15;
        svg.appendChild(el("text", {
          x: xOf(nvStop.r) + dx, y: yOf(128) + dy, "text-anchor": "middle", class: "chart-ann", fill: "#7c3aed"
        }, `Naive N=${nvStop.r}`));
      }
    }

    for (const p of slPts) {
      const cx = xOf(p.r), cy = yOf(p.y);
      const isFullBreak = p.r === cfg.full && p.y < 128;
      const node = isFullBreak
        ? makeBoom(cx, cy, 1.15)
        : (p.status === "stopped"
          ? makeCheckBurst(cx, cy, 1.12)
          : el("circle", { cx, cy, r: 5.5, fill: "#0f766e", stroke: "#fff", "stroke-width": 1.5, class: "pt-click" }));
      node.addEventListener("mouseenter", (e) => showTip(e, p, cfg, mode));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => { window.location.href = p.href; });
      svg.appendChild(node);
    }

    const stopPt = slPts[slPts.length - 1];
    if (stopPt.status === "stopped") {
      const lbl = nvPts ? `5-req N=${stopPt.r}` : `STOP N=${stopPt.r}`;
      svg.appendChild(el("text", {
        x: xOf(stopPt.r), y: yOf(128) - 15, "text-anchor": "middle", class: "chart-ann", fill: "#14532d"
      }, lbl));
    }
    if (key === "blake3") {
      svg.appendChild(el("text", { x: xOf(2) + 9, y: yOf(62.62) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=2 (62.6)"));
      svg.appendChild(el("text", { x: xOf(2) + 9, y: yOf(32) + 4, class: "chart-ann", fill: "#7c3aed" }, "Naive r=2 (32)"));
      svg.appendChild(el("text", { x: xOf(3) - 6, y: yOf(128) - 27, "text-anchor": "middle", class: "chart-ann", fill: "#c2410c" }, "CR wall r=3"));
    } else if (key === "sha3") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(111.87) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (111.9)"));
      svg.appendChild(el("text", { x: xOf(7) + 9, y: yOf(68) + 4, class: "chart-ann", fill: "#7c3aed" }, "Co-col r=7 (68)"));
      svg.appendChild(el("text", { x: xOf(7) + 2, y: yOf(128) - 27, "text-anchor": "middle", class: "chart-ann", fill: "#c2410c" }, "CR wall r=7"));
    } else if (key === "chacha") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(104) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (~104)"));
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(77.4) + 4, class: "chart-ann", fill: "#7c3aed" }, "Naive r=6 (77.4)"));
    } else if (key === "aes256") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(56) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (56)"));
      svg.appendChild(el("text", { x: xOf(6) - 9, y: yOf(120) + 4, "text-anchor": "end", class: "chart-ann", fill: "#7c3aed" }, "Naive r=6 (120)"));
    } else if (key === "ascon") {
      svg.appendChild(el("text", { x: xOf(4) - 9, y: yOf(103) + 4, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "CR r=4 (103)"));
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(109) + 4, class: "chart-ann", fill: "#7c3aed" }, "Naive 128b r=5 (109)"));
    } else if (key === "aes") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(56) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (56)"));
      svg.appendChild(el("text", { x: xOf(6) - 9, y: yOf(120) + 4, "text-anchor": "end", class: "chart-ann", fill: "#7c3aed" }, "Naive r=6 (120)"));
    } else if (key === "sha256") {
      svg.appendChild(el("text", { x: xOf(39) + 8, y: yOf(85.33) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=39 (85.3)"));
      svg.appendChild(el("text", { x: xOf(40), y: yOf(128) - 15, "text-anchor": "middle", class: "chart-ann", fill: "#c2410c" }, "CR wall r=40"));
    } else if (key === "sha1") {
      svg.appendChild(el("text", { x: xOf(80) - 14, y: yOf(63.1) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "FULL 80/80 CR (63.1)"));
    } else if (key === "md5") {
      svg.appendChild(el("text", { x: xOf(64) - 14, y: yOf(18) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "FULL 64/64 CR (18)"));
    } else if (key === "turboshake") {
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(46) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=5 (46)"));
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(36) + 4, class: "chart-ann", fill: "#7c3aed" }, "Co-col r=6 (36)"));
    } else if (key === "minishake") {
      svg.appendChild(el("text", { x: xOf(4) + 9, y: yOf(19.81) + 4, class: "chart-ann", fill: "#c2410c" }, "LIVE CR r=4 (19.8)"));
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(36) + 4, class: "chart-ann", fill: "#7c3aed" }, "Co-col r=5 (36)"));
      svg.appendChild(el("text", { x: xOf(6), y: yOf(128) - 27, "text-anchor": "middle", class: "chart-ann", fill: "#c2410c" }, "CR wall r=6"));
    } else if (key === "sha1dc") {
      svg.appendChild(el("text", { x: xOf(80) - 14, y: yOf(74) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "Unmonitored-DV CR (~74)"));
    } else if (key === "md4") {
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(102) - 10, "text-anchor": "end", class: "chart-ann", fill: "#7c3aed" }, "Naive FULL 48/48 (102)"));
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(2) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "FULL 48/48 CR (2)"));
    }
  }

  function renderOverview(mode) {
    const svg = document.getElementById("svg-overview");
    if (!svg) return;
    svg.innerHTML = "";
    const items = [
      { key: "blake3",     label: "BLAKE3 (7 r)",         full: 7,  cr: 2,  naive: 2,                          hard: 1 },
      { key: "chacha",     label: "ChaCha (20 r)",        full: 20, cr: 6,  naive: 6,                          hard: 3 },
      { key: "sha3",       label: "SHA-3 (24 r)",         full: 24, cr: 6,  naive: 7,                          hard: 4 },
      { key: "ascon",      label: "Ascon (12 r)",         full: 12, cr: 4,  naive: 5,                          hard: 2 },
      { key: "aes256",     label: "AES-256 (14 r)",       full: 14, cr: 6,  naive: 6,                          hard: 3 },
      { key: "sha1",       label: "SHA-1 (80 s)",         full: 80, cr: 80, naive: mode === "time" ? 33 : 21,  hard: mode === "time" ? 18 : 16 },
      { key: "sha1dc",     label: "SHA1DC (80 s)",        full: 80, cr: 80, naive: mode === "time" ? 33 : 21,  hard: mode === "time" ? 18 : 16 },
      { key: "aes",        label: "AES-128 (10 r)",       full: 10, cr: 6,  naive: 6,                          hard: 3 },
      { key: "turboshake", label: "TurboSHAKE128 (12 r)", full: 12, cr: 5,  naive: 7,                          hard: 4 },
      { key: "minishake",  label: "MiniSHAKE128 (12 r)",  full: 12, cr: 5,  naive: 6,                          hard: 4 },
      { key: "md5",        label: "MD5 (64 s)",           full: 64, cr: 64, naive: 46,                         hard: mode === "time" ? 23 : 22 },
      { key: "sha256",     label: "SHA-256 (64 s)",       full: 64, cr: 39, naive: null,                       hard: mode === "time" ? 23 : 21 },
      { key: "md4",        label: "MD4 (48 s)",           full: 48, cr: 48, naive: 48,                         hard: mode === "time" ? 22 : 19 }
    ];
    const W = 1120, H = 560;
    const pad = { l: 138, r: 96, t: 38, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    const rowH = ph / items.length;
    const xOf = (pct) => pad.l + (pct / 100) * pw;

    // Legend across top of overview chart
    const leg = [
      ["#c2410c", "Collision Resistance (CR)"],
      ["#7c3aed", "Naive SLINCS (shown when different)"],
      ["#0f766e", "Hardened SLINCS (P1–P5)"]
    ];
    let lx = pad.l;
    for (const [col, txt] of leg) {
      svg.appendChild(el("rect", { x: lx, y: 10, width: 13, height: 10, rx: 2, fill: col }));
      svg.appendChild(el("text", { x: lx + 18, y: 19, class: "chart-ann", fill: "#374151" }, txt));
      lx += txt.length * 6.5 + 34;
    }
    svg.appendChild(makeCheckBurst(lx + 7, 15, 0.68));
    svg.appendChild(el("text", { x: lx + 19, y: 19, class: "chart-ann", fill: "#14532d" }, "Reaches 2¹²⁸"));
    lx += 116;
    svg.appendChild(makeBoom(lx + 7, 15, 0.68));
    svg.appendChild(el("text", { x: lx + 19, y: 19, class: "chart-ann", fill: "#991b1b" }, "Full-round break"));

    // Vertical grid lines (0%, 20%, 40%, 60%, 80%, 100%)
    for (const pct of [0, 20, 40, 60, 80, 100]) {
      const xx = xOf(pct);
      svg.appendChild(el("line", {
        x1: xx, x2: xx, y1: pad.t, y2: H - pad.b,
        stroke: pct === 100 ? "#b91c1c" : "#d1d5db",
        "stroke-dasharray": pct === 100 ? "4 3" : "none",
        "stroke-opacity": pct === 100 ? 0.55 : 0.7
      }));
      svg.appendChild(el("text", { x: xx, y: H - pad.b + 16, "text-anchor": "middle", class: "chart-tick" }, `${pct}%`));
    }
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - 5, "text-anchor": "middle", class: "chart-label" }, "% of full rounds broken (< 2¹²⁸)  —  lower is safer"));

    // Shaded 40% ceiling band for all 5-req hardened primitives!
    svg.appendChild(el("rect", { x: pad.l, y: pad.t, width: xOf(40) - pad.l, height: ph, fill: "#0f766e", opacity: 0.05 }));

    items.forEach((it, idx) => {
      const cy = pad.t + idx * rowH;
      if (idx % 2 === 1) {
        svg.appendChild(el("rect", { x: pad.l, y: cy, width: pw, height: rowH, fill: "#f9fafb" }));
      }
      svg.appendChild(el("text", {
        x: pad.l - 10, y: cy + rowH / 2 + 4, "text-anchor": "end", class: "chart-label", fill: "#111827"
      }, it.label));

      const bars = [];
      bars.push({ val: it.cr, col: "#c2410c", tag: "CR" });
      if (it.naive !== null) bars.push({ val: it.naive, col: "#7c3aed", tag: "Naive" });
      bars.push({ val: it.hard, col: "#0f766e", tag: "5-req" });

      const bh = bars.length === 3 ? 9 : 11;
      const gap = 2.5;
      const totH = bars.length * bh + (bars.length - 1) * gap;
      let by = cy + (rowH - totH) / 2;

      for (const b of bars) {
        const pct = (b.val / it.full) * 100;
        const bw = Math.max(2, xOf(pct) - pad.l);
        svg.appendChild(el("rect", { x: pad.l, y: by, width: bw, height: bh, rx: 2, fill: b.col, opacity: b.tag === "CR" ? 0.85 : 0.92 }));
        const endX = pad.l + bw;
        if (b.val === it.full) {
          svg.appendChild(makeBoom(endX, by + bh / 2, 0.72));
          svg.appendChild(el("text", { x: endX + 12, y: by + bh - 1, class: "chart-ann", fill: b.col, "font-size": 10 }, `${b.val}/${it.full} (100%)`));
        } else {
          svg.appendChild(makeCheckBurst(endX, by + bh / 2, 0.52));
          svg.appendChild(el("text", { x: endX + 9, y: by + bh - 1, class: "chart-ann", fill: b.col, "font-size": 10 }, `${b.val}/${it.full} (${pct.toFixed(1)}%)`));
        }
        by += bh + gap;
      }
    });
  }

  function renderTable() {
    const rows = [
      ["BLAKE3", "BLINCS (P1–P5)", "1 / 7", "14.3%", "0", "O(1)", "0", "broken", "1.0r bijection (43 us) & 1.5r blind key recovery (0.31 ms algebraic closure)", "slincs-blake3-attack.html"],
      ["BLAKE3", "BLINCS (P1–P5)", "2 / 7", "28.6%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=2 (drat-trim Diagonal-Fold Barrier W≥6; 58-bit counter tweak)", "slincs-blake3-stop.html"],
      ["BLAKE3", "Collision (CR)", "2 / 7", "28.6%", "62.62", "< 1 MiB", "62.62", "cr", "HashSmash blake3-r2 (K2 length cancellation); 3r wall drat-trim w≤40 UNSAT", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["ChaCha (32 B folded)", "Hardened SLINCS", "1–3 / 20", "15.0%", "0–26.9", "4 MiB", "0–29.9", "broken", "3/20 single-round live blind carry-peeling (4.7 s/key, 210/244 bits Key 2, 5/32 exact words)", "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/wave16_chacha3_full256_exact_v3.cpp"],
      ["ChaCha (32 B folded)", "Hardened SLINCS", "4 / 20", "20.0%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=4 single rounds (Diagonal-Fold Barrier W_min=4; 5r state mask shielded by unknown-key feed-forward)", "slincs-chacha-stop.html"],
      ["ChaCha", "Collision (CR)", "6 / 20", "30.0%", "~104", "< 1 MiB", "~104", "cr", "Reduced-round ChaCha rebound collision baseline", "slincs-chacha-stop.html"],
      ["SHA-3 (SHA3-256)", "Hardened SLINCS", "1–4 / 24", "16.7%", "0–29", "16 MiB", "0–33", "broken", "1r GF(2) linear D_msg & 2r–4r cube bootstrap (3.62 s live)", "slincs-sha3-attacks.html#k2-4"],
      ["SHA-3 (SHA3-256)", "Hardened SLINCS", "5 / 24", "20.8%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=5 (non-co-column 16 B sponge tweak ker(theta) obstruction)", "slincs-sha3-stop.html"],
      ["SHA-3 (SHA3-256)", "Collision (CR)", "6 / 24", "25.0%", "111.87", "1 MiB", "111.87", "cr", "HashSmash sha3-256-r6 (8fdd5183); 7r unbroken", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["Ascon-Hash256", "Hardened SLINCS", "1–2 / 12", "16.7%", "0–~103", "O(1)", "0–~103", "broken", "1r inversion & 2r 256-bit D_msg preimage (naive 128-bit Ascon-128 breaks 5/12)", "slincs-ascon-attacks.html"],
      ["Ascon-Hash256", "Hardened SLINCS", "3 / 12", "25.0%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=3 (256-bit sk_seed locality wall)", "slincs-ascon-stop.html"],
      ["Ascon-Hash256", "Collision (CR)", "4 / 12", "33.3%", "~103", "< 1 MiB", "~103", "cr", "4r Ascon-Hash collision (5r unbroken)", "slincs-ascon-stop.html"],
      ["AES-256 (Sum-of-PRPs)", "Hardened SLINCS", "1–3 / 14", "21.4%", "0–8", "O(1)", "0–8", "broken", "3r universal 255-XOR WOTS leaf forgery (naive MMO reaches 6/14 at 2^120)", "slincs-aes256-attacks.html"],
      ["AES-256 (Sum-of-PRPs)", "Hardened SLINCS", "4 / 14", "28.6%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=4 under 4-diagonal c=0xFF..FF (270.6B AES-NI 5-for-5 verification)", "slincs-aes256-stop.html"],
      ["AES-256", "Collision (CR)", "6 / 14", "42.9%", "56", "32 MiB", "61", "cr", "6r real-IV rebound collision (Gilbert–Peyrin FSE 2010)", "slincs-aes256-stop.html"],
      ["SHA-1 / SHA1DC", "Dual-Pipe SLINCS", "1–18 / 80", "22.5%", "0–113", "2^112 tbl", "0–112.5 (16s)", "broken", "CONST_A Double-Bridge MITM through 18/80 (naive single-pipe reaches 33/80; SHA1DC adds 7.47x p99 DoS)", "slincs-sha1-attacks.html"],
      ["SHA-1 / SHA1DC", "Dual-Pipe SLINCS", "19 / 80", "23.8%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=19/80 (sqrt(2^256)=2^128 wall)", "slincs-sha1-stop.html"],
      ["SHA-1", "Collision (CR)", "80 / 80", "100.0%", "63.1", "< 1 MiB", "63.1", "cr", "Full 80-step SHA-1 collision broken (SHAttered / Shambles)", "slincs-sha1-stop.html"],
      ["AES-128 (DualKey-XOR)", "Hardened SLINCS", "1–3 / 10", "30.0%", "0–8", "O(1)", "0–8", "broken", "3r universal 255-XOR WOTS leaf forgery (naive MMO reaches 6/10 at 2^120)", "slincs-aes-attacks.html"],
      ["AES-128 (DualKey-XOR)", "Hardened SLINCS", "4 / 10", "40.0%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=4 (immune to c=1 R1 collapse; Req P4 blocks 4r 2^32 integral)", "slincs-aes-stop.html"],
      ["AES-128", "Collision (CR)", "6 / 10", "60.0%", "56", "32 MiB", "61", "cr", "6r real-IV rebound collision (Gilbert–Peyrin FSE 2010)", "slincs-aes-stop.html"],
      ["TurboSHAKE128", "Hardened SLINCS", "1–4 / 12", "33.3%", "0–29", "16 MiB", "0–33", "broken", "Live 4/12 256-bit sk_seed recovery (4.18 s); naive co-column breaks 6/12 live (7/12 proved)", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp"],
      ["TurboSHAKE128", "Hardened SLINCS", "5 / 12", "41.7%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=5/12 under non-co-column 16 B sponge tweak (dim_2r=193 gives 9/12 zero-sums, not forgery)", "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-13-frontier-wave23-blake2b-1206sig-turboshake-opt193-sha256-r37-9995pct/README.md"],
      ["TurboSHAKE128", "Collision (CR)", "4–5 / 12", "41.7%", "17.01 / 46", "< 1 MiB", "17.01 / 46", "cr", "Live 4r collision (0.009 s) + QSLG 5r benchmark", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_turbo_r4_live.cpp"],
      ["MiniSHAKE128", "Hardened SLINCS", "1–4 / 12", "33.3%", "0–29", "16 MiB", "0–33", "broken", "Live 4/12 256-bit sk_seed recovery (3.52 s); naive 32 B ADRS Pigeonhole breaks 6/12 live (43.8 s)", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp"],
      ["MiniSHAKE128", "Hardened SLINCS", "5 / 12", "41.7%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=5/12 under non-co-column 16 B sponge tweak (ker(theta)={0})", "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md"],
      ["MiniSHAKE128 / Keccak[800]", "Collision (CR)", "4–5 / 12", "41.7%", "19.81 / 34.01", "128 KiB", "34.01", "cr", "Live 4r MiniSHAKE128 (0.007 s) & live 5r Keccak[800] 256-bit collision (415 s, scalar 34.01)", "https://github.com/devonjonte/bench-hashes/issues/6"],
      ["MD5 (Dual-Pipe)", "Hardened SLINCS", "1–23 / 64", "35.9%", "0–97", "2^64 tbl", "0–111 (22s)", "broken", "CONST_A Double-Bridge MITM through 23/64 (naive single-pipe reaches 46/64 single-block, 64/64 two-block)", "slincs-md5-attacks.html"],
      ["MD5 (Dual-Pipe)", "Hardened SLINCS", "24 / 64", "37.5%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=24/64", "slincs-md5-stop.html"],
      ["MD5", "Collision (CR)", "64 / 64", "100.0%", "18", "< 1 MiB", "18", "cr", "Full 64-step MD5 collision broken in milliseconds", "slincs-md5-stop.html"],
      ["SHA-256", "Hardened SLINCS", "1–23 / 64", "35.9%", "0–113", "2^112 tbl", "0–115.3 (21s)", "broken", "Double-Bridge D_msg through 23/64 (Fold128 [adrs||sk||P] stops 0x4/0x8 at 12/64; 2-pipe D_msg stops at 16/64)", "slincs-sha256-attacks.html"],
      ["SHA-256", "Hardened SLINCS", "24 / 64", "37.5%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=24/64 (2^128 square-root wall; 25-step W-free DL does not forge)", "slincs-sha256-stop.html"],
      ["SHA-256", "Collision (CR)", "37–39 / 64", "60.9%", "56.29–85.33", "1 MiB", "56.29–85.33", "cr", "HashSmash r37–r39 (plus r37 q3=2^-70.42 trail); 40-step wall (Lean 4 + drat-trim + xdp+)", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["MD4 (Dual-Pipe)", "Hardened SLINCS", "1–22 / 48", "45.8%", "0–97", "2^64 tbl", "0–111 (19s)", "broken", "CONST_A Double-Bridge MITM through 22/48 (direct single-pipe MD4 breaks full 48/48 in 2^102)", "slincs-md4-attacks.html"],
      ["MD4 (Dual-Pipe)", "Hardened SLINCS", "23 / 48", "47.9%", "≥ 128", "—", "≥ 128", "stopped", "Stopping barrier at N=23/48 (Dual-Pipe rescues MD4 from Leurent 48/48)", "slincs-md4-attacks.html"],
      ["MD4", "Collision (CR)", "48 / 48", "100.0%", "2", "< 1 MiB", "2", "cr", "Full 48-step MD4 collision broken in microseconds", "slincs-md4-attacks.html"]
    ];
    const tb = document.querySelector("#ledger-table tbody");
    for (const r of rows) {
      const tr = document.createElement("tr");
      const badgeCls = r[7] === "broken" ? "badge-broken" : r[7] === "stopped" ? "badge-stopped" : "badge-cr";
      const badgeTxt = r[7] === "broken" ? "Broken" : r[7] === "stopped" ? "Wall" : "CR Broken";
      tr.innerHTML =
        `<td><strong>${r[0]}</strong></td>` +
        `<td>${r[1]}</td>` +
        `<td class="num">${r[2]}</td>` +
        `<td class="num">${r[3]}</td>` +
        `<td class="num">${r[4]}</td>` +
        `<td class="num">${r[5]}</td>` +
        `<td class="num">${r[6]}</td>` +
        `<td><span class="badge ${badgeCls}">${badgeTxt}</span> <a href="${r[9]}">${r[8]}</a></td>`;
      tb.appendChild(tr);
    }
  }

  function updateAll(mode) {
    document.getElementById("btn-time").classList.toggle("active", mode === "time");
    document.getElementById("btn-time").setAttribute("aria-pressed", String(mode === "time"));
    document.getElementById("btn-tm").classList.toggle("active", mode === "tm");
    document.getElementById("btn-tm").setAttribute("aria-pressed", String(mode === "tm"));
    document.getElementById("s256-meta").textContent =
      mode === "time" ? "SLINCS stop 24/64 · CR 39/64" : "SLINCS stop 22/64 (T×M′) · CR 39/64";
    document.getElementById("s1-meta").textContent =
      mode === "time" ? "Hardened stop 19/80 · Naive 34/80 · CR 80/80" : "Hardened stop 17/80 (T×M′) · Naive 22/80 · CR 80/80";
    renderChart("svg-blake3", "blake3", mode);
    renderChart("svg-sha3", "sha3", mode);
    renderChart("svg-turboshake", "turboshake", mode);
    renderChart("svg-minishake", "minishake", mode);
    renderChart("svg-chacha", "chacha", mode);
    renderChart("svg-aes256", "aes256", mode);
    renderChart("svg-sha256", "sha256", mode);
    renderChart("svg-sha1", "sha1", mode);
    renderChart("svg-sha1dc", "sha1dc", mode);
    renderChart("svg-ascon", "ascon", mode);
    renderChart("svg-aes", "aes", mode);
    renderChart("svg-md5", "md5", mode);
    renderChart("svg-md4", "md4", mode);
    renderOverview(mode);
  }

  document.getElementById("btn-time").addEventListener("click", () => updateAll("time"));
  document.getElementById("btn-tm").addEventListener("click", () => updateAll("tm"));
  renderTable();
  updateAll("time");
})();
