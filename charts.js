// Pure Handcrafted SVG Charts — Zero CDN Dependency, Crisp Tabular Numerals

/**
 * 1. LIBERO-Dynamic 108 主对比柱状图（支持切换 total / sp003 / sp006 / sp009）
 */
export function renderDynamicBarChart(methods, slice = "total") {
  const rows = methods.map((m) => ({
    label: m.short,
    fullName: m.name,
    config: m.config,
    highlight: m.highlight,
    val: m[slice],
  }));

  const maxPct = 100;
  return `
    <div class="bar-chart">
      ${rows
        .map((r) => {
          const width = Math.max(1.5, (r.val.pct / maxPct) * 100);
          return `
          <div class="bar-row ${r.highlight ? "is-highlight" : ""}">
            <div class="bar-meta">
              <div class="bar-title">
                <span class="bar-name">${r.label}</span>
                ${r.highlight ? '<span class="pill pill-teal">Ours</span>' : ""}
              </div>
              <div class="bar-sub">${r.config}</div>
            </div>
            <div class="bar-track-wrap">
              <div class="bar-track">
                <div class="bar-fill ${r.highlight ? "fill-primary" : "fill-muted"}" style="width:${width}%"></div>
              </div>
              <div class="bar-num">
                <strong>${r.val.pct.toFixed(1)}%</strong>
                <span>(${r.val.ok}/${r.val.n})</span>
              </div>
            </div>
          </div>`;
        })
        .join("")}
    </div>
  `;
}

/**
 * 2. System 2 延迟不变性曲线 (1 s -> 5 s -> 10 s)
 */
export function renderLatencyLineSVG(points) {
  const W = 520, H = 250;
  const pad = { top: 28, right: 36, bottom: 44, left: 54 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  // Map 1s, 5s, 10s evenly on x for clear readability
  const xs = points.map((_, i) => pad.left + (innerW * i) / Math.max(1, points.length - 1));
  const yOf = (pct) => pad.top + innerH * (1 - pct / 100);

  const srPath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${xs[i]} ${yOf(p.sr)}`).join(" ");
  const olPath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${xs[i]} ${yOf(p.ol)}`).join(" ");

  return `
  <svg viewBox="0 0 ${W} ${H}" class="line-svg" role="img" aria-label="System 2 Latency Invariance Curve">
    <!-- Horizontal Grid -->
    ${[0, 25, 50, 75, 100]
      .map((tick) => {
        const y = yOf(tick);
        return `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="3 3"/>
        <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748B">${tick}%</text>
      `;
      })
      .join("")}

    <!-- Subtle band highlighting invariance -->
    <rect x="${pad.left}" y="${yOf(75)}" width="${innerW}" height="${yOf(64) - yOf(75)}" fill="#EEF2FF" opacity="0.7"/>
    <text x="${W - pad.right - 6}" y="${yOf(75) - 6}" text-anchor="end" font-size="10.5" font-weight="700" fill="#4338CA">
      10× 延迟波动仅 -2.8 pp
    </text>

    <!-- Lines -->
    <path d="${olPath}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="${srPath}" fill="none" stroke="#4F46E5" stroke-width="3"/>

    <!-- Points & Labels -->
    ${points
      .map((p, i) => {
        const x = xs[i];
        const ySr = yOf(p.sr);
        const yOl = yOf(p.ol);
        return `
        <circle cx="${x}" cy="${yOl}" r="4.5" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
        <circle cx="${x}" cy="${ySr}" r="6" fill="#4F46E5" stroke="#FFFFFF" stroke-width="2"/>
        <text x="${x}" y="${ySr - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#1E1B4B">${p.sr.toFixed(1)}%</text>
        <text x="${x}" y="${H - 22}" text-anchor="middle" font-size="12" font-weight="700" fill="#0F172A">${p.label}</text>
        <text x="${x}" y="${H - 7}" text-anchor="middle" font-size="10" fill="#64748B">S2=${p.s2Calls}/ep · ${p.simSec}s</text>
      `;
      })
      .join("")}

    <!-- Legend -->
    <g transform="translate(${pad.left}, 12)">
      <line x1="0" y1="0" x2="18" y2="0" stroke="#4F46E5" stroke-width="3"/>
      <text x="24" y="4" font-size="11" font-weight="600" fill="#334155">任务成功率 SR</text>
      <line x1="126" y1="0" x2="144" y2="0" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="150" y="4" font-size="11" fill="#64748B">One-Shot (≤1 S2)</text>
    </g>
  </svg>`;
}

/**
 * 3. 深度消融水平对比条（支持切换 dynamic / pro1）
 */
export function renderDepthAblationChart(ablation) {
  return `
    <div class="ablation-header">
      <h4>${ablation.title}</h4>
      <p>${ablation.subtitle}</p>
    </div>
    <div class="bar-chart">
      ${ablation.rows
        .map((r) => {
          const width = Math.max(1.5, r.pct);
          const isDrop = r.delta.startsWith("-");
          const isEqual = r.delta === "0.0 pp";
          return `
          <div class="bar-row">
            <div class="bar-meta">
              <div class="bar-title">
                <span class="bar-name">${r.mode}</span>
                <span class="pill ${isDrop ? "pill-rose" : isEqual ? "pill-blue" : "pill-slate"}">${r.delta}</span>
              </div>
              <div class="bar-sub">
                ${
                  r.spatial
                    ? `Spatial ${r.spatial} · Object ${r.object} · Goal ${r.goal} · L-10 ${r.libero10}`
                    : `Object Swap ${r.object} · LIBERO-10 Swap ${r.libero10}`
                }
              </div>
            </div>
            <div class="bar-track-wrap">
              <div class="bar-track">
                <div class="bar-fill" style="width:${width}%; background:${r.color}"></div>
              </div>
              <div class="bar-num">
                <strong>${r.pct.toFixed(1)}%</strong>
                <span>(${r.ok}/${r.n})</span>
              </div>
            </div>
          </div>`;
        })
        .join("")}
    </div>
    <div class="callout-inline">${ablation.insight}</div>
  `;
}
