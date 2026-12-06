#!/usr/bin/env python3
"""Exact-rational security ledger verifier for BLINCS-160 (PID = 0x5D):
BLINCS-BLAKE3-q1e12-192-hc16-f16-7-7-7-7-14 (12,272 B signatures).

Run WITHOUT -O: `python3 -B check_qrom_ledger_0x5d.py`
Zero floating-point rounding enters any certified bound: every bound is proved
via exact Python `Fraction` arithmetic and integer inequalities.

Certifies:
  1. §4.1 Exact-rational averaged-ITSR FORS occupancy floors for 16 x 2^12:
     - Single-user exact Binomial(10^12, 2^-42) with independent uniform tree leaves
     - Multi-user U in {2^10, 2^20, 2^30, 2^40} via exact cumulative Poissonization
     - Inflated-alpha stochastic-domination rows & overuse n in {2*10^12, 4*10^12, 16*10^12}
  2. §4.3 Theorem 2 direct classical ideal-f_B3 ledger (C_160 = 1,870, W_160 = 276).
  3. §5.3 Theorem 5 & Appendix C Theorem C.1 adaptive multi-user QROM bounds
     (sharp & 3-term summary with constants 10, 5, 2, 64, 110).
  4. Appendix D Theorem D.3 adaptive AI-QROM bounds with S_adv-bit classical advice.
"""

from fractions import Fraction as F
from functools import lru_cache
from math import comb, factorial, isqrt

if not __debug__:
    raise RuntimeError("Run with `python3 -B`, NOT `-O`!")

N = 1 << 192
D = 1 << 256
M_BINS = 1 << 42
K_FORS = 16
T_LEAVES = 4096
C160 = K_FORS + K_FORS * 12 + (K_FORS - 1) + 5 * (52 - 1) + 42 + 5 * 270
W160 = K_FORS + 5 * 52
assert C160 == 1870 and W160 == 276


def check(cond: bool, msg: str) -> None:
    if not cond:
        raise AssertionError(msg)


def exact_floor_neg_log2_x100(x: F) -> int:
    check(x > 0, "x must be positive")
    if x >= 1:
        return 0
    num, den = x.numerator, x.denominator
    k = den.bit_length() - num.bit_length()
    while num * (1 << (k + 1)) <= den:
        k += 1
    while num * (1 << k) > den:
        k -= 1
    rn, rd = den, num * (1 << k)
    lo, hi = 0, 100
    while lo + 1 < hi:
        mid = (lo + hi) // 2
        if (rn ** 100) >= (rd ** 100) * (1 << mid):
            lo = mid
        else:
            hi = mid
    res = 100 * k + lo
    check((den ** 100) >= (num ** 100) * (1 << res), "floor lower check failed")
    check((den ** 100) < (num ** 100) * (1 << (res + 1)), "floor upper check failed")
    return res


def fmt_x100(e: int) -> str:
    return f"{e // 100}.{e % 100:02d}"


