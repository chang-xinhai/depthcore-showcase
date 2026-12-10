import { SITE_DATA } from "./data.js";
import { renderArchitectureSVG, renderToleranceLawSVG } from "./diagrams.js";
import { renderDynamicBarChart, renderLatencyLineSVG, renderDepthAblationChart } from "./charts.js";

const state = {
  qaFilter: "all",
  archVersionMode: "both",
  archView: "full",
  selectedNode: "s1",
  selectedVersion: "current",
  walkStep: 0,
  autoTimer: null,
  speedSlice: "total",
  pro1Suite: "libero_10_swap",
  ablationMode: "dynamic",
};

function renderHero() {
  const { meta, thesis } = SITE_DATA;
  document.getElementById("heroSection").innerHTML = `
    <div class="hero-tag">${meta.badge}</div>
    <h1>${meta.title} · ${meta.subtitle}</h1>
    <p class="hero-thesis">${thesis.headline}</p>
    <p class="hero-summary">${thesis.summary}</p>
    <div class="pillar-grid">
      ${thesis.pillars
        .map(
          (p) => `
        <article class="pillar-card">
          <span class="pillar-label">${p.label}</span>
          <div class="pillar-metric">${p.metric}</div>
          <div class="pillar-unit">${p.unit}</div>
          <h3 class="pillar-title">${p.title}</h3>
          <p class="pillar-detail">${p.detail}</p>
        </article>`
        )
        .join("")}
    </div>
  `;
}

