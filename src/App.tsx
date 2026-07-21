import { FormEvent, useEffect, useState } from 'react'
import { STORAGE_KEY, type AuthRule } from './types'

const emptyForm = { pattern: '', username: '', password: '' }

function App() {
  const [rules, setRules] = useState<AuthRule[]>([])
  const [form, setForm] = useState(emptyForm)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    chrome.storage.local.get(STORAGE_KEY).then((result) => {
      setRules((result[STORAGE_KEY] ?? []) as AuthRule[])
      setReady(true)
    })
  }, [])

  async function persist(next: AuthRule[], message: string) {
    setRules(next)
    await chrome.storage.local.set({ [STORAGE_KEY]: next })
    setNotice(message)
    window.setTimeout(() => setNotice(''), 1800)
  }

  function addRule(event: FormEvent) {
    event.preventDefault()
    if (!form.pattern.trim() || !form.username) return

    const next = [...rules, {
      id: crypto.randomUUID(),
      pattern: form.pattern.trim(),
      username: form.username,
      password: form.password,
      enabled: true,
    }]
    void persist(next, '规则已保存')
    setForm(emptyForm)
  }

  function toggleRule(id: string) {
    void persist(rules.map((rule) => rule.id === id ? { ...rule, enabled: !rule.enabled } : rule), '状态已更新')
  }

  function removeRule(id: string) {
    void persist(rules.filter((rule) => rule.id !== id), '规则已删除')
  }

  return (
    <main className="shell">
      <header className="masthead">
        <div className="brand-mark" aria-hidden="true"><span /></div>
        <div>
          <p className="eyebrow">Chrome credential utility</p>
          <h1>Basic Auth Fill</h1>
        </div>
        <div className="status"><i /> 本机自动认证</div>
      </header>

      <section className="intro">
        <h2>只在你指定的地址，<br />递交正确的通行证。</h2>
        <p>添加 URL 通配符与对应账号。下次服务器发起 Basic Auth 挑战时，扩展会自动应答。</p>
      </section>

      <div className="workspace">
        <form className="rule-form" onSubmit={addRule}>
          <div className="section-label"><span>NEW RULE</span><b>添加认证规则</b></div>
          <label>
            URL 通配符
            <input required placeholder="https://*.example.com/*" value={form.pattern}
              onChange={(event) => setForm({ ...form, pattern: event.target.value })} />
            <small>* 可匹配任意字符，协议与路径也会参与匹配</small>
          </label>
          <div className="credentials">
            <label>
              用户名
              <input required autoComplete="off" value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })} />
            </label>
            <label>
              密码
              <input type="password" autoComplete="new-password" value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })} />
            </label>
          </div>
          <button className="primary" type="submit">保存并启用 <span>→</span></button>
          <p className="security-note">凭据仅存储在当前 Chrome 配置的本地扩展存储中，不会发送到其他服务。</p>
        </form>

        <section className="rule-list">
          <div className="section-label"><span>ACTIVE KEYS</span><b>已配置规则</b><em>{rules.length}</em></div>
          {!ready ? <p className="empty">正在读取规则…</p> : rules.length === 0 ? (
            <div className="empty"><strong>还没有钥匙。</strong><br />从左侧添加第一条匹配规则。</div>
          ) : rules.map((rule) => (
            <article className={`rule-card ${rule.enabled ? '' : 'disabled'}`} key={rule.id}>
              <div className="rule-status"><i /><span>{rule.enabled ? '启用' : '停用'}</span></div>
              <div className="rule-copy"><code>{rule.pattern}</code><p>{rule.username} · 密码已保存</p></div>
              <button className="text-button" onClick={() => toggleRule(rule.id)}>{rule.enabled ? '停用' : '启用'}</button>
              <button className="delete-button" aria-label={`删除 ${rule.pattern}`} onClick={() => removeRule(rule.id)}>×</button>
            </article>
          ))}
        </section>
      </div>
      <footer><span>BAF / 0.1</span><span>规则按列表顺序优先匹配</span></footer>
      <div className={`toast ${notice ? 'show' : ''}`} role="status">{notice}</div>
    </main>
  )
}

export default App
