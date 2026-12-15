import { useState } from 'react'
import { REFRESHED_FLAG, consumeOwnerLogin, ownerJwt, refreshLearning, signInUrl, signOut } from '../lib/owner'

/**
 * English 页的站长控件:登录后可让后端立即采集一次多邻国/Praktika(不等每天 04:30 的定时任务),
 * 成功后整页重载——English 的派生数据是模块加载时算好的,重载最省事。访客看不到按钮。
 */

// OAuth 回跳带回的登录结果:模块加载时就收下(页面渲染前把 hash 清掉)
consumeOwnerLogin()

export type OwnerSync = ReturnType<typeof useOwnerSync>

/** 同步状态;signedIn 为 false 时页面什么都不显示 */
export function useOwnerSync() {
  const [signedIn, setSignedIn] = useState(() => ownerJwt() != null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const sync = async () => {
    setBusy(true)
    setError('')
    const err = await refreshLearning()
    if (err == null) {
      try {
        sessionStorage.setItem(REFRESHED_FLAG, '1')
      } catch {
        /* 拿不到就是浏览器缓存最多 5 分钟的旧数据 */
      }
      location.reload()
      return
    }
    setBusy(false)
    setError(err)
    if (ownerJwt() == null) setSignedIn(false)
  }

  return { signedIn, busy, error, sync }
}

/** Today 标题旁的 ↻ 小图标(同步中转圈) */
export function OwnerSyncIcon({ sync }: { sync: OwnerSync }) {
  if (!sync.signedIn) return null
  return (
    <button
      type="button"
      onClick={sync.sync}
      disabled={sync.busy}
      title={sync.busy ? 'Syncing…' : 'Sync now'}
      aria-label="Sync now"
      className="ml-1.5 inline-block align-[-2px] text-sm leading-none text-cyan-300 hover:text-cyan-200 disabled:cursor-wait disabled:text-gray-500"
    >
      <span className={sync.busy ? 'inline-block animate-spin' : 'inline-block'}>↻</span>
    </button>
  )
}

/** 同步失败的原因(放在 Today 数据下面) */
export function OwnerSyncError({ sync }: { sync: OwnerSync }) {
  return sync.error ? <p className="mt-1.5 text-[11px] text-rose-300">{sync.error}</p> : null
}

/** 页脚的登录/登出小字链接 */
export function OwnerSignIn() {
  const [signedIn, setSignedIn] = useState(() => ownerJwt() != null)
  if (signedIn) {
    return (
      <button
        type="button"
        className="underline decoration-dotted hover:text-gray-300"
        onClick={() => {
          signOut()
          setSignedIn(false)
          location.reload()
        }}
      >
        Sign out
      </button>
    )
  }
  return (
    <a href={signInUrl()} className="underline decoration-dotted hover:text-gray-300">
      Owner sign-in
    </a>
  )
}