function renderParadigmQA() {
  const { paradigmBanner, questions } = SITE_DATA.paradigmQA;
  const visible = state.qaFilter === "all" ? questions : questions.filter((q) => q.id === state.qaFilter);

  const renderQ1 = (q) => `
    <article class="qa-card">
      <div class="qa-head">
        <div class="qa-num q1">${q.num}</div>
        <div>
          <h3>${q.title}</h3>
          <p class="qa-tldr">${q.tldr}</p>
        </div>
      </div>
      <div class="table-wrap" style="margin-top:14px">
        <table>
          <thead>
            <tr>
              <th>范式类别</th>
              <th>核心结构机制</th>
              <th>能力上限与泛化性</th>
              <th>实时效率与延迟特性</th>
              <th>数据与算力成本</th>
            </tr>
          </thead>
          <tbody>
            ${q.comparisonTable
              .map(
                (r) => `
              <tr class="${r.highlight ? "qa-table-row-ours" : ""}">
                <td>${r.paradigm}</td>
                <td>${r.mechanism}</td>
                <td>${r.generalization}</td>
                <td>${r.efficiency}</td>
                <td>${r.cost}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="target-grid" style="margin-top:16px">
        ${q.qualitativePillars
          .map(
            (p) => `
          <div class="qa-mini-card" style="border-left:3px solid var(--indigo)">
            <strong>${p.label}</strong>
            <div>${p.text}</div>
          </div>`
          )
          .join("")}
      </div>
    </article>
  `;

  const renderQ2 = (q) => `
    <article class="qa-card">
      <div class="qa-head">
        <div class="qa-num q2">${q.num}</div>
        <div>
          <h3>${q.title}</h3>
          <p class="qa-tldr">${q.tldr}</p>
        </div>
      </div>
      <div class="qa-3col">
        ${q.layers
          .map(
            (l) => `
          <div class="qa-mini-card" style="border-top:3px solid var(--${l.color})">
            <strong>${l.layer}</strong>
            <ul class="inspector-list" style="font-size:12.6px">
              ${l.items.map((it) => `<li>${it}</li>`).join("")}
            </ul>
          </div>`
          )
          .join("")}
      </div>
      <div class="qa-4col">
        ${q.evidence
          .map(
            (e) => `
          <div class="evidence-box">
            <span>${e.label}</span>
            <strong>${e.val}</strong>
            <small>${e.note}</small>
          </div>`
          )
          .join("")}
      </div>
    </article>
  `;

  const renderQ3 = (q) => `
    <article class="qa-card">
      <div class="qa-head">
        <div class="qa-num q3">${q.num}</div>
        <div>
          <h3>${q.title}</h3>
          <p class="qa-tldr">${q.tldr}</p>
        </div>
      </div>
      <div class="target-grid">
        ${q.targets
          .map(
            (t) => `
          <div class="target-card">
            <span class="pill pill-teal" style="align-self:flex-start">${t.tag}</span>
            <h4>${t.title}</h4>
            <p class="target-baseline">${t.baseline}</p>
            <p><strong>演进方案：</strong>${t.goal}</p>
            <div class="target-metric">预期验证结果：${t.metric}</div>
          </div>`
          )
          .join("")}
      </div>
    </article>
  `;

  const cardsHtml = visible
    .map((q) => (q.id === "q1" ? renderQ1(q) : q.id === "q2" ? renderQ2(q) : renderQ3(q)))
    .join("");

  document.getElementById("paradigmQAHost").innerHTML = `
    <div class="paradigm-strip">
      <div class="paradigm-box is-current">
        <span class="paradigm-box-tag" style="color:var(--teal)">CURRENT BASELINE · 现有范式</span>
        <div>${paradigmBanner.current}</div>
      </div>
      <div class="paradigm-box is-next">
        <span class="paradigm-box-tag" style="color:var(--indigo)">NEXT EVOLUTION · 演进方向</span>
        <div>${paradigmBanner.evolution}</div>
      </div>
    </div>
    <div class="qa-stack">${cardsHtml}</div>
  `;
}

function renderArchitecture() {
  const host = document.getElementById("archSvgHost");
  const showCurrent = state.archVersionMode === "both" || state.archVersionMode === "current";
  const showLegacy = state.archVersionMode === "both" || state.archVersionMode === "legacy";

  const cards = [];
  if (showCurrent) {
    const sel = state.selectedVersion === "current" ? state.selectedNode : "";
    cards.push(`
      <div class="card arch-canvas-card is-current-ver">
        <div class="arch-card-head">
          <div>
            <span class="pill pill-teal" style="margin-right:8px;">当前最新 · Stage 2 V4 (9573d26)</span>
            <strong>解耦 4 模块 System 1 + 正交 4 原语 + 5 项通用物理优化</strong>
          </div>
          <span>动态 90/108 (83.3%) · 静态 PRO 1.0 166/200 (83.0%)</span>
        </div>
        ${renderArchitectureSVG(state.archView, sel, "current")}
      </div>
    `);
  }
  if (showLegacy) {
    const sel = state.selectedVersion === "legacy" ? state.selectedNode : "";
    cards.push(`
      <div class="card arch-canvas-card is-legacy-ver">
        <div class="arch-card-head">
          <div>
            <span class="pill pill-slate" style="margin-right:8px;">最初基线 · 未解耦 (73c4a49)</span>
            <strong>原单体 7 技能适配器基线（原样保留对照）</strong>
          </div>
          <span>动态 75/108 (69.4%) · 静态专版 167/200 (83.5%)</span>
        </div>
        ${renderArchitectureSVG(state.archView, sel, "legacy")}
      </div>
    `);
  }

  host.innerHTML = cards.join("");
  host.querySelectorAll(".arch-node").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedNode = el.dataset.node;
      state.selectedVersion = el.dataset.version || "current";
      renderArchitecture();
      renderNodeInspector();
    });
  });
}

function renderNodeInspector() {
  const isLegacy = state.selectedVersion === "legacy";
  const legacyMap = SITE_DATA.architectureNodesLegacy || {};
  const n = (isLegacy && legacyMap[state.selectedNode]) || SITE_DATA.architectureNodes[state.selectedNode];
  const nodeOrder = [
    { id: "depth", label: "度量深度" },
    { id: "s2", label: "System 2" },
    { id: "s1", label: "System 1" },
    { id: "s0", label: "System 0" },
    { id: "kernel", label: "约束内核" },
  ];

  document.getElementById("nodeInspector").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
      <span class="pill ${isLegacy ? "pill-slate" : "pill-teal"}">
        ${isLegacy ? "正在查看：最初基线 (73c4a49)" : "正在查看：当前最新 (V4 · 9573d26)"}
      </span>
      <button class="quick-node-btn" id="btnToggleInspVer" style="font-size:11px;padding:3px 8px;">
        切至${isLegacy ? "当前最新" : "最初基线"} ⇄
      </button>
    </div>
    <div class="quick-node-tabs">
      ${nodeOrder
        .map(
          (item) => `
        <button class="quick-node-btn ${state.selectedNode === item.id ? "active" : ""}" data-qnode="${item.id}">
          ${item.label}
        </button>`
        )
        .join("")}
    </div>
    <span class="inspector-badge badge-${n.color}">${n.tag}</span>
    <h3 class="inspector-title">${n.name}</h3>
    <p class="inspector-en">${n.en}</p>

    <div class="inspector-kv">
      <div><strong>模型本质：</strong>${n.modelType}</div>
      <div><strong>运行频率：</strong>${n.freq}</div>
      <div><strong>定位总结：</strong>${n.roleSummary}</div>
    </div>

    <div class="inspector-section">
      <h4>输入 (Inputs)</h4>
      <ul class="inspector-list">${n.inputs.map((x) => `<li>${x}</li>`).join("")}</ul>
    </div>

    <div class="inspector-section">
      <h4>输出 (Outputs)</h4>
      <ul class="inspector-list">${n.outputs.map((x) => `<li>${x}</li>`).join("")}</ul>
    </div>

    <div class="inspector-section">
      <h4>核心优势</h4>
      <ul class="inspector-list">${n.pros.map((x) => `<li>${x}</li>`).join("")}</ul>
    </div>

    <div class="inspector-section">
      <h4>当前边界 / 待升级</h4>
      <ul class="inspector-list">${n.gaps.map((x) => `<li>${x}</li>`).join("")}</ul>
    </div>

    <code class="code-pill">${n.codeRef}</code>
  `;

  document.getElementById("btnToggleInspVer").addEventListener("click", () => {
    state.selectedVersion = state.selectedVersion === "current" ? "legacy" : "current";
    renderArchitecture();
    renderNodeInspector();
  });

  document.querySelectorAll(".quick-node-btn[data-qnode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedNode = btn.dataset.qnode;
      renderArchitecture();
      renderNodeInspector();
    });
  });
}

