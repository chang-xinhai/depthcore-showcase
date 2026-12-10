/* DepthCore-Bench-100 Interactive Web App */

const TRACK_ORDER = ["libero_pro1", "libero_dynamic", "maniskill3", "robodojo", "roboarc"];
const TRACK_LABELS = {
  libero_pro1: "Track A · LIBERO-PRO 1.0",
  libero_dynamic: "Track B · LIBERO-Dynamic",
  maniskill3: "Track C · ManiSkill3",
  robodojo: "Track D · RoboDojo",
  roboarc: "Track E · RoboARC",
};
const TRACK_SHORT = {
  libero_pro1: "LIBERO-PRO 1.0",
  libero_dynamic: "LIBERO-Dynamic",
  maniskill3: "ManiSkill3",
  robodojo: "RoboDojo",
  roboarc: "RoboARC",
};
const DIFF_ORDER = ["easy", "medium", "hard", "frontier"];
const DIFF_LABELS = { easy: "Easy", medium: "Medium", hard: "Hard", frontier: "Frontier" };
const DEPTH_MODES = ["gt", "stereo", "mono_dav2", "no_depth"];

const state = {
  manifest: null,
  results: {},
  jobs: [],
  paths: {},
  depthMode: "gt",
  filterTrack: "all",
  filterDiff: "all",
  filterStatus: "all",
  search: "",
  previewMode: "pair", // pair | rgb | depth
  viewMode: "grid",    // grid | table
  selected: new Set(),
  openEpisodeId: null,
  lastVersion: null,
  staticMode: false,
  authRequired: false,
  canWrite: false,
  adminToken: localStorage.getItem("dc100_admin_token") || "",
};

function authHeaders(extra = {}) {
  const h = { ...extra };
  if (state.adminToken) h["X-Admin-Token"] = state.adminToken;
  return h;
}

function updateModeBadges() {
  const adminBtn = $("#adminBtn");
  const liveBadge = $("#liveBadge");
  if (state.staticMode) {
    if (adminBtn) adminBtn.style.display = "none";
    if (liveBadge) {
      liveBadge.title = "永久公开只读版（仅管理员可发布更新）";
      liveBadge.innerHTML = `<span class="live-pulse"></span><span>Read-Only</span>`;
    }
  } else if (state.authRequired) {
    if (adminBtn) {
      adminBtn.style.display = "inline-flex";
      adminBtn.textContent = state.canWrite ? "🔓 管理员已解锁" : "🔒 管理员解锁";
      adminBtn.style.borderColor = state.canWrite ? "var(--teal)" : "";
      adminBtn.style.color = state.canWrite ? "var(--teal)" : "";
    }
  } else if (adminBtn) {
    adminBtn.style.display = "none";
  }

  // Toggle write-only controls in workbench & ablation
  const saveBtn = $("#saveSubsetBtn");
  const resetBtn = $("#resetModeResultsBtn");
  if (saveBtn) {
    saveBtn.style.display = state.staticMode ? "none" : "block";
  }
  if (resetBtn) {
    resetBtn.style.display = state.staticMode ? "none" : "inline-block";
  }
}

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove("show"), 2600);
}

function epTitle(ep) {
  if (ep.track === "libero_pro1") return `${ep.suite} · t${String(ep.task_id).padStart(2, "0")} (s${ep.seed})`;
  if (ep.track === "libero_dynamic") return `${ep.item_id} @ ${ep.speed_mps} m/s`;
  if (ep.track === "maniskill3") return `${ep.env_id} (seed=${ep.seed})`;
  if (ep.track === "robodojo") return `${ep.task_name} (s${ep.seed}_l${ep.layout})`;
  if (ep.track === "roboarc") return `${ep.task_id} [${ep.roboarc_rating}]`;
  return ep.id;
}

function epInstruction(ep) {
  if (ep.instruction) return ep.instruction;
  if (ep.track === "robodojo") return `RoboDojo IsaacLab task "${ep.task_name}" (dual ARX-X5, RGB-D + K/T, layout ${ep.layout})`;
  if (ep.track === "roboarc") return `RoboARC spatial-constraint puzzle (${ep.family}, ${ep.robot}, MuJoCo 3.14 + 3-cam metric depth)`;
  return ep.id;
}

function getResult(epId, mode = state.depthMode) {
  return (state.results[mode] && state.results[mode][epId]) || { status: "untested" };
}

