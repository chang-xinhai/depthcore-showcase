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
  version: new URLSearchParams(location.search).get("version")==="v1"?"v1":"v2",
  catalogs:null,facet:"all",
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

const labels = ["原始","位置","物体","语言","任务逻辑"];
const sources = ["https://github.com/Zxy-MLlab/LIBERO-PRO","https://github.com/renshaojie233/LIBERO-Dynamic","https://maniskill.readthedocs.io/en/latest/tasks/table_top_gripper/index.html","https://robodojo-benchmark.com/doc/sim-tasks/","https://github.com/mll-lab-nu/RoboARC#tasks"];
const statusLabels=["有执行入口","有执行入口","感知适配","待桥接","待桥接"];
const perturb={original:labels[0],swap:labels[1],object:labels[2],lan:labels[3],task:labels[4]};
const isV2=()=>state.version==="v2";
const activeEpisodes=()=>state.manifest.episodes;
const activeResults=()=>Object.fromEntries(DEPTH_MODES.map(m=>[m,Object.fromEntries(activeEpisodes()
  .filter(e=>getResult(e.id,m).status!=="untested").map(e=>[e.id,getResult(e.id,m)]))]));
function dimension(e){
  if(e.track===TRACK_ORDER[0]) return perturb[e.perturbation||e.suite.split("_").pop()];
  if(e.track===TRACK_ORDER[1]) return ["直线","曲线","折线"][+e.item_id.split("__")[1][1]-1];
  if(e.track===TRACK_ORDER[2]) return e.env_id.replace("-v1","");
  if(e.track===TRACK_ORDER[3]) return e.dimension ? e.capabilities[0] : (e.task_name==="stack_blocks"?"泛化":e.task_name==="match_and_pick_from_conveyor"?"记忆":"精度");
  return e.family==="fiber_bundling"?"柔性穿引":"窄通道";
}
function getStage(e) {
  if(e.asset_check) return "待补资产";
  if(e.allow_formal_subset) return "正式集重合";
  return statusLabels[TRACK_ORDER.indexOf(e.track)];
}
function cleanEpisode(e){
  const {previews,...fields}=e;
  return {...fields,stage:getStage(e)};
}
function selectedEpisodes(){return activeEpisodes().filter(e=>state.selected.has(e.id))}
function exportJSON(data,name) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="dc100_"+state.version+"_"+name+".json";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function params(){
  return {depth_mode:state.depthMode,seg_mode:$("#wbSegMode").value,s2_latency_seconds:+$("#wbS2Latency").value,
    s1_latency_seconds:0.02,curobo_port:Number($("#wbCuroboPort").value)};
}
function bundle(eps,withParams=false){
  return {name:"DepthCore-Bench-100",version:state.manifest.version,count:eps.length,
    ...(withParams?{requested_parameters:params()}:{}),episodes:eps.map(cleanEpisode)};
}
function savePlan(type) {
  const pairs=activeEpisodes().filter(e=>e.speed_group);
  const sample=activeEpisodes().filter(e=>e.track===TRACK_ORDER[0]&&e.contrast_group || e.speed_group);
  const variants=type==="latency"?[1,5,10].map(n=>({s2_latency_seconds:n})):
    type==="depth"?DEPTH_MODES.map(d=>({depth_mode:d})):
    [{s2_replan:true,s1_tracking:true,s0:"MPC_ESDF"},{s2_replan:false,s1_tracking:true,s0:"MPC_ESDF"},
    {s2_replan:true,s1_tracking:false,s0:"MPC_ESDF"},{s2_replan:true,s1_tracking:true,s0:"MPC_no_ESDF"},{s2_replan:true,s1_tracking:true,s0:"cuRobo_v1"}];
  const base={seg_mode:"gt",depth_mode:"gt",s1_latency_seconds:0.02,s2_latency_seconds:1};
  const trials=(type==="depth"?sample:pairs).flatMap(e=>variants.map((v,i)=>({
    trial_id:e.id+"-"+type+"-"+(i+1),episode:cleanEpisode(e),settings:{...base,...v}})));
  exportJSON({protocol:type,version:state.manifest.version,plan_only:true,count:trials.length,trials},type);
}
function switchVersion(v){
  if(!state.catalogs?.[v])return;
  state.version=v;state.manifest=state.catalogs[v];
  const u=new URL(location.href);u.searchParams.set("version",v);history.replaceState({}, "",u);
  closeDetailModal();
  state.selected.clear();state.search="";state.filterDiff=state.filterTrack=state.filterStatus=state.facet="all";
  $("#searchInput").value="";$("#savedFilesBox").textContent="";
  renderAll();
}
function renderScope(){
  const v=isV2(),eps=activeEpisodes();
  $$("[data-ver]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ver===state.version)));
  $("#summary").textContent=v?"在五个仿真基准中选取 100 个回合，检验语义规划、深度跟踪和运动控制。V2 正在验证，暂不报告综合分数。":"保留初版 100 个回合，用于复查已知失败和版本回归。题目偏向困难场景，分数不代表原基准平均水平。";
  const id=v?"V2-006":"DC100-007", e=eps.find(x=>x.id===id),p=e.previews;
  $("#sceneHost").innerHTML=p?.rgb?'<button class="scene" id="sceneBtn"><img src="'+p.rgb+'" alt="空间指代场景彩色图"><img src="'+p.depth+'" alt="深度伪彩色图"><span>'+id+' · 空间指代　/　RGB + 深度'+(v?"初帧":"示意")+'　↗</span></button>':"";
  $("#sceneBtn")?.addEventListener("click",()=>openDetailModal(id));
  for(const k of ["paired","contrast"]) $('[data-preset="'+k+'"]').hidden=!v;
  $("#trackSelect").innerHTML='<option value="all">全部轨道</option>'+TRACK_ORDER.map(t=>'<option value="'+t+'">'+TRACK_SHORT[t]+'</option>').join("");
  const facets=[...new Set(eps.map(dimension))];
  $("#facetSelect").innerHTML='<option value="all">全部维度</option>'+facets.map(f=>'<option>'+esc(f)+'</option>').join("");
  $$("#diffPills [data-diff]").forEach(b=>{let d=b.dataset.diff;if(d!=="all") b.textContent=DIFF_LABELS[d]+" ("+eps.filter(e=>e.difficulty===d).length+")"});
  syncFilterControls();
  const rules=v?[
    "四套件各含原始、位置、物体、语言、任务逻辑各 1 题。保留 4 组原始与改目标对照，环境替换待补。",
    "4 条路径各测 3 档速度，另选 12 个任务。排除原正式集的 4 个基础任务。",
    "12 个桌面任务各 2 个种子，使用注册步数。新增杂乱取物与水龙头操作，4 题待补资产。",
    "精度 6、泛化 3、记忆 3、长程 2、开放指令 2。保留原生分阶段得分。",
    "单臂 Franka + Robotiq 覆盖 16/18 个任务。窄通道 13、柔性穿引 3，外观种子轮换。"
  ]:[
    "位置交换 18、物体 1、语言 1。未覆盖任务逻辑与环境变化。",
    "17 个基础任务，未覆盖 0.03 m/s。7 组重复任务同时改变轨迹和速度。",
    "10 个桌面任务，24 条使用延长步数。环境可重置，完整策略待验证。",
    "精度 12、泛化 2、记忆 2。缺少长程与开放指令。",
    "13 个窄通道和 3 个柔性穿引任务，外观种子均为 0。"
  ];
  $("#designHost").innerHTML=rules.map((t,i)=>'<div><a target="_blank" rel="noopener" href="'+sources[i]+'">'+TRACK_SHORT[TRACK_ORDER[i]]+' ↗</a>　'+t+'</div>').join("");
  const dyn=eps.filter(e=>e.track===TRACK_ORDER[1]);
  const speeds=[.03,.06,.09],families=["直线","曲线","折线"];
  $("#compare").innerHTML='<div class="card speed"><div><h3>动态轨迹与速度</h3><p>'+(v?'每类轨迹和每档速度各 8 题。点击右侧数字查看对应回合。':'高速样本集中在曲线与折线。点击数字查看具体题目。')+'</p></div><div class="table-wrap"><table class="matrix-table"><thead><tr><th>轨迹</th>'+speeds.map(x=>'<th>'+x+' m/s</th>').join("")+'</tr></thead><tbody>'+families.map((f,i)=>'<tr><td>L'+(i+1)+' · '+f+'</td>'+speeds.map(x=>{
    const n=dyn.filter(e=>e.speed_mps===x&&dimension(e)===f).length;
    return '<td><button class="matrix-cell-btn" data-speed="'+x+'" data-family="'+f+'" '+(n?'':'disabled')+'>'+n+'</button></td>';
  }).join("")+'</tr>').join("")+'</tbody></table></div></div>';
  $$("[data-speed]").forEach(b=>b.onclick=()=>{
    $("#clearFiltersBtn").click();state.filterTrack=TRACK_ORDER[1];state.facet=b.dataset.family;
    $("#searchInput").value=state.search=b.dataset.speed+" m/s";syncFilterControls();renderTrackCards();renderExplorer();$("#explorer").scrollIntoView();
  });
  $("#protocols").innerHTML=(v?[
    ["latency","推理延迟","12 条同轨变速条件 × 1、5、10 秒。固定 S1 延迟 20 ms，记录完成率和 S2 调用数。",36],
    ["depth","深度输入","8 条目标对照加 12 条动态条件，固定真值分割，对比 GT、双目、单目与无深度。",80],
    ["architecture","系统组件","12 条动态条件，对比完整系统、关闭重规划、关闭跟踪、关闭 ESDF 和替换规划器。",60]
  ].map(([k,title,desc,n])=>'<div><strong>'+title+'</strong><p>'+desc+'</p><button class="btn-secondary" data-plan="'+k+'">下载 '+n+' 次实验计划 ↓</button></div>').join(""):'<div>V1 用于复查已知问题。请切换至 V2 下载同轨变速、深度和系统组件的配对实验计划。</div>')+'<p class="protocolNote">计划文件描述目标配置。部分输入与组件开关尚未接入执行脚本。S0 的 MPC 可直接读取深度更新 ESDF，消融时需记录 S1 和 S0 的实际输入。</p>';
  $$("[data-plan]").forEach(b=>b.onclick=()=>savePlan(b.dataset.plan));
  $("#jobPanel").hidden=state.staticMode;
}
function smokeAllowed(e){
  return e.env_id==="StackCube-v1"&&["gt","no_depth"].includes(state.depthMode)&&$("#wbSegMode").value==="gt";
}
function previewCaption(e){
  const p=e.previews;
  if(p?.range_m) return "仿真初帧 · 深度色标 "+p.range_m.map(x=>x.toFixed(2)).join("–")+" m";
  if(p?.rgb||p?.gif) return "同任务示意 · 布局与初态以运行参数为准";
  return e.asset_check?"待补仿真资产":"尚未采集该题预览";
}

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
  const r=state.results[mode]?.[epId];
  return r && r.source!=="live_smoke_api" ? r : {status:"untested"};
}

