import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Tag, NumberedSection } from './ui'
import { useInView } from '../hooks/useInView'
import { resume, isSample } from '../data/resume'
import { site, githubProfileUrl } from '../site.config'

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 终端式打字效果;reduced-motion 下直接显示全文 */
function useTyping(text: string, speed = 28) {
  const [n, setN] = useState(reduceMotion() ? text.length : 0)
  useEffect(() => {
    if (reduceMotion()) return
    const id = setInterval(() => {
      setN((v) => {
        if (v >= text.length) clearInterval(id)
        return Math.min(v + 1, text.length)
      })
    }, speed)
    return () => clearInterval(id)
  }, [text, speed])
  return text.slice(0, n)
}

/** 进入视口后从 0 计数到 to(easeOutCubic) */
function useCountUp(to: number, active: boolean, ms = 1400) {
  const [v, setV] = useState(reduceMotion() ? to : 0)
  useEffect(() => {
    if (!active || reduceMotion()) return
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min((t - t0) / ms, 1)
      setV(to * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, active, ms])
  return v
}

/** 跟随鼠标的光晕卡片:把光标位置写进 CSS 变量,由 .glow-card::before 画径向渐变 */
function GlowCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div onMouseMove={onMove} className={`card glow-card p-5 ${className}`}>
      {children}
    </div>
  )
}

/** 滚动进入视口时浮入,delay 用于依次出现 */
function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>()
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${inView ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  )
}

