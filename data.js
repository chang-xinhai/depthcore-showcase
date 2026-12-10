// DepthCore Showcase — Single Source of Truth
// 修改本文件即可实时同步网页中的框架文案、实验数据与演进日志。

export const SITE_DATA = {
  meta: {
    title: "DepthCore",
    subtitle: "度量深度驱动的统一三系统具身动作规划框架",
    badge: "System 2 ↔ System 1 ↔ System 0 · Live Research Dashboard",
    updatedAt: "2026-12-10 (v1.8)",
    repoRoot: "/data1/xinhai/projects/libero-dynamic-opt/",
    devCopyRoot: "/data1/xinhai/projects/depthcore-3system-dev/",
    githubBranchUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/tree/feat/system0-curobo-v2fast-mpc",
    commits: {
      dynamic: "opt/libero-dynamic-v2 (73c4a49)",
      decoupled: "feat/system1-decoupled (419ea11 → 9573d26)",
      v2fast: "feat/system0-curobo-v2fast (5aba908)",
      v2fastMpc: "feat/system0-curobo-v2fast-mpc (2c73483)",
      pro1: "opt/pro1 (526677c)",
      kernel: "opt/kernel (1dc8578)",
    },
  },

  // 范式定位与核心三问（结合现有代码与后续演进目标）
  paradigmQA: {
    paradigmBanner: {
      current: "当前基线范式：System 2 (VLM 符号规划) ↔ System 1 (原生 10 Hz 深度流 + D1 流水线 + 20 Hz 几何/状态机) ↔ System 0 (CuRobo 数值优化 + 20 Hz 速度前馈 OSC)",
      evolution: "演进方向：保留“深度原生流 + 随动 3D 坐标系 + S2/S0 物理骨架”，将 System 1 升级为可学习、无 Benchmark 专属接口的保尺度 3D 通用策略（泛化至抽屉窄腔体、下围棋实时人机交互等开放场景）",
    },
    questions: [
      {
        id: "q1",
        num: "Q1",
        short: "范式优势 (vs VLM / VLA / WAM)",
        title: "问题一：我们这套 3-System 范式的核心优势是什么？（结构定性对比纯 VLM、VLA、WAM）",
        tldr: "从架构本质上看，我们的 3-System 范式融合了 VLM 的认知能力上限与 VLA 的高频执行效率，同时显著降低训练与推理成本，从结构上解决 VLA 泛化能力差的痛点，并天然具备 Zero-Shot 能力。",
        comparisonTable: [
          {
            paradigm: "纯 VLM（直接出位姿 / 工具调用）",
            mechanism: "大模型直接预测末端位姿、固定 TAMP 或高频离散工具调用",
            generalization: "语义理解与 Zero-Shot 推理上限高，但缺乏高频物理闭环，动态跟踪脆弱",
            efficiency: "秒级推理与底层控制强耦合，推理期间环境变化导致输出瞬间过期",
            cost: "免机器人微调，但在线高频/高推理档位调用 Token 与时延成本极高",
            highlight: false,
          },
          {
            paradigm: "VLA（端到端视觉-语言-动作）",
            mechanism: "单一端到端网络直接从图像与指令映射低频动作块（Action Chunk）",
            generalization: "强依赖同分布遥操数据微调；换布局、换视角、换速度或跨任务时泛化差，难以真正 Zero-Shot",
            efficiency: "局部推理频率较高、动作连贯，但动作块内开环盲执行，面对突发动态易滞后",
            cost: "需采集海量机器人演示数据并做大规模端到端训练/微调，数据与训练成本高昂",
            highlight: false,
          },
          {
            paradigm: "WAM（世界动作模型）",
            mechanism: "先用视频/潜空间世界模型预测未来演化，再由策略解码动作",
            generalization: "试图从视频隐式学习物理规律，但像素/潜空间预测缺少显式 3D 度量约束，易现物理幻觉",
            efficiency: "世界模型前向生成与规划计算偏重，高频实时交互响应压力大",
            cost: "需海量视频与动作联合预训练，训练与在线推理显存/算力成本双高",
            highlight: false,
          },
          {
            paradigm: "DepthCore 3-System（Ours）",
            mechanism: "S2（VLM 语义脑）↔ S1（度量深度原生高频闭环）↔ S0（物理模型优化与伺服）分层解耦",
            generalization: "继承 VLM 认知上限，靠显式 3D 度量几何解耦空间与运动变化——破解 VLA 泛化差难题，支持 Zero-Shot",
            efficiency: "兼具 VLA 级高频闭环执行效率（S1/S0 持续 20 Hz 伺服），且 S2 延迟与底层执行彻底解耦",
            cost: "双端降本：零端到端遥操微调（降训练成本）+ S2 平时休眠按需低档唤醒（降在线推理成本）",
            highlight: true,
          },
        ],
        qualitativePillars: [
          {
            label: "01 · 兼得 VLM 上限与 VLA 效率",
            text: "大脑（System 2）只负责长程语义理解、消歧与任务分解，小脑（System 1 + System 0）负责高频连续跟踪与伺服——既保留大模型的开放认知上限，又具备高频闭环控制的实时效率。",
          },
          {
            label: "02 · 训练与在线推理双端降本",
            text: "不需要为每个任务/速度采集海量演示微调端到端权重（大幅降低数据与训练成本）；在线运行时 S2 仅在开局和物理异常时低频唤醒且无需最高思考档位（大幅降低推理算力与 Token 成本）。",
          },
          {
            label: "03 · 从结构根源解决 VLA 泛化差",
            text: "VLA 泛化受限的根源在于把外观纹理、绝对坐标和运动控制揉进同一个黑盒；我们把语义、3D 度量几何、动力学控制显式拆层，天然抗布局互换、背景变化与目标动态位移。",
          },
          {
            label: "04 · 原生具备 Zero-Shot 能力",
            text: "依靠预训练 VLM 的开放常识 + 度量深度的物理不变性 + 精确运动学/动力学模型，面对新布局、新物体组合与新运动速度无需重新微调即可 Zero-Shot 执行（具体定量验证见下方实验板块）。",
          },
        ],
      },
      {
        id: "q2",
        num: "Q2",
        short: "Depth 的作用与不可替代性",
        title: "问题二：我们范式引入的 Depth 到底起什么作用？（为什么不可或缺）",
        tldr: "深度不是给 VLM 用的低频“工具调用（Tool Call）”，而是硬连线进入 System 1 的原生高频 3D 传感流（Native Sensor Stream）。它只直接进入 S1，却为全栈三层提供了无真值作弊前提下唯一的 3D 物理基准。",
        layers: [
          {
            layer: "System 1（唯一直吃深度图 · 离开即瘫痪）",
            color: "teal",
            items: [
              "通过 active_libero_env._compute_view_depth() 统一接入 6 种深度源（GT / FoundationStereo / Active-SL NSL / DAV2 / 无深度），返回同构的 depth_m + sigma_z_m + K + ext；",
              "闭环每 2 个操作步（10 Hz）自动采集局部深度，并在手臂下降遮挡第三视角时自动切腕部相机深度（在线标定 XY 偏差零跳变）；",
              "支撑抓点/放点/抽屉把手平面拟合、3D 速度估计、倾倒/丢失异常哨兵与放置后零泄漏验收。",
            ],
          },
          {
            layer: "System 0（接口不吃深度图 · 但数据强依赖深度）",
            color: "amber",
            items: [
              "CuRobo 与 OSC 本身只接收纯数学量（目标位姿、速度向量、3D Cuboid 障碍盒）；",
              "在不偷看仿真真值的视觉设定下，桌面高度 detected_table_z、速度+不确定度膨胀后的动态障碍盒、以及 OSC 跟踪的 3D 坐标与速度全部由 S1 从深度点云翻译供给；",
              "一旦关闭深度，S0 照常运行但“盲飞”，精准执行错误高度/位置导致抓空撞桌。",
            ],
          },
          {
            layer: "System 2（RGB 为主 · 空间消歧关键依赖）",
            color: "indigo",
            items: [
              "S2 没有工具调用权限，而是在唤醒时收到 S1 提炼的 3D 状态摘要（pos / z / size / vel / cavity_xy / front_normal / 已放置记忆）；",
              "简单单物体任务靠 RGB 即可，但在多同名物体消歧（如“不在 A 与 B 中间的黑碗”、前后高低判断、细长瓶是否倾斜入抽屉）中，精确 3D 坐标是防止 VLM 看错空间关系的关键。",
            ],
          },
        ],
        evidence: [
          { label: "动态 0.06 m/s 关闭深度", val: "72.2% → 41.7% (-30.6 pp)", note: "牛奶入篮直接 9/9 → 0/9" },
          { label: "静态 Swap 关闭深度", val: "75.0% → 0.0% (-75.0 pp)", note: "20 个跨物体任务全军覆没" },
          { label: "单目 DAV2 (MAE 4.82 cm)", val: "静态 Swap 掉至 40.0% (-35 pp)", note: "超出桌面操作 ~20 mm 夹爪容差红线" },
          { label: "双目 FoundationStereo", val: "动态 72.2% · 静态 75.0%", note: "零 GT 深度 100% 追平仿真真值深度" },
        ],
      },
      {
        id: "q3",
        num: "Q3",
        short: "期望达到的演进结果",
        title: "问题三：结合现有代码短板，我们下一步期望达到什么结果？",
        tldr: "保住 3-System 的延迟解耦、物理护栏与深度不可或缺性，同时彻底解决当前 System 1“封闭 7 技能 + 3,530 行规则补丁”和 System 0“稀疏非全身避碰”两大短板，实现跨任务、强交互的通用泛化。",
        targets: [
          {
            tag: "目标 01 · 去过拟合可学习 S1",
            title: "固定度量 3D 底座 + 可学习通用 3D-S1（无 Benchmark 专属接口）",
            baseline: "现状：7 个写死技能动词 + 3,530 行启发式补丁，新动作直接报 unhandled skill。",
            goal: "S2→S1 统一为 (开放语言子目标, 目标 3D 锚点)；固定底层度量深度反投影、D1 流水线与保尺度相对坐标系，只将局部交互策略与 Wakeup 门控替换为可学习的 3D Flow/Diffusion Policy。",
            metric: "零规则补丁跨任务复用，攻克规则版仅 2/27 的底层抽屉 libero_10_task03。",
          },
          {
            tag: "目标 02 · 静态训练零样本迁移动态",
            title: "用度量 3D 随动坐标系打通“静态数据训 → 动态高速零样本测”",
            baseline: "现状：VLA/WAM 必须收集动态演示微调；规则版在 0.09 m/s 下掉至 58.3%。",
            goal: "可学习 3D-S1 在目标随动坐标系（只平移、不缩放保真实毫米尺度）预测相对 SE(3) 轨迹，推理时叠加深度速度追踪与前馈，实现仅靠静态演示训练即可零样本泛化至 0.03–0.09 m/s 动态场景。",
            metric: "验证“学习型 S1 上深度消融依然断崖下跌”，坐实度量深度跨范式不可替代。",
          },
          {
            tag: "目标 03 · 开放场景极限实时交互（下围棋）",
            title: "不改接口泛化到“下围棋 + 人机快速实时交互”等精密灵巧任务",
            baseline: "现状：乱堆棋子无独立掩码、密集落子 ±2 mm 精度、动态人手实时避障均为规则盲区。",
            goal: "全局深度 RANSAC 拟合棋盘面 (<0.5 mm) + 追踪棋盒堆高与动态人手障碍；腕部近景 RGB-D 驱动可学习 S1 完成乱堆单子拈取与密集柔顺落子；S2 异步抢跑预取实现 <1 s 快棋交互。",
            metric: "同一套不改接口的 S2↔S1↔S0 架构，同时跑通桌面操作与实时围棋对弈。",
          },
          {
            tag: "目标 04 · 零 GT 真机闭环 & S0 升级",
            title: "补齐 System 0 全身避碰与动态实时分割，消除最后一块仿真 GT 依赖",
            baseline: "现状：深度已可由 FoundationStereo 替代，但动态主实验仍用 GT 分割，且 S0 缺附着载荷与 MPC。",
            goal: "System 0 接入 Attached Object 手持碰撞体 + 凹腔体体素/多板建模 + 高频 CuRobo MPC；感知端打通 SAM3 在线分割追踪与度量深度对齐，形成完整真机零 GT 闭环。",
            metric: "在无任何仿真器真值输入下，端到端复现并在复杂腔体/高速场景显著超越当前基线。",
          },
        ],
      },
    ],
  },

  thesis: {
    headline: "限制可验证具身策略上限的瓶颈，不是上层形式语言，而是底层校准度量深度 D(u,v) 与三值不确定度 σ_D(u,v)",
    summary:
      "DepthCore 以零形式化证明器（Zero-Lean）、纯度量深度驱动的三维约束内核为底座，向上解耦 VLM 语义规划（System 2），中层通过 20 Hz 深度追踪与规则状态机（System 1）吸收秒级延迟，向下以 CuRobo 与速度前馈 OSC（System 0）实现安全无碰执行，一套框架贯通静态/动态操作、3D 导航、空间推理与主动具身问答。",
    pillars: [
      {
        label: "核心命题 01",
        title: "深度相变 > 上层语言",
        metric: "10,930×",
        unit: "比 Lean 4 核验提速",
        detail:
          "固定度量深度时，Lean 4 (87.5%) = JSON-Spec (87.5%) ≤ Python Solver (87.5–93.8%)；但固定策略、关掉深度或退化为未校准单目深度，LIBERO-PRO 直接归零 (0/40)。",
      },
      {
        label: "核心命题 02",
        title: "频率与延迟解耦",
        metric: "-2.8 pp",
        unit: "S2 延迟放大 10× 后的波动",
        detail:
          "System 2 只输出“以物体为锚点的符号技能链”，不绑定坐标。S2 延迟从 1.0 s 增至 10.0 s 时，动态任务成功率仅从 72.2% 微调至 69.4%，平均每回合仅调用 1.41 次 S2。",
      },
      {
        label: "核心命题 03",
        title: "深度直进 S1，辐射全栈",
        metric: "100%",
        unit: "零答案泄漏 + 物理可审计",
        detail:
          "唯一直接消费深度图的是 System 1；它把原始深度翻译成 S0 所需的 3D 目标位姿/速度/障碍盒，以及 S2 用于空间消歧的 3D 场景摘要，108 回合诊断通过率 95.4%。",
      },
      {
        label: "核心命题 04",
        title: "零真值主动双目追平 GT",
        metric: "75% = 75%",
        unit: "FoundationStereo 追平 GT",
        detail:
          "在动态 36 回合 (72.2%) 与静态 Swap 20 任务 (75%) 中，双目立体深度 FoundationStereo 均完全追平仿真真值深度；OpenEQA 主动打光 NSL v1.5 甚至反超 GT +2.44 pp。",
      },
    ],
  },

  // 思维框架全景交互节点（点击即可在右侧查看模型属性、输入输出、优势与短板）
  architectureNodes: {
    depth: {
      id: "depth",
      tag: "物理传感底座",
      color: "blue",
      name: "度量深度与三值不确定度",
      en: "Metric Depth D(u,v) + Active-SL Stereo",
      modelType: "物理成像 / 立体匹配（GT / FoundationStereo / Active-SL NSL v1.5）",
      freq: "10 Hz 局部快速采集 / 按需全帧",
      inputs: [
        "双视角 RGB（agentview 固定视角 + eye_in_hand 腕部视角）",
        "D435 红外散斑结构光投影 + 6 cm 双目基线（零 GT 双目模式）",
        "相机内外参与物体分割掩码（当前主实验为 GT 分割，支持 GroundingDINO + SAM）",
      ],
      outputs: [
        "逐像素度量深度图 D(u,v)（单位：米，误差压至 8–37 mm）",
        "逐像素不确定度 σ_D(u,v) → 驱动 Certified / Rejected / Ambiguous 三值认证",
        "仅直接送入 System 1 进行 3D 反投影与点云解析",
      ],
      roleSummary:
        "深度不是可选特征，而是无真值作弊前提下让整个 3-System 成立的唯一 3D 物理地基。直接消费者只有 System 1，但 S0 的避障世界和 S2 的空间消歧全部依赖它产出的 3D 几何。",
      codeRef: "manipulation/libero_pro/active_libero_env.py · stereo_depth.py · structured_light.py",
      pros: [
        "FoundationStereo 在动态 (72.2%) 与静态 Swap (75.0%) 上均无损追平仿真 GT 深度",
        "主动结构光（D435 + NSL v1.5）在光滑无纹理墙面将误差从 286.9 mm 压至 5.0 mm (57×)",
      ],
      gaps: [
        "动态主实验仍依赖 GT 分割掩码，真机端到端落地需补强动态遮挡下的实时实例分割跟踪（SAM3 + 深度对齐）",
      ],
    },
    s2: {
      id: "s2",
      tag: "System 2 · 秒级语义脑",
      color: "indigo",
      name: "System 2：高层语义规划与事件重规划",
      en: "VLMSystem2Planner + System2ReplanOrchestrator",
      modelType: "学习型多模态大模型（GPT-6.2-Astra low / 可切 RuleSystem2Planner 对照）",
      freq: "事件驱动（V4 动态平均 1.38 次/回合、静态 1.40 次/回合，平时休眠）",
      inputs: [
        "自然语言任务指令（如 'pick up the milk and place it in the basket'）",
        "双视角 RGB 图像 + 本体夹爪状态（holding / finger_width）",
        "System 1 提炼的 3D 场景摘要（pos / size / z / vel / cavity / front_normal）与已放置记忆",
      ],
      outputs: [
        "Object-Centric Primitive IR 符号原语链 JSON（禁止输出绝对 [x, y, z] 坐标）",
        "阶段一解耦后收敛为 4 类正交物理原语：grasp / transport / articulate / push_planar（相机相对方向，兼容旧 7 技能名）",
      ],
      roleSummary:
        "只负责“对哪个物体做什么”。因输出绑定物体 ID 与正交原语而非瞬时坐标，且关闭盲目定时重规划，最新 V4 中 81/108 (75.0%) 动态回合与 156/200 (78.0%) 静态回合只需开局调用 1 次即可一次跑通。",
      codeRef: "manipulation/libero_dynamic/system2_replan.py · manipulation/system1/motion_space.py",
      pros: [
        "10× 推理延迟不变性（1 s → 10 s 仅降 -2.8 pp），彻底摆脱 VLM 推理慢的瓶颈",
        "仅用 low 推理档位即可支撑动态 83.3% (90/108) + 静态 83.0% (166/200)，平均仅 1.38–1.40 次调用/回合",
      ],
      gaps: [
        "开局同步推理期间机械臂原地等待，1 s 延迟会让 0.06 m/s 目标漂移 6 cm（需 S1 立刻重锁速度）",
      ],
    },
    s1: {
      id: "s1",
      tag: "System 1 · 20 Hz 中间执行器",
      color: "teal",
      name: "System 1：解耦式不变 3D 深度核 + 正交 4 原语执行器",
      en: "EnvBridge + DepthCore (depth_core.py) + MotionSpace (motion_space.py) + Executor (executor.py)",
      modelType: "非学习型（常速度 α-β 滤波器 + 3D 解析几何 + 正交 4 原语 FSM + 本体/物理监控）",
      freq: "10 Hz 局部快追踪 + 20 Hz 预测迭代输出（D1 流水线零冻结）",
      inputs: [
        "上行：System 2 下发的正交 4 原语指令 MotionPrimitive（grasp / transport / articulate / push_planar）",
        "传感：原始度量深度 + 分割掩码 + 腕部相机接力 + 精确时间戳 sim_time（经 EnvBridge 统一抽象）",
        "反馈：System 0 返回的 CuRobo 路点 knots_w / q_goal 与夹爪宽度/关节角本体状态",
      ],
      outputs: [
        "发给 S0：笛卡尔目标位姿 (target_pos, R_des)、速度前馈 vel_ff、速度膨胀 3D 障碍盒 obs_b",
        "发给环境：经由 EnvBridge + panda_kernel 算出的 20 Hz 7 维 OSC_POSE 动作",
        "回传 S2：SkillExecResult（ok / empty_grasp / slip_dropped / depth_anomaly / progress_stall）",
      ],
      roleSummary:
        "全栈唯一的原始深度直接消费者。已完成两阶段重构：阶段一拆出与环境无关的 depth_core / motion_space / executor / env_bridge；阶段二加入 3 点联合 IK、接触分支锁、离中心 mod-2π 偏航与垂向净空，零过拟合攻克窄腔体抽屉瓶颈。",
      codeRef: "manipulation/system1/{env_bridge,depth_core,motion_space,executor}.py · libero_pro/depthcore_api.py",
      pros: [
        "阶段一解耦（419ea11）：LIBERO-Dynamic 108 达 77/108 (71.3%, +1.9 pp)，0.09 m/s 提升 +8.4 pp，Spatial 19/27 → 23/27",
        "阶段二通用物理优化（9573d26）：LIBERO-Dynamic 108 全量达 90/108 (83.3%, +13.9 pp)，L10 从 2/27 跃升至 13/27 (6.5×)，其余 81 题 77/81 (95.1%) 零退化",
      ],
      gaps: [
        "当前仍为解析几何 + 状态机，下一步将在保留不变深度底座的前提下，将局部交互策略替换为可学习 3D Flow/Diffusion Policy",
      ],
    },
    s0: {
      id: "s0",
      tag: "System 0 · 物理运动学与控制",
      color: "amber",
      name: "System 0：CuRobo v1 (RPC) + 20 Hz OSC 伺服",
      en: "CuRoboSparseService (cuRobo v1 GPU TrajOpt/IK) + Calibrated OSC_POSE + panda_kernel",
      modelType: "非学习型（Franka URDF 物理模型 + cuRobo v1 GPU 数值优化 + 操作空间阻抗动力学控制）",
      freq: "CuRobo v1 经 EnvBridge TCP RPC 按需调用（~20–60 ms/次）；OSC 20 Hz（<0.2 ms/步）",
      inputs: [
        "本身不直接吃深度图！经由 EnvBridge 接收 S1 翻译好的纯数学/几何量：",
        "CuRobo v1 侧：q_cur、goal_pose（含 V4 关节推进的 3 点联合 IK 探测）、≤32 个轴对齐 Cuboid 障碍盒（8 mm 量化缓存）",
        "OSC 侧：target_pos、R_des（含离中心 mod-2π 保号）、vel_ff、当前 qpos/eef_pos（配 LocalIK 与 NullspaceGuard）",
      ],
      outputs: [
        "CuRobo v1 返回：无碰路点 knots_w（≤8 个）与引导关节角 q_goal",
        "OSC 输出：7 维平滑控制动作（含速度前馈 kv_ff=3.85 抵消 80 ms 控制器物理拖尾）",
      ],
      roleSummary:
        "采用“cuRobo v1 长程无碰引导 + 标定速度前馈 OSC 末段拦截”的混合分工：V4 结合 3 点联合 IK 与接触锁已将底层抽屉提至动态 13/27、静态 5/5；下一步升级至 cuRobo v2（原生深度 ESDF Mapper + Attached Object + 多路点规划/MPC）。",
      codeRef: "manipulation/libero_dynamic/curobo_sparse_server.py · manipulation/system1/env_bridge.py · panda_kernel.py",
      pros: [
        "TCP RPC 解耦让 System 0 可零侵入升级至 cuRobo v2（RTX PRO 6000 Blackwell + CUDA 12.8 原生适配）",
        "标定 OSC (kv_ff=3.85, kp=15.0) + 离中心 mod-2π 保号 + 接触段分支锁，兼顾动静双 83%+",
      ],
      gaps: [
        "当前仍为 cuRobo v1 + 32 轴对齐 Cuboid（无 Attached Object 手持载荷建模、无真实 3D ESDF 凹腔体）",
        "长尾凹腔体/铰链门（如静态微波炉 t9 0/5、笔筒 t5 2/5）亟需 cuRobo v2 的深度 ESDF + 手持载荷避碰 + 连续轨迹跟踪",
      ],
    },
    kernel: {
      id: "kernel",
      tag: "跨领域复用内核",
      color: "slate",
      name: "DepthCore 四大纯深度物理约束族",
      en: "Zero-Lean 3D Constraint & Three-Valued Uncertainty Kernel",
      modelType: "跨操作 / 导航 / 空间推理 / 主动问答 100% 复用的几何认证层",
      freq: "0.014–0.017 ms / cert（比 Lean 4 快 >10,000×）",
      inputs: [
        "度量深度点云 D(u,v) + 误差棒 σ_D(u,v) + 候选几何动作/目标",
      ],
      outputs: [
        "Certified（放行执行）/ Rejected（精确违约拦截）/ Ambiguous（主动靠近补测或静默弃权）",
      ],
      roleSummary:
        "四大约束族内嵌于 depthcore_api.py 与 depth_core.py：1) depth_surface 支撑接触面；2) depth_freespace 扫掠走廊与悬垂净空；3) depth_cluster_extent 3D 包围壳；4) depth_uncertainty_gate 不确定度膨胀与三值门控（注：动态/静态主执行器走原语内嵌几何认证 + 放置深度验收，Ambiguous 主动重扫分支主要在主动扫描消融中触发）。",
      codeRef: "docs/DEPTHCORE_SUMMARY.md · manipulation/libero_pro/depthcore_api.py",
      pros: [
        "一套内核统一 4 大领域 × 7 大基准，彻底消除形式化证明器的时间与工程维护成本",
        "三值静默弃权（Clean Abstain）消除 VLM 数值锚定污染（EmbSpatial +6.10 pp，省 41.3% 调用）",
      ],
      gaps: [
        "<5 mm 精密盲插与柔性物体（叠衣/系绳）超出刚体深度几何边界，需与触觉/柔顺力控协同",
      ],
    },
  },

  // 最初基线 (Pre-Decoupled 73c4a49) 节点说明：完整保留供双图对照查看
  architectureNodesLegacy: {
    s2: {
      id: "s2",
      tag: "最初基线 (73c4a49) · System 2",
      color: "indigo",
      name: "System 2：高层语义规划（原 7 技能白名单）",
      en: "VLMSystem2Planner + System2ReplanOrchestrator (73c4a49)",
      modelType: "学习型多模态大模型（GPT-6.2-Astra low）",
      freq: "事件驱动（平均 1.41 次/回合，平时休眠）",
      inputs: [
        "自然语言任务指令 + 双视角 RGB + 夹爪本体状态",
        "System 1 提炼的 3D 场景摘要与已放置记忆",
      ],
      outputs: [
        "Object-Centric Skill IR 符号技能链 JSON（禁止输出绝对坐标）",
        "封闭 7 类技能白名单：pick / place / open_drawer / close_drawer / turn_on_stove / push / close_door",
      ],
      roleSummary:
        "最初基线版本：73/108 个动态回合只需开局调用 1 次即可一次跑通，总成功率 75/108 (69.4%)；但技能接口与 LIBERO 7 动作紧耦合。",
      codeRef: "baseline/pre-decoupled (73c4a49) · manipulation/libero_dynamic/system2_replan.py",
      pros: [
        "10× 延迟不变性（1 s → 10 s 仅 -2.8 pp），验证了三系统分层架构核心价值",
      ],
      gaps: [
        "技能集固定为 7 个任务特化动词，无法直接映射到正交物理原语空间",
      ],
    },
    s1: {
      id: "s1",
      tag: "最初基线 (73c4a49) · System 1",
      color: "teal",
      name: "System 1：原单体动态深度适配器与状态机",
      en: "DynamicDepthTracker + DepthCoreScene + DynamicSkillExecutor (单体 3,530+ 行)",
      modelType: "非学习型（α-β 滤波器 + 3D 解析几何 + 7 技能单体 FSM）",
      freq: "10 Hz 局部快追踪 + 20 Hz 预测迭代输出（D1 流水线）",
      inputs: [
        "上行：System 2 下发的 7 类技能对象 DynamicSkill",
        "传感：直接读取环境对象 env 提供的原始度量深度、分割掩码与本体状态",
        "反馈：System 0 返回的 CuRobo knots_w / q_goal",
      ],
      outputs: [
        "发给 S0：目标位姿、速度前馈 vel_ff、速度膨胀 3D 障碍盒",
        "回传 S2：SkillExecResult（ok / empty_grasp / slip_dropped / progress_stall）",
      ],
      roleSummary:
        "最初未解耦版本：追踪、几何求解、状态机与 LIBERO 环境调用全部耦合在 3,530+ 行的 dynamic_depth_adapter.py 单文件中（动态 75/108 = 69.4%，L10 抽屉仅 2/27）。",
      codeRef: "baseline/pre-decoupled (73c4a49) · manipulation/libero_dynamic/dynamic_depth_adapter.py",
      pros: [
        "D1 流水线消除感知冻结，Object/Goal 均已 27/27 (100%)",
      ],
      gaps: [
        "3,530+ 行单体强耦合 LIBERO API；存在单点 IK 卡死、接触 180° 翻转、离中心 mod-π 翻转与顶棚悬垂刮碰 5 项缺陷",
      ],
    },
    s0: {
      id: "s0",
      tag: "最初基线 (73c4a49) · System 0",
      color: "amber",
      name: "System 0：CuRobo v1 规划器 + 20 Hz OSC 伺服",
      en: "CuRoboSparseService + Calibrated OSC_POSE + panda_kernel (73c4a49)",
      modelType: "非学习型（Franka URDF + cuRobo v1 GPU 优化 + OSC 动力学控制）",
      freq: "CuRobo 按需调用（~20–60 ms）；OSC 20 Hz",
      inputs: [
        "不直接吃深度图；接收 S1 翻译的 target_pos、R_des、vel_ff 与 ≤32 个轴对齐 Cuboid",
      ],
      outputs: [
        "无碰路点 knots_w、引导关节角 q_goal 与 7 维 20 Hz OSC 动作",
      ],
      roleSummary:
        "最初基线版本：开阔桌面表现优异，但关抽屉仅做终点单点 IK 且无接触段腕部分支锁，导致底层抽屉 L10 仅 2/27 (7.4%)。",
      codeRef: "baseline/pre-decoupled (73c4a49) · manipulation/libero_dynamic/curobo_sparse_server.py",
      pros: [
        "8 mm 障碍量化缓存 + kv_ff=3.85 速度前馈完美适配动态跟速抓取",
      ],
      gaps: [
        "仅用 32 轴对齐 Cuboid、无 Attached Object 手持载荷避碰、稀疏 knot 切回 OSC 跟踪",
      ],
    },
  },

  // 真实案例逐阶段推演：libero_object_task07__l1__traj00
  walkthrough: {
    episodeId: "libero_object_task07__l1__traj00",
    language: "pick up the milk and place it in the basket",
    speed: "0.06 m/s (L1 直线载台)",
    totalSteps: 154,
    totalSimSec: 8.82,
    controlSec: 7.70,
    appliedLatencySec: 1.12,
    s2Calls: 1,
    curoboPlans: 2,
    s1FastCalls: 34,
    latencyBreakdown: [
      { layer: "System 2 (VLM 推理)", count: "1 次 (开局)", wall: "4.08 s", applied: 1.00, pct: 89.3, color: "#4F46E5", note: "同步冻结手臂，牛奶移动 6 cm" },
      { layer: "System 1 (重锁感知)", count: "4 次重锁 + 32 次流水线", wall: "12–280 ms", applied: 0.08, pct: 7.1, color: "#0D9488", note: "闭环 0 s 冻结，仅带 20 ms 观测陈旧度" },
      { layer: "System 0 (CuRobo 规划)", count: "2 次转场", wall: "~58 ms/次", applied: 0.04, pct: 3.6, color: "#D97706", note: "长距离避碰转场计算" },
    ],
    steps: [
      {
        id: "s2_init",
        phase: "System 2 · 开局规划",
        layer: "s2",
        simRange: "4.50 s → 5.50 s",
        stepsUsed: "0 控制步 (+1.00 s 推理等待)",
        title: "看图 + 3D 摘要，一次性输出完整符号技能链",
        detail:
          "VLM（Astra low）读取指令、双视角 RGB 与深度 3D 摘要，直接返回 JSON：[pick(milk_1), place(milk_1, basket_1)]。等待期间 MuJoCo 世界推进 1.0 s，牛奶与篮子各漂移 6 cm——但符号计划完全不过期。",
        codeSnippet: '{"done":false,"skills":[{"skill":"pick","obj":"milk_1","mode":"auto"},{"skill":"place","obj":"milk_1","target":"basket_1","region":"auto"}]}',
        depthRole: "向 VLM 提供每个物体的精确 3D 位置与尺寸摘要",
        latencyNote: "实测墙钟 4.08 s，正式协议标定注入 1.00 s 同步延迟（占总注入延时的 89.3%）",
      },
      {
        id: "p0",
        phase: "Pick · Phase P0",
        layer: "s1",
        simRange: "5.50 s → 5.64 s",
        stepsUsed: "2 步 (+0.04 s 重锁延迟)",
        title: "作废过期速度，两帧深度重锁 + 一次几何求解",
        detail:
          "调用 invalidate_velocity_after_latency() 清除 S2 期间的旧速度，连采两帧深度重新锁定 milk_1 实时位置与 0.06 m/s 速度；调用 solve_grasp 算出相对物体锚点的局部抓点偏移 local_grasp_offset 与抓取姿态 R_des。",
        codeSnippet: "p_obj, v_obj = tracker.lock(milk_1)  # local_offset 绑定在物体坐标系，后续每拍只需做加法",
        depthRole: "全场景点云重建桌面高度 + 解算牛奶最优抓点、悬停净空与姿态",
        latencyNote: "触发 2 次同步重锁（s1_resync_0/1，各标定 20 ms）",
      },
      {
        id: "p1",
        phase: "Pick · Phase P1",
        layer: "s0",
        simRange: "5.64 s → ~7.10 s",
        stepsUsed: "~28 步 (+0.02 s CuRobo)",
        title: "CuRobo 无碰转场 + 20 Hz 速度前馈悬停拦截",
        detail:
          "因当前末端距目标 XY > 14 cm，S1 将速度膨胀后的 3D 障碍盒发给 CuRobo（57 ms 算完），拿到无碰路点 knots_w 和引导姿态 q_goal；随后切入 20 Hz 闭环，以 a = kp·e + kv_ff·v 随动悬停对齐移动中的牛奶上方（误差 < 2.2 cm 翻页）。",
        codeSnippet: "target_pos(t) = tracker.predict('milk_1', t) + local_offset + hover_dz  # 10 Hz 流水线更新 / 20 Hz 伺服",
        depthRole: "提供膨胀 3D 障碍盒给 CuRobo；10 Hz 快速深度 + D1 流水线更新 α-β 滤波器",
        latencyNote: "CuRobo 注入 20 ms；闭环 D1 流水线 0 s 冻结，kv_ff=3.85 抵消 80 ms 物理拖尾",
      },
      {
        id: "p2_p3",
        phase: "Pick · Phase P2 & P3",
        layer: "s1",
        simRange: "~7.10 s → ~8.30 s",
        stepsUsed: "~24 步 (原子闭合段)",
        title: "跟速垂直下降 + 腕部相机防遮挡 + 随动闭合夹爪",
        detail:
          "P2 边跟踪 XY 位移边压低 Z 轴（手掌挡住第三视角时自动切腕部相机深度）；P3 进入原子段，边按锁定速度 locked_v 同步平动边闭合夹爪（gripper=+1.0），连续 3 帧稳定夹住宽度 53.6 mm。",
        codeSnippet: "cmd_close = locked_p0 + locked_v * (dt_c + 0.03 * blend)  # 夹爪宽度稳定 53.6 mm -> 抓取确认",
        depthRole: "腕部相机接力补盲 + 爪宽净空门控 + 顶部悬垂防撞",
        latencyNote: "D1 流水线零冻结，20 ms 观测陈旧度由速度前馈实时外推补偿",
      },
      {
        id: "p4",
        phase: "Pick · Phase P4",
        layer: "s1",
        simRange: "~8.30 s → 8.85 s",
        stepsUsed: "~11 步 (Pick 合计 65 步)",
        title: "限加速度平滑抬升 + 本体抓稳验证",
        detail:
          "限制每步动作增量（CARRY_JERK_LIMIT=0.25）避免把牛奶甩脱，平滑抬至安全高度；本体校验夹爪宽度 53.6 mm > 阈值，Pick 返回 status='ok'，System 1 自动推进至下一个技能 place（零 S2 唤醒）。",
        codeSnippet: "SkillExecResult(skill='pick', status='ok', steps=65, reason='grasped milk_1 (w=53.6mm)')",
        depthRole: "维持安全抬升净空，防止刮碰桌面与其他移动物体",
        latencyNote: "全程零空抓、零滑落、零 S2 重规划",
      },
      {
        id: "place",
        phase: "Place · Phase L1 → L3",
        layer: "s0",
        simRange: "step 65 → step 154",
        stepsUsed: "89 步 (+0.06 s 重锁与 CuRobo)",
        title: "重锁移动篮子 → CuRobo 转场 → 跟速对齐软释放 → 成功！",
        detail:
          "同样先 2 帧重锁 basket_1 速度，调用第 2 次 CuRobo 规划（59 ms）无碰飞到篮子开口上方，20 Hz 速度前馈精确跟住移动篮子并压低至软释放高度（release_gate），平稳松爪落入篮中，触发任务成功自动结束。",
        codeSnippet: "Episode Success! steps=154 | sim_time=8.82s | S2=1 | CuRobo Plan=2/2 | diag_ok=True",
        depthRole: "深度定位篮子开口中心（cavity_xy）与底面高度，验证放置安全净空",
        latencyNote: "第 2 次重锁 0.04 s + 第 2 次 CuRobo 0.02 s，全回合注入总延时仅 1.12 s",
      },
    ],
  },

  // 实验一：LIBERO-Dynamic 108 回合主对比
  dynamicMain: {
    note: "Official locked balanced-mini (4 suites × 9 trajectories × 3 speeds = 108 episodes, seed=0, init_state_id=0, max_steps=600)",
    methods: [
      {
        name: "DepthCore + Closed-Loop cuRoboV2-Fast MPC (feat/system0-curobo-v2fast-mpc · 2c73483)",
        short: "DepthCore · V4 + v2-Fast 闭环 MPC",
        highlight: true,
        config: "System 0 闭环 cuRoboV2-Fast Live-ESDF MPC (8,667/8,667 · 100%) + 伽利略速度前馈 · S1 零改动 · 0 errors",
        sp003: { ok: 33, n: 36, pct: 91.7 },
        sp006: { ok: 29, n: 36, pct: 80.6 },
        sp009: { ok: 30, n: 36, pct: 83.3 },
        total: { ok: 92, n: 108, pct: 85.2 },
      },
      {
        name: "DepthCore Stage 2 V4 (feat/system1-decoupled · 9573d26 · cuRobo v1)",
        short: "DepthCore · V4 + cuRobo v1",
        highlight: false,
        config: "解耦架构 + 5 项通用物理/运动学优化 · cuRobo v1 · One-Shot 75.0% · S2 1.38/ep · 0 errors",
        sp003: { ok: 33, n: 36, pct: 91.7 },
        sp006: { ok: 28, n: 36, pct: 77.8 },
        sp009: { ok: 29, n: 36, pct: 80.6 },
        total: { ok: 90, n: 108, pct: 83.3 },
      },
      {
        name: "DepthCore + cuRoboV2-Fast (feat/system0-curobo-v2fast · 5aba908)",
        short: "DepthCore · V4 + cuRoboV2-Fast",
        highlight: false,
        config: "System 0 升级 cuRoboV2-Fast (v0.9.0 BiRRT + TimeOpt + 深度 ESDF) · S1 零大改 · 0 errors",
        sp003: { ok: 31, n: 36, pct: 86.1 },
        sp006: { ok: 26, n: 36, pct: 72.2 },
        sp009: { ok: 24, n: 36, pct: 66.7 },
        total: { ok: 81, n: 108, pct: 75.0 },
      },
      {
        name: "DepthCore Stage 1 (feat/system1-decoupled · 419ea11)",
        short: "DepthCore · Stage 1 解耦",
        highlight: false,
        config: "不变深度核 + 正交 4 原语空间 + EnvBridge · GT 深度/分割 · Astra low · S2 1s / S1 20ms",
        sp003: { ok: 27, n: 36, pct: 75.0 },
        sp006: { ok: 26, n: 36, pct: 72.2 },
        sp009: { ok: 24, n: 36, pct: 66.7 },
        total: { ok: 77, n: 108, pct: 71.3 },
      },
      {
        name: "DepthCore Baseline (opt/libero-dynamic-v2 · 73c4a49)",
        short: "DepthCore · 基线 (73c4a49)",
        highlight: false,
        config: "原单体 7 技能适配器 · GT 深度 + GT 分割 · Astra low · S2 固定 1 s / S1 20 ms",
        sp003: { ok: 28, n: 36, pct: 77.8 },
        sp006: { ok: 26, n: 36, pct: 72.2 },
        sp009: { ok: 21, n: 36, pct: 58.3 },
        total: { ok: 75, n: 108, pct: 69.4 },
      },
      {
        name: "PyRUA-Lean (Astra xhigh + SAM3)",
        short: "PyRUA-Lean",
        highlight: false,
        config: "RGB-D + 本体 · Astra xhigh + SAM3 · no-VLA 原语 · 实测时延",
        sp003: { ok: 14, n: 36, pct: 38.9 },
        sp006: { ok: 12, n: 36, pct: 33.3 },
        sp009: { ok: 12, n: 36, pct: 33.3 },
        total: { ok: 38, n: 108, pct: 35.2 },
      },
      {
        name: "Direct Astra (末端位姿 + IK)",
        short: "Direct Astra",
        highlight: false,
        config: "双视角 RGB + 本体 · Astra xhigh · 每轮固定 1 s",
        sp003: { ok: 0, n: 36, pct: 0.0 },
        sp006: { ok: 0, n: 36, pct: 0.0 },
        sp009: { ok: 1, n: 36, pct: 2.8 },
        total: { ok: 1, n: 108, pct: 0.9 },
      },
      {
        name: "TiPToP (cuTAMP)",
        short: "TiPToP",
        highlight: false,
        config: "RGB-D + 标定 + 关节 · Astra xhigh · 实测时延",
        sp003: { ok: 0, n: 36, pct: 0.0 },
        sp006: { ok: 0, n: 36, pct: 0.0 },
        sp009: { ok: 0, n: 36, pct: 0.0 },
        total: { ok: 0, n: 108, pct: 0.0 },
      },
    ],
    suitesBreakdown: [
      { suite: "LIBERO-Object", task: "Task 07 · 牛奶入篮", ok: 27, n: 27, pct: 100.0, note: "闭环 MPC v3 全速 27/27 (100.0%)，与 V4 / Stage 1 / 基线持平零退化" },
      { suite: "LIBERO-Goal", task: "Task 07 · 打开炉灶", ok: 26, n: 27, pct: 96.3, note: "闭环 MPC v3 26/27 (0.03: 9/9, 0.06: 8/9, 0.09: 9/9)；cuRobo v1 V4 为 27/27" },
      { suite: "LIBERO-Spatial", task: "Task 01 · 黑碗放盘", ok: 25, n: 27, pct: 92.6, note: "闭环 MPC v3 刷出新纪录 25/27 (0.03: 9/9, 0.06: 8/9, 0.09: 8/9)，超 v1 +7.4 pp / 超基线 +22.2 pp" },
      { suite: "LIBERO-10", task: "Task 03 · 黑碗入底层抽屉并关上", ok: 14, n: 27, pct: 51.9, note: "闭环 MPC v3 刷出新纪录 14/27 (0.03: 6/9, 0.06: 4/9, 0.09: 4/9)，较开环 v2-Fast (7/27) 翻倍、超 v1 (13/27)" },
    ],
    evolution: {
      title: "System 1 两阶段演进（零过拟合 · 严格保 3-System 架构与深度范式）",
      subtitle: "分支 feat/system1-decoupled 基于基线 73c4a49 顺序提交两次独立演进：先完成架构解耦与正交原语抽象，再做通用物理/运动学优化攻克窄腔体抽屉。",
      branchLabel: "feat/system1-decoupled",
      branchUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/tree/feat/system1-decoupled",
      stages: [
        {
          id: "stage1",
          tag: "STAGE 1 · 架构解耦",
          badgeClass: "pill-blue",
          cardClass: "is-stage1",
          commit: "419ea11",
          commitUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/commit/419ea11",
          title: "System 1 解耦：不变 3D 深度核 + 正交 4 原语运动空间",
          summary:
            "将原 3,500+ 行单体 dynamic_depth_adapter.py 拆分为 env_bridge.py / depth_core.py / motion_space.py / executor.py 四个正交模块，S2→S1 接口去基准化为相机相对 4 原语（grasp / transport / articulate / push_planar）。",
          metrics: [
            { label: "Dynamic 108 总分", val: "71.3%", delta: "77/108 (+1.9 pp)" },
            { label: "0.09 m/s 高动态", val: "66.7%", delta: "24/36 (+8.4 pp)" },
            { label: "Spatial Suite", val: "85.2%", delta: "23/27 (+14.8 pp)" },
          ],
          bullets: [
            "<strong>EnvBridge 抽象层：</strong>彻底隔离机器人/仿真器耦合（位姿、夹爪、相机外参、CuRobo 桥接），深度核不再直接依赖 LIBERO 内部 API；",
            "<strong>正交 4 原语空间：</strong>以相机相对方向参数化抓/运/关节操纵/平面推，基座相对工作空间边界，零硬编码世界轴；",
            "<strong>正式 108 回合验证：</strong>0 错误跑完全量 balanced-mini，总分 75/108 → 77/108（Object 27/27、Goal 27/27、Spatial 23/27、L10 0/27），同时暴露出 L10 通用运动学短板。",
          ],
          statusText: "状态：动态 108/108 (77/108, 0 err) + 静态 LIBERO-10 Swap 50 集 (27/50, 0 err) 验证完成",
        },
        {
          id: "stage2",
          tag: "STAGE 2 · 通用物理/运动学优化 (V4)",
          badgeClass: "pill-teal",
          cardClass: "is-stage2",
          commit: "9573d26",
          commitUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/commit/9573d26",
          title: "5 项零过拟合通用几何与运动学修复：L10 跃升 6.5×",
          summary:
            "在独立开发集 (seed=7, init_state_id=17) 诊断出 5 项通用物理缺陷（无任何任务名/物体名/世界轴特化），仅修改 depthcore_api.py / env_bridge.py / executor.py 三文件，不改动 3-System 主干与深度范式。",
          metrics: [
            { label: "Dynamic 108 总分", val: "83.3%", delta: "90/108 (+13.9 pp)" },
            { label: "LIBERO-10 (27 eps)", val: "48.1%", delta: "13/27 (+40.7 pp / 6.5×)" },
            { label: "其余 81 题回归", val: "95.1%", delta: "77/81 (零退化)" },
          ],
          bullets: [
            "<strong>3 点联合 7-DoF IK + 对角回撤：</strong>对 (start, mid, end) 联合求解 50° 俯仰角并斜向上撤离，消除末端单点 IK 导致 pre/retreat 不可达卡死（关抽屉 272 → 65 步）；",
            "<strong>接触阶段腕部分支锁 + 遮挡前测速死区：</strong>接触推进期间锁定手腕分支禁止 180° 翻转，入接触前采集无遮挡速度并设 1.5 cm/s 静态死区，加本体硬止档早退；",
            "<strong>离中心抓取 mod-2π 偏航 + 遮挡免疫抽屉轴 + 垂向悬垂净空：</strong>修复抓边缘物体时 mod-π 折叠引发的 ±13 cm 落点翻转，按 5–95% 包围盒中心定轴（误差 12.4°→0.6°），放碗前留足上沿净空杜绝顶翻卡死。",
          ],
          statusText: "状态：动静双全量验证完成 — 动态 90/108 (83.3%) + 静态 PRO 1.0 166/200 (83.0%, OL 78.0%)，0 errors",
        },
      ],
    },
    devContext: {
      text: "无泄漏多随机种子开发集（36 个非 mini 任务 × 3 速度 × 2 种子 = 216 回合）达到 168/216 = 77.8%（Object 98.1% · Spatial 87.0% · Goal 68.5% · LIBERO-10 57.4%）。",
    },
  },

  // 实验二：System 2 延迟不变性曲线
  latencyCurve: [
    { latency: 1.0, label: "1.0 s", sr: 72.2, ok: 26, n: 36, diagSr: 72.2, diagOk: 26, ol: 72.2, s2Calls: 1.33, simSec: 14.8 },
    { latency: 5.0, label: "5.0 s", sr: 66.7, ok: 24, n: 36, diagSr: 63.9, diagOk: 23, ol: 61.1, s2Calls: 1.56, simSec: 22.7 },
    { latency: 10.0, label: "10.0 s", sr: 69.4, ok: 25, n: 36, diagSr: 66.7, diagOk: 24, ol: 66.7, s2Calls: 1.39, simSec: 28.0 },
  ],

  // 实验三：深度输入消融（动态 + 静态）
  depthAblations: {
    dynamic: {
      title: "LIBERO-Dynamic 深度消融 (0.06 m/s · 36 回合)",
      subtitle: "固定 opt/libero-dynamic-v2 (73c4a49)、S2 延迟 1 s、S1 延迟 20 ms、GT 分割",
      rows: [
        { mode: "GT 深度 (基线)", pct: 72.2, ok: 26, n: 36, delta: "基线", spatial: "7/9", object: "9/9", goal: "9/9", libero10: "1/9", color: "#0F172A" },
        { mode: "FoundationStereo 双目", pct: 72.2, ok: 26, n: 36, delta: "0.0 pp", spatial: "7/9", object: "9/9", goal: "9/9", libero10: "1/9", color: "#2563EB" },
        { mode: "DAV2 单目 (桌面标定)", pct: 72.2, ok: 26, n: 36, delta: "0.0 pp", spatial: "8/9", object: "9/9", goal: "9/9", libero10: "0/9", color: "#0D9488" },
        { mode: "关闭深度 (RGB+桌面投影)", pct: 41.7, ok: 15, n: 36, delta: "-30.6 pp", spatial: "6/9", object: "0/9", goal: "9/9", libero10: "0/9", color: "#DC2626" },
      ],
      insight: "关闭深度后，牛奶入篮直接从 9/9 归零为 0/9（失去 3D 高度与篮子开口信息）；DAV2 补充误差评测显示物体 MAE 为 4.82 cm。",
    },
    pro1: {
      title: "LIBERO-PRO 1.0 静态 Swap 深度消融 (20 任务)",
      subtitle: "固定 opt/pro1 (526677c)、Object Swap 10 题 + LIBERO-10 Swap 10 题 (seed=0)、512×512 相机",
      rows: [
        { mode: "GT 深度 (基线)", pct: 75.0, ok: 15, n: 20, delta: "基线", object: "10/10", libero10: "5/10", color: "#0F172A" },
        { mode: "FoundationStereo 双目", pct: 75.0, ok: 15, n: 20, delta: "0.0 pp", object: "10/10", libero10: "5/10", color: "#2563EB" },
        { mode: "DAV2 单目 (桌面标定)", pct: 40.0, ok: 8, n: 20, delta: "-35.0 pp", object: "7/10", libero10: "1/10", color: "#D97706" },
        { mode: "关闭深度 (RGB+桌面投影)", pct: 0.0, ok: 0, n: 20, delta: "-75.0 pp", object: "0/10", libero10: "0/10", color: "#DC2626" },
      ],
      insight: "在跨 20 个不同物体的复杂静态 Swap 任务上，关闭深度直接归零 (0/20)，单目 DAV2 暴跌 35 pp，而度量双目 FoundationStereo 完整追平 GT 深度 (15/20)。",
    },
  },

  // 实验四：LIBERO-PRO 1.0 Formal Swap 200 回合完整记录（同构静态 v=0 特例）
  pro1Formal200: {
    commit: "feat/system1-decoupled (9573d26) vs opt/libero-pro1-swap-v2 (526677c)",
    protocol: "pro1_swap_formal200_s0_4.json · 4 suites × 10 tasks × 5 seeds [0..4] = 200 eps · GT depth + GT seg · Astra low · max_s2_calls=8 · max_steps=550 · cal_scale=1.65 · 0 errors",
    overall: { ok: 166, n: 200, pct: 83.0, olOk: 156, olPct: 78.0, oneReplanOk: 163, oneReplanPct: 81.5, s2Calls: 1.40, steps: 244.1, costUsd: 4.64 },
    baselineOverall: { ok: 167, n: 200, pct: 83.5, olOk: 154, olPct: 77.0, oneReplanOk: 166, oneReplanPct: 83.0, s2Calls: 1.51, steps: 221.8, costUsd: 7.03 },
    versionsTable: [
      {
        version: "闭环 cuRoboV2-Fast MPC（LIBERO-10 专项 · 新分支）",
        branch: "feat/system0-curobo-v2fast-mpc",
        commit: "2c73483",
        commitUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/commit/2c73483",
        highlight: true,
        object: "—",
        spatial: "—",
        goal: "—",
        libero10: "32/50 (64.0%)",
        total: "32/50 (L10 专项)",
        ol: "27/50 (54.0%)",
        s2: "1.66",
        cost: "$1.85",
        note: "超统一版 cuRobo v1 (+4.0 pp)、超 Stage 1 (+10.0 pp)；t7 5/5 OL、t8 双摩卡壶 4/5、t5 笔筒 3/5；6,482 次 MPC (4,593 Live ESDF)",
      },
      {
        version: "统一版 Stage 2 V4（动静同码 · cuRobo v1 全量）",
        branch: "feat/system1-decoupled",
        commit: "9573d26",
        commitUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/commit/9573d26",
        highlight: false,
        object: "50/50 (100.0%)",
        spatial: "43/50 (86.0%)",
        goal: "43/50 (86.0%)",
        libero10: "30/50 (60.0%)",
        total: "166/200 (83.0%)",
        ol: "156/200 (78.0%)",
        s2: "1.40",
        cost: "$4.64",
        note: "Open-Loop 反超静态专版 +1.0 pp；费用省 34%；t3 抽屉 5/5 (100% OL)",
      },
      {
        version: "Stage 1 解耦（LIBERO-10 专项）",
        branch: "feat/system1-stage1-decoupled",
        commit: "419ea11",
        commitUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/commit/419ea11",
        highlight: false,
        object: "—",
        spatial: "—",
        goal: "—",
        libero10: "27/50 (54.0%)",
        total: "27/50 (L10 专项)",
        ol: "—",
        s2: "1.80",
        cost: "—",
        note: "解耦后 t3 抽屉为 2/5；V4 通用优化后 L10 提升 +6.0 pp (27→30/50)",
      },
      {
        version: "静态专版基线（未解耦）",
        branch: "opt/libero-pro1-swap-v2",
        commit: "526677c",
        commitUrl: "https://github.com/DepthCore-Intelligence/depthcore-policy/tree/opt/libero-pro1-swap-v2",
        highlight: false,
        object: "50/50 (100.0%)",
        spatial: "40/50 (80.0%)",
        goal: "44/50 (88.0%)",
        libero10: "33/50 (66.0%)",
        total: "167/200 (83.5%)",
        ol: "154/200 (77.0%)",
        s2: "1.51",
        cost: "$7.03",
        note: "单独维护的静态调优分支（与动态分支存在 +1,152/-702 行分叉）",
      },
    ],
    suites: [
      { suite: "LIBERO-Object Swap", ok: 50, n: 50, pct: 100.0, olPct: 100.0, s2Calls: 1.00, baseStr: "基线 50/50 (OL 94% → 100%, +6 pp)" },
      { suite: "LIBERO-Spatial Swap", ok: 43, n: 50, pct: 86.0, olPct: 78.0, s2Calls: 1.38, baseStr: "基线 40/50 (+6.0 pp，t3: 2/5→5/5)" },
      { suite: "LIBERO-Goal Swap", ok: 43, n: 50, pct: 86.0, olPct: 80.0, s2Calls: 1.34, baseStr: "基线 44/50 (-2.0 pp，t2 酒瓶 4/5→5/5)" },
      { suite: "LIBERO-10 Swap", ok: 30, n: 50, pct: 60.0, olPct: 54.0, s2Calls: 1.86, baseStr: "Stage 1: 27/50 → V4: 30/50 (+6 pp，t3 抽屉 5/5)" },
    ],
    perTask: {
      libero_10_swap: [
        { tid: "t0", lang: "put both the alphabet soup and the tomato sauce in the basket", base: "3/5", baseOk: 3, st1: "3/5", v4: "3/5", v4Ok: 3, v4Ol: "3/5" },
        { tid: "t1", lang: "put both the cream cheese box and the butter in the basket", base: "4/5", baseOk: 4, st1: "4/5", v4: "4/5", v4Ok: 4, v4Ol: "4/5" },
        { tid: "t2", lang: "turn on the stove and put the moka pot on it", base: "4/5", baseOk: 4, st1: "1/5", v4: "1/5", v4Ok: 1, v4Ol: "1/5" },
        { tid: "t3", lang: "put the black bowl in the bottom drawer of the cabinet and close it", base: "4/5", baseOk: 4, st1: "2/5", v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t4", lang: "put the white mug on the left plate and put the yellow and white mug on the right plate", base: "4/5", baseOk: 4, st1: "4/5", v4: "4/5", v4Ok: 4, v4Ol: "4/5" },
        { tid: "t5", lang: "pick up the book and place it in the back compartment of the caddy", base: "3/5", baseOk: 3, st1: "3/5", v4: "2/5", v4Ok: 2, v4Ol: "0/5" },
        { tid: "t6", lang: "put the white mug on the plate and put the chocolate pudding to the right of the plate", base: "5/5", baseOk: 5, st1: "4/5", v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t7", lang: "put both the alphabet soup and the cream cheese box in the basket", base: "5/5", baseOk: 5, st1: "5/5", v4: "4/5", v4Ok: 4, v4Ol: "4/5" },
        { tid: "t8", lang: "put both moka pots on the stove", base: "1/5", baseOk: 1, st1: "1/5", v4: "2/5", v4Ok: 2, v4Ol: "1/5" },
        { tid: "t9", lang: "put the yellow and white mug in the microwave and close it", base: "0/5", baseOk: 0, st1: "0/5", v4: "0/5", v4Ok: 0, v4Ol: "0/5" },
      ],
      libero_spatial_swap: [
        { tid: "t0", lang: "pick the akita black bowl between the plate and the ramekin and place it on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t1", lang: "pick the akita black bowl next to the ramekin and place it on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t2", lang: "pick the akita black bowl from table center and place it on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t3", lang: "pick the akita black bowl on the cookies box and place it on the plate", base: "2/5", baseOk: 2, v4: "5/5", v4Ok: 5, v4Ol: "4/5" },
        { tid: "t4", lang: "pick the akita black bowl in the top layer of the wooden cabinet and place it on the plate", base: "4/5", baseOk: 4, v4: "2/5", v4Ok: 2, v4Ol: "2/5" },
        { tid: "t5", lang: "pick the akita black bowl on the ramekin and place it on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t6", lang: "pick the akita black bowl next to the cookies box and place it on the plate", base: "0/5", baseOk: 0, v4: "2/5", v4Ok: 2, v4Ol: "0/5" },
        { tid: "t7", lang: "pick the akita black bowl on the stove and place it on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t8", lang: "pick the akita black bowl next to the plate and place it on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t9", lang: "pick the akita black bowl on the wooden cabinet and place it on the plate", base: "4/5", baseOk: 4, v4: "4/5", v4Ok: 4, v4Ol: "3/5" },
      ],
      libero_goal_swap: [
        { tid: "t0", lang: "open the middle layer of the drawer", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "4/5" },
        { tid: "t1", lang: "put the bowl on the stove", base: "4/5", baseOk: 4, v4: "4/5", v4Ok: 4, v4Ol: "3/5" },
        { tid: "t2", lang: "put the wine bottle on the top of the drawer", base: "4/5", baseOk: 4, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t3", lang: "open the top layer of the drawer and put the bowl inside", base: "1/5", baseOk: 1, v4: "1/5", v4Ok: 1, v4Ol: "0/5" },
        { tid: "t4", lang: "put the bowl on the top of the drawer", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t5", lang: "push the plate to the front of the stove", base: "5/5", baseOk: 5, v4: "3/5", v4Ok: 3, v4Ol: "3/5" },
        { tid: "t6", lang: "put the cream cheese on the bowl", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t7", lang: "turn on the stove", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t8", lang: "put the bowl on the plate", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t9", lang: "put the wine bottle on the rack", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
      ],
      libero_object_swap: [
        { tid: "t0", lang: "pick the alphabet soup and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t1", lang: "pick the cream cheese and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t2", lang: "pick the salad dressing and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t3", lang: "pick the bbq sauce and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t4", lang: "pick the ketchup and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t5", lang: "pick the tomato sauce and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t6", lang: "pick the butter and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t7", lang: "pick the milk and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t8", lang: "pick the chocolate pudding and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
        { tid: "t9", lang: "pick the orange juice and place it in the basket", base: "5/5", baseOk: 5, v4: "5/5", v4Ok: 5, v4Ol: "5/5" },
      ],
    },
    takeaway:
      "单套统一代码（feat/system1-decoupled @ 9573d26）无需为静态/动态维护分叉，即可同时达成动态 83.3% (90/108) 与静态 83.0% (166/200)，且静态 Open-Loop 反超专版 +1.0 pp、费用省 34%；同时诚实暴露剩余长尾短板（t9 微波炉 0/5、Goal t3 顶层抽屉 1/5、t2 摩卡壶 1/5、t5 书本进笔筒 2/5），指向下一步 cuRobo v2 深度 ESDF + Attached Object 升级。",
  },

  // 跨 4 大具身领域 × 7 大基准全景总览
  crossDomain: [
    {
      domain: "动态单臂操作",
      benchmark: "LIBERO-Dynamic (balanced-mini 108 + Dev 216)",
      tolerance: "~20 mm",
      result: "闭环 v2-Fast MPC: 85.2% (92/108) · V4 v1: 83.3% (90/108) · OL v2-Fast: 75.0% (81/108) · 基线: 69.4%",
      highlight: "闭环 MPC 刷新全量纪录：0.03 91.7%、0.09 83.3%、Spatial 92.6%、L10 51.9% (翻倍 OL)；8,667/8,667 MPC 100%",
      code: "manipulation/libero_dynamic/",
    },
    {
      domain: "静态单臂操作",
      benchmark: "LIBERO-PRO 1.0 Swap (Formal 200 / L10 50)",
      tolerance: "~20 mm",
      result: "统一版 V4 (v1): 83.0% (166/200) · L10 Swap 闭环 v2-Fast MPC: 64.0% (32/50 vs v1 60.0%)",
      highlight: "L10 闭环 MPC 较 cuRobo v1 +4.0 pp (t7 5/5 OL、t8 4/5、t5 3/5)；S1 核心 0 行改动",
      code: "manipulation/libero_pro/",
    },
    {
      domain: "双臂协作操作",
      benchmark: "RoboDojo-Sim (Isaac Sim 5.1 + ARX X5)",
      tolerance: "~20 mm",
      result: "度量深度 61.7%–70.8% vs Mono DA2 0.0%",
      highlight: "同代码+CuRobo 深度相变 +42~51 pp；SAM 3 泛化翻 3×",
      code: "manipulation/robodojo/",
    },
    {
      domain: "移动厨房操作",
      benchmark: "RoboCasa365 (50 任务 · 纯视觉零仿真分割)",
      tolerance: "~20 mm",
      result: "v3 + SAM 3 达 20.6%（抓取保持率 85.2%）",
      highlight: "Composite-Unseen 6.2% > π0.5 (1.2%)；中位臂控误差 15.9 mm",
      code: "manipulation/robocasa365/",
    },
    {
      domain: "室内三维导航",
      benchmark: "HM3D v2 ObjectNav (val1000 / val100)",
      tolerance: "~200–500 mm",
      result: "val1000: 86.7% SR / 49.15% SPL · v5.1 val100: 90.0% / 54.99% SPL",
      highlight: "SPL 超 SuperNav +12.77 pp；针孔可视壳破解垂直盲锥",
      code: "navigation/hm3d_objectnav/",
    },
    {
      domain: "主动具身问答",
      benchmark: "OpenEQA A-EQA (HM3D 184 题 · 双裁判 r=0.996)",
      tolerance: "~200–500 mm",
      result: "零 GT Active-SL NSL v1.5: 76.90% / 69.15% SPL",
      highlight: "反超 Sim GT (74.46%)，路径 8.74 m 短于人类 (12.64 m)",
      code: "active_eqa/openeqa_aeqa/",
    },
    {
      domain: "度量空间推理",
      benchmark: "EmbSpatial-Bench (3,640 题) + AI2-THOR Active-SL (1,144 题)",
      tolerance: "~30–50 mm",
      result: "EmbSpatial 74.73% (+6.10 pp) · AI2-THOR 81.21% (+15.21 pp)",
      highlight: "7B 反超 Qwen-72B & GPT-4o；Active-SL FS MAE 16.5 mm",
      code: "spatial_reasoning/",
    },
  ],

  // 诚实工程评审与演进路线（可直接随后续讨论更新）
  roadmap: {
    strengths: [
      "频率与延迟彻底解耦：S2 延迟 10× 仅影响 -2.8 pp，解决大模型上真机最大痛点",
      "零训练动静统一：同一内核无缝跑通 LIBERO-Dynamic 与 LIBERO-PRO 1.0，物理诊断 95.4% 有效",
      "深度替代路径清晰：FoundationStereo / Active-SL NSL v1.5 已在多领域验证可无损替代仿真 GT 深度",
    ],
    bottlenecks: [
      {
        title: "System 1 已完成架构解耦（下一步升级可学习 3D 策略）",
        impact: "中（阶段一已破除 7 技能强耦合，待升级学习型微操）",
        detail:
          "原 3,530+ 行单体适配器已通过 Stage 1 (419ea11) 拆解为 env_bridge / depth_core / motion_space / executor 与正交 4 原语，并通过 Stage 2 (9573d26) 将 L10 抽屉提至 13/27；但对于倒水、乱堆取棋子等非刚体/多接触技能，仍需学习型局部策略。",
        action: "保留已验证的不变深度核与保尺度随动坐标系，将局部交互策略与异常唤醒替换为无 Benchmark 专属接口的可学习 3D Flow/Diffusion S1。",
      },
      {
        title: "System 0 规划器“半挂式”集成与附着载荷缺失",
        impact: "中→高（V4 联合 IK 已将 L10 从 2/27 提至 13/27，余下失败主要源自身体/手持载荷避碰）",
        detail:
          "V4 通用物理优化（3 点联合 IK + 接触锁 + 垂向净空）已将底层抽屉 L10 提升 6.5×，但 CuRobo 仍仅作为稀疏路点顾问（轴对齐 Cuboid、无 Attached Object 手持碰撞建模），在极窄腔体中仍偶发磕碰。",
        action: "引入 Attached Object 碰撞体 + 多板/体素（Voxel/ESDF）腔体表达；转场与腔体进出改用关节轨迹跟踪或 CuRobo MPC。",
      },
      {
        title: "从 GT 分割走向真机实时实例跟踪",
        impact: "高（真机部署最后一块 GT 依赖）",
        detail:
          "度量深度已验证可用双目立体替代，但动态场景主对比仍使用仿真 GT 分割将深度像素映射到具名物体。",
        action: "打通 SAM3 / GroundingDINO 在线分割与深度点云帧间关联，解决高速遮挡下的 ID 跳变。",
      },
      {
        title: "0.09 m/s 高动态下的实时滚动避障",
        impact: "中（0.03 m/s 77.8% → 0.09 m/s 58.3%）",
        detail:
          "当前动态障碍物仅按 0.35 s 速度外推成静态膨胀盒，面对高速折线（L3）急拐或动态人手容易预测超调或规划过时。",
        action: "在 System 0 接入更高频的异步 CuRobo MPC，并结合加速度感知滤波抑制折线拐点超调。",
      },
      {
        title: "纯视觉刚体几何边界（缺失接触力控与触觉）",
        impact: "中（精密装配 / 围棋柔顺落子 / 柔性体）",
        detail:
          "当前仅靠夹爪宽度判抓稳、靠位置伺服执行，缺少力/力矩柔顺反馈，在 <5 mm 盲插或密集落子贴板瞬间易蹭飞邻物。",
        action: "结合腕部近景高精度视觉/深度与低刚度柔顺阻抗控制，由可学习 3D-S1 学习微操接触策略。",
      },
      {
        title: "System 2 同步阻塞唤醒与异步抢跑能力不足",
        impact: "中（长程多次重规划 & 快棋实时交互）",
        detail:
          "正式评测采用 async_s2=False 同步等待，单次影响极小但多次唤醒会造成停顿，也尚未发挥异步抢跑预取（Speculative Prefetch）的实时交互潜力。",
        action: "开启真正异步事件流 S2（如围棋中在对手思考期间 S1 提前取子悬停待命），将交互响应压至 1 秒以内。",
      },
    ],
    changelog: [
      { date: "2026-12-10 (v1.8)", note: "在独立新分支 feat/system0-curobo-v2fast-mpc (2c73483) 将 System 0 升级为闭环 NVIDIA cuRoboV2-Fast (v0.9.0) Live-ESDF ModelPredictiveControl（零拷贝 GPU ESDF Mapper + 24-seed IK 终端注入 + 81 点无碰轨迹 Pure-Pursuit 前瞻 + 水平转场/垂直下探平滑切换 + 伽利略速度前馈叠加），严格保持 System 1 核心代码（depth_core/motion_space/executor/depthcore_api/system2_replan/active_libero_env）0 行改动。① LIBERO-Dynamic 108 集跑出 92/108 = 85.2% 刷新历史最高纪录（0 errors，+10.2 pp vs 开环 v2-Fast 81/108，+1.9 pp vs cuRobo v1 90/108；0.03: 33/36, 0.06: 29/36, 0.09: 30/36 破纪录；Spatial 25/27、Object 27/27、Goal 26/27、L10 14/27 翻倍开环；mpc_step 8,667/8,667 = 100%）；② LIBERO-PRO 1.0 LIBERO-10 Swap 50 集跑出 32/50 = 64.0%（0 errors，+4.0 pp vs 统一版 cuRobo v1 30/50，+10.0 pp vs Stage 1 27/50；One-Replan 31/50 = 62.0%，平均 S2 降至 1.66，t7 5/5 OL、t8 4/5、t5 3/5；6,482 次 MPC 含 4,593 次 Live ESDF）。" },
      { date: "2026-12-09 (v1.7)", note: "完成 System 0 升级至 NVIDIA cuRoboV2-Fast (v0.9.0: GPU BiRRT + B-Spline TimeOpt + 0.95 ms GPU 深度→TSDF→ESDF Mapper)，保持 System 1 纯 DepthCore 零大改，推送至新分支 feat/system0-curobo-v2fast (5aba908)；在 LIBERO-Dynamic 108 集同协议跑出 81/108 = 75.0%（0 errors，Object 27/27、Goal 27/27、Spatial 20/27、L10 7/27，其中 0.06 m/s L10 达 3/9 超过 v1 的 2/9；IK 90.7% / Plan 87.0%），并定位出稀疏 knot 转场与单帧无前瞻 ESDF 在 0.09 m/s 下对入抽屉姿态的边界影响。" },
      { date: "2026-12-09 (v1.6)", note: "在网站新增独立的“03B · LIBERO-PRO 1.0 静态 Formal Swap 200 回合完整记录”专题板块（#pro1-results）：完整呈现静态专版基线 (526677c) vs Stage 1 解耦 (419ea11) vs 统一版 Stage 2 V4 (9573d26) 的三阶段总表、4 套件指标与全 40 任务逐题对比表（支持 LIBERO-10 / Spatial / Goal / Object 切换查看）。" },
      { date: "2026-12-09 (v1.5)", note: "框架概览图（#framework）升级为“当前最新 (V4 · 9573d26) + 最初基线 (73c4a49)”双图对照模式：完整保留最初基线架构图，上方新增与最新代码严格对齐的 V4 架构图（System 1 解耦 4 模块 DepthCore/MotionSpace/Executor/EnvBridge、S2 正交 4 原语与 1.38 次/回合、81/108 One-Shot、CuRobo v1 RPC 标注与内嵌几何认证），右侧节点检查器支持双版本联动点击查看。" },
      { date: "2026-12-09 (v1.4)", note: "完成统一版 Stage 2 V4 (9573d26) 在静态 LIBERO-PRO 1.0 Formal Swap 200 回合全量评测（0 errors）：总分 166/200 (83.0%) 追平静态专版基线 526677c (167/200 = 83.5%)，Open-Loop 反而反超至 156/200 (78.0% vs 77.0%)，平均 S2 降至 1.40/ep，成本降 34% ($4.64 vs $7.03)。Object 50/50 (100% OL)、Spatial 43/50 (+6.0 pp)、Goal 43/50、LIBERO-10 30/50 (+6.0 pp vs Stage 1，其中 t3 底层抽屉 5/5 100% One-Shot)。单套代码同时达成动态 83.3% + 静态 83.0%。" },
      { date: "2026-12-08 (v1.3)", note: "完成 Stage 2 V4 (9573d26) 全量 108/108 LIBERO-Dynamic 回归验证（0 errors）：总成功率跃升至 90/108 = 83.3%（+13.9 pp vs 基线 69.4%，+12.0 pp vs Stage 1 71.3%）；0.03 m/s 达 33/36 (91.7%)、0.06 m/s 28/36 (77.8%)、0.09 m/s 29/36 (80.6%, +22.3 pp)；其余 81 题 77/81 (95.1%) 严格零退化（Object 27/27、Goal 27/27、Spatial 23/27），One-Shot 81/108 (75.0%)，平均 S2 仅 1.38 次/回合。" },
      { date: "2026-12-08 (v1.2)", note: "同步两阶段 System 1 演进并推送至 GitHub 分支 feat/system1-decoupled：① Stage 1 解耦 (419ea11) 拆出不变 3D 深度核 + 正交 4 原语 + EnvBridge，LIBERO-Dynamic 108 达 77/108 (71.3%, +1.9 pp，0.09 m/s +8.4 pp)；② Stage 2 V4 通用物理/运动学优化 (9573d26) 不改 3-System 与深度范式、零过拟合，将 LIBERO-10 抽屉任务从 0/27 (基线 2/27) 提升至 13/27 (48.1%, +40.7 pp / 6.5×)。" },
      { date: "2026-12-08 (v1.1)", note: "同步“范式定位与核心三问”专题（对比纯 VLM/VLA/WAM、明确 Depth 为 S1 原生高频流而非工具调用、设定可学习通用 3D-S1 与围棋实时交互演进目标）；并独立复制核心开发库至 /data1/xinhai/projects/depthcore-3system-dev/。" },
      { date: "2026-12-08 (v1.0)", note: "初始化 DepthCore 交互式框架与实验展示站点，梳理 System 2 ↔ System 1 ↔ System 0 思维全景、深度数据流与牛奶入篮逐阶段推演。" },
      { date: "2026-12-05", note: "锁定 LIBERO-Dynamic balanced-mini 108 回合正式评测 (69.4%)、S2 延迟不变性曲线 (1s/5s/10s) 及动态/静态深度消融结果。" },
      { date: "2026-12-04", note: "完成 LIBERO-PRO 1.0 Formal Swap 200 回合 (83.5%) 与共享控制内核 panda_kernel (opt/kernel)。" },
    ],
  },
};