function getFilteredEpisodes() {
  if (!state.manifest) return [];
  const q = state.search.trim().toLowerCase();
  return state.manifest.episodes.filter((ep) => {
    if (state.filterTrack !== "all" && ep.track !== state.filterTrack) return false;
    if (state.filterDiff !== "all" && ep.difficulty !== state.filterDiff) return false;
    const st = getResult(ep.id).status || "untested";
    if (state.filterStatus !== "all" && st !== state.filterStatus) return false;
    if (q) {
      const hay = [
        ep.id,
        ep.track,
        ep.difficulty,
        epTitle(ep),
        epInstruction(ep),
        (ep.capabilities || []).join(" "),
        ep.notes || "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

async function fetchBenchmark() {
  let data = null;
  try {
    const res = await fetch("api/benchmark", { headers: authHeaders(), cache: "no-store" });
    if (res.ok) {
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("application/json")) {
        data = await res.json();
        state.staticMode = false;
        state.authRequired = !!data.auth_required;
        state.canWrite = data.auth_required ? !!data.authorized : true;
      }
    }
  } catch (_) {}

  if (!data) {
    // Static GitHub Pages read-only fallback
    const res = await fetch("benchmark_snapshot.json", { cache: "no-store" });
    data = await res.json();
    state.staticMode = true;
    state.authRequired = true;
    state.canWrite = false;
  }

  state.manifest = data.manifest;
  state.results = data.results || {};
  state.jobs = data.jobs || [];
  state.paths = data.paths || {};
  updateModeBadges();
  renderAll();
}

async function promptAdminAuth() {
  if (state.staticMode) return;
  if (state.canWrite) {
    if (confirm("当前处于管理员维护模式，是否退出并切回只读模式？")) {
      state.adminToken = "";
      state.canWrite = false;
      localStorage.removeItem("dc100_admin_token");
      updateModeBadges();
      renderAll();
      showToast("已切回只读模式");
    }
    return;
  }
  const tok = prompt("请输入管理员维护口令（位于服务器 depthcore-showcase/.admin_token）：");
  if (!tok || !tok.trim()) return;
  const res = await fetch("api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: tok.trim() }),
  });
  const data = await res.json();
  if (res.ok && data.ok) {
    state.adminToken = tok.trim();
    state.canWrite = true;
    localStorage.setItem("dc100_admin_token", state.adminToken);
    updateModeBadges();
    renderAll();
    showToast("管理员维护模式已解锁");
  } else {
    showToast("口令错误，仍处于只读模式");
  }
}

async function saveEpisodeResult(epId, payload) {
  if (state.staticMode) {
    showToast("当前为公开只读站，仅管理员可在维护端更新并发布");
    return;
  }
  if (!state.canWrite) {
    showToast("请先点击右上角“🔒 管理员解锁”输入口令");
    return;
  }
  const res = await fetch("api/results", {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ episode_id: epId, depth_mode: state.depthMode, ...payload }),
  });
  const data = await res.json();
  if (res.ok && data.ok) {
    state.results = data.results;
    renderAll();
    if (state.openEpisodeId === epId) openDetailModal(epId);
    showToast(`已保存 ${epId} [${state.depthMode}] → ${payload.status}`);
  } else {
    showToast(data.error || "保存失败");
  }
}

async function triggerLiveSmoke(epId) {
  if (state.staticMode || !state.canWrite) {
    showToast(state.staticMode ? "公开只读站不支持远程触发 GPU 冒烟测试" : "请先解锁管理员口令后再运行冒烟测试");
    return;
  }
  const dm = state.depthMode === "no_depth" ? "no_depth" : "gt";
  showToast(`正在后台启动 ${epId} (${dm}) 闭环测试...`);
  const res = await fetch("api/run_smoke", {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ episode_id: epId, depth_mode: dm }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    showToast(`启动失败: ${data.error || "unknown"}`);
    return;
  }
  state.jobs.push(data.job);
  renderJobs();
  pollJobsSoon();
}

async function pollJobsSoon() {
  if (state.staticMode) return;
  clearTimeout(pollJobsSoon._t);
  const res = await fetch("api/jobs", { headers: authHeaders() });
  if (!res.ok) return;
  const data = await res.json();
  state.jobs = data.jobs || [];
  renderJobs();
  const anyRunning = state.jobs.some((j) => j.status === "running");
  if (anyRunning) {
    pollJobsSoon._t = setTimeout(pollJobsSoon, 2000);
  } else {
    const b = await (await fetch("api/benchmark", { headers: authHeaders() })).json();
    state.results = b.results || {};
    renderAll();
    if (state.openEpisodeId) openDetailModal(state.openEpisodeId);
  }
}

/* -------------------- Renderers -------------------- */

function renderKPIs() {
  const eps = state.manifest.episodes;
  const modeBucket = state.results[state.depthMode] || {};
  let tested = 0, passed = 0, failed = 0;
  for (const ep of eps) {
    const r = modeBucket[ep.id];
    if (r && (r.status === "pass" || r.status === "fail")) {
      tested++;
      if (r.status === "pass") passed++;
      if (r.status === "fail") failed++;
    }
  }
  const sr = tested ? `${((100 * passed) / tested).toFixed(1)}%` : "—";
  $("#kpiGrid").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">基准总规模</div>
      <div class="kpi-val">100 <span style="font-size:13px;font-weight:500;color:var(--muted);">episodes</span></div>
      <div class="kpi-sub">5 轨道 · 4 物理引擎 · 100% 含米制深度</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">本体兼容性</div>
      <div class="kpi-val" style="color:var(--indigo);">84%</div>
      <div class="kpi-sub">84 题单臂 7-DoF Panda · 16 题 ARX-X5</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">立即可跑覆盖</div>
      <div class="kpi-val" style="color:var(--teal);">68 / 100</div>
      <div class="kpi-sub">Track A (20) + B (24) + C (24) 已就绪</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">困难 / 前沿占比</div>
      <div class="kpi-val" style="color:var(--amber);">58%</div>
      <div class="kpi-sub">Easy 16 · Med 26 · Hard 48 · Frontier 10</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">当前模态进度 (<code>${esc(state.depthMode)}</code>)</div>
      <div class="kpi-val" style="color:var(--emerald);">${sr}</div>
      <div class="kpi-sub">已测 ${tested}/100 · Pass ${passed} · Fail ${failed}</div>
    </div>
  `;
  $("#selectedCountBadge").textContent = String(state.selected.size);
}

function renderMatrixAndTracks() {
  const eps = state.manifest.episodes;
  const counts = {};
  for (const tr of TRACK_ORDER) {
    counts[tr] = { easy: 0, medium: 0, hard: 0, frontier: 0, total: 0 };
  }
  for (const ep of eps) {
    counts[ep.track][ep.difficulty]++;
    counts[ep.track].total++;
  }
  const colTotals = { easy: 0, medium: 0, hard: 0, frontier: 0 };
  for (const tr of TRACK_ORDER) {
    for (const d of DIFF_ORDER) colTotals[d] += counts[tr][d];
  }

  let html = `<table class="matrix-table"><thead><tr><th>轨道</th>`;
  for (const d of DIFF_ORDER) html += `<th>${DIFF_LABELS[d]}</th>`;
  html += `<th>合计</th></tr></thead><tbody>`;
  for (const tr of TRACK_ORDER) {
    html += `<tr><td><span class="badge badge-${tr}">${TRACK_SHORT[tr]}</span></td>`;
    for (const d of DIFF_ORDER) {
      const n = counts[tr][d];
      html += `<td><button class="matrix-cell-btn ${n === 0 ? "zero" : ""}" data-mtrack="${tr}" data-mdiff="${d}" ${n === 0 ? "disabled" : ""}>${n}</button></td>`;
    }
    html += `<td><button class="matrix-cell-btn" data-mtrack="${tr}" data-mdiff="all">${counts[tr].total}</button></td></tr>`;
  }
  html += `<tr style="font-weight:700;background:var(--surface-alt);"><td>合计</td>`;
  for (const d of DIFF_ORDER) {
    html += `<td><button class="matrix-cell-btn" data-mtrack="all" data-mdiff="${d}">${colTotals[d]}</button></td>`;
  }
  html += `<td><button class="matrix-cell-btn" data-mtrack="all" data-mdiff="all">100</button></td></tr></tbody></table>`;
  $("#matrixHost").innerHTML = html;

  $$(".matrix-cell-btn:not(.zero)").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filterTrack = btn.dataset.mtrack;
      state.filterDiff = btn.dataset.mdiff;
      syncFilterControls();
      renderExplorer();
      renderTrackCards();
      $("#explorer").scrollIntoView({ behavior: "smooth" });
    });
  });

  $("#designHost").innerHTML = `
    <div><strong>1. 度量深度核心证明：</strong>覆盖 LIBERO-PRO1 Object Swap（无深度 10/10→0/10）、ManiSkill3 毫米级插孔（<code>PegInsertionSide / PlugCharger</code>）与 RoboDojo 强深度差任务（<code>insert_tubes</code> GT 80% vs DAV2 55%）。</div>
    <div><strong>2. 精准狙击 Dynamic 失分类：</strong>Track B 专门配置 14 道动态短板题——底部/顶层抽屉、微波炉关门、双摩卡壶、动态推盘、收纳格后槽（覆盖 0.06 / 0.09 m/s）。</div>
    <div><strong>3. 跨仿真器与三系统解耦验证：</strong>Track C 用未修改的 <code>manipulation/system1/</code> 直接驱动 SAPIEN 3 Franka；Track E 精选 RoboARC 18 题中的 16 道单臂 Franka 窄通道谜题作为前沿天花板。</div>
    <div><strong>4. 便捷测试闭环：</strong>所有轨道复用官方 Grader；支持多选一键保存子集清单、按深度模态分桶记录结果、在线运行 ManiSkill3 闭环冒烟。</div>
  `;

  renderTrackCards();
}

function renderTrackCards() {
  const tracks = state.manifest.tracks;
  const eps = state.manifest.episodes;
  const bucket = state.results[state.depthMode] || {};
  let html = "";
  for (const tr of TRACK_ORDER) {
    const info = tracks[tr];
    const tEps = eps.filter((e) => e.track === tr);
    const passN = tEps.filter((e) => bucket[e.id]?.status === "pass").length;
    const failN = tEps.filter((e) => bucket[e.id]?.status === "fail").length;
    const ready = info.adapter_status.startsWith("ready");
    html += `
      <div class="track-card ${state.filterTrack === tr ? "active" : ""}" data-track-card="${tr}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
          <span class="badge badge-${tr}">${TRACK_SHORT[tr]}</span>
          <span class="badge ${ready ? "badge-ready" : "badge-bridge"}">${ready ? "已就绪" : "待桥接"}</span>
        </div>
        <h4>${tEps.length} 题 · ${esc(info.robot)}</h4>
        <div class="track-meta">
          引擎：${esc(info.simulator)}<br/>
          记录：Pass ${passN} · Fail ${failN} · 未测 ${tEps.length - passN - failN}
        </div>
        <div class="progress-mini">
          <div class="seg-pass" style="width:${(100 * passN) / tEps.length}%"></div>
          <div class="seg-fail" style="width:${(100 * failN) / tEps.length}%"></div>
        </div>
      </div>
    `;
  }
  $("#trackCardsHost").innerHTML = html;
  $$(".track-card").forEach((el) => {
    el.addEventListener("click", () => {
      const tr = el.dataset.trackCard;
      state.filterTrack = state.filterTrack === tr ? "all" : tr;
      syncFilterControls();
      renderTrackCards();
      renderExplorer();
    });
  });
}

function renderPreviewHTML(ep) {
  const p = ep.previews || {};
  const hasRgb = !!p.rgb;
  const hasDepth = !!p.depth;
  const hasGif = !!p.gif;

  if (state.previewMode === "pair" && hasRgb && hasDepth) {
    return `
      <div class="preview-pair">
        <div class="preview-pane"><img loading="lazy" src="${p.rgb}" alt="RGB" /><span class="preview-tag">RGB</span></div>
        <div class="preview-pane"><img loading="lazy" src="${p.depth}" alt="Depth" /><span class="preview-tag">Metric Depth</span></div>
      </div>`;
  }
  if (state.previewMode === "depth" && hasDepth) {
    return `<img loading="lazy" src="${p.depth}" alt="Depth" /><span class="preview-tag">Metric Depth</span>`;
  }
  if (state.previewMode === "rgb" && hasRgb) {
    return `<img loading="lazy" src="${p.rgb}" alt="RGB" /><span class="preview-tag">RGB</span>`;
  }
  if (hasRgb) {
    return `<img loading="lazy" src="${p.rgb}" alt="RGB" /><span class="preview-tag">RGB</span>`;
  }
  if (hasGif) {
    return `<img loading="lazy" src="${p.gif}" alt="Task Preview" /><span class="preview-tag">Official GIF</span>`;
  }
  if (hasDepth) {
    return `<img loading="lazy" src="${p.depth}" alt="Depth" /><span class="preview-tag">Metric Depth</span>`;
  }
  return `
    <div class="preview-placeholder">
      <div style="font-family:var(--font-mono);font-weight:700;color:#CBD5E1;margin-bottom:4px;">${esc(TRACK_SHORT[ep.track])}</div>
      <div>${esc(epTitle(ep))}</div>
      <div style="font-size:11px;margin-top:4px;opacity:0.75;">原生 3D 米制深度可用（需启动对应仿真环境渲染）</div>
    </div>`;
}

function renderExplorer() {
  const list = getFilteredEpisodes();
  $("#explorerCountDesc").textContent = `当前显示 ${list.length} / 100 题 · 已勾选 ${state.selected.size} 题 · 当前深度模态：${state.depthMode}`;

  if (state.viewMode === "table") {
    let rows = "";
    for (const ep of list) {
      const r = getResult(ep.id);
      const checked = state.selected.has(ep.id);
      rows += `
        <tr>
          <td><input type="checkbox" class="row-chk" data-id="${ep.id}" ${checked ? "checked" : ""} /></td>
          <td><code style="font-weight:700;">${ep.id}</code></td>
          <td><span class="badge badge-${ep.track}">${TRACK_SHORT[ep.track]}</span></td>
          <td><span class="badge badge-${ep.difficulty}">${DIFF_LABELS[ep.difficulty]}</span></td>
          <td><code>${esc(epTitle(ep))}</code></td>
          <td style="max-width:340px;">${esc(epInstruction(ep))}</td>
          <td><span class="badge badge-status-${r.status}">${r.status}</span></td>
          <td style="white-space:nowrap;">
            ${state.canWrite ? `<button class="btn-xs pass" data-qstat="pass" data-id="${ep.id}">✓</button>
            <button class="btn-xs fail" data-qstat="fail" data-id="${ep.id}">✗</button>` : ""}
            <button class="btn-xs" data-open="${ep.id}">详情</button>
          </td>
        </tr>`;
    }
    $("#explorerHost").innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>
            <th></th><th>ID</th><th>轨道</th><th>难度</th><th>任务标识</th><th>说明</th><th>状态 (${esc(state.depthMode)})</th><th>操作</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  } else {
    let cards = "";
    for (const ep of list) {
      const r = getResult(ep.id);
      const checked = state.selected.has(ep.id);
      const caps = (ep.capabilities || [])
        .slice(0, 4)
        .map((c) => `<span class="cap-chip">${esc(c)}</span>`)
        .join("");
      cards += `
        <div class="task-card ${checked ? "selected" : ""}">
          <div class="preview-box" data-open="${ep.id}">
            <div class="preview-check" onclick="event.stopPropagation()">
              <input type="checkbox" class="row-chk" data-id="${ep.id}" ${checked ? "checked" : ""} />
            </div>
            <span class="preview-id">${ep.id}</span>
            ${renderPreviewHTML(ep)}
          </div>
          <div class="task-body">
            <div class="task-badges">
              <span class="badge badge-${ep.track}">${TRACK_SHORT[ep.track]}</span>
              <span class="badge badge-${ep.difficulty}">${DIFF_LABELS[ep.difficulty]}</span>
              <span class="badge badge-status-${r.status}">${r.status}${r.steps ? ` · ${r.steps}st` : ""}</span>
            </div>
            <div class="task-title">${esc(epTitle(ep))}</div>
            <p class="task-instr" title="${esc(epInstruction(ep))}">${esc(epInstruction(ep))}</p>
            <div class="task-caps">${caps}</div>
            ${ep.notes ? `<div class="task-note">${esc(ep.notes)}</div>` : ""}
            <div class="task-footer">
              <div style="display:flex;gap:4px;">
                ${state.canWrite ? `<button class="btn-xs pass" data-qstat="pass" data-id="${ep.id}" title="标记为通过">Pass ✓</button>
                <button class="btn-xs fail" data-qstat="fail" data-id="${ep.id}" title="标记为失败">Fail ✗</button>` : `<span style="font-size:11px;color:var(--muted);">只读浏览</span>`}
              </div>
              <div style="display:flex;gap:4px;">
                ${state.canWrite && ep.track === "maniskill3" ? `<button class="btn-xs" data-smoke="${ep.id}" title="立即在服务器运行 ManiSkill3 System 1 闭环测试">▶ 冒烟</button>` : ""}
                <button class="btn-xs" data-open="${ep.id}">详情 / 命令</button>
              </div>
            </div>
          </div>
        </div>`;
    }
    $("#explorerHost").innerHTML = `<div class="task-grid">${cards || '<div style="color:var(--muted);padding:20px;">无匹配题目，请调整筛选条件。</div>'}</div>`;
  }

  // Bind card/table events
  $$(".row-chk").forEach((chk) => {
    chk.addEventListener("change", () => {
      if (chk.checked) state.selected.add(chk.dataset.id);
      else state.selected.delete(chk.dataset.id);
      renderKPIs();
      renderWorkbench();
      // Update card highlight
      const card = chk.closest(".task-card");
      if (card) card.classList.toggle("selected", chk.checked);
    });
  });
  $$("[data-qstat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveEpisodeResult(btn.dataset.id, { status: btn.dataset.qstat });
    });
  });
  $$("[data-smoke]").forEach((btn) => {
    btn.addEventListener("click", () => triggerLiveSmoke(btn.dataset.smoke));
  });
  $$("[data-open]").forEach((el) => {
    el.addEventListener("click", () => openDetailModal(el.dataset.open));
  });
}

function renderAblationTable() {
  const eps = state.manifest.episodes;
  let html = `<table class="data-table"><thead><tr><th>轨道</th><th>题数</th>`;
  for (const m of DEPTH_MODES) html += `<th><code>${m}</code></th>`;
  html += `<th>已有实证参考基线</th></tr></thead><tbody>`;

  const refs = {
    libero_pro1: "PRO1 Swap20: GT 75% · Stereo 75% · DAV2 40% · No-Depth 0%",
    libero_dynamic: "Dyn 108 V4: GT 83.3% (L10 drawer 48.1%); 0.06 No-Depth 41.7%",
    maniskill3: "已验证 S1 跨引擎闭环 (StackCube 3mm 定位，待接双视角+cuRobo)",
    robodojo: "DepthRSI: insert_tubes GT 80% vs DAV2 55%; deposit_coin 70% vs 35%",
    roboarc: "DepthRSI buzz-wire depth-only: 3/5 (02/07/10 Pass); VLA 约 0%",
  };

  for (const tr of TRACK_ORDER) {
    const tEps = eps.filter((e) => e.track === tr);
    html += `<tr><td><span class="badge badge-${tr}">${TRACK_SHORT[tr]}</span></td><td>${tEps.length}</td>`;
    for (const m of DEPTH_MODES) {
      const b = state.results[m] || {};
      const passN = tEps.filter((e) => b[e.id]?.status === "pass").length;
      const testedN = tEps.filter((e) => b[e.id]?.status === "pass" || b[e.id]?.status === "fail").length;
      html += `<td>${testedN ? `<strong>${passN}/${testedN}</strong> (${((100 * passN) / testedN).toFixed(0)}%)` : '<span style="color:#94A3B8;">0/0</span>'}</td>`;
    }
    html += `<td style="color:var(--ink-2);font-size:12px;">${refs[tr]}</td></tr>`;
  }
  html += `</tbody></table>`;
  $("#ablationTableHost").innerHTML = html;
}

function buildCommandsForSelection(eps) {
  const dm = $("#wbDepthMode").value;
  const sm = $("#wbSegMode").value;
  const lat = $("#wbS2Latency").value;
  const port = $("#wbCuroboPort").value || "18829";
  const subName = ($("#wbSubsetName").value || "dc100_selected").replace(/[^A-Za-z0-9_\-]/g, "_");
  const repo = state.paths.repo_root || "/data1/xinhai/projects/depthcore-3system-dev";
  const subDir = state.paths.subsets_dir || `${repo}/benchmarks/depthcore_bench100/subsets`;

  const blocks = [];
  const byTrack = {};
  for (const e of eps) (byTrack[e.track] ||= []).push(e);

  if (byTrack.libero_pro1?.length) {
    const dmFlag = dm === "stereo" ? "real_stereo" : dm === "mono_dav2" ? "mono_aligned" : dm;
    blocks.push({
      track: "libero_pro1",
      count: byTrack.libero_pro1.length,
      cmd: `# Track A · LIBERO-PRO 1.0 (${byTrack.libero_pro1.length} 题，请先点击左侧“保存当前勾选子集到服务器”)\n` +
        `cd ${repo}\n` +
        `source /data1/xinhai/projects/libero-dynamic-opt/env.sh\n` +
        `"$LIBERO_DYNAMIC_PY" manipulation/libero_pro/run_pro1_unified.py \\\n` +
        `  --spec-file ${subDir}/${subName}_pro1_spec.json \\\n` +
        `  --depth-mode ${dmFlag} --seg-mode ${sm} --curobo-port ${port} \\\n` +
        `  --output-dir outputs/dc100_${subName}_pro1_${dm}`,
    });
  }

  if (byTrack.libero_dynamic?.length) {
    const needFormal = byTrack.libero_dynamic.some((e) => e.allow_formal_subset);
    const speeds = [...new Set(byTrack.libero_dynamic.map((e) => e.speed_mps))];
    blocks.push({
      track: "libero_dynamic",
      count: byTrack.libero_dynamic.length,
      cmd: `# Track B · LIBERO-Dynamic (${byTrack.libero_dynamic.length} 题, speeds=${speeds.join(",")})\n` +
        `cd ${repo}\n` +
        `source /data1/xinhai/projects/libero-dynamic-opt/env.sh\n` +
        `"$LIBERO_DYNAMIC_PY" manipulation/libero_dynamic/run_dynamic_adapter.py \\\n` +
        `  --item-ids-file ${subDir}/${subName}_dynamic_item_ids.json \\\n` +
        `  --vlm --s2-effort low --s1-mode pipelined --latency-source fixed \\\n` +
        `  --s2-latency-seconds ${lat} --s1-latency-seconds 0.02 --seg-mode ${sm} \\\n` +
        `  --curobo-port ${port} ${needFormal ? "--allow-formal-subset " : ""}\\\n` +
        `  --output-dir outputs/dc100_${subName}_dyn_${dm}`,
    });
  }

  if (byTrack.maniskill3?.length) {
    const msList = byTrack.maniskill3.map((e) => `(${JSON.stringify(e.env_id)}, ${e.seed})`).join(", ");
    const msDm = dm === "no_depth" ? "no_depth" : "gt";
    blocks.push({
      track: "maniskill3",
      count: byTrack.maniskill3.length,
      cmd: `# Track C · ManiSkill3 (${byTrack.maniskill3.length} 题, SAPIEN 3 / Franka Panda)\n` +
        `${repo}/.envs/maniskill3/bin/python -c '\n` +
        `import sys; sys.path.insert(0, "${repo}/benchmarks/depthcore_bench100/adapters")\n` +
        `from maniskill3_bridge import ManiSkill3DepthCoreEnv\n` +
        `for eid, sd in [${msList}]:\n` +
        `    env = ManiSkill3DepthCoreEnv(eid, seed=sd, depth_mode="${msDm}")\n` +
        `    pkt = env.perceive()\n` +
        `    print(eid, sd, "table_z=", round(pkt["floor_z_m"], 4), "objs=", list(pkt["objects"].keys()))\n` +
        `    env.close()\n'`,
    });
  }

  if (byTrack.robodojo?.length) {
    const tasks = [...new Set(byTrack.robodojo.map((e) => e.task_name))].join(", ");
    blocks.push({
      track: "robodojo",
      count: byTrack.robodojo.length,
      cmd: `# Track D · RoboDojo (${byTrack.robodojo.length} 题: ${tasks})\n` +
        `# 使用本机 RoboDojo-official 环境与 arx_x5_rgbd_local.yml (需接入 RoboDojoEnvBridge)\n` +
        `cd /data/xinhai/projects/DepthRSI/RoboDojo-official\n` +
        `# env_cfg: env_cfg/arx_x5_rgbd_local.yml | layouts: 10, 11, 12`,
    });
  }

  if (byTrack.roboarc?.length) {
    const t0 = byTrack.roboarc[0].task_id;
    blocks.push({
      track: "roboarc",
      count: byTrack.roboarc.length,
      cmd: `# Track E · RoboARC (${byTrack.roboarc.length} 题, 单臂 Franka + Robotiq 2F-85, 3-cam 米制深度)\n` +
        `docker run --rm --gpus '"device=0"' \\\n` +
        `  -v /data/xinhai/projects/DepthRSI/roboARC:/workspace/roboarc:ro \\\n` +
        `  -e PYTHONPATH=/workspace/roboarc ghcr.io/mll-lab-nu/roboarc:2.2.0 \\\n` +
        `  python3 -c "import roboarc; env=roboarc.make('${t0}', renderer='nyx', depth=True, rules='standard'); obs,_=env.reset(); print(list(obs['depth'].keys())); env.close()"`,
    });
  }

  return blocks;
}

