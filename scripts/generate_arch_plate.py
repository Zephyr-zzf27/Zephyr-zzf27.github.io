"""Generate archival publication-grade Closed-Loop Nuclear Engineering Architecture SVG plates
(light & dark modes) for Zephyr-zzf27.github.io."""
import os
from xml.sax.saxutils import escape as xesc

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
os.makedirs(ASSETS, exist_ok=True)


def render_arch(theme="light"):
    W, H = 1040, 356
    is_light = theme == "light"

    bg = "#FFFFFF" if is_light else "#171A21"
    bg_sub = "#FAF9F5" if is_light else "#1D222B"
    border = "#E2DFD7" if is_light else "#2A303D"
    border_strong = "#CBC6BA" if is_light else "#3B4354"
    ink = "#16181D" if is_light else "#EEF0F4"
    ink2 = "#4B5563" if is_light else "#A3ABB8"
    ink3 = "#6B7280" if is_light else "#7E8899"
    blue = "#123B5D" if is_light else "#7DA6D6"
    blue_soft = "#EFF4F8" if is_light else "#1E2938"
    terra = "#9A3412" if is_light else "#D98A54"
    terra_soft = "#FDF3EE" if is_light else "#2B211C"
    pine = "#1F6E5C" if is_light else "#5CA895"
    pine_soft = "#EEF6F3" if is_light else "#1A2B26"

    # 7-Pillar Closed Loop nodes spaced generously (dx = 144 px, box width = 114 px -> 30 px arrow gap)
    xs = [88 + i * 144 for i in range(7)]  # 88, 232, 376, 520, 664, 808, 952
    pillars = [
        (xs[0], 178, "01", "∮",  "Math & PDEs",       "J₀ · G₀(s) · e^At",  blue,  blue_soft),
        (xs[1], 178, "02", "σ",  "Nuclear Data",      "Voigt σ(T) · χ(E)",  blue,  blue_soft),
        (xs[2], 178, "03", "∇²", "Reactor Physics",   "2G FD · Inhour · Xe", blue,  blue_soft),
        (xs[3], 178, "04", "Ω",  "Monte Carlo",       "LA-13511 · CSG",     pine,  pine_soft),
        (xs[4], 178, "05", "∂T", "PWR Thermal",       "W-3 MDNBR · LOFA",   terra, terra_soft),
        (xs[5], 178, "06", "μ",  "Shielding",         "XCOM · ICRP-74",     blue,  blue_soft),
        (xs[6], 178, "07", "⇌",  "Multiphysics",      "RIA · PID · Burnup", terra, terra_soft),
    ]

    handoffs = [
        ("x₀₁",   (xs[0] + xs[1]) / 2),
        ("Σ_g",   (xs[1] + xs[2]) / 2),
        ("P₁/MC", (xs[2] + xs[3]) / 2),
        ("F_Q",   (xs[3] + xs[4]) / 2),
        ("¹⁶N",   (xs[4] + xs[5]) / 2),
        ("α_D/M", (xs[5] + xs[6]) / 2),
    ]

    flagships = [
        (82,  22, 412, 74, "FLAGSHIP I · ANL-7416 INTERNATIONAL BENCHMARK",
         "iaea-3d-benchmark-solver",
         "IAEA-2D +2.68 pcm (0.123% RMS) · IAEA-3D +4.68 pcm · Adjoint", blue, blue_soft),
        (546, 22, 412, 74, "FLAGSHIP II · HEU MARINE INTEGRAL PWR TWIN",
         "marine-smr-digital-twin",
         "Rolling J₀(θ₀) & 2ω_r · Crash Astern · Typhoon SBO MDNBR > 1.3", terra, terra_soft),
    ]

    parts = []
    for gx in range(32, W, 32):
        parts.append(f'<line x1="{gx}" y1="0" x2="{gx}" y2="{H}" stroke="{border}" stroke-opacity="0.30" stroke-width="0.6"/>')
    for gy in range(32, H, 32):
        parts.append(f'<line x1="0" y1="{gy}" x2="{W}" y2="{gy}" stroke="{border}" stroke-opacity="0.30" stroke-width="0.6"/>')

    # Connecting stems from Pillars up to Flagship Works
    for px in (xs[0], xs[1], xs[2], xs[3]):
        tx = 288 + (px - 304) * 0.44
        parts.append(f'<path d="M {px} 140 C {px} 116, {tx:.0f} 116, {tx:.0f} 96" fill="none" stroke="{blue}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 3"/>')
    for px in (xs[2], xs[4], xs[6]):
        tx = 752 + (px - 664) * 0.36
        parts.append(f'<path d="M {px} 140 C {px} 116, {tx:.0f} 116, {tx:.0f} 96" fill="none" stroke="{terra}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 3"/>')

    # Flagship cards
    for x, y, w, h, tag, name, sub, col, fill in flagships:
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="7" fill="{fill}" stroke="{col}" stroke-width="1.35"/>')
        parts.append(f'<text x="{x+16}" y="{y+19}" font-family="JetBrains Mono,Consolas,monospace" font-size="9.5" font-weight="600" fill="{col}" letter-spacing="0.5">{xesc(tag)}</text>')
        parts.append(f'<text x="{x+16}" y="{y+41}" font-family="Georgia,serif" font-size="16" font-weight="700" fill="{ink}">{xesc(name)}</text>')
        parts.append(f'<text x="{x+16}" y="{y+60}" font-family="JetBrains Mono,Consolas,monospace" font-size="9.6" fill="{ink2}">{xesc(sub)}</text>')

    # 7 Pillar boxes
    bw, bh = 114, 76
    for cx, cy, num, sym, title, sub, col, fill in pillars:
        x0, y0 = cx - bw / 2, cy - bh / 2
        parts.append(f'<rect x="{x0:.0f}" y="{y0:.0f}" width="{bw}" height="{bh}" rx="7" fill="{bg}" stroke="{col}" stroke-width="1.25"/>')
        parts.append(f'<rect x="{x0:.0f}" y="{y0:.0f}" width="{bw}" height="24" rx="7" fill="{fill}"/>')
        parts.append(f'<rect x="{x0:.0f}" y="{y0+16:.0f}" width="{bw}" height="8" fill="{fill}"/>')
        parts.append(f'<line x1="{x0:.0f}" y1="{y0+24:.0f}" x2="{x0+bw:.0f}" y2="{y0+24:.0f}" stroke="{border}" stroke-width="0.9"/>')
        parts.append(f'<text x="{x0+10:.0f}" y="{y0+16:.0f}" font-family="JetBrains Mono,Consolas,monospace" font-size="10" font-weight="700" fill="{col}">{xesc(num)}</text>')
        parts.append(f'<text x="{x0+bw-10:.0f}" y="{y0+16.5:.0f}" text-anchor="end" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="{col}">{xesc(sym)}</text>')
        parts.append(f'<text x="{cx}" y="{y0+46:.0f}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="11.2" font-weight="600" fill="{ink}">{xesc(title)}</text>')
        parts.append(f'<text x="{cx}" y="{y0+63:.0f}" text-anchor="middle" font-family="JetBrains Mono,Consolas,monospace" font-size="8.6" fill="{ink3}">{xesc(sub)}</text>')

    # Forward arrows + crisp non-overlapping labels drawn ON TOP of gap
    for i in range(6):
        x1 = xs[i] + bw / 2
        x2 = xs[i + 1] - bw / 2
        parts.append(f'<line x1="{x1:.0f}" y1="178" x2="{x2-5:.0f}" y2="178" stroke="{border_strong}" stroke-width="1.5"/>')
        parts.append(f'<polygon points="{x2:.0f},178 {x2-6:.0f},174.5 {x2-6:.0f},181.5" fill="{border_strong}"/>')
        lbl, mx = handoffs[i]
        parts.append(f'<text x="{mx:.0f}" y="168" text-anchor="middle" font-family="JetBrains Mono,Consolas,monospace" font-size="8.4" font-weight="600" fill="{ink3}">{xesc(lbl)}</text>')

    # Arc 1: 07 Burnup Cs-137 -> 06 Cask Shielding
    parts.append(f'<path d="M {xs[6]-18} 216 L {xs[6]-18} 252 Q {xs[6]-18} 262 {xs[6]-28} 262 L {xs[5]+10} 262 Q {xs[5]} 262 {xs[5]} 252 L {xs[5]} 222" fill="none" stroke="{pine}" stroke-width="1.45"/>')
    parts.append(f'<polygon points="{xs[5]},216 {xs[5]-3.5},223 {xs[5]+3.5},223" fill="{pine}"/>')
    mx_c = (xs[5] + xs[6] - 18) / 2
    parts.append(f'<rect x="{mx_c-50:.0f}" y="252" width="100" height="20" rx="4" fill="{bg_sub}" stroke="{pine}" stroke-width="0.95"/>')
    parts.append(f'<text x="{mx_c:.0f}" y="265" text-anchor="middle" font-family="JetBrains Mono,Consolas,monospace" font-size="9" font-weight="600" fill="{pine}">¹³⁷Cs Cask Src</text>')

    # Arc 2: 05 Coolant density rho(T) -> 03/04 Moderator XS
    parts.append(f'<path d="M {xs[4]} 216 L {xs[4]} 252 Q {xs[4]} 262 {xs[4]-10} 262 L {xs[2]+10} 262 Q {xs[2]} 262 {xs[2]} 252 L {xs[2]} 222" fill="none" stroke="{terra}" stroke-width="1.4" stroke-dasharray="4 3"/>')
    parts.append(f'<polygon points="{xs[2]},216 {xs[2]-3.5},223 {xs[2]+3.5},223" fill="{terra}"/>')
    mx_t = (xs[2] + xs[4]) / 2
    parts.append(f'<rect x="{mx_t-68:.0f}" y="252" width="136" height="20" rx="4" fill="{bg_sub}" stroke="{terra}" stroke-width="0.95"/>')
    parts.append(f'<text x="{mx_t:.0f}" y="265" text-anchor="middle" font-family="JetBrains Mono,Consolas,monospace" font-size="9" font-weight="600" fill="{terra}">ρ_H₂O(T) Feedback</text>')

    # Arc 3: Master Closed Loop 07 -> 01
    parts.append(f'<path d="M {xs[6]+18} 216 L {xs[6]+18} 302 Q {xs[6]+18} 314 {xs[6]+6} 314 L {xs[0]+12} 314 Q {xs[0]} 314 {xs[0]} 302 L {xs[0]} 222" fill="none" stroke="{blue}" stroke-width="1.6"/>')
    parts.append(f'<polygon points="{xs[0]},216 {xs[0]-3.5},223 {xs[0]+3.5},223" fill="{blue}"/>')
    parts.append(f'<rect x="268" y="302" width="504" height="24" rx="5" fill="{bg_sub}" stroke="{blue}" stroke-width="1.0"/>')
    parts.append(f'<text x="520" y="317.5" text-anchor="middle" font-family="JetBrains Mono,Consolas,monospace" font-size="9.8" font-weight="600" fill="{blue}">CLOSED-LOOP VERIFICATION · Inhour / Nyquist s-Plane Poles &amp; Burnup Matrix Exp → 01</text>')

    parts.append(f'<text x="22" y="{H-10}" font-family="JetBrains Mono,Consolas,monospace" font-size="9.2" fill="{ink3}">verify_closed_loop.py · 9 Repositories · Automated Quantitative Continuity Across All Inter-Module Physical Interfaces</text>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Nuclear Engineering 7-Pillar Closed-Loop and Flagship Research Architecture">
  <rect x="0.5" y="0.5" width="{W-1}" height="{H-1}" rx="10" fill="{bg}" stroke="{border}" stroke-width="1"/>
  {''.join(parts)}
</svg>
'''
    out = os.path.join(ASSETS, f"closed-loop-architecture-{theme}.svg")
    with open(out, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"WROTE {out}")


if __name__ == "__main__":
    render_arch("light")
    render_arch("dark")