function getFilteredEpisodes() {
  if (!state.manifest) return [];
  const q = state.search.trim().toLowerCase();
  return state.manifest.episodes.filter((ep) => {
    if (state.facet !== "all" && dimension(ep)!==state.facet) return false;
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
  if(!document.querySelector('meta[name="static-bench"]')) try {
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

  if(!state.catalogs) {
    const [v2,frames]=await Promise.all(["manifest_v2.json","frames_v2.json"].map(async path=>{
      const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()
    }));
    const old=data.manifest;
    for(const e of old.episodes){
      if(e.id==="DC100-012")e.instruction="Lift the black bowl between the plate and ramekin and set it on the plate.";
      if(e.task_name==="stack_blocks") e.previews={};
      if(e.previews?.gif&&!e.previews.gif.includes(e.task_id.slice(8,-4)))e.previews={};
    }
    for(const e of v2.episodes) {
      const match=old.episodes.find(x=>x.track===e.track && (e.task_name?x.task_name===e.task_name:e.track==="roboarc"&&x.task_id===e.task_id));
      e.previews=frames[e.id]||match?.previews||{};
    }
    state.catalogs={v1:old,v2};
  }
  state.manifest=state.catalogs[state.version];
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
  if(!smokeAllowed(activeEpisodes().find(e=>e.id===epId))) return;
  const dm=state.depthMode;
  showToast(`正在后台启动 ${epId} (${dm}) 闭环测试...`);
  const res = await fetch("api/run_smoke", {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ episode_id: epId, depth_mode: dm, version:state.version }),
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
  const tested=eps.filter(e=>["pass","fail"].includes(getResult(e.id).status));
  const passed=tested.filter(e=>getResult(e.id).status==="pass").length;
  const frames=eps.filter(e=>e.previews?.range_m).length;
  const cards=[
    ["评测条件",eps.length,"五个来源 · 四档自定难度"],
    ["已有三系统入口",44,"LIBERO 静态 20 · 动态 24"],
    ["感知与步进已验证",isV2()?20:24,isV2()?"ManiSkill3 · 另 4 题待补资产":"ManiSkill3 · 仅环境与感知"],
    ["待接入控制与判分",32,"RoboDojo 16 · RoboARC 16"],
    ["当前已判分 · "+state.depthMode,tested.length+" / 100",tested.length?"通过 "+passed+" · 失败 "+(tested.length-passed):"暂无完整任务成绩"]
  ];
  $("#kpiGrid").innerHTML=cards.map(([a,b,c])=>'<div class="kpi-card"><div class="kpi-label">'+a+'</div><div class="kpi-val">'+b+'</div><div class="kpi-sub">'+c+'</div></div>').join("");
  $("#explorerCountDesc").textContent="显示 "+getFilteredEpisodes().length+" / 100 题 · 已选 "+state.selected.size+" 题 · "+(frames?frames+" 条实采初帧，其余按题标注":"V1 图片仅作同任务示意");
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

  $$("#matrixHost .matrix-cell-btn:not(.zero)").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.facet="all";state.filterStatus="all";$("#searchInput").value=state.search="";
      state.filterTrack = btn.dataset.mtrack;
      state.filterDiff = btn.dataset.mdiff;
      syncFilterControls();
      renderExplorer();
      renderTrackCards();
      $("#explorer").scrollIntoView({ behavior: "smooth" });
    });
  });

  renderTrackCards();
}