function renderWalkthrough() {
  const w = SITE_DATA.walkthrough;
  const cur = w.steps[state.walkStep];
  const layerBadge = {
    s2: { text: "System 2 · VLM", cls: "badge-indigo" },
    s1: { text: "System 1 · 深度追踪/状态机", cls: "badge-teal" },
    s0: { text: "System 0 · CuRobo + OSC", cls: "badge-amber" },
  }[cur.layer];

  document.getElementById("walkthroughHost").innerHTML = `
    <div class="walkthrough-summary">
      <div class="kpi-mini"><span>真实回合</span><strong>0.06 m/s · L1</strong></div>
      <div class="kpi-mini"><span>总控制步 / 仿真时长</span><strong>${w.totalSteps} 步 · ${w.totalSimSec} s</strong></div>
      <div class="kpi-mini"><span>System 2 调用</span><strong>${w.s2Calls} 次 (One-Shot)</strong></div>
      <div class="kpi-mini"><span>CuRobo Plan 调用</span><strong>${w.curoboPlans} 次 (~58 ms/次)</strong></div>
      <div class="kpi-mini"><span>总注入计算延时</span><strong>${w.appliedLatencySec} s (S2 占 89%)</strong></div>
    </div>

    <div class="walkthrough-grid">
      <div class="step-rail">
        ${w.steps
          .map(
            (st, idx) => `
          <button class="step-item ${idx === state.walkStep ? "active" : ""}" data-step="${idx}">
            <div class="step-item-head">
              <span class="step-phase" style="color:${
                st.layer === "s2" ? "#4F46E5" : st.layer === "s1" ? "#0D9488" : "#D97706"
              }">${idx + 1}. ${st.phase}</span>
              <span class="step-time">${st.simRange}</span>
            </div>
            <div class="step-title">${st.title}</div>
          </button>`
          )
          .join("")}
      </div>

      <div class="card step-detail-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="inspector-badge ${layerBadge.cls}" style="margin:0">${layerBadge.text}</span>
            <span style="font-size:12.5px;color:#64748B;font-family:var(--font-mono)">${cur.simRange} · ${cur.stepsUsed}</span>
          </div>
          <h3 style="margin:6px 0 10px;font-size:20px">${cur.phase} — ${cur.title}</h3>
          <p style="margin:0 0 14px;color:var(--ink-2);font-size:14.5px">${cur.detail}</p>
          <div class="step-code">${cur.codeSnippet}</div>
        </div>

        <div class="step-meta-grid">
          <div class="step-meta-box">
            <strong>本阶段深度的作用</strong>
            ${cur.depthRole}
          </div>
          <div class="step-meta-box">
            <strong>本阶段延时的体现</strong>
            ${cur.latencyNote}
          </div>
        </div>
      </div>
    </div>

    <div class="card latency-bar-stack">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
        <strong>本回合总注入延时构成（${w.appliedLatencySec.toFixed(2)} s / 总仿真 ${w.totalSimSec} s）</strong>
        <span style="font-size:12.5px;color:var(--muted)">注：物理控制器本身另存在 τ ≈ 80 ms 固有伺服拖尾，由 kv_ff=3.85 速度前馈抵消</span>
      </div>
      <div class="stacked-bar">
        ${w.latencyBreakdown
          .map((b) => `<div style="width:${b.pct}%;background:${b.color}" title="${b.layer}: ${b.applied}s (${b.pct}%)"></div>`)
          .join("")}
      </div>
      <div class="latency-legend">
        ${w.latencyBreakdown
          .map(
            (b) => `
          <div class="latency-legend-item">
            <div><span class="dot-inline" style="background:${b.color}"></span><strong>${b.layer}</strong></div>
            <div style="margin:4px 0;font-family:var(--font-mono);font-size:12px">
              标定注入 <strong>${b.applied.toFixed(2)} s</strong> (${b.pct}%) · 墙钟 ${b.wall}
            </div>
            <div style="color:var(--muted);font-size:12px">${b.count}；${b.note}</div>
          </div>`
          )
          .join("")}
      </div>
    </div>
  `;

  document.querySelectorAll(".step-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAutoPlay();
      state.walkStep = Number(btn.dataset.step);
      renderWalkthrough();
    });
  });
}