def sqrt_up(x: F, prec: int = 512) -> F:
    check(x >= 0, "sqrt_up domain")
    if x == 0:
        return F(0)
    scale = 1 << prec
    num = x.numerator * scale * scale
    den = x.denominator
    k = isqrt((num + den - 1) // den)
    while k * k * den < num:
        k += 1
    out = F(k, scale)
    check(out * out >= x, "sqrt_up failed")
    return out


def round_up_sig(v: F, bits: int = 160) -> F:
    if v == 0:
        return F(0)
    check(v > 0, "round_up_sig positive")
    num, den = v.numerator, v.denominator
    k = num.bit_length() - den.bit_length()
    shift = bits - k
    if shift >= 0:
        q = ((num << shift) + den - 1) // den
        out_v = F(q, 1 << shift)
    else:
        den_s = den << (-shift)
        q = (num + den_s - 1) // den_s
        out_v = F(q << (-shift))
    check(out_v >= v, "round_up_sig")
    return out_v


def exp_neg_ub(x: F) -> F:
    check(x >= 0, "x >= 0")
    if x == 0:
        return F(1)
    scale = 1 << 40
    x_lb = F((x.numerator * scale) // x.denominator, scale)
    if x_lb == 0:
        return F(1)
    if x_lb <= F(4):
        s = F(0)
        term = F(1)
        for j in range(21):
            s += term
            term = -term * x_lb / (j + 1)
        check(s > 0, "taylor positive")
        return round_up_sig(s, 128)
    q_int = int(x_lb)
    rem = x_lb - q_int
    e_lb = sum(F(1, factorial(j)) for j in range(21))
    e_inv_dyad = round_up_sig(F(1) / e_lb, 128)
    res = F(1)
    b = e_inv_dyad
    e = q_int
    while e > 0:
        if e & 1:
            res = round_up_sig(res * b, 128)
        e >>= 1
        if e > 0:
            b = round_up_sig(b * b, 128)
    if rem > 0:
        res = round_up_sig(res * (F(1) - rem + (rem * rem) / 2), 128)
    return res


def p_max_frac(r: int) -> F:
    rc = min(r, T_LEAVES)
    return F(rc ** K_FORS, T_LEAVES ** K_FORS)


def p_indep_frac(r: int) -> F:
    return (F(1) - F(T_LEAVES - 1, T_LEAVES) ** r) ** K_FORS


def avg_itsr_u1_exact(n_val: int, alpha: F, c: int = 60, indep_trees: bool = True) -> F:
    c_eff = min(n_val, c)
    if indep_trees:
        total = F(0)
        bt = F(1)
        for r in range(1, c_eff + 1):
            bt = bt * (n_val - r + 1) * alpha / r
            e_ub = exp_neg_ub(alpha * (n_val - r))
            total = round_up_sig(total + bt * e_ub * round_up_sig(p_indep_frac(r), 256), 256)
        if c_eff < n_val:
            bt_next = bt * (n_val - c_eff) * alpha / (c_eff + 1)
            total = round_up_sig(total + bt_next, 256)
        return total
    else:
        total = F(0)
        bt = F(1)
        prev_p = F(0)
        for r in range(1, c_eff + 1):
            bt = bt * (n_val - r + 1) * alpha / r
            cur_p = p_max_frac(r)
            dp = cur_p - prev_p
            prev_p = cur_p
            total = round_up_sig(total + dp * min(F(1), bt), 256)
        if c_eff < n_val:
            bt_next = bt * (n_val - c_eff) * alpha / (c_eff + 1)
            total = round_up_sig(total + (F(1) - prev_p) * min(F(1), bt_next), 256)
        return total


Q_CAP = 10 ** 12


@lru_cache(maxsize=None)
def avg_itsr_multi_user(U: int, n_val: int = Q_CAP, c_cut: int = 60) -> F:
    if U == 1:
        return avg_itsr_u1_exact(n_val, F(1, M_BINS), c=c_cut, indep_trees=True)

    delta = 1 << 25
    n_p = n_val + delta
    lam_p = F(n_p, M_BINS)
    pois_err = exp_neg_ub(F(delta * delta, 2 * n_p))
    e_neg_lam_ub = exp_neg_ub(lam_p)

    tot = U * pois_err
    for r in range(1, c_cut + 1):
        s_tail = F(0)
        term = (lam_p ** r) / factorial(r)
        for j in range(r, r + 16):
            s_tail += term
            term = term * lam_p / (j + 1)
        rem = term / (F(1) - lam_p / (r + 17))
        q_ge_ub = round_up_sig(e_neg_lam_ub * (s_tail + rem), 256)
        nu = M_BINS * q_ge_ub
        dp = p_max_frac(r) - p_max_frac(r - 1)

        if nu >= F(1):
            lo = int(nu) + 1
            u_bits = U.bit_length()
            hi = lo + 400 + 25 * isqrt(int(nu) * (u_bits + 220) + 1)
            a, b = lo, hi
            target = nu * F(1, 10 ** 9)
            while a < b:
                mid = (a + b) // 2
                diff = F(mid) - nu
                X = (diff * diff) / (F(mid) + nu)
                tail_ub = U * (nu / diff) * exp_neg_ub(X)
                if tail_ub <= target:
                    b = mid
                else:
                    a = mid + 1
            m0 = a
            diff = F(m0) - nu
            X = (diff * diff) / (F(m0) + nu)
            e_max = F(m0) + U * (nu / diff) * exp_neg_ub(X)
        else:
            e_max = F(0)
            t_m = nu
            for m in range(1, 75):
                e_max += min(F(1), U * t_m)
                t_m = t_m * nu / (m + 1)
            e_max += U * t_m / (F(1) - nu / 76)
        tot = round_up_sig(tot + (dp / M_BINS) * round_up_sig(e_max, 256), 256)

    q_tail_ub = (lam_p ** (c_cut + 1)) / factorial(c_cut + 1)
    tot = round_up_sig(tot + (F(1) - p_max_frac(c_cut)) * U * q_tail_ub, 256)
    return tot


def thm2_classical(qc: int, qs: int, cm: int) -> tuple[F, F, F, F]:
    q0 = qc + 4 + cm
    R1 = 3 + qs * (2 * cm + 3)
    Rpriv = 2 + qs * (1 + cm)
    A1 = avg_itsr_multi_user(1, Q_CAP) if qs == Q_CAP else avg_itsr_u1_exact(qs, F(1, M_BINS), 60, True)
    t192 = F(3 * qc + C160 + W160, N)
    tfors = F(qc + 1, 1) * A1
    t256 = F(
        comb(R1, 2) + R1 + qs * qs * (cm + 2)
        + q0 * (Rpriv + qs * (cm + 2) + 2) + qs * (cm + 3) * qc,
        D,
    )
    return t192, tfors, t256, min(F(1), t192 + tfors + t256)


def thm5_sharp(U: int, n_val: int, s: int, Q: int, cm: int) -> F:
    check(1 <= U and 0 <= s <= U * n_val and Q >= 0 and cm >= 1, "caps")
    q = Q + 1874 + cm
    q0 = Q + 4 + cm
    R_priv = 2 * U + s * (1 + cm)
    R_res = 3 * U + s * (2 * cm + 3)
    A_U = avg_itsr_multi_user(U, n_val)
    a = F(comb(U, 2), N)
    b = F(comb(R_res, 2) + U * R_res + s * s * (cm + 2), D)
    L_msg = F(4 * q0 * q0 * (s * (cm + 2) + 2 * U), D)
    L = F(4 * q * q, N) + (2 * q + sqrt_up(F(C160))) ** 2 / N + 4 * q * q * A_U + L_msg
    e0 = 2 * s * (5 + 2 * cm) * sqrt_up(F(Q, D)) + 2 * q0 * sqrt_up(F(R_priv, D))
    return min(F(1), a + (sqrt_up(min(F(1), L + b)) + e0) ** 2)


def thm5_short(U: int, n_val: int, s: int, Q: int, cm: int) -> F:
    q = Q + 1874 + cm
    q0 = Q + 4 + cm
    R = 3 * U + s * (2 * cm + 3)
    A_U = avg_itsr_multi_user(U, n_val)
    return min(
        F(1),
        F(comb(U, 2) + 10 * q * q, N)
        + 5 * q * q * A_U
        + F(2 * R * R + 64 * q0 * q0 * R + 110 * R * R * Q, D),
    )


def thm_c1_sharp(U: int, n_val: int, s: int, Q: int, cm: int) -> F:
    q = Q + 1874 + cm
    q0 = Q + 4 + cm
    R_priv = 2 * U + s * (1 + cm)
    R_res = 3 * U + s * (2 * cm + 3)
    A_U = avg_itsr_multi_user(U, n_val)
    a = F(comb(U, 2), N)
    b = F(comb(R_res, 2) + U * R_res + s * s * (cm + 2), D)
    L_msg = F(4 * q0 * q0 * (R_res + U), D)
    L = F(4 * q * q, N) + (2 * q + sqrt_up(F(C160))) ** 2 / N + 4 * q * q * A_U + L_msg
    e0 = 2 * s * (5 + 2 * cm) * sqrt_up(F(Q, D)) + 2 * q0 * sqrt_up(F(R_priv, D))
    return min(F(1), a + (sqrt_up(min(F(1), L + b)) + e0) ** 2)


def thm_c1_short(U: int, n_val: int, s: int, Q: int, cm: int) -> F:
    q = Q + 1874 + cm
    q0 = Q + 4 + cm
    R = 3 * U + s * (2 * cm + 3)
    A_U = avg_itsr_multi_user(U, n_val)
    return min(
        F(1),
        F(comb(U, 2) + 10 * q * q, N)
        + 5 * q * q * A_U
        + F(2 * R * R + 64 * q0 * q0 * R + 110 * R * R * Q, D),
    )


def ai_qrom_single(S_adv: int, n_val: int, s: int, Q: int, cm: int) -> F:
    r = max(1, S_adv)
    if r > N // 2:
        raise ValueError(f"r={r} exceeds Theorem D.3 domain N//2={N // 2}")
    q = Q + 1874 + cm
    q0 = Q + 4 + cm
    R_priv = 2 + s * (1 + cm)
    R_res = 3 + s * (2 * cm + 3)
    A1 = avg_itsr_multi_user(1, n_val)
    M_prev = (r - 1) * (q + R_res + 1)
    K_prev = (r - 1) * (q + 14057472 + s * (606404 + 3 * cm))
    delta_seed = F((r - 1) * (q + R_res), N - (r - 1))
    delta_kv = F(M_prev, D)
    b1 = F(comb(R_res, 2) + R_res + s * s * (cm + 2), D)
    m_j = s * (cm + 2) + 2
    eta0 = F(K_prev * (s * (cm + 2) + 1), D) + F(K_prev, N - (r - 1))
    p_msg = min(F(1), (sqrt_up(min(F(1), eta0)) + q0 * sqrt_up(F(10 * m_j, D)) + sqrt_up(F(1, D))) ** 2)
    L_ai = F(4 * q * q, N) + (2 * q + sqrt_up(F(C160))) ** 2 / N + 4 * q * q * A1 + p_msg
    e_ai = 2 * (2 + s * (5 + 2 * cm)) * sqrt_up(F(Q + M_prev, D)) + 2 * q0 * sqrt_up(F(R_priv, D))
    p_j = min(
        F(1),
        (sqrt_up(min(F(1), L_ai + b1)) + e_ai + sqrt_up(min(F(1), delta_kv)) + sqrt_up(min(F(1), delta_seed))) ** 2,
    )
    return min(F(1), F(r - 1, N) + 2 * p_j)


if __name__ == "__main__":
    # 0. Verify algebraic summary constants & Hypercube HC16 slice cardinality in exact rationals
    dp = [1] + [0] * 270
    for _ in range(52):
        ndp = [0] * 271
        for s_cur in range(271):
            v = dp[s_cur]
            if v:
                for d in range(min(16, 271 - s_cur)):
                    ndp[s_cur + d] += v
        dp = ndp
    check(dp[270] == 6632458169110191761092707571209928231839206098749326225856, "HC16 exact |S_{52,16,270}|")
    check(dp[270] >= (1 << 192) and dp[269] < (1 << 192), "HC16 |S_{52,16,270}| >= 2^192 > |S_{52,16,269}|")
    # Collected q_c leading coefficient in Theorem 2 at s=2^40, c_max=17,407 (<= 1 MiB)
    A1_cap = avg_itsr_multi_user(1, Q_CAP)
    lead_qc_1m = A1_cap + F(3, N) + F(4 + Q_CAP * (3 * 17407 + 6), D)
    check(fmt_x100(exact_floor_neg_log2_x100(lead_qc_1m)) == "171.30", "Collected q_c leading coeff at c_max=17,407")
    check(C160 * 43 * 43 < 1875 * 1875, "sqrt(C160) < q/43 for all q >= 1875")
    check(F(7, 6) * (4 + (2 + F(1, 43)) ** 2) < 10, "Thm 5 1/N coeff < 10")
    check(F(7, 6) * 4 < 5, "A_U coeff < 5")
    check(F(7, 6) * (F(1, 2) + F(1, 3) + F(3, 25)) == F(1001, 900) and F(1001, 900) < 2, "R^2 coeff == 1001/900 < 2")
    check(F(7, 6) * 4 + 56 <= 64, "Thm 5 q0^2 R coeff <= 64")
    check(F(7, 6) * 4 * F(4, 3) + 56 <= 64, "Thm C.1 q0^2 R coeff <= 64")
    check(56 * F(49, 25) <= 110, "R^2 Q coeff <= 110")

    N_wots = sum(1 << s for s in (42, 35, 28, 21, 14))
    q3_fors = (1 << 42) * K_FORS * T_LEAVES
    q3_step = N_wots * 52
    q3_wots = q3_step * 15
    q2_ub = q3_fors + q3_wots + (1 << 42) * (K_FORS * (T_LEAVES - 1) + (K_FORS - 1)) + 52 * N_wots
    q2_bits = exact_floor_neg_log2_x100(F(1, q2_ub))
    check(fmt_x100(q2_bits) == "59.00", f"q2_bits mismatch: {fmt_x100(q2_bits)}")
    print(f"Theorem 1 virtual-structure size q_2 < {q2_ub} (~ 2^{fmt_x100(q2_bits)})")

    print("\n=== Section 4.1: Exact-Rational Averaged-ITSR Occupancy Floors (16 x 2^12, q_s = 10^12) ===")
    sec41_rows = [
        ("U=1, n=10^12, exact i.i.d.",       avg_itsr_multi_user(1, Q_CAP), "171.30"),
        ("U=2^10, n=10^12, exact cum-Pois",  avg_itsr_multi_user(1 << 10, Q_CAP), "171.24"),
        ("U=2^20, n=10^12, exact cum-Pois",  avg_itsr_multi_user(1 << 20, Q_CAP), "171.11"),
        ("U=2^30, n=10^12, exact cum-Pois",  avg_itsr_multi_user(1 << 30, Q_CAP), "170.48"),
        ("U=2^40, n=10^12, exact cum-Pois",  avg_itsr_multi_user(1 << 40, Q_CAP), "169.24"),
        ("U=1, n=10^12, alpha=1.01*2^-42 (i.i.d.)", avg_itsr_u1_exact(Q_CAP, F(101, 100 * M_BINS), 60, True), "171.23"),
        ("U=1, n=10^12, alpha=1.10*2^-42 (i.i.d.)", avg_itsr_u1_exact(Q_CAP, F(11, 10 * M_BINS), 60, True), "170.61"),
        ("U=1, n=10^12, cond-only alpha=2^-42",     avg_itsr_u1_exact(Q_CAP, F(1, M_BINS), 60, False), "171.02"),
        ("U=1, n=2*10^12, exact i.i.d.",     avg_itsr_u1_exact(2 * Q_CAP, F(1, M_BINS), 70, True), "165.92"),
        ("U=1, n=4*10^12, exact i.i.d.",     avg_itsr_u1_exact(4 * Q_CAP, F(1, M_BINS), 80, True), "159.66"),
        ("U=1, n=16*10^12, exact i.i.d.",    avg_itsr_u1_exact(16 * Q_CAP, F(1, M_BINS), 100, True), "143.79"),
    ]
    for label, val, exp_s in sec41_rows:
        got = fmt_x100(exact_floor_neg_log2_x100(val))
        check(got == exp_s, f"Sec 4.1 {label}: got {got}, expected {exp_s}")
        print(f"  {label:42s}: {got} b")

    print("\n=== Section 4.3: Theorem 2 Classical Ideal-f_B3 Ledger (q_s = 10^12) ===")
    thm2_rows = [
        (64, 1, "126.41", "107.30", "148.96", "107.30"),
        (64, 17407, "126.41", "107.30", "136.46", "107.30"),
        (128, 1, "62.41", "43.30", "84.96", "43.30"),
        (128, 17407, "62.41", "43.30", "72.46", "43.30"),
        (160, 1, "30.41", "11.30", "52.96", "11.30"),
        (160, 17407, "30.41", "11.30", "40.46", "11.30"),
        (170, 1, "20.41", "1.30", "42.96", "1.30"),
        (170, 17407, "20.41", "1.30", "30.46", "1.30"),
        (174, 1, "16.41", "0.00", "38.96", "0.00"),
        (174, 17407, "16.41", "0.00", "26.46", "0.00"),
    ]
    for qe, cm, e192, ef, e256, etot in thm2_rows:
        t192, tf, t256, tot = thm2_classical(1 << qe, Q_CAP, cm)
        g192 = fmt_x100(exact_floor_neg_log2_x100(min(F(1), t192)))
        gf = fmt_x100(exact_floor_neg_log2_x100(min(F(1), tf)))
        g256 = fmt_x100(exact_floor_neg_log2_x100(min(F(1), t256)))
        gtot = fmt_x100(exact_floor_neg_log2_x100(tot))
        check((g192, gf, g256, gtot) == (e192, ef, e256, etot), f"Thm2 (2^{qe}, {cm}): got {(g192, gf, g256, gtot)}")
        clip = " (clipped)" if tf >= 1 else ""
        print(f"  q_c=2^{qe:3d} cm={cm:5d}: 192b=2^(-{g192:>6s})  FORS=2^(-{gf:>6s}){clip}  256b=2^(-{g256:>6s})  TOT=2^(-{gtot:>6s})")

    print("\n=== Section 5.3 & Appendix C: Theorem 5 & Theorem C.1 QROM Ledger (n = 10^12) ===")
    regimes = [
        (1, Q_CAP, Q_CAP, 0, 1, "147.56", "147.24"),
        (1, Q_CAP, Q_CAP, 1 << 40, 1, "89.30", "88.98"),
        (1, Q_CAP, Q_CAP, 1 << 40, 17407, "89.29", "88.98"),
        (1, Q_CAP, Q_CAP, 1 << 64, 1, "41.30", "40.98"),
        (1, Q_CAP, Q_CAP, 1 << 64, 17407, "41.30", "40.98"),
        (1, Q_CAP, Q_CAP, 1 << 80, 1, "9.30", "8.98"),
        (1, Q_CAP, Q_CAP, 1 << 80, 17407, "9.30", "8.98"),
        (1, Q_CAP, Q_CAP, 1 << 84, 1, "1.30", "0.98"),
        (1 << 10, Q_CAP, (1 << 10) * Q_CAP, 1 << 40, 1, "89.24", "88.92"),
        (1 << 20, Q_CAP, (1 << 20) * Q_CAP, 1 << 40, 1, "86.87", "84.75"),
        (1 << 40, Q_CAP, (1 << 40) * Q_CAP, 0, 1, "92.31", "90.62"),
        (1 << 40, Q_CAP, (1 << 40) * Q_CAP, 1 << 40, 1, "48.65", "44.84"),
        (1 << 40, Q_CAP, (1 << 40) * Q_CAP, 1 << 48, 1, "40.65", "36.84"),
        (1 << 40, Q_CAP, (1 << 40) * Q_CAP, 1 << 56, 1, "32.65", "28.84"),
    ]
    for U, nv, s_tot, Q, cm, esharp, eshort in regimes:
        s5 = thm5_sharp(U, nv, s_tot, Q, cm)
        sh5 = thm5_short(U, nv, s_tot, Q, cm)
        sc = thm_c1_sharp(U, nv, s_tot, Q, cm)
        shc = thm_c1_short(U, nv, s_tot, Q, cm)
        check(s5 <= sh5 and sc <= shc, "sharp <= summary violated")
        g5, g5s = fmt_x100(exact_floor_neg_log2_x100(s5)), fmt_x100(exact_floor_neg_log2_x100(sh5))
        gc, gcs = fmt_x100(exact_floor_neg_log2_x100(sc)), fmt_x100(exact_floor_neg_log2_x100(shc))
        check((g5, g5s) == (esharp, eshort), f"Thm5 ({U}, {Q}, {cm}): got {(g5, g5s)}, expected {(esharp, eshort)}")
        check((gc, gcs) == (esharp, eshort), f"ThmC1 ({U}, {Q}, {cm}): got {(gc, gcs)}, expected {(esharp, eshort)}")
        print(
            f"  U={U:13d} s={U}*10^12 Q={Q:21d} c={cm:5d}"
            f"  Thm5 2^(-{g5:>6s})/2^(-{g5s:>6s})"
            f"  Corr 2^(-{gc:>6s})/2^(-{gcs:>6s})"
        )

    print("\n=== Appendix D: Theorem D.3 AI-QROM Ledger (U=1, n=s=10^12, Q=2^40, c_max=1) ===")
    for sa_exp, exp_ai in [(40, "84.31"), (50, "74.91"), (60, "64.91"), (70, "54.91"), (80, "44.91")]:
        v = ai_qrom_single(1 << sa_exp, Q_CAP, Q_CAP, 1 << 40, 1)
        got = fmt_x100(exact_floor_neg_log2_x100(v))
        check(got == exp_ai, f"AI-QROM S_adv=2^{sa_exp}: got {got}, expected {exp_ai}")
        print(f"  S_adv=2^{sa_exp}  AI-QROM bound  2^(-{got:>6s})")
    s_cap = Q_CAP
    q_cap = (1 << 40) + 1875
    q0_cap = (1 << 40) + 5
    Rres1 = 3 + 5 * s_cap
    Rpriv1 = 2 + 2 * s_cap
    A1_cap = avg_itsr_multi_user(1, Q_CAP)
    b1_cap = F(comb(Rres1, 2) + Rres1 + s_cap * s_cap * 3, D)
    m_j_cap = 3 * s_cap + 2
    for sa_exp in (40, 50, 60, 70, 80):
        rsa = 1 << sa_exp
        Mprev = (rsa - 1) * (q_cap + Rres1 + 1)
        Kprev = (rsa - 1) * (q_cap + 14057472 + s_cap * 606407)
        eta0 = F(Kprev * (3 * s_cap + 1), D) + F(Kprev, N - (rsa - 1))
        p_msg = min(F(1), (sqrt_up(min(F(1), eta0)) + q0_cap * sqrt_up(F(10 * m_j_cap, D)) + sqrt_up(F(1, D))) ** 2)
        L_ai = F(4 * q_cap * q_cap, N) + (2 * q_cap + sqrt_up(F(C160))) ** 2 / N + 4 * q_cap * q_cap * A1_cap + p_msg
        e_ai = 2 * (2 + 7 * s_cap) * sqrt_up(F((1 << 40) + Mprev, D)) + 2 * q0_cap * sqrt_up(F(Rpriv1, D))
        amp_ratio = e_ai / sqrt_up(min(F(1), L_ai + b1_cap))
        if sa_exp >= 50:
            check(amp_ratio > F(10), f"Expected e_ai > 10x sqrt(L_ai+b1) at 2^{sa_exp}: {float(amp_ratio):.2f}")
        else:
            check(amp_ratio > F(2), f"Expected e_ai > 2x sqrt(L_ai+b1) at 2^40: {float(amp_ratio):.2f}")
    print(f"  AI-QROM full amplitude ratio e_ai / sqrt(L_ai + b1) verified across S_adv in 2^40..2^80 (2^80: {float(amp_ratio):.2f}x)")

    # Admissible uniform-on-B biased-router lower-bound regression test (alpha = 1.10 * 2^-42)
    B_bias = (10 * M_BINS + 10) // 11  # ceil(M_BINS / 1.10), so 1/B_bias <= 1.10/M_BINS
    lb_cov = F(0)
    for l_load in range(4, 8):
        p_bin_lb = F(B_bias - Q_CAP, B_bias) * F(comb(Q_CAP, l_load)) * (F(1, B_bias) ** l_load)
        p_hit = (F(1) - F(4095, 4096) ** l_load) ** 16
        lb_cov += F(B_bias, M_BINS) * p_bin_lb * p_hit
    ub_110 = avg_itsr_u1_exact(Q_CAP, F(11, 10 * M_BINS), 55, True)
    check(lb_cov < ub_110, f"Biased-router counterexample violated upper bound: {float(lb_cov)} >= {float(ub_110)}")
    tex_src = open("BLINCS160_SECURITY_REDUCTION.tex").read()
    check(", 170.61 (domination bound)" in tex_src, f"Missing certified 1.10*2^-42 cell 170.61 in BLINCS160_SECURITY_REDUCTION.tex")

    print("\nALL BLINCS-160 (PID = 0x5D, q_s = 10^12) EXACT-RATIONAL ARITHMETIC LEDGER CHECKS PASSED.")
