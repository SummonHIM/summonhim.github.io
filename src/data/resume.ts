export type Contact = {
  label: string
  value: string
  href?: string
}

export type SkillGroup = {
  category: string
  items: string[]
}

export type Stat = {
  value: string
  label: string
}

export type EducationItem = {
  degree: string
  period: string
  detail: string
}

export type ExperienceItem = {
  company: string
  role: string
  period: string
  description: string
  highlights: string[]
  tech: string[]
}

export type RepoLink = {
  label: string
  href: string
}

export type ResumeProject = {
  name: string
  meta: string
  period: string
  description: string
  highlights: string[]
  tech: string[]
  repos?: RepoLink[]
}

export type SideProject = {
  name: string
  meta: string
  description: string
}

export type Resume = {
  name: string
  title: string
  location: string
  contacts: Contact[]
  summary: string
  stats: Stat[]
  experience: ExperienceItem[]
  projects: ResumeProject[]
  skills: SkillGroup[]
  education: EducationItem[]
  certificates: string[]
  sideProjects: SideProject[]
  evaluation: string[]
}

export const resume: Resume = {
  name: 'SummonHIM',
  title: '运维开发 / DevOps · 后端开发 · 2027 届本科',
  location: '广州 / 深圳 / 珠海',
  contacts: [
    {
      label: '邮箱',
      value: 'summonhim@summonhim.top',
      href: 'mailto:summonhim@summonhim.top',
    },
    {
      label: 'GitHub',
      value: 'SummonHIM',
      href: 'https://github.com/SummonHIM',
    },
    {
      label: '个人网站',
      value: 'summonhim.top',
      href: 'https://www.summonhim.top',
    },
  ],
  summary:
    '在自有 Debian 服务器上自建并长期维护 27 套服务与 40 个站点入口，自己承担边界防护、统一身份、入口反代、监控告警与备份恢复；写过服务端与守护进程，因此排障时不只改配置，能顺着协议、日志和代码找到原因。2025 年暑期在中国邮政独立开发浏览器扩展，替代 8 人小组的逐条人工核对，相关处理时间缩短约 50%。',
  stats: [
    { value: '27 套', label: '自托管服务' },
    { value: '40 个', label: '站点入口' },
    { value: '122 单', label: '证件影像自动校验' },
    { value: '~50%', label: '人工核对时间缩短' },
  ],
  experience: [
    {
      company: '中国邮政',
      role: '技术实习生',
      period: '2025.05 – 2025.08',
      description:
        '在 8 人小组承担驾驶证、行驶证、机动车检验合格标志等交通证件的线上申请与线下制证、邮寄环节，负责业务平台数据与作业流程之间的衔接。',
      highlights: [
        '独立开发内部浏览器扩展 best-jdcnj（Vue 3 + TypeScript + Chrome MV3），把业务平台订单信息从逐条人工查找改为自动提取、表格汇总与页面内定位，相关处理时间缩短约 50%，打包为 CRX 交付组内安装使用。',
        '按 content script 取页面上下文、service worker 统一调度的方式拆分，Pinia 管理跨页状态，PrimeVue + Tailwind CSS 构建界面。',
        '用 Playwright 编写端到端测试覆盖取数与汇总主流程，保证组内同事装上就能用。',
      ],
      tech: [
        'Vue 3',
        'TypeScript',
        'Chrome MV3',
        'Pinia',
        'PrimeVue',
        'Playwright',
      ],
    },
  ],
  skills: [
    {
      category: '语言与后端',
      items: [
        'Go（主力）',
        'Python',
        'C / C++',
        'TypeScript / JavaScript',
        'SQL',
        'Django + DRF',
        'Go 标准库',
        'RESTful API',
        'JWT / Argon2id',
        'CivetWeb',
      ],
    },
    {
      category: '系统与交付',
      items: [
        'Linux（Debian / Ubuntu）',
        'systemd',
        'Bash / PowerShell',
        'DEB / RPM / IPK 打包',
        'Docker / Docker Compose',
        'GitHub Actions',
        'CMake + Conan',
      ],
    },
    {
      category: '网络与边界',
      items: [
        'OPNsense',
        '防火墙 / NAT / 端口转发',
        'IPv6',
        'Caddy 自动 HTTPS',
        'forward_auth',
        'Cloudflare / EdgeOne',
        'Headscale',
      ],
    },
    {
      category: '身份与访问',
      items: [
        'Authentik（SSO / OIDC / LDAP）',
        'OAuth2',
        '基于用户组的权限控制',
        'GPG 加密与签名',
      ],
    },
    {
      category: '可观测性与可靠性',
      items: [
        'Prometheus',
        'Grafana',
        'Loki',
        '健康检查',
        'NUT UPS',
        'acme.sh 证书续期',
        '加密备份与 3 代轮转',
      ],
    },
    {
      category: '数据与前端',
      items: [
        'MySQL / MariaDB',
        'PostgreSQL',
        'Redis',
        'Vue 3 + TypeScript',
        'Pinia',
        'Vite',
        'PrimeVue',
        'Tailwind CSS',
        'Chrome Extension MV3',
        'Playwright',
        'Vitest',
      ],
    },
  ],
  education: [
    {
      degree: '人工智能 · 本科（专升本）',
      period: '2025.09 – 2027.06',
      detail:
        '主修课程：数据结构、计算机网络、机器学习、深度学习、自然语言处理、知识图谱。',
    },
    {
      degree: '嵌入式技术应用 · 专科',
      period: '2022.09 – 2025.06',
      detail:
        '主修课程：Linux 操作系统基础与应用、单片机原理与接口技术、数据库技术与应用。',
    },
  ],
  certificates: ['全国计算机等级考试三级（NCRE-3）'],
  projects: [
    {
      name: '个人云基础设施',
      meta: '个人项目',
      period: '2024 – 至今',
      description:
        '一台 Debian 服务器上自建的一整套环境：边界、入口、身份、协作与媒体服务、监控告警和备份恢复都由自己设计与维护，27 套服务、40 个站点入口共用同一套认证与网关。',
      highlights: [
        '网络边界：以 OPNsense 作为防火墙与网关，负责内外网隔离、NAT、端口转发与访问控制；IPv6 与 Headscale 支撑异地组网。',
        '统一入口：以 Caddy 作为唯一入口，配置自动 HTTPS、Cloudflare / EdgeOne 真实 IP 还原与 forward_auth 统一鉴权，避免在每个服务里重复实现登录。',
        '统一身份：以 Authentik 提供 SSO / OIDC / LDAP，接入 Linux 主机登录、Headscale、Mumble 与订阅系统，账号与权限收敛到一个来源。',
        '服务栈与可观测性：以 Docker Compose 编排 Matrix Synapse、Nextcloud + OnlyOffice、Stalwart 邮件、Jellyfin、n8n、MinIO、Headscale、Samba；用 Prometheus + Grafana + Loki 采集指标与日志。',
        '可靠性：备份脚本把配置与数据打包后经 GPG 加密签名、保留 3 代轮转；配置 NUT UPS 与 acme.sh 自动续期，降低断电与证书过期导致的停机风险。',
      ],
      tech: [
        'OPNsense',
        'Caddy',
        'Authentik',
        'Docker Compose',
        'Prometheus',
        'Grafana',
        'Loki',
      ],
    },
    {
      name: '校园网认证守护进程 gzgspd 与桌面端 gzgspg',
      meta: '个人项目',
      period: '2025.10 – 2026.09',
      description:
        '面向学校 Portal 认证（含 JS 挑战校验）的 Go 守护进程，需要长期在线并以系统服务方式运行，官方支持不覆盖 Linux 与 OpenWrt 场景。',
      highlights: [
        '支持多账号并发会话、网卡绑定、保活探测、失败重试与退避、JS 挑战解析，在 Linux、OpenWrt、Windows 上以服务方式常驻，覆盖开机自启与异常退出后的拉起。',
        '把单体守护进程重构为可嵌入的 engine 包：去掉全局状态、改为 context 驱动与事件流输出，依赖梳理成 engine → portal → nnet 单向指向；补单元测试并在 CI 开启 -race 检测，保证改动能被验证。',
        '基于 Fyne 开发桌面客户端 gzgspg，提供系统托盘、开机自启，以及网卡、User-Agent、保活策略等高级设置。',
        '用 GitHub Actions 多平台矩阵交叉编译并发布 Release：gzgspd 已迭代至 v1.3.x，覆盖 Windows / macOS / Linux / FreeBSD 与 amd64、arm64、mips、riscv64、loongarch 等架构，产出 DEB / RPM / pkg.tar.zst / ZIP；桌面端提供 MSI / DMG / DEB / RPM / AppImage。',
      ],
      tech: ['Go', 'Fyne', 'GitHub Actions', 'systemd', 'OpenWrt'],
      repos: [
        {
          label: 'gzgspd',
          href: 'https://github.com/SummonHIM/gzgspd',
        },
      ],
    },
    {
      name: '订阅链接管理系统 SubscribeManagerNext',
      meta: '个人项目',
      period: '2024.07 – 至今',
      description:
        '面向多人共享订阅账号场景的管理系统，需要处理订阅分组、转换参数、共享账号、用户组与到期时间之间的多方关系，并由统一认证接管登录。',
      highlights: [
        '后端采用 Django + DRF + MySQL + Redis，设计上述数据模型，用嵌套路由组织资源，接入 OIDC 单点登录与健康检查；以 Docker 化方式部署，环境配置与应用分离。',
        '前端采用 Vue 3 + TypeScript + Pinia + PrimeVue + Tailwind CSS，实现管理后台、订阅链接生成与二维码分发。',
        '线上经 Caddy 反向代理与 Authentik 统一认证对外提供服务，权限由后端强制。',
      ],
      tech: [
        'Python',
        'Django REST Framework',
        'Vue 3',
        'TypeScript',
        'MySQL',
        'Redis',
        'Docker',
      ],
      repos: [
        {
          label: '后端',
          href: 'https://github.com/SummonHIM/SubscribeManagerNext',
        },
        {
          label: '前端',
          href: 'https://github.com/SummonHIM/subscribe-manager-next-ui',
        },
      ],
    },
    {
      name: '校园信息服务系统 Campus ISS',
      meta: '个人项目',
      period: '2025.12',
      description:
        '用 C + CivetWeb 实现的校园信息服务后端，覆盖用户、用户组、权限、课程、成绩五类实体，共 12 组路由；不依赖 Web 框架代劳认证与路由，因此鉴权链路全部自己实现。',
      highlights: [
        '按 api/routes 与 data 分层组织路由与数据访问模块，接入 MariaDB 与 Jansson，隔离 HTTP 层与存储层。',
        '使用 Argon2id 哈希密码、libjwt 签发与刷新访问令牌，实现登录、令牌刷新、管理员 CRUD 与基于用户组的权限控制（鉴权在后端强制，不依赖前端隐藏入口）。',
        '以 CMake + Conan 管理 CivetWeb、MariaDB、libjwt 等依赖并产出 Debug / Release 两套构建，使依赖可复现。',
      ],
      tech: ['C', 'CivetWeb', 'MariaDB', 'Jansson', 'libjwt', 'CMake', 'Conan'],
    },
  ],
  sideProjects: [
    {
      name: 'EsurfingShell',
      meta: 'Bash · 2024',
      description:
        '在 ESC-Z 基础上二次开发的天翼校园网登录脚本，扩展到 Linux / OpenWrt / Termux / MSYS 四类环境，实现 UCI 配置读取、IPK 打包与 systemd / init.d 服务化，维护独立版本线与 Release。',
    },
    {
      name: '交通证件影像校验工具 auto-pingan',
      meta: 'Python · 2025',
      description:
        '对接年检订单接口处理 122 个订单，集成百度 OCR 与 OpenAI 兼容多模态模型校验行驶证、保单的车牌、车架号与有效期，输出 Excel 汇总并提供 Gradio 界面。',
    },
    {
      name: 'WQPDFExtractor',
      meta: 'Python + Playwright · 2026.08',
      description:
        '拦截网络响应捕获图片切片并按 CSS 布局重组，用 transform 矩阵修正 0 / 90 / 180 / 270 旋转，支持断流重试与 EPUB iframe 解析。',
    },
    {
      name: 'STM32 智能小车',
      meta: 'C · 2024',
      description:
        'L298N 双电机驱动、四路红外循迹、SR04 测距避障与舵机扫描、OLED 状态显示的驱动与运动控制逻辑。',
    },
    {
      name: 'ROBOTAC AIROBOTIC 预选赛',
      meta: '团队项目 · 2026.07',
      description:
        '搭建 ROS 2 Jazzy + PX4 SITL + Isaac Sim 仿真环境，负责无人机 Offboard 控制与任务状态机、NED / ENU 坐标转换，封装 YOLOE 检测节点与 Nav2 / MoveIt 2 接口。',
    },
  ],
  evaluation: [
    '变更前先备份、变更后留回滚路径：配置与数据经 GPG 加密签名后轮转留存 3 代，acme.sh 与 NUT UPS 覆盖证书过期、断电两类最常见的停机原因。',
    '遇到异常先定位根因再改代码：Portal 的 JS 挑战解析与跨平台服务化差异，都是先读协议响应与日志确认原因，再动实现。',
    '习惯把依赖分层、把测试补齐：gzgspd 重构为可嵌入 engine 包并在 CI 开启 -race，Campus ISS 用 CMake + Conan 固定依赖版本。',
    '用 AI 编程助手辅助重构与测试生成，产出经单元测试与代码 review 验证后才合入。',
  ],
}