function renderTrackCards() {
  const tracks = state.manifest.tracks;
  const eps = state.manifest.episodes;
  const bucket = activeResults()[state.depthMode];
  let html = "";
  for (const tr of TRACK_ORDER) {
    const info = tracks[tr];
    const tEps = eps.filter((e) => e.track === tr);
    const passN = tEps.filter((e) => bucket[e.id]?.status === "pass").length;
    const failN = tEps.filter((e) => bucket[e.id]?.status === "fail").length;
    const ready=TRACK_ORDER.indexOf(tr)<2;
    html += `
      <div class="track-card ${state.filterTrack === tr ? "active" : ""}" data-track-card="${tr}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
          <span class="badge badge-${tr}">${TRACK_SHORT[tr]}</span>
          <span class="badge ${ready ? "badge-ready" : "badge-bridge"}">${statusLabels[TRACK_ORDER.indexOf(tr)]}</span>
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
      state.facet="all";state.search=$("#searchInput").value="";
      state.filterTrack = state.filterTrack === tr ? "all" : tr;
      syncFilterControls();
      renderTrackCards();
      renderExplorer();$("#explorer").scrollIntoView();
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
      <div style="font-size:11px;margin-top:4px;opacity:0.75;">${previewCaption(ep)}</div>
    </div>`;
}

function renderExplorer() {
  const list = getFilteredEpisodes();
  renderKPIs();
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
            <div class="frameLabel">${getStage(ep)} · ${previewCaption(ep)}</div>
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
                ${state.canWrite && smokeAllowed(ep) ? `<button class="btn-xs" data-smoke="${ep.id}" title="立即在服务器运行 ManiSkill3 System 1 闭环测试">▶ 冒烟</button>` : ""}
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
  html += `<th>当前工作台支持范围</th></tr></thead><tbody>`;

  const refs=Object.fromEntries(TRACK_ORDER.map((t,i)=>[t,["GT 深度与 GT 分割","GT 深度，可选视觉分割","重置与感知，叠块可局部诊断","双臂与原生分数待接入","标准模式回放待接入"][i]]));
  const results=activeResults();
  for (const tr of TRACK_ORDER) {
    const tEps = eps.filter((e) => e.track === tr);
    html += `<tr><td><span class="badge badge-${tr}">${TRACK_SHORT[tr]}</span></td><td>${tEps.length}</td>`;
    for (const m of DEPTH_MODES) {
      const b = results[m] || {};
      const passN = tEps.filter((e) => b[e.id]?.status === "pass").length;
      const testedN = tEps.filter((e) => b[e.id]?.status === "pass" || b[e.id]?.status === "fail").length;
      html += `<td>${testedN ? `<strong>${passN}/${testedN}</strong> (${((100 * passN) / testedN).toFixed(0)}%)` : '<span style="color:#94A3B8;">未判分</span>'}</td>`;
    }
    html += `<td style="color:var(--ink-2);font-size:12px;">${refs[tr]}</td></tr>`;
  }
  html += `</tbody></table>`;
  $("#ablationTableHost").innerHTML = html;
}

function buildCommandsForSelection(eps) {
  const p=params(), blocks=[], dm=p.depth_mode, sm=p.seg_mode;
  const slug=state.version+"_"+($("#wbSubsetName").value.replace(/[^A-Za-z0-9_-]/g,"_")||"selected");
  const prologue=['# Bash · 在 depthcore-3system-dev 仓库根目录执行','(','set -e','source ../libero-dynamic-opt/env.sh'];
  const cmd=(track,rows,lines)=>blocks.push({track,count:rows.length,cmd:lines.join("\n")});
  const split=(arr,key)=>{const m=new Map();for(const e of arr){let k=key(e);if(!m.has(k))m.set(k,[]);m.get(k).push(e)}return [...m.values()]};
  for(const [i,t] of TRACK_ORDER.entries()){
    const rows=eps.filter(e=>e.track===t);
    if(!rows.length)continue;
    const port=p.curobo_port;
    if(i>=3){cmd(t,rows,["# "+(i===3?"双臂控制和官方判分":"标准模式控制和轨迹回放")+"尚待桥接。请先下载条件清单。"]);continue}
    if(i<2&&(!Number.isInteger(port)||port<0||port>65535||!$("#wbCuroboPort").value)){
      cmd(t,rows,["# 请输入有效的 cuRobo 端口（0 表示关闭）。"]);continue;
    }
    if((i<2&&dm!=="gt")||(i!==1&&sm!=="gt")||(i===2&&!["gt","no_depth"].includes(dm))){
      cmd(t,rows,["# 此入口不支持当前深度与分割组合。请改选 GT 或下载实验计划。"]);continue;
    }
    const lines=prologue.slice();
    if(i===0){
      lines.push('export LIBERO_PRO_REPO="$LIBERO_DYNAMIC_OPT_ROOT/LIBERO-PRO1"','export LIBERO_CONFIG_PATH="$LIBERO_DYNAMIC_OPT_ROOT/.libero_pro1"');
      for(const group of split(rows,e=>e.max_steps)){
        const steps=group[0].max_steps;
        const spec=group.map(e=>({episode_id:e.id,suite:e.suite,task_id:e.task_id,seed:e.seed,perturbation:e.perturbation||e.suite.split("_").pop()}));
        lines.push('"$LIBERO_DYNAMIC_PY" manipulation/libero_pro/run_pro1_unified.py --spec-json <(printf %s '+ "'" +JSON.stringify(spec)+"')"+
         ' --max-steps '+steps+' --curobo-port '+port+' --out outputs/'+slug+'_pro1_'+steps+'_gt.json');
      }
    }else if(i===1){
      const valid=rows.filter(e=>!e.allow_formal_subset);
      if(valid.length<rows.length)lines.push("# 保护正式集，跳过 "+rows.filter(e=>e.allow_formal_subset).map(e=>e.id).join(", ")+"。仅在清单中保留。");
      for(const group of split(valid,e=>[e.speed_mps,e.seed,e.init_state_id,e.max_steps].join("_"))){
        const e=group[0];
        const path=[slug,"dyn",sm,e.speed_mps,e.seed,e.init_state_id,e.max_steps,p.s2_latency_seconds+"s"].join("_");
        lines.push('"$LIBERO_DYNAMIC_PY" manipulation/libero_dynamic/run_dynamic_adapter.py --libero-root "$LIBERO_DYNAMIC_ROOT" --forbid-item-ids-file "$LIBERO_DYNAMIC_ROOT/subsets/balanced-mini/item_ids.json" '+
          group.map(x=>"--item-id "+x.item_id).join(" ")+" --vlm --s2-effort low --s1-mode pipelined --latency-source fixed --s1-latency-seconds 0.02 --s2-latency-seconds "+p.s2_latency_seconds+
          " --speed-mps "+e.speed_mps+" --seed "+e.seed+" --init-state-id "+e.init_state_id+" --max-steps "+e.max_steps+
          " --seg-mode "+sm+" --curobo-port "+port+" --output-dir outputs/"+path);
      }
    }else{
      const ready=rows.filter(e=>!e.asset_check);
      lines.splice(3,1,"# 仅检查重置与感知。结果不计入任务分数。");
      if(ready.length!==rows.length) lines.push("# 跳过待补资产的条件。");
      if(ready.length) lines.push(".envs/maniskill3/bin/python - <<'PY'","import sys",
        'sys.path[:0] = ["benchmarks/depthcore_bench100/adapters","manipulation","manipulation/libero_pro","manipulation/libero_dynamic"]',
        "from maniskill3_bridge import ManiSkill3DepthCoreEnv",
        "for eid,seed,limit in "+JSON.stringify(ready.map(e=>[e.env_id,e.seed,e.max_steps]))+":",
        '    env=ManiSkill3DepthCoreEnv(eid,seed=seed,max_steps=limit,depth_mode="'+dm+'")',
        "    try:",'        print(eid,seed,list(env.perceive()["objects"]))',"    finally:","        env.close()","PY");
    }
    lines.push(")");cmd(t,rows,lines);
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
    $("#wbCommandsHost").innerHTML='<p class="section-desc">在任务库勾选回合后，可下载带参数的子集或复制支持的命令。</p>';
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
    $("#jobsHost").innerHTML = `<div style="color:var(--muted);">暂无在线冒烟任务。在 StackCube 详情页可触发 S1 诊断。</div>`;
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
    if (p.depth) previewHTML += `<div><div style="font-size:12px;font-weight:600;margin-bottom:4px;">米制深度伪彩色图</div><img src="${p.depth}" alt="Depth" /></div>`;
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

    <p class="frameLabel">${getStage(ep)} · ${previewCaption(ep)}</p>
    ${previewHTML}

    <div class="modal-details">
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
          ${state.canWrite && smokeAllowed(ep) ? `<button class="btn-secondary" id="mSmokeBtn">▶ 在线运行 System 1 闭环测试</button>` : ""}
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
  $("#trackSelect").value=state.filterTrack;$("#facetSelect").value=state.facet;
  $$("#diffPills .pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.diff === state.filterDiff));
  $$("#statusPills .pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.status === state.filterStatus));
}

function renderAll() {
  if (!state.manifest) return;
  renderScope();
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
  } else if (["paired","contrast","libero","stack"].includes(name)){
    const include=e=>({paired:e.speed_group,contrast:e.contrast_group,libero:TRACK_ORDER.indexOf(e.track)<2&&!e.allow_formal_subset,stack:e.env_id==="StackCube-v1"})[name];
    state.selected=new Set(eps.filter(include).map(e=>e.id));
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
  $$("[data-ver]").forEach(b=>b.onclick=()=>{if(state.version!==b.dataset.ver)switchVersion(b.dataset.ver)});
  $("#fullDownload").onclick=()=>exportJSON(bundle(activeEpisodes()),"manifest");
  $("#subsetDownload").onclick=()=>selectedEpisodes().length ? exportJSON(bundle(selectedEpisodes(),true),$("#wbSubsetName").value.replace(/[^A-Za-z0-9_-]/g,"_")||"subset") : showToast("请先勾选题目");
  $("#trackSelect").onchange=e=>{state.filterTrack=e.target.value;state.facet="all";syncFilterControls();renderTrackCards();renderExplorer()};
  $("#facetSelect").onchange=e=>{state.facet=e.target.value;state.filterTrack="all";syncFilterControls();renderTrackCards();renderExplorer()};
  $("#wbSegMode").onchange=renderExplorer;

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
    state.facet = "all";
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
        version:state.version, requested_parameters:params(), episode_ids: Array.from(state.selected),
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
    exportJSON({version:state.manifest.version,results:activeResults()},"results");
  });

  $("#resetModeResultsBtn").addEventListener("click", async () => {
    if (!state.canWrite) {
      showToast("请先点击右上角“🔒 管理员解锁”输入口令");
      return;
    }
    if (!confirm(`确定清空 depth_mode="${state.depthMode}" 的本版本记录吗？`)) return;
    const res = await fetch("api/results/reset", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ depth_mode: state.depthMode,version:state.version }),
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
  pollVersion();
 }).catch(err=>{$("#summary").textContent="清单加载失败，请刷新重试。";console.error(err)});