function stopAutoPlay() {
  if (state.autoTimer) {
    clearInterval(state.autoTimer);
    state.autoTimer = null;
  }
  const btn = document.getElementById("btnAutoPlay");
  if (btn) {
    btn.textContent = "▶ 自动播放";
    btn.classList.remove("active");
  }
}

function toggleAutoPlay() {
  const btn = document.getElementById("btnAutoPlay");
  if (state.autoTimer) {
    stopAutoPlay();
    return;
  }
  btn.textContent = "⏸ 暂停播放";
  btn.classList.add("active");
  state.autoTimer = setInterval(() => {
    state.walkStep = (state.walkStep + 1) % SITE_DATA.walkthrough.steps.length;
    renderWalkthrough();
  }, 3600);
}

function renderDynamicResults() {
  const { methods, suitesBreakdown, devContext, evolution } = SITE_DATA.dynamicMain;
  document.getElementById("dynamicBarHost").innerHTML = renderDynamicBarChart(methods, state.speedSlice);
  document.getElementById("suiteGridHost").innerHTML = suitesBreakdown
    .map(
      (s) => `
    <div class="suite-card ${s.pct < 30 ? "is-warn" : ""}">
      <div class="suite-name">${s.suite}</div>
      <div class="suite-pct">${s.pct.toFixed(1)}% <span style="font-size:13px;font-weight:600;color:var(--muted)">(${s.ok}/${s.n})</span></div>
      <div class="suite-task">${s.task}</div>
      <div class="suite-note">${s.note}</div>
    </div>`
    )
    .join("");
  document.getElementById("devContextHost").innerHTML = `<strong>开发集泛化对照：</strong>${devContext.text}`;

  if (evolution) {
    document.getElementById("evolutionHost").innerHTML = `
      <div class="card">
        <div class="evolution-header">
          <div>
            <h3>${evolution.title}</h3>
            <p>${evolution.subtitle}</p>
          </div>
          <a class="gh-link" href="${evolution.branchUrl}" target="_blank" rel="noopener noreferrer">
            GitHub · ${evolution.branchLabel} ↗
          </a>
        </div>
        <div class="evolution-grid">
          ${evolution.stages
            .map(
              (st) => `
            <article class="stage-card ${st.cardClass}">
              <div class="stage-top">
                <span class="pill ${st.badgeClass}">${st.tag}</span>
                <a class="gh-link" href="${st.commitUrl}" target="_blank" rel="noopener noreferrer" style="padding:3px 9px;font-size:11.5px;">
                  commit ${st.commit} ↗
                </a>
              </div>
              <div>
                <h4>${st.title}</h4>
                <p class="stage-sub" style="margin-top:6px;">${st.summary}</p>
              </div>
              <div class="stage-metrics">
                ${st.metrics
                  .map(
                    (m) => `
                  <div class="stage-metric-box">
                    <span>${m.label}</span>
                    <strong>${m.val}</strong>
                    <small>${m.delta}</small>
                  </div>`
                  )
                  .join("")}
              </div>
              <ul class="stage-list">
                ${st.bullets.map((b) => `<li>${b}</li>`).join("")}
              </ul>
              <div class="stage-foot">
                <span>${st.statusText}</span>
              </div>
            </article>`
            )
            .join("")}
        </div>
      </div>
    `;
  }
}

