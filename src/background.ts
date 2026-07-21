import { STORAGE_KEY, type AuthRule } from './types'

const attemptedRequests = new Set<string>()

function globMatches(pattern: string, url: string): boolean {
  const expression = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')

  try {
    return new RegExp(`^${expression}$`, 'i').test(url)
  } catch {
    return false
  }
}

chrome.webRequest.onAuthRequired.addListener(
  (details, callback) => {
    if (attemptedRequests.has(details.requestId)) {
      callback?.({ cancel: false })
      return
    }

    chrome.storage.local.get(STORAGE_KEY).then((result) => {
      const rules = (result[STORAGE_KEY] ?? []) as AuthRule[]
      const rule = rules.find((candidate) =>
        candidate.enabled && globMatches(candidate.pattern, details.url),
      )

      if (!rule) {
        callback?.({ cancel: false })
        return
      }

      attemptedRequests.add(details.requestId)
      callback?.({ authCredentials: { username: rule.username, password: rule.password } })
    }).catch(() => callback?.({ cancel: false }))
  },
  { urls: ['<all_urls>'] },
  ['asyncBlocking'],
)

const clearRequest = ({ requestId }: { requestId: string }) => {
  attemptedRequests.delete(requestId)
}

chrome.webRequest.onCompleted.addListener(clearRequest, { urls: ['<all_urls>'] })
chrome.webRequest.onErrorOccurred.addListener(clearRequest, { urls: ['<all_urls>'] })

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage())