function Stat({ s, active }: { s: (typeof resume.stats)[number]; active: boolean }) {
  const v = useCountUp(s.to, active)
  return (
    <GlowCard className="text-center">
      <div className="heading-gradient font-mono text-2xl font-bold tabular-nums">
        {s.prefix}
        {/* 打印时计数动画不会跑,直接给终值 */}
        <span className="screen-only">{v.toFixed(s.decimals)}</span>
        <span className="print-only">{s.to.toFixed(s.decimals)}</span>
        {s.suffix}
      </div>
      <div className="mt-1 text-xs text-gray-400">{s.label}</div>
    </GlowCard>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <h3 className="resume-h2">{children}</h3>
}

/** About 页下半部分的简历区块(内容在 data/resume.ts) */
export default function Resume() {
  const typed = useTyping(resume.title)
  const stats = useInView<HTMLDivElement>()
  const timeline = useInView<HTMLOListElement>('-80px')
  const langs = useInView<HTMLDivElement>()

  // iOS(所有浏览器都是 WebKit)打印按 1 CSS px = 1pt 排版,比桌面(0.75pt)大 1/3,
  // 一页 A4 会溢出到第 2 页;打上标记,打印样式里对简历 zoom 0.75 抵消(iPadOS 的 UA 是 Mac,靠触点数区分)
  useEffect(() => {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    if (!ios) return
    document.documentElement.classList.add('ios-print')
    return () => document.documentElement.classList.remove('ios-print')
  }, [])

  return (
    <section className="resume space-y-10 pt-8">
      <div className="resume-noprint">
        <NumberedSection number="01" title="Resume" id="resume" />
      </div>
      {/* 打印版页眉:姓名 + 纯文本联系方式(屏幕上终端里的 ~/github 打印出来看不到链接) */}
      <div className="resume-print-head print-only">
        <span className="resume-print-name">{site.siteName}</span>
        <span>{site.siteUrl.replace('https://', '')} · {githubProfileUrl.replace('https://', '')} · {resume.location}</span>
      </div>
      {isSample && <p className="resume-sample">SAMPLE — placeholder resume, not real work history.</p>}

      {/* 终端窗口:旋转渐变光边 */}
      <div className="resume-terminal">
        <div className="resume-terminal-inner">
          <div className="resume-terminal-bar">
            <span className="dot bg-red-400/80" />
            <span className="dot bg-yellow-400/80" />
            <span className="dot bg-green-400/80" />
            <span className="ml-3 font-mono text-xs text-gray-500">max@earth: ~</span>
            <button type="button" onClick={() => window.print()} className="resume-noprint ml-auto font-mono text-xs text-gray-400 transition hover:text-cyan-300">
              [ print / save pdf ]
            </button>
          </div>
          <div className="space-y-2 p-5 font-mono text-sm">
            <p className="resume-noprint">
              <span className="text-cyan-400">$</span> <span className="text-gray-400">whoami</span>
            </p>
            <p className="resume-title text-lg text-gray-100 sm:text-xl">
              {typed}
              <span className="resume-caret" aria-hidden />
            </p>
            <p className="resume-tagline pb-2 font-sans leading-relaxed text-gray-400">{resume.tagline}</p>
            {resume.terminal.map((t) => (
              <p key={t.cmd} className="resume-noprint">
                <span className="text-cyan-400">$</span> <span className="text-gray-400">{t.cmd}</span>
                <br />
                <span className="text-violet-300">{t.out}</span>
              </p>
            ))}
            <p className="resume-noprint flex flex-wrap gap-x-4 gap-y-1 pt-2">
              <span className="text-gray-500">{resume.location}</span>
              {resume.links.map((l) =>
                l.href.startsWith('/') ? (
                  <Link key={l.label} to={l.href} className="link-underline text-cyan-400">
                    ~/{l.label.toLowerCase()}
                  </Link>
                ) : (
                  <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="link-underline text-cyan-400">
                    ~/{l.label.toLowerCase()}
                  </a>
                ),
              )}
            </p>
          </div>
        </div>
      </div>

      {/* 数字卡片:滚动计数 */}
      <div ref={stats.ref} className="resume-stats grid grid-cols-2 gap-3 sm:grid-cols-4">
        {resume.stats.map((s) => (
          <Stat key={s.label} s={s} active={stats.inView} />
        ))}
      </div>

      {/* 职业概要:后端 → 全栈 / AI,左旧右新 */}
      <div className="space-y-5">
        <SectionLabel>Career</SectionLabel>
        <div className="resume-career grid gap-4 sm:grid-cols-2">
          {[...resume.career].reverse().map((c, i) => (
            <Reveal key={c.role} delay={i * 150}>
              <GlowCard className="h-full">
                <div className="font-mono text-xs text-gray-500">{c.period}</div>
                <h4 className={`mt-1 text-lg font-semibold ${i === resume.career.length - 1 ? 'heading-gradient' : 'text-gray-100'}`}>
                  {c.role}
                </h4>
                <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-gray-300">
                  {c.points.map((p) => (
                    <li key={p} className="resume-point">{p}</li>
                  ))}
                </ul>
              </GlowCard>
            </Reveal>
          ))}
        </div>
      </div>

      {/* 项目时间线:竖线随滚动画出,节点脉冲 */}
      <div className="space-y-5">
        <SectionLabel>Projects</SectionLabel>
        <ol ref={timeline.ref} className={`resume-timeline ${timeline.inView ? 'is-drawn' : ''}`}>
          {resume.projects.map((pj, i) => (
            <li key={pj.name} className="resume-node">
              <Reveal delay={i * 120}>
                <GlowCard>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-semibold">
                      {pj.href.startsWith('/') ? (
                        <Link to={pj.href} className="link-underline text-cyan-300"><span className="heading-gradient">{pj.name}</span> ↗</Link>
                      ) : (
                        <a href={pj.href} target="_blank" rel="noreferrer" className="link-underline text-cyan-300"><span className="heading-gradient">{pj.name}</span> ↗</a>
                      )}
                    </h4>
                    <span className="font-mono text-xs text-gray-500">{pj.period}</span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-gray-300">
                    {pj.points.map((p) => (
                      <li key={p} className="resume-point">{p}</li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {pj.stack.map((t) => <Tag key={t}>{t}</Tag>)}
                  </div>
                </GlowCard>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      {/* 技能:GitHub 语言占比光条 + 分组卡片 */}
      <div className="space-y-5">
        <SectionLabel>Skills</SectionLabel>
        <GlowCard className="resume-langs">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
            <span className="uppercase tracking-wider text-violet-400">Code on GitHub</span>
            <span className="text-gray-500">share of public repos · Dec 2026</span>
          </div>
          <div ref={langs.ref} className="space-y-3">
            {resume.languages.map((l, i) => (
              <div key={l.name} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 font-mono text-xs">
                <span className="text-gray-200">{l.name}</span>
                <div className="resume-bar">
                  <div
                    className="resume-bar-fill"
                    style={{
                      width: langs.inView ? `${Math.max(l.share, 2)}%` : 0,
                      transitionDelay: `${i * 90}ms`,
                      // 打印时按终值画(不依赖进入视口)
                      ['--w' as string]: `${Math.max(l.share, 2)}%`,
                    }}
                  />
                </div>
                <span className="text-right text-gray-500">{l.share}%</span>
              </div>
            ))}
          </div>
        </GlowCard>
        <div className="resume-skills grid gap-4 sm:grid-cols-2">
          {resume.skills.map((g) => (
            <GlowCard key={g.group}>
              <div className="mb-2 font-mono text-xs uppercase tracking-wider text-violet-400">{g.group}</div>
              <div className="flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <span key={s} className="tag resume-tag">{s}</span>
                ))}
              </div>
            </GlowCard>
          ))}
        </div>
      </div>
    </section>
  )
}