function renderPro1Results() {
  const p = SITE_DATA.pro1Formal200;
  const tasks = p.perTask[state.pro1Suite] || [];
  const hasSt1 = state.pro1Suite === "libero_10_swap";

  document.getElementById("pro1FormalHost").innerHTML = `
    <div class="walkthrough-summary" style="margin-bottom:16px;">
      <div class="kpi-mini"><span>统一版 V4 总分 (200)</span><strong style="color:var(--teal)">${p.overall.pct.toFixed(1)}% (${p.overall.ok}/${p.overall.n})</strong></div>
      <div class="kpi-mini"><span>Open-Loop (S2 ≤ 1)</span><strong>${p.overall.olPct.toFixed(1)}% (${p.overall.olOk}/${p.overall.n})</strong></div>
      <div class="kpi-mini"><span>平均 System 2 调用</span><strong>${p.overall.s2Calls.toFixed(2)} 次/回合</strong></div>
      <div class="kpi-mini"><span>200 集总 API 费用</span><strong>$${p.overall.costUsd.toFixed(2)} (-34%)</strong></div>
      <div class="kpi-mini"><span>运行错误 / 协议</span><strong>0 Errors · 静态 v=0</strong></div>
    </div>

    <div class="suite-grid" style="margin-top:0;margin-bottom:18px;">
      ${p.suites
        .map(
          (s) => `
        <div class="suite-card">
          <div class="suite-name">${s.suite}</div>
          <div class="suite-pct">${s.pct.toFixed(1)}% <span style="font-size:13px;font-weight:600;color:var(--muted)">(${s.ok}/${s.n})</span></div>
          <div class="suite-note">Open-Loop ${s.olPct.toFixed(1)}% · 平均 S2=${s.s2Calls.toFixed(2)} 次<br/>${s.baseStr}</div>
        </div>`
        )
        .join("")}
    </div>

    <div style="margin-bottom:18px;">
      <h4 style="margin:0 0 8px;font-size:15px;">三阶段版本对比（统一版 vs Stage 1 vs 静态专版基线）</h4>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>版本 / 分支</th>
              <th>Object (50)</th>
              <th>Spatial (50)</th>
              <th>Goal (50)</th>
              <th>LIBERO-10 (50)</th>
              <th>总成功率</th>
              <th>Open-Loop</th>
              <th>均值 S2 / 费用</th>
            </tr>
          </thead>
          <tbody>
            ${p.versionsTable
              .map(
                (r) => `
              <tr class="${r.highlight ? "qa-table-row-ours" : ""}">
                <td>
                  <strong>${r.version}</strong><br/>
                  <a href="${r.commitUrl}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px;color:var(--blue);text-decoration:none;"><code>${r.branch} @ ${r.commit} ↗</code></a>
                </td>
                <td>${r.object}</td>
                <td>${r.spatial}</td>
                <td>${r.goal}</td>
                <td><strong>${r.libero10}</strong></td>
                <td><strong>${r.total}</strong></td>
                <td>${r.ol}</td>
                <td>${r.s2} / ${r.cost}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <h4 style="margin:0;font-size:15px;">逐任务实测记录：<code>${state.pro1Suite}</code>（每题 5 seeds: 0–4）</h4>
        <span style="font-size:12px;color:var(--muted)">${p.protocol}</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="width:58px;">任务</th>
              <th>自然语言指令</th>
              <th style="width:104px;">静态基线 (526677c)</th>
              ${hasSt1 ? '<th style="width:96px;">Stage 1 (419ea11)</th>' : ""}
              <th style="width:104px;">统一版 V4 (9573d26)</th>
              <th style="width:92px;">V4 Open-Loop</th>
              <th style="width:82px;">相对基线</th>
            </tr>
          </thead>
          <tbody>
            ${tasks
              .map((t) => {
                const delta = t.v4Ok - t.baseOk;
                const pillCls = delta > 0 ? "pill-teal" : delta < 0 ? "pill-rose" : "pill-slate";
                const deltaTxt = delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : "持平";
                return `
                <tr class="${delta > 0 ? "qa-table-row-ours" : ""}">
                  <td><code>${t.tid}</code></td>
                  <td style="color:var(--ink-2)">${t.lang}</td>
                  <td>${t.base}</td>
                  ${hasSt1 ? `<td>${t.st1}</td>` : ""}
                  <td><strong>${t.v4}</strong></td>
                  <td>${t.v4Ol}</td>
                  <td><span class="pill ${pillCls}">${deltaTxt}</span></td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="callout-inline"><strong>静态 200 集核心结论：</strong>${p.takeaway}</div>
  `;
}

function renderAblations() {
  document.getElementById("latencySvgHost").innerHTML = renderLatencyLineSVG(SITE_DATA.latencyCurve);
  document.getElementById("depthAblationHost").innerHTML = renderDepthAblationChart(
    SITE_DATA.depthAblations[state.ablationMode]
  );
}

function renderCrossDomain() {
  document.getElementById("toleranceSvgHost").innerHTML = renderToleranceLawSVG();
  document.getElementById("crossDomainTableHost").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>具身领域</th>
          <th>基准与规模</th>
          <th>深度容差</th>
          <th>核心实测结果</th>
          <th>关键发现</th>
          <th>源码路径</th>
        </tr>
      </thead>
      <tbody>
        ${SITE_DATA.crossDomain
          .map(
            (r) => `
          <tr>
            <td><strong>${r.domain}</strong></td>
            <td>${r.benchmark}</td>
            <td><span class="pill pill-blue">${r.tolerance}</span></td>
            <td><strong>${r.result}</strong></td>
            <td style="color:var(--ink-2)">${r.highlight}</td>
            <td><code>${r.code}</code></td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderRoadmap() {
  const { strengths, bottlenecks, changelog } = SITE_DATA.roadmap;
  document.getElementById("roadmapHost").innerHTML = `
    <div class="card" style="margin-bottom:18px;border-left:4px solid var(--teal)">
      <h3 style="margin:0 0 10px;font-size:16px">已验证的核心架构优势</h3>
      <ul class="inspector-list" style="font-size:14px">
        ${strengths.map((s) => `<li>${s}</li>`).join("")}
      </ul>
    </div>

    <div class="bottleneck-grid">
      ${bottlenecks
        .map(
          (b) => `
        <article class="bottleneck-card">
          <span class="pill pill-rose">影响度：${b.impact}</span>
          <h4>${b.title}</h4>
          <p>${b.detail}</p>
          <div class="bottleneck-action"><strong>下一步升级：</strong>${b.action}</div>
        </article>`
        )
        .join("")}
    </div>

    <div class="card" style="margin-top:18px">
      <h3 style="margin:0 0 12px;font-size:16px">同步维护与演进日志（Live Changelog）</h3>
      <ul class="changelog-list">
        ${changelog
          .map(
            (c) => `
          <li>
            <span class="changelog-date">${c.date}</span>
            <span>${c.note}</span>
          </li>`
          )
          .join("")}
      </ul>
    </div>
  `;
}

function renderFooter() {
  const { meta } = SITE_DATA;
  document.getElementById("footerHost").innerHTML = `
    DepthCore Research Dashboard · 更新于 ${meta.updatedAt} ·
    GitHub: <a href="${meta.githubBranchUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--blue);font-weight:600;text-decoration:none;"><code>${meta.commits.decoupled}</code></a> ·
    基线: <code>${meta.commits.dynamic}</code> / <code>${meta.commits.pro1}</code> / <code>${meta.commits.kernel}</code>
  `;
}

function bindEvents() {
  // Paradigm QA tabs
  document.getElementById("qaTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    document.querySelectorAll("#qaTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.qaFilter = btn.dataset.qa;
    renderParadigmQA();
  });

  // Architecture version switcher (both / current / legacy)
  document.getElementById("archVersionTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    document.querySelectorAll("#archVersionTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.archVersionMode = btn.dataset.archver;
    if (state.archVersionMode === "current") state.selectedVersion = "current";
    if (state.archVersionMode === "legacy") state.selectedVersion = "legacy";
    renderArchitecture();
    renderNodeInspector();
  });

  // Architecture view switcher
  document.getElementById("archViewTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    document.querySelectorAll("#archViewTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.archView = btn.dataset.view;
    renderArchitecture();
  });

  // Walkthrough controls
  document.getElementById("btnPrevStep").addEventListener("click", () => {
    stopAutoPlay();
    const len = SITE_DATA.walkthrough.steps.length;
    state.walkStep = (state.walkStep - 1 + len) % len;
    renderWalkthrough();
  });
  document.getElementById("btnNextStep").addEventListener("click", () => {
    stopAutoPlay();
    state.walkStep = (state.walkStep + 1) % SITE_DATA.walkthrough.steps.length;
    renderWalkthrough();
  });
  document.getElementById("btnAutoPlay").addEventListener("click", toggleAutoPlay);

  // Speed slice tabs
  document.getElementById("speedTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    document.querySelectorAll("#speedTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.speedSlice = btn.dataset.speed;
    renderDynamicResults();
  });

  // LIBERO-PRO 1.0 suite tabs
  document.getElementById("pro1SuiteTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    document.querySelectorAll("#pro1SuiteTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.pro1Suite = btn.dataset.pro1suite;
    renderPro1Results();
  });

  // Depth ablation tabs
  document.getElementById("ablationTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    document.querySelectorAll("#ablationTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.ablationMode = btn.dataset.ablation;
    renderAblations();
  });

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  document.querySelectorAll("[data-lightbox]").forEach((el) => {
    el.addEventListener("click", () => {
      lbImg.src = el.dataset.lightbox;
      lb.classList.add("open");
    });
  });
  lb.addEventListener("click", () => lb.classList.remove("open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lb.classList.remove("open");
  });
}

// Live Auto-Reload Polling (api/version) with automatic static-site fallback
function startLiveSync() {
  let knownVersion = null;
  let timer = null;
  const setStaticBadge = () => {
    const badge = document.getElementById("liveBadge");
    if (badge) {
      badge.title = "永久公开只读版（仅管理员可发布更新）";
      badge.innerHTML = `<span class="live-pulse"></span><span>Read-Only</span>`;
    }
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };
  const poll = async () => {
    try {
      const res = await fetch("api/version", { cache: "no-store" });
      if (!res.ok) {
        setStaticBadge();
        return;
      }
      const data = await res.json();
      if (!data || typeof data.version !== "string") {
        setStaticBadge();
        return;
      }
      if (knownVersion === null) {
        knownVersion = data.version;
      } else if (data.version !== knownVersion) {
        const toast = document.getElementById("toast");
        toast.classList.add("show");
        setTimeout(() => window.location.reload(), 600);
      }
    } catch {
      setStaticBadge();
    }
  };
  poll();
  timer = setInterval(poll, 2500);
}

// Init
renderHero();
renderParadigmQA();
renderArchitecture();
renderNodeInspector();
renderWalkthrough();
renderDynamicResults();
renderPro1Results();
renderAblations();
renderCrossDomain();
renderRoadmap();
renderFooter();
bindEvents();
startLiveSync();