function renderWorkbench() {
  const chosen = state.manifest.episodes.filter((e) => state.selected.has(e.id));
  $("#wbSelectionSummary").textContent = chosen.length
    ? `已选 ${chosen.length} 题`
    : "尚未勾选题目（可在上方任务库勾选或点击快捷选题）";

  const blocks = buildCommandsForSelection(chosen);
  if (!blocks.length) {
    $("#wbCommandsHost").innerHTML = `<div style="padding:18px;background:var(--surface-alt);border-radius:10px;color:var(--muted);font-size:13px;">请先在「100 题任务浏览器」中勾选题目，或点击快捷选题（例如 <strong>🔥 Dynamic 短板 14 题</strong>、<strong>🧪 快速冒烟 10 题</strong>）。</div>`;
    return;
  }

  let html = "";
  for (const b of blocks) {
    html += `
      <div class="cmd-head">
        <span class="badge badge-${b.track}">${TRACK_LABELS[b.track]} (${b.count} 题)</span>
        <button class="btn-xs copy-one-btn" data-cmd="${esc(b.cmd)}">复制本轨命令</button>
      </div>
      <div class="cmd-block">${esc(b.cmd)}</div>`;
  }
  $("#wbCommandsHost").innerHTML = html;
  $$(".copy-one-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigator.clipboard?.writeText(btn.dataset.cmd);
      showToast("已复制到剪贴板");
    });
  });
}

