(function () {
  "use strict";

  const DATA = {
    blake3: {
      full: 7,
      unit: "rounds",
      xTicks: [1, 2, 3, 4, 5, 6, 7],
      slincs: {
        time: [
          { r: 1, y: 0, ram: "O(1) (<1 MiB)", tm: 0, status: "broken", name: "Algorithm A1 (exact closed-form bijection, 43 us)", href: "slincs-blake3-attack.html" },
          { r: 2, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=2 (only trivial 2^127.46 early-abort; no sub-2^128 break)", href: "slincs-blake3-stop.html" }
        ],
        tm: [
          { r: 1, y: 0, ram: "O(1) (<1 MiB)", tm: 0, status: "broken", name: "Algorithm A1 (exact closed-form bijection, 43 us)", href: "slincs-blake3-attack.html" },
          { r: 2, y: 128, ram: "N/A", tm: 128, status: "stopped", name: "STOPPED at N=2 (only trivial 2^127.46 early-abort; no sub-2^128 break)", href: "slincs-blake3-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 1, y: 0, ram: "<1 MiB", tm: 0, status: "cr", name: "1-round BLAKE3 collision (HashSmash blake3-r1, O(1))", href: "https://www.yukon.org/hashsmash" },
          { r: 2, y: 62.62, ram: "<1 MiB", tm: 62.62, status: "cr", name: "2-round BLAKE3 collision (HashSmash blake3-r2, 55B vs 63B K2 cancel)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
          { r: 3, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "3-round BLAKE3 collision wall (drat-trim w<=40 UNSAT, blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ],
        tm: [
          { r: 1, y: 0, ram: "<1 MiB", tm: 0, status: "cr", name: "1-round BLAKE3 collision (HashSmash blake3-r1, O(1))", href: "https://www.yukon.org/hashsmash" },
          { r: 2, y: 62.62, ram: "<1 MiB", tm: 62.62, status: "cr", name: "2-round BLAKE3 collision (HashSmash blake3-r2, 55B vs 63B K2 cancel)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
          { r: 3, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "3-round BLAKE3 collision wall (drat-trim w<=40 UNSAT, blincs-paper#123)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
        ]
      }
    },
    sha3: {
      full: 24,
      unit: "rounds",
      xTicks: [1, 4, 6, 12, 18, 24],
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
      xTicks: [1, 4, 6, 10, 15, 20],
      slincs: {
        time: [
          { r: 1, y: 0,    ram: "O(1)", tm: 0,    status: "broken", name: "C1..2: O(1) QR inversion (1 double-round)", href: "slincs-chacha-attacks.html" },
          { r: 3, y: 8,    ram: "O(1)", tm: 8,    status: "broken", name: "C3: live 101.9-sigma DL (folded collapses to 3.78-sigma noise!)", href: "slincs-chacha-attacks.html" },
          { r: 4, y: 23.7, ram: "O(1)", tm: 23.7, status: "broken", name: "C4: live 139.7-sigma PNB (244/256 PNBs -> 2^23.7)", href: "slincs-chacha-attacks.html" },
          { r: 5, y: 49.0, ram: "O(1)", tm: 49.0, status: "broken", name: "C5: live 16-62 sigma PNB (225/256 PNBs -> 2^49.0)", href: "slincs-chacha-attacks.html" },
          { r: 6, y: 77.4, ram: "O(1)", tm: 77.4, status: "broken", name: "C6: 3.5r multi-bit DL + PNB (Beierle-Leander-Todo CRYPTO 2020: 2^77.4)", href: "slincs-chacha-attacks.html" },
          { r: 7, y: 128,  ram: "N/A",  tm: 128,  status: "stopped", name: "STOPPED at N=7: PNB collapse (world record 2^207-2^221 >> 2^128)", href: "slincs-chacha-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,    ram: "O(1)", tm: 0,    status: "broken", name: "C1..2: O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 3, y: 8,    ram: "O(1)", tm: 8,    status: "broken", name: "C3: O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 4, y: 23.7, ram: "O(1)", tm: 23.7, status: "broken", name: "C4: 2^23.7 O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 5, y: 49.0, ram: "O(1)", tm: 49.0, status: "broken", name: "C5: 2^49.0 O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 6, y: 77.4, ram: "O(1)", tm: 77.4, status: "broken", name: "C6: 2^77.4 O(1) RAM", href: "slincs-chacha-attacks.html" },
          { r: 7, y: 128,  ram: "N/A",  tm: 128,  status: "stopped", name: "STOPPED at N=7", href: "slincs-chacha-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 4, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "4-round ChaCha rebound / differential collision", href: "slincs-chacha-stop.html" },
          { r: 6, y: 104, ram: "<1 MiB",  tm: 104, status: "cr", name: "6-round ChaCha rebound collision baseline (~2^88-2^104)", href: "slincs-chacha-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round ChaCha collision wall", href: "slincs-chacha-stop.html" }
        ],
        tm: [
          { r: 4, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "4-round ChaCha collision", href: "slincs-chacha-stop.html" },
          { r: 6, y: 104, ram: "<1 MiB",  tm: 104, status: "cr", name: "6-round ChaCha rebound collision", href: "slincs-chacha-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round ChaCha collision wall", href: "slincs-chacha-stop.html" }
        ]
      }
    },
    aes256: {
      full: 14,
      unit: "rounds",
      xTicks: [1, 4, 6, 7, 10, 14],
      slincs: {
        time: [
          { r: 1, y: 0,   ram: "O(1)",    tm: 0,   status: "broken", name: "A256_1..3: O(1) direct inversion / 1-byte integral", href: "slincs-aes256-attacks.html" },
          { r: 4, y: 13,  ram: "O(1)",    tm: 13,  status: "broken", name: "A256_4: 4r Square + 3r MDS-subspace DDT -> ALL 256/256 bits live in 233 ms!", href: "slincs-aes256-attacks.html" },
          { r: 5, y: 42,  ram: "O(1)",    tm: 42,  status: "broken", name: "A256_5: 5r Square (K_5) + 4r peel (K_4) -> 2^42 O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB",  tm: 120, status: "broken", name: "A256_6 (Pass-2 Advance!): D_msg ShiftRows^2 Splice-and-Cut MITM (512-op BLUE enum, 100/100 live -> 2^120, <1 KiB RAM!)", href: "slincs-aes256-attacks.html" },
          { r: 7, y: 128, ram: "N/A",     tm: 128, status: "stopped", name: "STOPPED at N=7: 6th MixColumns breaks ShiftRows^2 separation; MDS branch-5 + no related keys", href: "slincs-aes256-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)",    tm: 0,   status: "broken", name: "A256_1..3: O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 4, y: 13,  ram: "O(1)",    tm: 13,  status: "broken", name: "A256_4: 2^13 O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 5, y: 42,  ram: "O(1)",    tm: 42,  status: "broken", name: "A256_5: 2^42 O(1) RAM", href: "slincs-aes256-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB",  tm: 120, status: "broken", name: "A256_6 (Pass-2 Advance!): 2^120 in <1 KiB RAM (T*M'=2^120!)", href: "slincs-aes256-attacks.html" },
          { r: 7, y: 128, ram: "N/A",     tm: 128, status: "stopped", name: "STOPPED at N=7", href: "slincs-aes256-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-256 Rebound collision", href: "slincs-aes256-stop.html" },
          { r: 6, y: 56,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-256 real-IV Rebound collision (Gilbert-Peyrin FSE 2010: 2^56)", href: "slincs-aes256-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV MMO-AES-256 collision wall", href: "slincs-aes256-stop.html" }
        ],
        tm: [
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-256 collision", href: "slincs-aes256-stop.html" },
          { r: 6, y: 61,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-256 Rebound collision (2^61 T*M')", href: "slincs-aes256-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV collision wall", href: "slincs-aes256-stop.html" }
        ]
      }
    },
    ascon: {
      full: 12,
      unit: "rounds",
      xTicks: [1, 4, 5, 6, 9, 12],
      slincs: {
        time: [
          { r: 1, y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "As1: direct 1-round algebraic inversion", href: "slincs-ascon-attacks.html" },
          { r: 2, y: 8,   ram: "O(1)", tm: 8,   status: "broken", name: "As2: 2-D rotation-coupled cubes (15/128 lin, 0/35 mis)", href: "slincs-ascon-attacks.html" },
          { r: 3, y: 14,  ram: "O(1)", tm: 14,  status: "broken", name: "As3: 4-D cubes (19/128 lin, 0/82 mis; DL |z|=1024)", href: "slincs-ascon-attacks.html" },
          { r: 4, y: 24,  ram: "O(1)", tm: 24,  status: "broken", name: "As4: 8-D cubes from Layer-2 (16/128 lin, 0/58 mis; <=2^112 direct)", href: "slincs-ascon-attacks.html" },
          { r: 5, y: 36,  ram: "O(1)", tm: 36,  status: "broken", name: "As5: 16-D sparse superpolys (19/128b in 8 cubes -> <=2^109 live / ~2^36 full; EXCEEDS 4/12 CR! 2-level KDF kills this!)", href: "slincs-ascon-attacks.html" },
          { r: 6, y: 128, ram: "N/A",  tm: 128, status: "stopped", name: "STOPPED at N=6 (d=19 saturated, 6-7r cubes need >=2^32 >> q_s; 2-level KDF stops at N=3-4!)", href: "slincs-ascon-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "As1: O(1) RAM", href: "slincs-ascon-attacks.html" },
          { r: 2, y: 8,   ram: "O(1)", tm: 8,   status: "broken", name: "As2: O(1) RAM", href: "slincs-ascon-attacks.html" },
          { r: 3, y: 14,  ram: "O(1)", tm: 14,  status: "broken", name: "As3: O(1) RAM", href: "slincs-ascon-attacks.html" },
          { r: 4, y: 24,  ram: "O(1)", tm: 24,  status: "broken", name: "As4: O(1) RAM", href: "slincs-ascon-attacks.html" },
          { r: 5, y: 36,  ram: "O(1)", tm: 36,  status: "broken", name: "As5: O(1) RAM (EXCEEDS 4/12 CR! 2-level KDF kills N=4..5!)", href: "slincs-ascon-attacks.html" },
          { r: 6, y: 128, ram: "N/A",  tm: 128, status: "stopped", name: "STOPPED at N=6", href: "slincs-ascon-stop.html" }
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
      xTicks: [1, 4, 6, 7, 8, 10],
      slincs: {
        time: [
          { r: 1, y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "E1..3: O(1) direct inversion / 1-byte integral", href: "slincs-aes-attacks.html" },
          { r: 4, y: 12,  ram: "O(1)",   tm: 12,  status: "broken", name: "E4: 4r Square Integral -> 128/128 sk_seed live in 67 ms!", href: "slincs-aes-attacks.html" },
          { r: 5, y: 40,  ram: "O(1)",   tm: 40,  status: "broken", name: "E5: 5r Square Integral (4B K_5 + 1B InvMC(K_4) -> 2^40 O(1) RAM)", href: "slincs-aes-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB", tm: 120, status: "broken", name: "E6 (Pass-2 Advance!): D_msg ShiftRows^2 Splice-and-Cut MITM (512-op BLUE enum, 100/100 live -> 2^120, <1 KiB RAM!)", href: "slincs-aes-attacks.html" },
          { r: 7, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "STOPPED at N=7: 6th MixColumns breaks ShiftRows^2 separation; MDS branch-5 blocks 0x4/0x8", href: "slincs-aes-stop.html" }
        ],
        tm: [
          { r: 1, y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "E1..3: O(1) RAM", href: "slincs-aes-attacks.html" },
          { r: 4, y: 12,  ram: "O(1)",   tm: 12,  status: "broken", name: "E4: 2^12 O(1) RAM", href: "slincs-aes-attacks.html" },
          { r: 5, y: 40,  ram: "O(1)",   tm: 40,  status: "broken", name: "E5: 2^40 O(1) RAM", href: "slincs-aes-attacks.html" },
          { r: 6, y: 120, ram: "<1 KiB", tm: 120, status: "broken", name: "E6 (Pass-2 Advance!): 2^120 in <1 KiB RAM (T*M'=2^120!)", href: "slincs-aes-attacks.html" },
          { r: 7, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "STOPPED at N=7", href: "slincs-aes-stop.html" }
        ]
      },
      cr: {
        time: [
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-128 Rebound collision (Mendel et al. FSE 2009)", href: "slincs-aes-stop.html" },
          { r: 6, y: 56,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-128 real-IV Rebound collision (Gilbert-Peyrin FSE 2010: 2^56)", href: "slincs-aes-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV MMO-AES-128 collision wall (semi-free-start at r=7)", href: "slincs-aes-stop.html" }
        ],
        tm: [
          { r: 5, y: 32,  ram: "<1 MiB",  tm: 32,  status: "cr", name: "5-round MMO-AES-128 collision", href: "slincs-aes-stop.html" },
          { r: 6, y: 61,  ram: "32 MiB",  tm: 61,  status: "cr", name: "6-round MMO-AES-128 Rebound collision (2^56 * 32 MiB = 2^61)", href: "slincs-aes-stop.html" },
          { r: 7, y: 128, ram: "Unbroken", tm: 128, status: "cr-wall", name: "7-round real-IV collision wall", href: "slincs-aes-stop.html" }
        ]
      }
    },
    md4: {
      full: 48,
      unit: "steps",
      xTicks: [1, 19, 34, 48],
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "D1..19: exact O(1) disjoint bridge4 (<10 us live)", href: "slincs-md4-attacks.html" },
          { r: 19, y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "D19: exact O(1) disjoint bridge4 at m=9", href: "slincs-md4-attacks.html" },
          { r: 23, y: 32,  ram: "O(1)",   tm: 32,  status: "broken", name: "D20..23: 1-word overlap bridge4 (2^32 O(1) RAM)", href: "slincs-md4-attacks.html" },
          { r: 27, y: 64,  ram: "O(1)",   tm: 64,  status: "broken", name: "D24..27: 2-word overlap bridge4 (2^64 O(1) RAM)", href: "slincs-md4-attacks.html" },
          { r: 34, y: 96,  ram: "32 GiB", tm: 111, status: "broken", name: "D28..34: 32-bit direct State-MITM (2^96)", href: "slincs-md4-attacks.html" },
          { r: 48, y: 102, ram: "O(1)",   tm: 102, status: "broken", name: "FULL 48/48 MD4 BROKEN! Leurent (FSE 2008): 2^102 O(1) RAM (Guo et al.: 2^99.7)", href: "slincs-md4-attacks.html" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "D1..19: O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 19, y: 0,   ram: "O(1)", tm: 0,   status: "broken", name: "D19: O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 23, y: 32,  ram: "O(1)", tm: 32,  status: "broken", name: "D20..23: 2^32 O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 27, y: 64,  ram: "O(1)", tm: 64,  status: "broken", name: "D24..27: 2^64 O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 31, y: 96,  ram: "O(1)", tm: 96,  status: "broken", name: "D28..31: 2^96 O(1) RAM", href: "slincs-md4-attacks.html" },
          { r: 48, y: 102, ram: "O(1)", tm: 102, status: "broken", name: "FULL 48/48 MD4 BROKEN! Leurent (FSE 2008): 2^102 O(1) RAM", href: "slincs-md4-attacks.html" }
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
      xTicks: [1, 17, 33, 48, 64, 80],
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,    status: "broken", name: "H1..17: unread W[15] & exact O(1) bridge5 (<10 us)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 17, y: 0,   ram: "O(1)",      tm: 0,    status: "broken", name: "H17: bridge5 [3..7] never touches W[16] (<10 us live)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 18, y: 32,  ram: "O(1)",      tm: 32,   status: "broken", name: "H18: Double-Bridge / 1-eq check (2^32)", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 19, y: 49,  ram: "2^48 tbl",  tm: 64,   status: "broken", name: "H19: Double-Bridge MITM (2^49; 2^64 O(1) RAM)", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 20, y: 65,  ram: "2^64 tbl",  tm: 91.3, status: "broken", name: "H20: Double-Bridge MITM (2^65; 2^91.3 1 MiB vOW)", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 21, y: 80,  ram: "2^80 tbl",  tm: 115.3,status: "broken", name: "H21..29: 160-bit State-MITM hits sqrt(2^160)=2^80", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 29, y: 80,  ram: "2^80 tbl",  tm: 128,  status: "broken", name: "H29: 160-bit State-MITM (2^80)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 30, y: 86,  ram: "2^74 tbl",  tm: 128,  status: "broken", name: "H30: Fractional-Word MITM (74b match -> 2^86)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 31, y: 96,  ram: "2^64 tbl",  tm: 128,  status: "broken", name: "H31: Direct State-MITM (64b match -> 2^96)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 32, y: 108, ram: "2^52 tbl",  tm: 128,  status: "broken", name: "H32: Fractional-Word MITM (52b match -> 2^108)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 33, y: 118, ram: "2^43 tbl",  tm: 128,  status: "broken", name: "H33: Fractional-Word MITM (42b zero-carry -> 2^118)", href: "slincs-sha1-attacks.html#h21-33" },
          { r: 34, y: 128, ram: "N/A",       tm: 128,  status: "stopped", name: "STOPPED at N=34: linear-schedule MITM dimension bound", href: "slincs-sha1-stop.html" }
        ],
        tm: [
          { r: 1,  y: 0,    ram: "O(1)",  tm: 0,     status: "broken", name: "H1..17: O(1) RAM (<10 us)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 17, y: 0,    ram: "O(1)",  tm: 0,     status: "broken", name: "H17: O(1) RAM (<10 us)", href: "slincs-sha1-attacks.html#h1-17" },
          { r: 18, y: 32,   ram: "O(1)",  tm: 32,    status: "broken", name: "H18: 2^32 in O(1) RAM", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 19, y: 64,   ram: "O(1)",  tm: 64,    status: "broken", name: "H19: 2^64 in O(1) RAM", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 20, y: 91.3, ram: "1 MiB", tm: 91.3,  status: "broken", name: "H20 + 1 MiB vOW (2^91.3 T*M')", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 21, y: 115.3,ram: "1 MiB", tm: 115.3, status: "broken", name: "H21 + 1 MiB vOW (2^115.3 T*M')", href: "slincs-sha1-attacks.html#h18-20" },
          { r: 22, y: 128,  ram: "N/A",   tm: 128,   status: "stopped", name: "STOPPED at N=22 under HashSmash T*M' scalar", href: "slincs-sha1-stop.html" }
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
      xTicks: [1, 22, 30, 46, 56, 64],
      slincs: {
        time: [
          { r: 1,  y: 0,   ram: "O(1)",      tm: 0,   status: "broken", name: "M1..22: exact O(1) disjoint bridge4 (<10 us live)", href: "slincs-md5-attacks.html#m1-22" },
          { r: 22, y: 0,   ram: "O(1)",      tm: 0,   status: "broken", name: "M22: exact O(1) disjoint bridge4 at m=12 (<10 us live)", href: "slincs-md5-attacks.html#m1-22" },
          { r: 25, y: 32,  ram: "O(1)",      tm: 32,  status: "broken", name: "M23..25: 1-word overlap bridge4 (2^32, O(1) RAM)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 28, y: 64,  ram: "O(1)",      tm: 64,  status: "broken", name: "M26..28: 2-word overlap bridge4 (2^64, O(1) RAM)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 30, y: 64,  ram: "2^64 tbl",  tm: 96,  status: "broken", name: "M29..30: 128-bit State-MITM (2^64; 2^96 O(1) RAM)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 31, y: 96,  ram: "32 GiB",    tm: 111, status: "broken", name: "M31..43: direct Q_15 State-MITM (2^96 time, 32 GiB RAM)", href: "slincs-md5-attacks.html#m31-43" },
          { r: 46, y: 96,  ram: "32 GiB",    tm: 111, status: "broken", name: "M44..46 (Pass-2 Advance!): R1 3-Word IF-Absorption (b=3) + Indirect MITM (r=15, m=19, g=4) -> 2^96 (T*M'=2^111, 100/100 live!)", href: "slincs-md5-attacks.html#m44-46" },
          { r: 47, y: 128, ram: "N/A",       tm: 128, status: "stopped", name: "STOPPED at N=47 (-short 1-block); *2-block full 64/64 falls at 2^123.4!", href: "slincs-md5-stop.html" }
        ],
        tm: [
          { r: 1,  y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "M1..22: O(1) RAM", href: "slincs-md5-attacks.html#m1-22" },
          { r: 22, y: 0,   ram: "O(1)",   tm: 0,   status: "broken", name: "M22: O(1) RAM", href: "slincs-md5-attacks.html#m1-22" },
          { r: 25, y: 32,  ram: "O(1)",   tm: 32,  status: "broken", name: "M23..25: 2^32 in O(1) RAM", href: "slincs-md5-attacks.html#m23-30" },
          { r: 28, y: 64,  ram: "O(1)",   tm: 64,  status: "broken", name: "M26..28: 2^64 in O(1) RAM", href: "slincs-md5-attacks.html#m23-30" },
          { r: 31, y: 96,  ram: "O(1)",   tm: 96,  status: "broken", name: "M29..31: 3-word bridge4 (2^96 in O(1) RAM)", href: "slincs-md5-attacks.html#m23-30" },
          { r: 46, y: 111, ram: "32 GiB", tm: 111, status: "broken", name: "M32..46 (Pass-2 Advance!): 2^96 * 2^15 MiB = 2^111 T*M'", href: "slincs-md5-attacks.html#m44-46" },
          { r: 47, y: 128, ram: "N/A",    tm: 128, status: "stopped", name: "STOPPED at N=47 (-short 1-block)", href: "slincs-md5-stop.html" }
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

    const crPath = crPts.map((p, i) => `${i ? "L" : "M"} ${xOf(p.r).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: crPath, fill: "none", stroke: "#c2410c", "stroke-width": 2.2, "stroke-dasharray": "6 4" }));

    const slPath = slPts.map((p, i) => `${i ? "L" : "M"} ${xOf(p.r).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: slPath, fill: "none", stroke: "#0f766e", "stroke-width": 2.8 }));

    for (const p of crPts) {
      const cx = xOf(p.r), cy = yOf(p.y);
      const isFullBreak = p.r === cfg.full && p.y < 128;
      const node = isFullBreak
        ? makeBoom(cx, cy, 1.08)
        : (p.status === "cr-wall"
          ? el("rect", { x: cx - 5, y: cy - 5, width: 10, height: 10, rx: 1.5, fill: "#fff", stroke: "#c2410c", "stroke-width": 2, class: "pt-click" })
          : el("circle", { cx, cy, r: 5, fill: "#fff", stroke: "#c2410c", "stroke-width": 2.2, class: "pt-click" }));
      node.addEventListener("mouseenter", (e) => showTip(e, p, cfg, mode));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => { window.location.href = p.href; });
      svg.appendChild(node);
    }

    for (const p of slPts) {
      const cx = xOf(p.r), cy = yOf(p.y);
      const isFullBreak = p.r === cfg.full && p.y < 128;
      const node = isFullBreak
        ? makeBoom(cx, cy, 1.15)
        : (p.status === "stopped"
          ? el("rect", { x: cx - 6, y: cy - 6, width: 12, height: 12, rx: 2, fill: "#1e3a8a", stroke: "#fff", "stroke-width": 1.5, class: "pt-click" })
          : el("circle", { cx, cy, r: 5.5, fill: "#0f766e", stroke: "#fff", "stroke-width": 1.5, class: "pt-click" }));
      node.addEventListener("mouseenter", (e) => showTip(e, p, cfg, mode));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => { window.location.href = p.href; });
      svg.appendChild(node);
    }

    const stopPt = slPts[slPts.length - 1];
    if (stopPt.status === "stopped") {
      svg.appendChild(el("text", {
        x: xOf(stopPt.r), y: yOf(128) - 12, "text-anchor": "middle", class: "chart-ann", fill: "#1e3a8a"
      }, `STOP N=${stopPt.r}`));
    }
    if (key === "blake3") {
      svg.appendChild(el("text", { x: xOf(2) + 9, y: yOf(62.62) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=2 (62.6)"));
      svg.appendChild(el("text", { x: xOf(3), y: yOf(128) - 12, "text-anchor": "middle", class: "chart-ann", fill: "#c2410c" }, "CR wall r=3"));
    } else if (key === "sha3") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(111.87) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (111.9)"));
      svg.appendChild(el("text", { x: xOf(7) + 8, y: yOf(128) - 12, class: "chart-ann", fill: "#c2410c" }, "CR wall r=7"));
    } else if (key === "chacha") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(104) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (~104)"));
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(77.4) + 4, class: "chart-ann", fill: "#0f766e" }, "PNB r=6 (77.4)"));
    } else if (key === "aes256") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(56) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (56)"));
      svg.appendChild(el("text", { x: xOf(6) - 8, y: yOf(120) + 4, "text-anchor": "end", class: "chart-ann", fill: "#0f766e" }, "r=6 (120)"));
    } else if (key === "ascon") {
      svg.appendChild(el("text", { x: xOf(4) - 9, y: yOf(103) + 4, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "CR r=4 (103)"));
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(36) + 4, class: "chart-ann", fill: "#b45309" }, "r=5 > CR! (KDF fixes)"));
    } else if (key === "aes") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(56) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=6 (56)"));
      svg.appendChild(el("text", { x: xOf(6) - 8, y: yOf(120) + 4, "text-anchor": "end", class: "chart-ann", fill: "#0f766e" }, "r=6 (120)"));
    } else if (key === "sha256") {
      svg.appendChild(el("text", { x: xOf(39) + 8, y: yOf(85.33) + 4, class: "chart-ann", fill: "#c2410c" }, "CR r=39 (85.3)"));
      svg.appendChild(el("text", { x: xOf(40), y: yOf(128) - 12, "text-anchor": "middle", class: "chart-ann", fill: "#c2410c" }, "CR wall r=40"));
    } else if (key === "sha1") {
      svg.appendChild(el("text", { x: xOf(80) - 14, y: yOf(63.1) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "FULL 80/80 CR (63.1)"));
    } else if (key === "md5") {
      svg.appendChild(el("text", { x: xOf(64) - 14, y: yOf(18) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "FULL 64/64 CR (18)"));
    } else if (key === "md4") {
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(102) - 10, "text-anchor": "end", class: "chart-ann", fill: "#b91c1c" }, "FULL 48/48 SLINCS (102)"));
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(2) - 10, "text-anchor": "end", class: "chart-ann", fill: "#c2410c" }, "FULL 48/48 CR (2)"));
    }
  }

  function renderTable() {
    const rows = [
      ["BLAKE3", "SLINCS-short", "1 / 7", "14.3%", "0", "O(1)", "0", "broken", "Algorithm A1 (closed-form bijection, 43 us)", "slincs-blake3-attack.html"],
      ["BLAKE3", "SLINCS-short", "2 / 7", "28.6%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=2 (hardened 2026-12-10-r2)", "slincs-blake3-stop.html"],
      ["BLAKE3", "Collision (CR)", "2 / 7", "28.6%", "62.62", "< 1 MiB", "62.62", "cr", "HashSmash blake3-r2 (K2 length cancellation)", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["BLAKE3", "Collision (CR)", "3 / 7", "42.9%", "≥ 128", "—", "≥ 128", "stopped", "Unbroken (drat-trim w≤40 UNSAT, blincs-paper#123)", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["SHA-3", "SLINCS-short", "1 / 24", "4.2%", "0", "O(1)", "0", "broken", "K1: 320x512 GF(2) linear D_msg (0.12 ms live)", "slincs-sha3-attacks.html#k1"],
      ["SHA-3", "SLINCS-short", "2 / 24", "8.3%", "13", "< 1 MiB", "13", "broken", "K2: 2-D cube bootstrap -> 256/256 sk_seed (0.02s live)", "slincs-sha3-attacks.html#k2-4"],
      ["SHA-3", "SLINCS-short", "3 / 24", "12.5%", "18", "< 1 MiB", "18", "broken", "K3: 5-D cube bootstrap -> 256/256 sk_seed (0.02s live)", "slincs-sha3-attacks.html#k2-4"],
      ["SHA-3", "SLINCS-short", "4 / 24", "16.7%", "29", "16 MiB", "33", "broken", "K4: 12-D Iterative Cube-Bootstrap -> 256/256 sk_seed (3.62s live)", "slincs-sha3-attacks.html#k2-4"],
      ["SHA-3", "SLINCS-short", "5 / 24", "20.8%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=5 (exact ker(theta) obstruction)", "slincs-sha3-stop.html"],
      ["SHA-3", "Collision (CR)", "5 / 24", "20.8%", "46", "< 1 MiB", "46", "cr", "Qiao-Song-Liu-Guo (EUROCRYPT 2017)", "https://www.yukon.org/hashsmash"],
      ["SHA-3", "Collision (CR)", "6 / 24", "25.0%", "111.87", "1 MiB", "111.87", "cr", "HashSmash sha3-256-r6 (8fdd5183, 4cp_A4 + H_2=145.85b)", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["SHA-3", "Collision (CR)", "7 / 24", "29.2%", "≥ 128", "—", "≥ 128", "stopped", "Unbroken (blincs-paper#123 companion audit)", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["ChaCha", "SLINCS-short", "1–5 / 20", "25.0%", "0–49.0", "O(1)", "0–49.0", "broken", "C1–C5: QR inv + live PNB (N=4: 139.7σ, N=5: 62.6σ; folded stops N=3!)", "slincs-chacha-attacks.html"],
      ["ChaCha", "SLINCS-short", "6 / 20", "30.0%", "77.4", "O(1)", "77.4", "broken", "C6: 3.5r multi-bit DL + PNB (Beierle-Leander-Todo CRYPTO 2020)", "slincs-chacha-attacks.html"],
      ["ChaCha", "SLINCS-short", "7 / 20", "35.0%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=7 (PNB collapse; world record 2^207-2^221)", "slincs-chacha-stop.html"],
      ["ChaCha", "Collision (CR)", "6 / 20", "30.0%", "~104", "< 1 MiB", "~104", "cr", "Reduced-round ChaCha rebound collision baseline", "slincs-chacha-stop.html"],
      ["MMO-AES-256", "SLINCS-short", "1–5 / 14", "35.7%", "0–42", "O(1)", "0–42", "broken", "A256_1–5: 4r live 256/256b (233 ms) + 5r Square (2^42 O(1))", "slincs-aes256-attacks.html"],
      ["MMO-AES-256", "SLINCS-short", "6 / 14", "42.9%", "120", "< 1 KiB", "120", "broken", "A256_6 (Pass-2 Advance!): D_msg ShiftRows^2 MITM (100/100 live)", "slincs-aes256-attacks.html"],
      ["MMO-AES-256", "SLINCS-short", "7 / 14", "50.0%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=7 (6th MixColumns + MDS branch-5 + no related keys)", "slincs-aes256-stop.html"],
      ["MMO-AES-256", "Collision (CR)", "6 / 14", "42.9%", "56", "32 MiB", "61", "cr", "6r real-IV Rebound collision (Gilbert-Peyrin FSE 2010)", "slincs-aes256-stop.html"],
      ["SHA-256", "SLINCS-short", "1–16 / 64", "25.0%", "0", "O(1)", "0", "broken", "S1–S16: unread W[15] & exact 8-step bridge (<20 us)", "slincs-sha256-attacks.html#s1-16"],
      ["SHA-256", "SLINCS-short", "17 / 64", "26.6%", "10", "O(1)", "10", "broken", "S17: bridge [2..9] + W[1]-s0(W[1])=K (13.5 ms live)", "slincs-sha256-attacks.html#s17"],
      ["SHA-256", "SLINCS-short", "18 / 64", "28.1%", "32", "O(1)", "32", "broken", "S18: bridge [3..10] + O(1) W[17] solver", "slincs-sha256-attacks.html#s18"],
      ["SHA-256", "SLINCS-short", "19 / 64", "29.7%", "49", "2^48 entries", "64 (O(1) RAM)", "broken", "S19: 64-bit Bridge-MITM [3..10]", "slincs-sha256-attacks.html#s19"],
      ["SHA-256", "SLINCS-short", "20 / 64", "31.3%", "65", "2^64 entries", "91.3 (1 MiB vOW)", "broken", "S20: Double-Bridge Complete Separation (m=4)", "slincs-sha256-attacks.html#s20-23"],
      ["SHA-256", "SLINCS-short", "21 / 64", "32.8%", "81", "2^80 entries", "115.3 (1 MiB vOW)", "broken", "S21: Double-Bridge Complete Separation (m=4)", "slincs-sha256-attacks.html#s20-23"],
      ["SHA-256", "SLINCS-short", "22 / 64", "34.4%", "97", "2^96 entries", "≥ 128", "broken", "S22: Double-Bridge Complete Separation (m=5)", "slincs-sha256-attacks.html#s20-23"],
      ["SHA-256", "SLINCS-short", "23 / 64", "35.9%", "113", "2^112 entries", "≥ 128", "broken", "S23: Double-Bridge Complete Separation (m=5)", "slincs-sha256-attacks.html#s20-23"],
      ["SHA-256", "SLINCS-short", "24 / 64", "37.5%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=24 (2^128 square-root wall)", "slincs-sha256-stop.html"],
      ["SHA-256", "Collision (CR)", "37 / 64", "57.8%", "56.29", "1 MiB", "56.29", "cr", "HashSmash sha256-r37 frontier", "https://www.yukon.org/hashsmash"],
      ["SHA-256", "Collision (CR)", "38 / 64", "59.4%", "54.80 / 61.93", "7.4 GiB / 1 MiB", "61.97", "cr", "Goldzweig real 53 GPU-h / HashSmash 1 MiB", "https://github.com/devonjonte/bench-hashes/issues/5"],
      ["SHA-256", "Collision (CR)", "39 / 64", "60.9%", "85.33", "1 MiB", "85.33", "cr", "HashSmash sha256-r39 / Porechna et al.", "https://github.com/devonjonte/bench-hashes/issues/4"],
      ["SHA-256", "Collision (CR)", "40 / 64", "62.5%", "≥ 128", "—", "≥ 128", "stopped", "Unbroken (Lean 4 + 2^40 DP + drat-trim, blincs-paper#123)", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["SHA-1", "SLINCS-short", "1–17 / 80", "21.3%", "0", "O(1)", "0", "broken", "H1–H17: unread W[15] & zero-search bridge5 (<10 us live)", "slincs-sha1-attacks.html#h1-17"],
      ["SHA-1", "SLINCS-short", "18–20 / 80", "25.0%", "32–65", "O(1)–2^64", "32–91.3", "broken", "H18–H20: Double-Bridge Complete Separation (N=21: 115.3 in 1 MiB)", "slincs-sha1-attacks.html#h18-20"],
      ["SHA-1", "SLINCS-short", "21–32 / 80", "40.0%", "80–108", "2^80–2^52", "≥ 128 (N≥22)", "broken", "H21–H32: 160-bit linear-schedule State-MITM", "slincs-sha1-attacks.html#h21-33"],
      ["SHA-1", "SLINCS-short", "33 / 80", "41.3%", "118", "2^43 entries", "≥ 128", "broken", "H33: Fractional-Word Zero-Carry MITM (42b match)", "slincs-sha1-attacks.html#h21-33"],
      ["SHA-1", "SLINCS-short", "34 / 80", "42.5%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=34 (linear-schedule dimension wall)", "slincs-sha1-stop.html"],
      ["SHA-1", "Collision (CR)", "80 / 80", "100.0%", "63.1", "< 1 MiB", "63.1", "cr", "FULL SHA-1 broken (SHAttered 2017; Shambles 2020: 2^63.4)", "slincs-sha1-stop.html"],
      ["Ascon", "SLINCS-short", "1–4 / 12", "33.3%", "0–24", "O(1)", "0–24", "broken", "As1–As4: 2/4/8-D cubes + inv_L0 (live 0/58 mis at N=4)", "slincs-ascon-attacks.html"],
      ["Ascon", "SLINCS-short", "5 / 12", "41.7%", "~36 (≤109 live)", "O(1)", "~36", "broken", "As5: 16-D sparse superpolys (EXCEEDS 4/12 CR! 2-level KDF -> 2-3/12!)", "slincs-ascon-attacks.html"],
      ["Ascon", "SLINCS-short", "6 / 12", "50.0%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=6 (d=19 saturated, 6-7r cubes need >=2^32 >> q_s)", "slincs-ascon-stop.html"],
      ["Ascon", "Collision (CR)", "4 / 12", "33.3%", "~103", "< 1 MiB", "~103", "cr", "4r Ascon-Hash collision (Gerault-Peyrin-Tan / Zong-Dong-Chen; 5r unbroken)", "slincs-ascon-stop.html"],
      ["MMO-AES-128", "SLINCS-short", "1–5 / 10", "50.0%", "0–40", "O(1)", "0–40", "broken", "E1–E5: 4r live 128/128b (67 ms) + 5r Square (2^40 O(1))", "slincs-aes-attacks.html"],
      ["MMO-AES-128", "SLINCS-short", "6 / 10", "60.0%", "120", "< 1 KiB", "120", "broken", "E6 (Pass-2 Advance!): D_msg ShiftRows^2 MITM (100/100 live)", "slincs-aes-attacks.html"],
      ["MMO-AES-128", "SLINCS-short", "7 / 10", "70.0%", "≥ 128", "—", "≥ 128", "stopped", "Why I stopped at N=7 (6th MixColumns + MDS branch-5 wall)", "slincs-aes-stop.html"],
      ["MMO-AES-128", "Collision (CR)", "6 / 10", "60.0%", "56", "32 MiB", "61", "cr", "6r real-IV Rebound collision (Gilbert-Peyrin FSE 2010)", "slincs-aes-stop.html"],
      ["MD5", "SLINCS-short", "1–22 / 64", "34.4%", "0", "O(1)", "0", "broken", "M1–M22: exact O(1) disjoint bridge4 (<10 us live)", "slincs-md5-attacks.html#m1-22"],
      ["MD5", "SLINCS-short", "23–30 / 64", "46.9%", "32–64", "O(1)–2^64", "32–96", "broken", "M23–M30: 1/2-word bridge4 & 128-bit State-MITM", "slincs-md5-attacks.html#m23-30"],
      ["MD5", "SLINCS-short", "31–46 / 64", "71.9%", "96", "32 GiB", "111", "broken", "M31–M46 (Pass-2 Advance!): R1 3-Word IF-Absorption + Indirect MITM (100/100 live)", "slincs-md5-attacks.html#m44-46"],
      ["MD5", "SLINCS-short", "47 / 64", "73.4%", "≥ 128*", "—", "≥ 128*", "stopped", "Why I stopped at N=47 (-short 1-block; *2-block 64/64 falls at 2^123.4)", "slincs-md5-stop.html"],
      ["MD5", "Collision (CR)", "64 / 64", "100.0%", "18", "< 1 MiB", "18", "cr", "FULL MD5 broken in milliseconds (Wang-Yu / Xie-Feng / Stevens)", "slincs-md5-stop.html"],
      ["MD4", "SLINCS-short", "1–19 / 48", "39.6%", "0", "O(1)", "0", "broken", "D1–D19: exact O(1) disjoint bridge4 (<10 us live)", "slincs-md4-attacks.html"],
      ["MD4", "SLINCS-short", "20–34 / 48", "70.8%", "32–96", "O(1)–32 GiB", "32–111", "broken", "D20–D34: overlap bridge4 & direct State-MITM", "slincs-md4-attacks.html"],
      ["MD4", "SLINCS-short", "48 / 48", "100.0%", "102", "O(1)", "102", "broken", "FULL 48/48 MD4 BROKEN! Leurent FSE 2008 (Guo et al.: 2^99.7) — NO STOP!", "slincs-md4-attacks.html"],
      ["MD4", "Collision (CR)", "48 / 48", "100.0%", "2", "< 1 MiB", "2", "cr", "FULL MD4 broken in microseconds (Wang et al. 2005)", "slincs-md4-attacks.html"]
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
      mode === "time" ? "SLINCS stop 34/80 · CR 80/80" : "SLINCS stop 22/80 (T×M′) · CR 80/80";
    renderChart("svg-blake3", "blake3", mode);
    renderChart("svg-sha3", "sha3", mode);
    renderChart("svg-chacha", "chacha", mode);
    renderChart("svg-aes256", "aes256", mode);
    renderChart("svg-sha256", "sha256", mode);
    renderChart("svg-sha1", "sha1", mode);
    renderChart("svg-ascon", "ascon", mode);
    renderChart("svg-aes", "aes", mode);
    renderChart("svg-md5", "md5", mode);
    renderChart("svg-md4", "md4", mode);
  }

  document.getElementById("btn-time").addEventListener("click", () => updateAll("time"));
  document.getElementById("btn-tm").addEventListener("click", () => updateAll("tm"));
  renderTable();
  updateAll("time");
})();
