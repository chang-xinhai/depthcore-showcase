// Interactive Handcrafted SVG Diagrams for DepthCore Conceptual Framework

/**
 * 1. 核心思维框架交互图：支持版本切换 ("current" 最新 V4 vs "legacy" 最初基线 73c4a49)
 *    以及三种视图模式切换 ("full" / "depth" / "latency")
 *    使用 version 前缀隔离 SVG <defs> ID，保证双图同屏展示时滤镜与箭头零冲突。
 */
export function renderArchitectureSVG(viewMode = "full", selectedId = "s1", version = "current") {
  const isCurrent = version === "current";
  const pfx = isCurrent ? "cur_" : "leg_";
  const isDepth = viewMode === "depth";
  const isLatency = viewMode === "latency";

  const dim = (active) => (active ? 1 : 0.34);
  const strokeSel = (id, baseColor) =>
    selectedId === id ? `stroke="${baseColor}" stroke-width="2.8" filter="url(#${pfx}shadowActive)"` : `stroke="#CBD5E1" stroke-width="1.4"`;

  // Edge styles by viewMode
  const depthEdgeOpacity = isDepth ? 1 : isLatency ? 0.25 : 0.92;
  const s2EdgeOpacity = isDepth ? 0.35 : 0.95;
  const ctrlEdgeOpacity = isDepth ? 0.35 : 0.95;
  const depthToS0Opacity = isDepth ? 1 : isLatency ? 0.45 : 0.9;
  const depthToS2Opacity = isDepth ? 1 : isLatency ? 0.25 : 0.78;

  const s1InnerBoxes = isCurrent
    ? `
      <!-- 4 decoupled modules inside S1 (Stage 1 + Stage 2 V4) -->
      <rect x="336" y="276" width="84" height="38" rx="7" fill="#F0FDFA" stroke="#5EEAD4"/>
      <text x="378" y="292" text-anchor="middle" font-size="10" font-weight="700" fill="#0F766E">DepthCore</text>
      <text x="378" y="306" text-anchor="middle" font-size="9" fill="#475569">α-β追踪 / D1</text>

      <rect x="425" y="276" width="84" height="38" rx="7" fill="#F0FDFA" stroke="#5EEAD4"/>
      <text x="467" y="292" text-anchor="middle" font-size="10" font-weight="700" fill="#0F766E">MotionSpace</text>
      <text x="467" y="306" text-anchor="middle" font-size="9" fill="#475569">正交 4 原语</text>

      <rect x="514" y="276" width="84" height="38" rx="7" fill="#F0FDFA" stroke="#5EEAD4"/>
      <text x="556" y="292" text-anchor="middle" font-size="10" font-weight="700" fill="#0F766E">Executor</text>
      <text x="556" y="306" text-anchor="middle" font-size="9" fill="#475569">接触锁/mod2π</text>

      <rect x="603" y="276" width="84" height="38" rx="7" fill="#EFF6FF" stroke="#93C5FD"/>
      <text x="645" y="292" text-anchor="middle" font-size="10" font-weight="700" fill="#1D4ED8">EnvBridge</text>
      <text x="645" y="306" text-anchor="middle" font-size="9" fill="#475569">本体/RPC隔离</text>
    `
    : `
      <!-- 3 mini pills inside S1 (Original 73c4a49 monolithic layout) -->
      <rect x="336" y="276" width="110" height="38" rx="8" fill="#F0FDFA" stroke="#99F6E4"/>
      <text x="391" y="293" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0F766E">α-β 滤波追踪</text>
      <text x="391" y="307" text-anchor="middle" font-size="9.5" fill="#475569">位置/速度/自遮挡</text>

      <rect x="454" y="276" width="112" height="38" rx="8" fill="#F0FDFA" stroke="#99F6E4"/>
      <text x="510" y="293" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0F766E">3D 几何求解</text>
      <text x="510" y="307" text-anchor="middle" font-size="9.5" fill="#475569">局部偏移/障碍盒</text>

      <rect x="574" y="276" width="112" height="38" rx="8" fill="#F0FDFA" stroke="#99F6E4"/>
      <text x="630" y="293" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0F766E">状态机 &amp; 监控</text>
      <text x="630" y="307" text-anchor="middle" font-size="9.5" fill="#475569">P0-P4 / 异常唤醒</text>
    `;

  return `
  <svg viewBox="0 0 980 540" class="arch-svg" role="img" aria-label="DepthCore 3-System Architecture (${version})">
    <defs>
      <filter id="${pfx}shadowSoft" x="-8%" y="-8%" width="116%" height="120%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.06"/>
      </filter>
      <filter id="${pfx}shadowActive" x="-10%" y="-10%" width="120%" height="124%">
        <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#2563EB" flood-opacity="0.16"/>
      </filter>
      <marker id="${pfx}arrowIndigo" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#4F46E5"/>
      </marker>
      <marker id="${pfx}arrowTeal" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#0D9488"/>
      </marker>
      <marker id="${pfx}arrowBlue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563EB"/>
      </marker>
      <marker id="${pfx}arrowAmber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#D97706"/>
      </marker>
      <marker id="${pfx}arrowRose" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#E11D48"/>
      </marker>
      <linearGradient id="${pfx}bgGrid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isCurrent ? "#F7FCFB" : "#F8FAFC"}"/>
        <stop offset="100%" stop-color="#F1F5F9"/>
      </linearGradient>
    </defs>

    <!-- Subtle background frame -->
    <rect x="4" y="4" width="972" height="532" rx="18" fill="url(#${pfx}bgGrid)" stroke="${isCurrent ? "#99F6E4" : "#E2E8F0"}" stroke-width="1"/>

    <!-- Top Mode Banner inside SVG -->
    <text x="26" y="34" font-size="12" font-weight="700" fill="${isCurrent ? "#0F766E" : "#64748B"}" letter-spacing="0.05em">
      ${
        isDepth
          ? `${isCurrent ? "[当前 V4] " : "[最初基线] "}DEPTH FLOW VIEW · 原始深度图仅直进 SYSTEM 1，经 3D 几何翻译后向上供给 S2、向下供给 S0`
          : isLatency
          ? `${isCurrent ? "[当前 V4] " : "[最初基线] "}LATENCY & FREQUENCY VIEW · 秒级 S2 推理与 20 Hz S1/S0 闭环彻底解耦（D1 流水线零冻结）`
          : isCurrent
          ? "CURRENT ARCHITECTURE (Stage 2 V4 · 9573d26) · System 1 已解耦 4 模块 + 正交 4 原语 · 动态 83.3% / 静态 83.0%"
          : "ORIGINAL BASELINE (Pre-Decoupled · 73c4a49) · 原单体 7 技能适配器基线 · 动态 69.4% (75/108)"
      }
    </text>

    <!-- ========== LEFT: SENSORS & METRIC DEPTH ========== -->
    <g class="arch-node" data-node="depth" data-version="${version}" style="cursor:pointer" opacity="${dim(true)}">
      <rect x="26" y="138" width="206" height="236" rx="14" fill="#FFFFFF" ${strokeSel("depth", "#2563EB")} filter="url(#${pfx}shadowSoft)"/>
      <rect x="26" y="138" width="206" height="34" rx="14" fill="#EFF6FF"/>
      <rect x="26" y="158" width="206" height="14" fill="#EFF6FF"/>
      <circle cx="44" cy="155" r="5" fill="#2563EB"/>
      <text x="56" y="159" font-size="12" font-weight="700" fill="#1D4ED8">物理传感 &amp; 度量深度</text>

      <text x="42" y="196" font-size="14" font-weight="700" fill="#0F172A">Metric Depth D(u,v)</text>
      <text x="42" y="214" font-size="11.5" fill="#475569">精度要求: 桌面 ~20 mm</text>

      <rect x="40" y="228" width="178" height="44" rx="8" fill="#F8FAFC" stroke="#DBEAFE"/>
      <text x="50" y="246" font-size="11" font-weight="600" fill="#1E40AF">双目 / 主动结构光 (零 GT)</text>
      <text x="50" y="262" font-size="10.5" fill="#475569">FoundationStereo · NSL v1.5</text>

      <rect x="40" y="280" width="178" height="40" rx="8" fill="#F8FAFC" stroke="#E2E8F0"/>
      <text x="50" y="297" font-size="11" font-weight="600" fill="#334155">双视角相机 + 分割掩码</text>
      <text x="50" y="312" font-size="10.5" fill="#64748B">Agentview + 腕部相机接力</text>

      <rect x="40" y="328" width="178" height="32" rx="8" fill="#EFF6FF"/>
      <text x="129" y="348" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2563EB">
        ${isLatency ? "10 Hz 快追踪 · 20 ms 流水线" : "逐像素深度 + 不确定度 σ_D"}
      </text>
    </g>

    <!-- ========== TOP CENTER: SYSTEM 2 ========== -->
    <g class="arch-node" data-node="s2" data-version="${version}" style="cursor:pointer" opacity="${dim(!isDepth || selectedId === "s2" || true)}">
      <rect x="320" y="54" width="380" height="122" rx="14" fill="#FFFFFF" ${strokeSel("s2", "#4F46E5")} filter="url(#${pfx}shadowSoft)"/>
      <rect x="320" y="54" width="380" height="32" rx="14" fill="#EEF2FF"/>
      <rect x="320" y="72" width="380" height="14" fill="#EEF2FF"/>
      <circle cx="338" cy="70" r="5" fill="#4F46E5"/>
      <text x="350" y="74" font-size="12" font-weight="700" fill="#4338CA">SYSTEM 2 · 语义规划层 (VLM 大模型)</text>
      <rect x="598" y="61" width="90" height="18" rx="9" fill="#4F46E5"/>
      <text x="643" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF">
        ${isLatency ? "1.0–10.0 s 延迟" : isCurrent ? "平均 1.38 次/回合" : "平均 1.41 次/回合"}
      </text>

      <text x="336" y="108" font-size="14" font-weight="700" fill="#0F172A">
        ${isCurrent ? "GPT-6.2-Astra (low) · 正交 4 原语链 IR" : "GPT-6.2-Astra (low) · 符号技能链 IR"}
      </text>
      <text x="336" y="128" font-size="11.5" fill="#475569">输入: 语言指令 + RGB + 夹爪状态 + S1 提炼的 3D 坐标摘要</text>
      <text x="336" y="146" font-size="11.5" fill="#475569">
        ${
          isCurrent
            ? "输出: [grasp(milk_1), transport(milk_1, basket_1)] (4原语, 禁坐标)"
            : "输出: [pick(milk_1), place(milk_1, basket_1)]  (严禁输出坐标)"
        }
      </text>
      <text x="336" y="164" font-size="10.8" font-weight="600" fill="#4F46E5">
        ${
          isLatency
            ? "✓ 延迟不变性：1s → 10s 成功率仅 -2.8 pp，平时完全休眠"
            : isCurrent
            ? "✓ 81/108 (75.0%) 动态 One-Shot · 156/200 (78.0%) 静态 Open-Loop"
            : "✓ 73/108 回合 One-Shot 一次调用完赛，仅物理异常时唤醒"
        }
      </text>
    </g>

    <!-- ========== MIDDLE CENTER: SYSTEM 1 ========== -->
    <g class="arch-node" data-node="s1" data-version="${version}" style="cursor:pointer">
      <rect x="320" y="210" width="380" height="148" rx="14" fill="#FFFFFF" ${strokeSel("s1", "#0D9488")} filter="url(#${pfx}shadowSoft)"/>
      <rect x="320" y="210" width="380" height="32" rx="14" fill="#F0FDFA"/>
      <rect x="320" y="228" width="380" height="14" fill="#F0FDFA"/>
      <circle cx="338" cy="226" r="5" fill="#0D9488"/>
      <text x="350" y="230" font-size="12" font-weight="700" fill="#0F766E">SYSTEM 1 · 中间执行器 (非学习型 · 唯一直吃深度)</text>
      <rect x="614" y="217" width="74" height="18" rx="9" fill="#0D9488"/>
      <text x="651" y="230" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF">20 Hz 闭环</text>

      <text x="336" y="264" font-size="13.2" font-weight="700" fill="#0F172A">
        ${isCurrent ? "DepthCore + MotionSpace + Executor + EnvBridge" : "DynamicDepthTracker + DepthCoreScene + FSM"}
      </text>
      ${s1InnerBoxes}

      <text x="336" y="334" font-size="11" fill="#334155">
        ${
          isDepth
            ? "★ 核心枢纽：把原始深度翻译为 S0 的 3D 目标/障碍盒 + S2 的 3D 摘要"
            : isLatency
            ? isCurrent
              ? "★ D1 流水线零冻结 (20 ms 陈旧度)；3 点联合 IK 关抽屉 272→65 步"
              : "★ D1 流水线 (_pending 队列)：20 ms 观测陈旧度零冻结，RMS 压至 2.02 mm"
            : isCurrent
            ? "动静统一单套代码：动态 90/108 (83.3%) · 静态 PRO 1.0 166/200 (83.0%)"
            : "每步外推 target_pos(t) = p_pred(t) + local_offset，零大模型开销"
        }
      </text>
      <text x="336" y="349" font-size="10.5" font-weight="600" fill="#0D9488">
        ${isCurrent ? "点击查看解耦 4 模块 + V4 五项通用优化与源码 →" : "点击查看原单体 P0–P4 内部迭代机制与基线源码 →"}
      </text>
    </g>

    <!-- ========== BOTTOM CENTER: SYSTEM 0 ========== -->
    <g class="arch-node" data-node="s0" data-version="${version}" style="cursor:pointer">
      <rect x="320" y="392" width="380" height="122" rx="14" fill="#FFFFFF" ${strokeSel("s0", "#D97706")} filter="url(#${pfx}shadowSoft)"/>
      <rect x="320" y="392" width="380" height="32" rx="14" fill="#FFFBEB"/>
      <rect x="320" y="410" width="380" height="14" fill="#FFFBEB"/>
      <circle cx="338" cy="408" r="5" fill="#D97706"/>
      <text x="350" y="412" font-size="12" font-weight="700" fill="#B45309">SYSTEM 0 · 物理优化与执行层 (不直吃深度图)</text>
      <rect x="606" y="399" width="82" height="18" rx="9" fill="#D97706"/>
      <text x="647" y="412" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF">
        ${isLatency ? "20 ms / <0.2 ms" : "物理模型求解"}
      </text>

      <rect x="336" y="434" width="168" height="66" rx="8" fill="#FFFBEB" stroke="#FDE68A"/>
      <text x="348" y="452" font-size="11.2" font-weight="700" fill="#92400E">
        ${isCurrent ? "NVIDIA CuRobo v1 (RPC)" : "NVIDIA CuRobo (GPU)"}
      </text>
      <text x="348" y="468" font-size="10" fill="#475569">
        ${isCurrent ? "curobo-sparse · 32 Cuboid" : "24-seed IK · 4-seed TrajOpt"}
      </text>
      <text x="348" y="483" font-size="10" fill="#475569">
        ${isCurrent ? "ik (含3点联合) + plan knots_w" : "长程无碰路点 knots_w + q_goal"}
      </text>

      <rect x="516" y="434" width="170" height="66" rx="8" fill="#FFFBEB" stroke="#FDE68A"/>
      <text x="528" y="452" font-size="11.2" font-weight="700" fill="#92400E">20 Hz OSC + panda_kernel</text>
      <text x="528" y="468" font-size="10" fill="#475569">kv_ff=3.85 抵消 80 ms 拖尾</text>
      <text x="528" y="483" font-size="10" fill="#475569">
        ${isCurrent ? "经 EnvBridge 桥接 · 软限位" : "LocalIK + NullspaceGuard"}
      </text>
    </g>

    <!-- ========== RIGHT: DEPTHCORE KERNEL & PHYSICAL WORLD ========== -->
    <g class="arch-node" data-node="kernel" data-version="${version}" style="cursor:pointer">
      <rect x="758" y="138" width="196" height="236" rx="14" fill="#FFFFFF" ${strokeSel("kernel", "#334155")} filter="url(#${pfx}shadowSoft)"/>
      <rect x="758" y="138" width="196" height="34" rx="14" fill="#F1F5F9"/>
      <rect x="758" y="158" width="196" height="14" fill="#F1F5F9"/>
      <circle cx="776" cy="155" r="5" fill="#334155"/>
      <text x="788" y="159" font-size="12" font-weight="700" fill="#1E293B">DepthCore 约束内核</text>

      <text x="772" y="194" font-size="11.5" font-weight="700" fill="#0F172A">四大纯深度约束族</text>
      <text x="772" y="213" font-size="10.8" fill="#475569">1. depth_surface (支撑面)</text>
      <text x="772" y="230" font-size="10.8" fill="#475569">2. depth_freespace (无碰走廊)</text>
      <text x="772" y="247" font-size="10.8" fill="#475569">3. depth_cluster_extent (3D 壳)</text>
      <text x="772" y="264" font-size="10.8" fill="#475569">4. uncertainty_gate (三值门控)</text>

      <rect x="772" y="278" width="168" height="24" rx="6" fill="#ECFDF5"/>
      <text x="856" y="294" text-anchor="middle" font-size="10.2" font-weight="700" fill="#047857">
        ${isCurrent ? "Certified · 原语内嵌几何放行" : "Certified · 确定安全放行"}
      </text>

      <rect x="772" y="308" width="168" height="24" rx="6" fill="#FEF2F2"/>
      <text x="856" y="324" text-anchor="middle" font-size="10.2" font-weight="700" fill="#B91C1C">
        ${isCurrent ? "Rejected · 碰撞/悬垂净空拦截" : "Rejected · 物理违约拦截"}
      </text>

      <rect x="772" y="338" width="168" height="24" rx="6" fill="#EFF6FF"/>
      <text x="856" y="354" text-anchor="middle" font-size="10.2" font-weight="700" fill="#1D4ED8">
        ${isCurrent ? "Ambiguous · 主动扫描消融触发" : "Ambiguous · 主动补测/弃权"}
      </text>
    </g>

    <!-- ========== ARROWS & LABELS ========== -->
    <!-- Depth -> S1 (DIRECT DEPTH INPUT - highlighted strongly!) -->
    <g opacity="${depthEdgeOpacity}">
      <path d="M 232 276 L 314 276" fill="none" stroke="#2563EB" stroke-width="${isDepth ? 4 : 2.6}" marker-end="url(#${pfx}arrowBlue)" class="flow-dash"/>
      <rect x="239" y="248" width="70" height="22" rx="6" fill="#2563EB"/>
      <text x="274" y="263" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF">原始深度图</text>
    </g>

    <!-- RGB -> S2 -->
    <g opacity="${s2EdgeOpacity}">
      <path d="M 129 138 L 129 102 L 314 102" fill="none" stroke="#64748B" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#${pfx}arrowIndigo)"/>
      <text x="218" y="94" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569">RGB 图像 + 语言指令</text>
    </g>

    <!-- S2 -> S1 (Skill/Primitive IR downward) -->
    <g opacity="${s2EdgeOpacity}">
      <path d="M 455 176 L 455 204" fill="none" stroke="#4F46E5" stroke-width="2.4" marker-end="url(#${pfx}arrowIndigo)"/>
      <text x="444" y="196" text-anchor="end" font-size="10.5" font-weight="700" fill="#4338CA">
        ${isCurrent ? "正交 4 原语链 IR" : "符号技能链 IR"}
      </text>
    </g>

    <!-- S1 -> S2 (3D summary + Wakeup upward) -->
    <g opacity="${depthToS2Opacity}">
      <path d="M 565 210 L 565 182" fill="none" stroke="${isDepth ? "#2563EB" : "#E11D48"}" stroke-width="${isDepth ? 3.2 : 2}" stroke-dasharray="${isDepth ? "none" : "5 3"}" marker-end="${isDepth ? `url(#${pfx}arrowBlue)` : `url(#${pfx}arrowRose)`}"/>
      <text x="576" y="196" text-anchor="start" font-size="10.5" font-weight="700" fill="${isDepth ? "#1D4ED8" : "#BE123C"}">
        ${isDepth ? "提炼的 3D 坐标摘要 (空间消歧)" : "异常唤醒 + 3D 状态摘要"}
      </text>
    </g>

    <!-- S1 -> S0 (Translated 3D target + vel_ff + Obstacles) -->
    <g opacity="${depthToS0Opacity}">
      <path d="M 455 358 L 455 386" fill="none" stroke="${isDepth ? "#2563EB" : "#0D9488"}" stroke-width="${isDepth ? 3.4 : 2.4}" marker-end="${isDepth ? `url(#${pfx}arrowBlue)` : `url(#${pfx}arrowTeal)`}"/>
      <text x="444" y="377" text-anchor="end" font-size="10.5" font-weight="700" fill="${isDepth ? "#1D4ED8" : "#0F766E"}">
        ${isDepth ? "翻译后的 3D 目标/速度 + 障碍盒" : isCurrent ? "经 EnvBridge: 位姿/速度/障碍盒" : "目标位姿 + 速度前馈 + 障碍盒"}
      </text>
    </g>

    <!-- S0 -> S1 (CuRobo knots_w + q_goal + IK feedback) -->
    <g opacity="${ctrlEdgeOpacity}">
      <path d="M 565 392 L 565 364" fill="none" stroke="#D97706" stroke-width="2.2" stroke-dasharray="4 3" marker-end="url(#${pfx}arrowAmber)"/>
      <text x="576" y="377" text-anchor="start" font-size="10.5" font-weight="700" fill="#B45309">
        ${isCurrent ? "3点联合IK + 无碰路点 knots_w" : "IK 可行性 + 无碰路点 knots_w"}
      </text>
    </g>

    <!-- S1 <-> Kernel -->
    <g opacity="${depthEdgeOpacity}">
      <path d="M 700 284 L 752 284" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#${pfx}arrowTeal)" marker-start="url(#${pfx}arrowTeal)"/>
      <text x="726" y="274" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">
        ${isCurrent ? "内嵌几何认证" : "约束认证"}
      </text>
    </g>

    <!-- S0 -> Physical Robot Action Loop -->
    <g opacity="${ctrlEdgeOpacity}">
      <path d="M 320 468 L 129 468 L 129 380" fill="none" stroke="#D97706" stroke-width="2.2" marker-end="url(#${pfx}arrowAmber)"/>
      <rect x="164" y="454" width="136" height="24" rx="12" fill="#FFFBEB" stroke="#F59E0B"/>
      <text x="232" y="470" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B45309">20 Hz 动作 → 环境更新</text>
    </g>
  </svg>`;
}

/**
 * 2. 跨具身深度容差定律 SVG 可视化
 */
export function renderToleranceLawSVG() {
  return `
  <svg viewBox="0 0 920 220" class="tolerance-svg" role="img" aria-label="Cross-Embodiment Depth Tolerance Law">
    <rect x="0" y="0" width="920" height="220" rx="14" fill="#FFFFFF" stroke="#E2E8F0"/>
    <text x="24" y="30" font-size="12" font-weight="700" fill="#64748B" letter-spacing="0.05em">
      CROSS-EMBODIMENT DEPTH TOLERANCE LAW · 物理安全裕度决定深度精度相变阈值（对数刻度 mm）
    </text>

    <!-- Axis line -->
    <line x1="60" y1="158" x2="870" y2="158" stroke="#CBD5E1" stroke-width="2"/>
    <!-- Ticks: 5, 20, 50, 100, 200, 500, 1000 mm (log scale) -->
    ${[
      { x: 60, label: "5 mm" },
      { x: 205, label: "20 mm" },
      { x: 345, label: "50 mm" },
      { x: 455, label: "100 mm" },
      { x: 565, label: "200 mm" },
      { x: 710, label: "500 mm" },
      { x: 830, label: "725+ mm" },
    ]
      .map(
        (t) => `
      <line x1="${t.x}" y1="152" x2="${t.x}" y2="164" stroke="#94A3B8" stroke-width="1.5"/>
      <text x="${t.x}" y="182" text-anchor="middle" font-size="11" fill="#64748B">${t.label}</text>
    `
      )
      .join("")}

    <!-- Active-SL Operating Band (8-37 mm) -->
    <rect x="108" y="48" width="190" height="104" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8" stroke-dasharray="4 3"/>
    <text x="203" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1D4ED8">物理打光双目工作区</text>
    <text x="203" y="84" text-anchor="middle" font-size="10.5" fill="#2563EB">Active-SL FS (16.5 mm) / NSL (28.8 mm)</text>
    <text x="203" y="100" text-anchor="middle" font-size="10" font-weight="600" fill="#047857">✓ 全领域通用，压穿操作容差红线</text>

    <!-- Domain Threshold Markers -->
    <!-- Manipulation ~20mm -->
    <circle cx="205" cy="130" r="7" fill="#0D9488"/>
    <text x="205" y="148" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0F766E">桌面/双臂操作 (~20 mm)</text>

    <!-- Spatial Reasoning ~30-50mm -->
    <rect x="295" y="114" width="90" height="24" rx="12" fill="#EEF2FF" stroke="#4F46E5"/>
    <text x="340" y="130" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4338CA">空间推理 30–50 mm</text>

    <!-- Navigation & EQA ~200-500mm -->
    <rect x="550" y="114" width="170" height="24" rx="12" fill="#FFFBEB" stroke="#D97706"/>
    <text x="635" y="130" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B45309">室内导航 / 主动问答 200–500 mm</text>

    <!-- Mono DA2 Collapse Zone -->
    <circle cx="830" cy="130" r="8" fill="#DC2626"/>
    <rect x="738" y="60" width="166" height="44" rx="8" fill="#FEF2F2" stroke="#FCA5A5"/>
    <text x="821" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">未校准单目 DA2 (~725 mm)</text>
    <text x="821" y="94" text-anchor="middle" font-size="10" fill="#991B1B">操作归零 · 导航 -20 pp · EQA -13 pp</text>
    <line x1="830" y1="104" x2="830" y2="122" stroke="#DC2626" stroke-width="1.6"/>
  </svg>`;
}
