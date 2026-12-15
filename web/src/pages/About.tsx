import { Link } from 'react-router-dom'
import { SectionTitle } from '../components/ui'
import Resume from '../components/Resume'
import { usePageTitle } from '../hooks/usePageTitle'

export default function About() {
  usePageTitle('About')
  return (
    <div className="space-y-8">
      {/* 打印只出简历,标题和自我介绍不进 PDF */}
      <div className="resume-noprint space-y-8">
        <SectionTitle>About Me</SectionTitle>
        {/* 内容来自本人真实口述(2026-08),2026-12 按用户要求精简并改为全栈;隐去可定位个人的细节 */}
        <div className="max-w-2xl space-y-4 leading-relaxed text-gray-300">
          <p>
            Hi, I'm Max — a full-stack engineer with a backend core, now building
            AI agents. I like simple things kept simple: plan first, then build
            one module at a time.
          </p>
          <p>
            I traded my short-video time for learning a little every day — right
            now that's English, with a streak live on{' '}
            <Link to="/english" className="link-underline text-cyan-400">
              the dashboard
            </Link>
            .
          </p>
        </div>
      </div>
      <Resume />
    </div>
  )
}