function renderJobs() {
  if (!state.jobs.length) {
    $("#jobsHost").innerHTML = `<div style="color:var(--muted);">暂无在线冒烟任务。点击任意 ManiSkill3 题目上的“▶ 冒烟”即可直接触发。</div>`;
    return;
  }
  const rows = [...state.jobs]
    .reverse()
    .map((j) => {
      const stBadge =
        j.status === "running"
          ? "badge-status-running"
          : j.result?.success
          ? "badge-status-pass"
          : "badge-status-fail";
      const detail = j.result
        ? `table_z=${j.result.detected_table_z}m · grasp=${j.result.grasp_status} · transport=${j.result.transport_status} · steps=${j.result.steps} · success=${j.result.success}`
        : j.status === "running"
        ? "正在 SAPIEN/PhysX 中执行 DepthCore System 1 闭环..."
        : j.stderr_tail || "error";
      return `
        <div style="border:1px solid var(--border);border-radius:9px;padding:8px 10px;margin-bottom:8px;background:var(--surface-alt);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div><code>${esc(j.episode_id)}</code> · <strong>${esc(j.env_id)}</strong> (<code>${esc(j.depth_mode)}</code>)</div>
            <span class="badge ${stBadge}">${esc(j.status)}</span>
          </div>
          <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-2);margin-top:4px;">${esc(detail)}</div>
        </div>`;
    })
    .join("");
  $("#jobsHost").innerHTML = rows;
}

