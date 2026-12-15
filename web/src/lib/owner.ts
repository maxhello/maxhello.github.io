import { site } from '../site.config'
import { consumeOAuthHash, githubAuthUrl, saveApiToken } from '../tutor/api'

/**
 * 站长登录(只有后端 GITHUB_ALLOWLIST 里的人能登进来)。
 * 与 AI 口语陪练页共用同一份登录:同样走后端 GitHub OAuth、同样的 localStorage key
 * (见 src/tutor/Tutor.tsx),在哪边登录两边都算登录。
 */
const ACCOUNTS_KEY = 'tutor-accounts'
const CURRENT_KEY = 'tutor-current'
const tokenKey = (user: string) => `tutor-api-token:${user}`

/** 登录后的后端 JWT;没登录为 null */
export function ownerJwt(): string | null {
  try {
    const user = localStorage.getItem(CURRENT_KEY)
    return user ? localStorage.getItem(tokenKey(user)) : null
  } catch {
    return null
  }
}

/** OAuth 回跳落在 hash 里的登录结果:存下(与陪练页同格式)。返回是否刚登录 */
export function consumeOwnerLogin(): boolean {
  const oauth = consumeOAuthHash()
  if (!oauth) return false
  try {
    saveApiToken(oauth.user, oauth.token)
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([{ user: oauth.user, token: '' }]))
    localStorage.setItem(CURRENT_KEY, oauth.user)
  } catch {
    return false
  }
  return true
}

export function signOut(): void {
  try {
    const user = localStorage.getItem(CURRENT_KEY)
    if (user) localStorage.removeItem(tokenKey(user))
    localStorage.removeItem(CURRENT_KEY)
    localStorage.removeItem(ACCOUNTS_KEY)
  } catch {
    /* 存储不可用:本来也就没登录 */
  }
}

/** 跳 GitHub 授权,回来落在当前页 */
export const signInUrl = githubAuthUrl

/** 刷新后重载页面时,让 lib/learning.ts 绕过浏览器缓存(接口 max-age=300) */
export const REFRESHED_FLAG = 'learning-refreshed'

/**
 * 让后端立即采集一次(多邻国 + Praktika)。成功返回 null,失败返回给人看的原因。
 * 401 = 登录过期,顺手登出。
 */
export async function refreshLearning(): Promise<string | null> {
  const jwt = ownerJwt()
  if (!jwt) return 'Not signed in'
  let r: Response
  try {
    r = await fetch(`${site.api}/api/learning/refresh`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${jwt}` },
      signal: AbortSignal.timeout(90_000),
    })
  } catch {
    return 'Could not reach the server'
  }
  if (r.ok) return null
  if (r.status === 401) {
    signOut()
    return 'Sign-in expired, please sign in again'
  }
  const body = (await r.json().catch(() => null)) as
    | { detail?: string; sources?: Record<string, string> }
    | null
  if (body?.sources) {
    return Object.entries(body.sources)
      .filter(([, v]) => v.startsWith('failed'))
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ')
  }
  return body?.detail ?? `Server error ${r.status}`
}
