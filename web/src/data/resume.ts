/**
 * 简历数据(About 页下半部分)。
 * 内容真实:用户 2026-12-09 口述 = 10 年后端经验 + 2 年 AI agent 开发,现为全栈;
 * 工作经历不写公司/职位细节,学历不写,联系方式只放 GitHub。项目均为仓库里可核对的真实项目。
 * isSample = true 时页面顶部显示 SAMPLE 提示(示例内容用)。
 */

export const isSample = false

export const resume = {
  title: 'Full-Stack Engineer · Backend at Heart · AI Agent Builder',
  tagline:
    'Ten years of backend taught me how systems behave under load. Two years of building AI agents taught me how far one engineer can now go — so these days I ship the whole stack, from the database to the UI to the voice on the other end of the call.',
  location: 'UTC+8',
  links: [{ label: 'GitHub', href: 'https://github.com/maxhello' }],

  /** 终端窗口里的几行「命令 → 输出」 */
  terminal: [
    { cmd: 'cat ./status', out: '● full-stack now — backend roots, AI-native workflow' },
    { cmd: 'uptime --career', out: '10 yrs backend · 2 yrs AI agents' },
  ],

  /** 数字卡片:to 是滚动计数的目标值,前后缀原样显示 */
  stats: [
    { prefix: '', to: 10, decimals: 0, suffix: '+', label: 'years of backend' },
    { prefix: '', to: 2, decimals: 0, suffix: '', label: 'years building AI agents' },
    { prefix: '', to: 3, decimals: 0, suffix: '', label: 'side projects live' },
    { prefix: '', to: 30, decimals: 0, suffix: '/30', label: 'days of English, Nov 2026' },
  ],

  /** 职业概要(不写公司) */
  career: [
    {
      role: 'Full-Stack & AI Agent Development',
      period: '2 yrs · now',
      points: [
        'Moved from backend to full stack — with AI tooling, a solid backend foundation now carries all the way to the UI.',
        'Build AI agents end to end: realtime voice, LLM integration, and the product around them.',
      ],
    },
    {
      role: 'Backend Engineering',
      period: '10 yrs',
      points: [
        'A decade of designing, building and running backend services.',
        'Most at home with system design and performance work.',
      ],
    },
  ],

  /** 个人项目(真实,可在 GitHub / 本站核对) */
  projects: [
    {
      name: 'Emma — AI English Speaking Tutor',
      period: '2026',
      href: '/english/tutor',
      points: [
        'Realtime voice agent built on LiveKit, deployed to LiveKit Cloud, with live correction cards during the call.',
        'Full-screen web call UI, lazy-loaded so the heavy realtime client only ships on that page.',
      ],
      stack: ['Python', 'LiveKit', 'React', 'TypeScript'],
    },
    {
      name: 'This Site + site-api',
      period: 'since Mar 2026',
      href: 'https://github.com/maxhello/maxhello.github.io',
      points: [
        'React 19 + Vite + Tailwind front end on GitHub Pages, with an MDX blog and a live English-learning dashboard.',
        'FastAPI + PostgreSQL backend on a self-hosted k3s cluster; a daily CronJob collects learning data with merge-safe history.',
      ],
      stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'k3s'],
    },
    {
      name: 'lp-lab — Shift Scheduling Engine',
      period: 'Aug 2026',
      href: 'https://github.com/maxhello/lp-lab',
      points: [
        'Constraint-programming scheduler on Google OR-Tools CP-SAT: coverage, labor rules, fairness and preferences in one model.',
        'Returns a fair, legal schedule in milliseconds; Web UI + REST API, Docker image, live demo.',
      ],
      stack: ['Python', 'OR-Tools', 'Docker'],
    },
  ],

  /** GitHub 公开仓库语言占比(2026-12-09 取自 GitHub languages 接口;livekit-tutor 已并入本站仓库,不重复计) */
  languages: [
    { name: 'Python', share: 51 },
    { name: 'TypeScript', share: 41 },
    { name: 'MDX', share: 4 },
    { name: 'CSS', share: 3 },
    { name: 'Dockerfile', share: 1 },
  ],

  skills: [
    { group: 'Backend', items: ['Python', 'FastAPI', 'PostgreSQL', 'REST APIs', 'System design', 'Performance'] },
    { group: 'Frontend', items: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'] },
    { group: 'AI', items: ['AI agents', 'Realtime voice', 'LiveKit', 'LLM integration', 'AI-assisted development'] },
    { group: 'Infra', items: ['Kubernetes (k3s)', 'Docker', 'GitHub Actions', 'CI/CD'] },
  ],
}
