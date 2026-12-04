import { useRef, useState } from 'react'
import { exportFilename, exportJson, parseImport, type ImportCheck } from '../lib/storage'
import { snapshot, useStore } from '../store'

/** ISO with offset -> value for <input type="datetime-local"> in local time. */
function toLocalInput(iso: string): string {
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return ''
  const d = new Date(t - new Date(t).getTimezoneOffset() * 60000)
  return d.toISOString().slice(0, 16)
}

export default function Settings() {
  const settings = useStore((s) => s.settings)
  const { updateSettings, importMerge, resetAll } = useStore.getState()
  const [pending, setPending] = useState<ImportCheck | null>(null)
  const [msg, setMsg] = useState('')
  const [resetStep, setResetStep] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)

  const doExport = () => {
    const blob = new Blob([exportJson(snapshot())], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = exportFilename()
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <>
      <h1>Settings</h1>
      <div className="form">
        <label>
          Interview date and time (your local time)
          <input
            type="datetime-local"
            value={toLocalInput(settings.interviewDate)}
            onChange={(e) =>
              e.target.value && updateSettings({ interviewDate: new Date(e.target.value).toISOString() })
            }
          />
        </label>
        <label>
          Theme
          <select
            value={settings.theme}
            onChange={(e) => updateSettings({ theme: e.target.value as 'system' | 'light' | 'dark' })}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label>
          Font size
          <select
            value={settings.fontSize}
            onChange={(e) => updateSettings({ fontSize: Number(e.target.value) as 0 | 1 | 2 })}
          >
            <option value={0}>Small</option>
            <option value={1}>Medium</option>
            <option value={2}>Large</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.confidenceOn}
            onChange={(e) => updateSettings({ confidenceOn: e.target.checked })}
          />
          Ask how sure I am before each answer
        </label>
        <label>
          Interview-mode answer timer (seconds)
          <input
            type="number"
            min={15}
            max={600}
            value={settings.interviewSeconds}
            onChange={(e) =>
              updateSettings({ interviewSeconds: Math.max(15, Math.min(600, Number(e.target.value) || 90)) })
            }
          />
        </label>
      </div>

      <h2>Move progress between devices</h2>
      <div className="row">
        <button type="button" className="btn" onClick={doExport}>
          Export progress
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          Import progress…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="Import progress file"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) setPending(parseImport(await f.text()))
            setMsg('')
          }}
        />
      </div>
      {pending && !pending.ok && (
        <p role="alert" className="bad-text">
          {pending.error}
        </p>
      )}
      {pending?.ok && (
        <div className="card" role="status">
          <p>
            File contains {pending.counts.attempts} attempts, {pending.counts.items} item states and{' '}
            {pending.counts.lessons} lessons. Importing merges them; the newest change wins for each item.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                importMerge(pending.data)
                setPending(null)
                setMsg('Progress merged.')
              }}
            >
              Merge into this device
            </button>
            <button type="button" className="btn" onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {msg && <p role="status">{msg}</p>}

      <h2>Reset</h2>
      {resetStep === 0 && (
        <button type="button" className="btn" onClick={() => setResetStep(1)}>
          Reset all progress…
        </button>
      )}
      {resetStep === 1 && (
        <div className="card" role="alertdialog" aria-label="Confirm reset">
          <p>This erases all attempts, mastery and notes on this device. Export first if unsure.</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => setResetStep(2)}>
              Yes, continue
            </button>
            <button type="button" className="btn" onClick={() => setResetStep(0)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {resetStep === 2 && (
        <div className="card" role="alertdialog" aria-label="Final confirmation">
          <p>
            <strong>Final check:</strong> this cannot be undone.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn danger-btn"
              onClick={() => {
                resetAll()
                setResetStep(0)
                setMsg('All progress erased.')
              }}
            >
              Erase everything
            </button>
            <button type="button" className="btn" onClick={() => setResetStep(0)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  )
}