function openDetailModal(epId) {
  const ep = state.manifest.episodes.find((e) => e.id === epId);
  if (!ep) return;
  state.openEpisodeId = epId;
  const r = getResult(epId);
  const p = ep.previews || {};
  const cmdBlock = buildCommandsForSelection([ep])[0]?.cmd || "";

  let previewHTML = "";
  if (p.rgb || p.depth || p.gif) {
    previewHTML = `<div class="modal-previews">`;
    if (p.rgb) previewHTML += `<div><div style="font-size:12px;font-weight:600;margin-bottom:4px;">RGB 观测视图</div><img src="${p.rgb}" alt="RGB" /></div>`;
    if (p.depth) previewHTML += `<div><div style="font-size:12px;font-weight:600;margin-bottom:4px;">米制深度视图 (Turbo Colormap)</div><img src="${p.depth}" alt="Depth" /></div>`;
    if (!p.rgb && p.gif) previewHTML += `<div style="grid-column:1/-1;"><div style="font-size:12px;font-weight:600;margin-bottom:4px;">官方任务动态预览 (GIF)</div><img src="${p.gif}" alt="GIF" /></div>`;
    previewHTML += `</div>`;
  }

  $("#detailModalInner").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
      <div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">
          <code style="font-size:14px;font-weight:700;">${ep.id}</code>
          <span class="badge badge-${ep.track}">${TRACK_LABELS[ep.track]}</span>
          <span class="badge badge-${ep.difficulty}">${DIFF_LABELS[ep.difficulty]}</span>
          <span class="badge badge-status-${r.status}">${r.status} (${esc(state.depthMode)})</span>
        </div>
        <h3 style="margin:0 0 4px;font-size:18px;">${esc(epTitle(ep))}</h3>
        <div style="font-size:13.5px;color:var(--ink-2);">${esc(epInstruction(ep))}</div>
      </div>
      <button class="btn-secondary" id="closeModalBtn">关闭</button>
    </div>

    ${previewHTML}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px;">
      <div style="border:1px solid var(--border);border-radius:10px;padding:12px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px;">测试结果 (模态：<code>${esc(state.depthMode)}</code>)${state.canWrite ? "" : ' <span style="font-weight:500;color:var(--muted);">· 只读</span>'}</div>
        <div class="form-row">
          <label>状态</label>
          <select id="mStatus" ${state.canWrite ? "" : "disabled"}>
            <option value="untested" ${r.status === "untested" ? "selected" : ""}>untested</option>
            <option value="pass" ${r.status === "pass" ? "selected" : ""}>pass</option>
            <option value="fail" ${r.status === "fail" ? "selected" : ""}>fail</option>
            <option value="skipped" ${r.status === "skipped" ? "selected" : ""}>skipped</option>
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div class="form-row"><label>总步数 (steps)</label><input id="mSteps" type="number" value="${r.steps ?? ""}" ${state.canWrite ? "" : "disabled"} /></div>
          <div class="form-row"><label>S2 调用次数</label><input id="mS2" type="number" value="${r.s2_calls ?? ""}" ${state.canWrite ? "" : "disabled"} /></div>
        </div>
        <div class="form-row"><label>备注 / 失败归因</label><textarea id="mNotes" rows="2" ${state.canWrite ? "" : "disabled"}>${esc(r.notes || "")}</textarea></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${state.canWrite ? `<button class="btn-primary" id="mSaveBtn">保存到本地</button>` : `<span style="font-size:12px;color:var(--muted);">${state.staticMode ? "公开只读版：仅管理员可通过维护端更新并发布" : "请先点击右上角“🔒 管理员解锁”修改记录"}</span>`}
          ${state.canWrite && ep.track === "maniskill3" ? `<button class="btn-secondary" id="mSmokeBtn">▶ 在线运行 System 1 闭环测试</button>` : ""}
        </div>
      </div>

      <div style="border:1px solid var(--border);border-radius:10px;padding:12px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px;">任务元数据 (Manifest Spec)</div>
        <pre style="margin:0;font-family:var(--font-mono);font-size:11.5px;white-space:pre-wrap;color:var(--ink-2);max-height:210px;overflow:auto;">${esc(JSON.stringify(ep, (k, v) => (k === "previews" ? undefined : v), 2))}</pre>
      </div>
    </div>

    <div style="margin-top:14px;">
      <div class="cmd-head">
        <span style="font-weight:700;font-size:13px;">单题执行命令</span>
        <button class="btn-xs" id="mCopyCmdBtn">复制命令</button>
      </div>
      <div class="cmd-block">${esc(cmdBlock)}</div>
    </div>
  `;

  $("#detailModal").classList.add("open");
  $("#closeModalBtn").addEventListener("click", closeDetailModal);
  $("#mSaveBtn")?.addEventListener("click", () => {
    saveEpisodeResult(epId, {
      status: $("#mStatus").value,
      steps: $("#mSteps").value ? Number($("#mSteps").value) : null,
      s2_calls: $("#mS2").value ? Number($("#mS2").value) : null,
      notes: $("#mNotes").value,
    });
  });
  $("#mSmokeBtn")?.addEventListener("click", () => triggerLiveSmoke(epId));
  $("#mCopyCmdBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(cmdBlock);
    showToast("已复制单题命令");
  });
}

function closeDetailModal() {
  state.openEpisodeId = null;
  $("#detailModal").classList.remove("open");
}

function syncFilterControls() {
  $$("#diffPills .pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.diff === state.filterDiff));
  $$("#statusPills .pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.status === state.filterStatus));
}

function renderAll() {
  if (!state.manifest) return;
  renderKPIs();
  renderMatrixAndTracks();
  renderExplorer();
  renderAblationTable();
  renderWorkbench();
  renderJobs();
}

/* -------------------- Events & Presets -------------------- */

function applyPreset(name) {
  const eps = state.manifest.episodes;
  if (name === "clear_sel") {
    state.selected.clear();
  } else if (name === "select_filtered") {
    for (const e of getFilteredEpisodes()) state.selected.add(e.id);
  } else if (name === "all_100") {
    for (const e of eps) state.selected.add(e.id);
  } else if (name === "ready_68") {
    state.selected.clear();
    for (const e of eps) if (["libero_pro1", "libero_dynamic", "maniskill3"].includes(e.track)) state.selected.add(e.id);
  } else if (name === "dynamic_hard_14") {
    state.selected.clear();
    for (const e of eps) if (e.track === "libero_dynamic" && e.difficulty === "hard") state.selected.add(e.id);
  } else if (name === "ms3_hard_12") {
    state.selected.clear();
    for (const e of eps) if (e.track === "maniskill3" && e.difficulty === "hard") state.selected.add(e.id);
  } else if (name === "smoke_10") {
    state.selected.clear();
    for (const tr of TRACK_ORDER) {
      const tEps = eps.filter((e) => e.track === tr);
      if (tEps[0]) state.selected.add(tEps[0].id);
      if (tEps[tEps.length - 1]) state.selected.add(tEps[tEps.length - 1].id);
    }
  }
  renderKPIs();
  renderExplorer();
  renderWorkbench();
  showToast(`已更新选题：当前共勾选 ${state.selected.size} 题`);
}

function bindEvents() {
  $("#globalDepthMode").addEventListener("change", (e) => {
    state.depthMode = e.target.value;
    $("#wbDepthMode").value = state.depthMode;
    renderAll();
  });
  $("#wbDepthMode").addEventListener("change", (e) => {
    state.depthMode = e.target.value;
    $("#globalDepthMode").value = state.depthMode;
    renderAll();
  });
  ["wbSegMode", "wbS2Latency", "wbCuroboPort", "wbSubsetName"].forEach((id) => {
    $(`#${id}`).addEventListener("input", renderWorkbench);
  });

  $("#searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderExplorer();
  });
  $$("#diffPills .pill-btn").forEach((b) => {
    b.addEventListener("click", () => {
      state.filterDiff = b.dataset.diff;
      syncFilterControls();
      renderExplorer();
    });
  });
  $$("#statusPills .pill-btn").forEach((b) => {
    b.addEventListener("click", () => {
      state.filterStatus = b.dataset.status;
      syncFilterControls();
      renderExplorer();
    });
  });
  $$("[data-preview]").forEach((b) => {
    b.addEventListener("click", () => {
      state.previewMode = b.dataset.preview;
      $$("[data-preview]").forEach((x) => x.classList.toggle("active", x === b));
      renderExplorer();
    });
  });
  $$("[data-view]").forEach((b) => {
    b.addEventListener("click", () => {
      state.viewMode = b.dataset.view;
      $$("[data-view]").forEach((x) => x.classList.toggle("active", x === b));
      renderExplorer();
    });
  });
  $$("[data-preset]").forEach((b) => {
    b.addEventListener("click", () => applyPreset(b.dataset.preset));
  });
  $("#clearFiltersBtn").addEventListener("click", () => {
    state.filterTrack = "all";
    state.filterDiff = "all";
    state.filterStatus = "all";
    state.search = "";
    $("#searchInput").value = "";
    syncFilterControls();
    renderTrackCards();
    renderExplorer();
  });
  $("#jumpWorkbenchBtn").addEventListener("click", () => {
    $("#workbench").scrollIntoView({ behavior: "smooth" });
  });
  $("#detailModal").addEventListener("click", (e) => {
    if (e.target === $("#detailModal")) closeDetailModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDetailModal();
  });

  $("#adminBtn")?.addEventListener("click", promptAdminAuth);

  $("#saveSubsetBtn").addEventListener("click", async () => {
    if (!state.canWrite) {
      showToast("请先点击右上角“🔒 管理员解锁”输入口令");
      return;
    }
    if (!state.selected.size) {
      showToast("请先勾选至少 1 道题");
      return;
    }
    const res = await fetch("api/export_subset", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        name: $("#wbSubsetName").value || "dc100_selected",
        episode_ids: Array.from(state.selected),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      const lines = Object.entries(data.files).map(([k, v]) => `<div>✓ <strong>${esc(k)}</strong>: <code>${esc(v)}</code></div>`);
      $("#savedFilesBox").innerHTML = lines.join("");
      showToast(`已保存 ${data.count} 题子集到服务器`);
    } else {
      showToast(`保存失败: ${data.error}`);
    }
  });

  $("#copyAllCmdsBtn").addEventListener("click", () => {
    const chosen = state.manifest.episodes.filter((e) => state.selected.has(e.id));
    const txt = buildCommandsForSelection(chosen).map((b) => b.cmd).join("\n\n");
    if (!txt) {
      showToast("请先勾选题目");
      return;
    }
    navigator.clipboard?.writeText(txt);
    showToast("已复制全部轨道命令");
  });

  $("#refreshJobsBtn").addEventListener("click", pollJobsSoon);

  $("#exportResultsJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state.results, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `depthcore_bench100_results_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });

  $("#resetModeResultsBtn").addEventListener("click", async () => {
    if (!state.canWrite) {
      showToast("请先点击右上角“🔒 管理员解锁”输入口令");
      return;
    }
    if (!confirm(`确定清空 depth_mode="${state.depthMode}" 的所有本地测试记录吗？`)) return;
    const res = await fetch("api/results/reset", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ depth_mode: state.depthMode }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      state.results = data.results;
      renderAll();
      showToast(`已清空 ${state.depthMode} 记录`);
    } else {
      showToast(data.error || "清空失败");
    }
  });
}

// Live sync polling (disabled in static GitHub Pages mode)
async function pollVersion() {
  if (state.staticMode) return;
  try {
    const r = await fetch("api/version", { cache: "no-store" });
    if (!r.ok) return;
    const d = await r.json();
    if (state.lastVersion && state.lastVersion !== d.version) {
      await fetchBenchmark();
    }
    state.lastVersion = d.version;
  } catch (_) {}
  setTimeout(pollVersion, 4000);
}

bindEvents();
fetchBenchmark().then(() => {
  // Default pre-select "Smoke 10" so workbench is immediately populated and useful
  applyPreset("smoke_10");
  pollVersion();
});
