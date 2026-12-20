'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { nanoid } from 'nanoid'
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Building2, Check, ChevronDown, CircleHelp, Clock3, CloudUpload, Copy, Factory, FileBarChart2, Globe2, LayoutDashboard, Link2, LoaderCircle, MoreHorizontal, Plus, Rocket, ShieldCheck, Sparkles, Workflow, X } from 'lucide-react'

type Industry = 'SaaS' | 'Healthcare' | 'Finance' | 'Manufacturing' | 'Retail'
type Demo = { id: string; company: string; name: string; industry: Industry; size: string; logo?: string; createdAt: number }
const STORAGE_KEY = 'showcase-demos-v1'
const TTL = 30 * 24 * 60 * 60 * 1000
const schema = z.object({
  company: z.string().trim().min(1, 'Add a company name to personalize this demo.').max(80, 'Company name must be 80 characters or less.'),
  name: z.string().trim().min(1, 'Add a name to personalize the greeting.').max(50, 'Name must be 50 characters or less.'),
  industry: z.enum(['SaaS', 'Healthcare', 'Finance', 'Manufacturing', 'Retail']),
  size: z.enum(['SMB', 'Mid-market', 'Enterprise'])
})
type FormValues = z.infer<typeof schema>

const industryData: Record<Industry, { label: string; metrics: [string, string, string]; values: [string, string, string]; change: [string, string, string]; series: number[]; table: [string, string, string][] }> = {
  SaaS: { label: 'Monthly recurring revenue', metrics: ['Monthly recurring revenue', 'Active subscribers', 'Net revenue retention'], values: ['$284,920', '12,840', '118.6%'], change: ['18.2%', '12.4%', '4.8%'], series: [30, 42, 36, 56, 49, 67, 58, 78, 69, 89, 82, 100], table: [['Northstar CRM', 'Enterprise', '$12,400'], ['Linear Labs', 'Growth', '$8,750'], ['Brightside Co.', 'Scale', '$6,200']] },
  Healthcare: { label: 'Patient experience score', metrics: ['Patient experience', 'Appointments managed', 'Care team efficiency'], values: ['94.8%', '8,246', '+32%'], change: ['8.2%', '14.6%', '11.3%'], series: [38, 44, 42, 59, 52, 66, 63, 77, 71, 85, 90, 100], table: [['Westlake Medical', 'Clinical', '4.9 / 5'], ['Harbor Health', 'Outpatient', '4.8 / 5'], ['Northstar Care', 'Primary', '4.7 / 5']] },
  Finance: { label: 'Assets under management', metrics: ['Assets under management', 'Transactions cleared', 'Fraud prevented'], values: ['$48.2M', '24,891', '$182K'], change: ['16.8%', '9.3%', '22.1%'], series: [26, 38, 35, 50, 48, 63, 55, 76, 73, 82, 88, 100], table: [['Apex Capital', 'Portfolio', '$18.6M'], ['Monarch Group', 'Wealth', '$12.2M'], ['Cedarstone', 'Advisory', '$8.4M']] },
  Manufacturing: { label: 'Operational cost reduction', metrics: ['Operational cost reduction', 'Production uptime', 'Orders on schedule'], values: ['35%', '99.2%', '96.4%'], change: ['12.6%', '4.2%', '8.1%'], series: [32, 40, 38, 56, 49, 64, 59, 75, 69, 85, 88, 100], table: [['Meridian Works', 'Assembly', '99.8%'], ['Forge & Field', 'Fabrication', '98.6%'], ['Atlas Industrial', 'Packaging', '97.2%']] },
  Retail: { label: 'Same-store sales growth', metrics: ['Same-store sales', 'Returning customers', 'Average order value'], values: ['+24.8%', '68.2%', '$86.40'], change: ['14.2%', '8.7%', '6.1%'], series: [28, 40, 36, 54, 47, 60, 57, 74, 70, 84, 90, 100], table: [['Morrow Goods', 'Lifestyle', '$142K'], ['Daybreak Market', 'Grocery', '$98K'], ['Common Thread', 'Apparel', '$76K']] },
}

function readDemos(): Demo[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as Demo[]
    const valid = saved.filter((demo) => Date.now() - demo.createdAt < TTL).slice(0, 5)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(valid))
    return valid
  } catch { return [] }
}

export function DemoStudio({ sharedId }: { sharedId?: string }) {
  const [demos, setDemos] = useState<Demo[]>([])
  const [active, setActive] = useState<Demo | null>(null)
  const [view, setView] = useState<'Dashboard' | 'Analytics' | 'Workflow'>('Dashboard')
  const [loading, setLoading] = useState(false)
  const [logoError, setLogoError] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [copied, setCopied] = useState(false)
  const [shareResolved, setShareResolved] = useState(!sharedId)
  const [dropActive, setDropActive] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { company: '', name: 'Kingstondoesit', industry: 'SaaS', size: 'Mid-market' } })
  const company = watch('company')
  const name = watch('name')
  const industry = watch('industry')
  const size = watch('size')
  const selectedData = useMemo(() => industryData[sharedId ? active?.industry || industry : industry], [active?.industry, industry, sharedId])

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }, [])

  useEffect(() => {
    const list = readDemos()
    setDemos(list)
    if (sharedId) {
      const selected = list.find((demo) => demo.id === sharedId)
      if (selected) { setActive(selected); reset({ company: selected.company, name: selected.name, industry: selected.industry, size: selected.size as FormValues['size'] }) }
      setShareResolved(true)
    }
  }, [reset, sharedId])

  const setLogoFromFile = useCallback((file?: File) => {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(file.type) && !/\.svg$/i.test(file.name)) { setLogoError('Use a PNG, JPG, or SVG file.'); return }
    if (file.size > 2 * 1024 * 1024) { setLogoError('Your logo must be smaller than 2 MB.'); return }
    setLogoError('')
    const reader = new FileReader()
    reader.onload = () => setActive((current) => current ? { ...current, logo: String(reader.result) } : { id: '', company: company || '', name: name || '', industry, size, createdAt: Date.now(), logo: String(reader.result) })
    reader.readAsDataURL(file)
  }, [company, name, industry, size])

  const generate = async (values: FormValues) => {
    setLoading(true); setStorageError(false)
    await new Promise((resolve) => setTimeout(resolve, 650))
    const demo: Demo = { id: nanoid(10), company: values.company, name: values.name, industry: values.industry, size: values.size, logo: active?.logo, createdAt: Date.now() }
    try {
      const next = [demo, ...readDemos()].slice(0, 5)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setDemos(next); setActive(demo); setView('Dashboard')
    } catch { setStorageError(true) }
    setLoading(false)
  }
  const clearHistory = () => { localStorage.removeItem(STORAGE_KEY); setDemos([]); setStorageError(false) }
  const share = async () => {
    if (!active?.id) return
    try { await navigator.clipboard.writeText(`${window.location.origin}/demo/${active.id}`); setCopied(true); window.setTimeout(() => setCopied(false), 2400) } catch { setCopied(false) }
  }
  const loadDemo = (demo: Demo) => { setActive(demo); reset({ company: demo.company, name: demo.name, industry: demo.industry, size: demo.size as FormValues['size'] }); setView('Dashboard') }
  const formCompany = company || 'Acme Corporation'
  const previewCompany = sharedId ? active?.company || formCompany : formCompany
  const previewName = sharedId ? active?.name || name || 'Alex' : name || 'Alex'
  const previewIndustry = sharedId ? active?.industry || industry : industry
  const logo = active?.logo

  return <main className="studio-shell">
    <header className="topbar"><a className="brand" href="/" aria-label="Showcase home"><span className="brand-mark"><Sparkles size={18} /></span><span>showcase<span className="brand-period">.</span></span></a><div className="topbar-right"><span className="workspace-label"><span className="online-dot" />Workspace</span><button className="help-button" aria-label="Help"><CircleHelp size={18} /></button><div className="avatar">JD</div></div></header>
    {sharedId ? <section className="shared-banner"><Link2 size={16} /> You&apos;re viewing a personalized product demo <a href="/">Create your own <ArrowRight size={14} /></a></section> : null}
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> DEMO BUILDER</div><h1>{sharedId ? `A closer look for ${active?.company || 'your team'}` : 'Make it feel like theirs.'}</h1><p>{sharedId ? 'Explore a tailored product experience, created just for your team.' : 'Create a product experience that feels right at home for every prospect.'}</p></div><div className="heading-note"><span className="heading-note-icon"><Clock3 size={16} /></span><span>Usually takes <strong>under 5 minutes</strong></span></div></div>
    <div className="workspace-grid">
      {!sharedId && <aside className="setup-column"><div className="section-title"><div><span className="step-chip">SETUP</span><h2>Prospect details</h2></div><span className="required-note">* Required</span></div>
        <form onSubmit={handleSubmit(generate)} className="setup-form" noValidate>
          <div className="form-field"><label htmlFor="company">Company name <span>*</span></label><div className={`input-wrap ${errors.company ? 'invalid' : ''}`}><Building2 size={17} /><input id="company" placeholder="e.g. Acme Corporation" aria-invalid={!!errors.company} {...register('company')} /></div>{errors.company && <p className="field-error">{errors.company.message}</p>}</div>
          <div className="form-field"><label htmlFor="name">Recipient name <span>*</span></label><div className={`input-wrap ${errors.name ? 'invalid' : ''}`}><Sparkles size={17} /><input id="name" placeholder="e.g. Alex" aria-invalid={!!errors.name} {...register('name')} /></div>{errors.name && <p className="field-error">{errors.name.message}</p>}</div>
          <div className="form-field"><label>Company logo <span className="optional">Optional</span></label><button type="button" className={`upload-zone ${dropActive ? 'drop-active' : ''}`} onClick={() => fileInput.current?.click()} onDragOver={(event) => { event.preventDefault(); setDropActive(true) }} onDragLeave={() => setDropActive(false)} onDrop={(event) => { event.preventDefault(); setDropActive(false); setLogoFromFile(event.dataTransfer.files[0]) }}><span className="upload-icon"><CloudUpload size={19} /></span><span className="upload-copy"><strong>Drop your logo here</strong><small>or <u>browse files</u> · PNG, JPG, SVG · up to 2 MB</small></span><input ref={fileInput} type="file" accept="image/png,image/jpeg,image/svg+xml" hidden onChange={(event) => setLogoFromFile(event.target.files?.[0])} /></button>{logoError && <p className="field-error">{logoError}</p>}{logo && <div className="logo-ready"><img src={logo} alt="Uploaded company logo preview" /><span>Logo ready to use</span><button type="button" aria-label="Remove logo" onClick={() => setActive((current) => current ? { ...current, logo: undefined } : null)}><X size={14} /></button></div>}</div>
          <div className="form-field"><label htmlFor="industry">Industry</label><div className="select-wrap"><select id="industry" {...register('industry')}>{Object.keys(industryData).map((name) => <option key={name}>{name}</option>)}</select><ChevronDown size={16} /></div><p className="field-hint">We&apos;ll tailor the metrics and sample data.</p></div>
          <fieldset className="form-field size-field"><legend>Company size</legend><div className="size-options">{(['SMB', 'Mid-market', 'Enterprise'] as const).map((option) => <label className={`size-option ${size === option ? 'selected' : ''}`} key={option}><input type="radio" value={option} {...register('size')} /><span className="radio-dot" /><span>{option}</span></label>)}</div></fieldset>
          <button className="generate-button" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17} /> Building your demo...</> : <><Sparkles size={16} /> {active ? 'Update demo' : 'Generate demo'} <ArrowRight size={16} /></>}</button>
          {storageError && <div className="storage-alert" role="alert"><p>Browser storage is full. Clear your older demos and try again.</p><button type="button" onClick={clearHistory}>Clear demo history</button></div>}
        </form>
        <div className="history-section"><div className="history-heading"><div><h3>Recent demos</h3><span>Saved on this device · 30 days</span></div><span className="history-count">{demos.length}/5</span></div>{demos.length ? <div className="history-list">{demos.map((demo) => <button key={demo.id} className={`history-item ${active?.id === demo.id ? 'history-active' : ''}`} onClick={() => loadDemo(demo)}><span className="history-logo">{demo.logo ? <img src={demo.logo} alt="" /> : demo.company.slice(0, 1).toUpperCase()}</span><span className="history-meta"><strong>{demo.company}</strong><small>{demo.industry} · {demo.size}</small></span><span className="history-time">{Math.max(0, Math.floor((Date.now() - demo.createdAt) / 86400000))}d</span></button>)}</div> : <div className="history-empty"><span><Clock3 size={16} /></span><p>Your demos will show up here.</p></div>}</div>
      </aside>}
      <section className={`preview-column ${sharedId ? 'shared-preview' : ''}`} aria-label="Live demo preview"><div className="preview-toolbar"><div className="preview-label"><span className="live-dot" /><span>{sharedId ? 'PROSPECT VIEW' : 'LIVE PREVIEW'}</span></div><div className="preview-actions"><span className="screen-label"><Globe2 size={14} /> Responsive preview</span>{active && !sharedId && <button className={`share-button ${copied ? 'copied' : ''}`} onClick={share}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Link copied!' : 'Share demo'}</button>}</div></div>
        {sharedId && !active ? shareResolved ? <div className="not-found"><span><Link2 size={22} /></span><h2>This demo isn&apos;t available here</h2><p>Demo links use browser storage and can only be opened on the device where they were created.</p><a href="/">Back to demo builder <ArrowRight size={15} /></a></div> : <div className="not-found loading-demo"><LoaderCircle className="spin" size={20} /><h2>Loading personalized demo</h2><p>Retrieving this demo from this browser.</p></div> : <div className="product-frame"><div className="product-topbar"><div className="product-brand">{logo ? <img src={logo} alt={`${previewCompany} logo`} /> : <span className="product-logo">{previewCompany.slice(0, 1).toUpperCase()}</span>}<strong>{previewCompany}</strong><span className="product-divider" /><span className="product-suite">NEXUS <span>PLATFORM</span></span></div><div className="product-user"><span className="status-tag"><span /> All systems operational</span><div className="mini-avatar">AC</div></div></div>
          <div className="product-body"><nav className="product-nav" aria-label="Demo views">{(['Dashboard', 'Analytics', 'Workflow'] as const).map((item) => { const Icon = item === 'Dashboard' ? LayoutDashboard : item === 'Analytics' ? BarChart3 : Workflow; return <button key={item} className={view === item ? 'nav-selected' : ''} onClick={() => setView(item)}><Icon size={16} />{item}</button> })}<div className="nav-bottom"><span><ShieldCheck size={15} /> Secure workspace</span></div></nav>
            <div className="product-content"><div className="product-heading"><div><div className="crumb">OVERVIEW <span>/</span> {view.toUpperCase()}</div><h2>{view === 'Dashboard' ? `${greeting}, ${previewName}` : view === 'Analytics' ? 'Performance analytics' : 'Workflow overview'}</h2><p>Here&apos;s what&apos;s happening with your {previewIndustry.toLowerCase()} operations.</p></div><button className="date-filter">Last 30 days <ChevronDown size={14} /></button></div>
              {view === 'Dashboard' && <><div className="metric-grid">{selectedData.metrics.map((metric, index) => <article className="metric-card" key={metric}><div className="metric-top"><span>{metric}</span><MoreHorizontal size={17} /></div><strong className="metric-value">{selectedData.values[index]}</strong><div className="metric-change"><span><ArrowUpRight size={13} /> {selectedData.change[index]}</span> vs. last month</div><div className="sparkline" aria-hidden="true">{selectedData.series.slice(-6).map((n, idx) => <i key={idx} style={{ height: `${n}%` }} />)}</div></article>)}</div>
                <div className="data-panels"><article className="chart-panel"><div className="panel-heading"><div><h3>{selectedData.label}</h3><p>Performance over time</p></div><button><MoreHorizontal size={17} /></button></div><div className="chart-value">{selectedData.values[0]} <span><ArrowUpRight size={13} /> {selectedData.change[0]}</span></div><div className="chart-area"><div className="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span></div><div className="chart-plot"><div className="chart-grid"><i/><i/><i/><i/></div><div className="chart-bars">{selectedData.series.map((height, index) => <div key={index} className="bar-track"><i style={{ height: `${height}%` }} /></div>)}</div><div className="chart-x"><span>May 01</span><span>May 10</span><span>May 20</span><span>May 30</span></div></div></div></article>
                  <article className="activity-panel"><div className="panel-heading"><div><h3>Recent activity</h3><p>Latest across your workspace</p></div><button><MoreHorizontal size={17} /></button></div><div className="activity-list"><div><span className="activity-icon blue"><Activity size={14} /></span><span><strong>Report generated</strong><small>Operations summary · 12m ago</small></span></div><div><span className="activity-icon green"><Check size={14} /></span><span><strong>Target achieved</strong><small>Monthly efficiency · 1h ago</small></span></div><div><span className="activity-icon purple"><FileBarChart2 size={14} /></span><span><strong>New data synced</strong><small>Production line 04 · 3h ago</small></span></div></div></article></div>
                <article className="table-panel"><div className="panel-heading"><div><h3>Top performing accounts</h3><p>By {previewIndustry === 'Manufacturing' ? 'on-time production' : 'monthly performance'}</p></div><button className="view-all">View all <ArrowRight size={14} /></button></div><div className="table-wrap"><table><thead><tr><th>ACCOUNT</th><th>SEGMENT</th><th>PERFORMANCE</th><th>CHANGE</th></tr></thead><tbody>{selectedData.table.map((row, index) => <tr key={row[0]}><td><span className="account-mark">{row[0].slice(0, 1)}</span>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td><span className="table-positive"><ArrowUpRight size={12} /> {selectedData.change[index]}</span></td></tr>)}</tbody></table></div></article></>}
              {view === 'Analytics' && <div className="alternate-view"><div className="analytics-summary"><span className="analytics-icon"><BarChart3 size={20} /></span><div><span>INDUSTRY BENCHMARK</span><strong>{selectedData.values[0]}</strong><small>{selectedData.metrics[0]} <b>+{selectedData.change[0]}</b></small></div></div><article className="chart-panel analytics-chart"><div className="panel-heading"><div><h3>Trend analysis</h3><p>Monthly performance · last 12 months</p></div><button><MoreHorizontal size={17} /></button></div><div className="chart-value">{selectedData.values[0]} <span><ArrowUpRight size={13} /> {selectedData.change[0]}</span></div><div className="chart-area"><div className="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span></div><div className="chart-plot"><div className="chart-grid"><i/><i/><i/><i/></div><div className="chart-bars">{selectedData.series.map((height, index) => <div key={index} className="bar-track"><i style={{ height: `${height}%` }} /></div>)}</div><div className="chart-x"><span>May 01</span><span>May 10</span><span>May 20</span><span>May 30</span></div></div></div></article></div>}
              {view === 'Workflow' && <div className="workflow-view"><div className="workflow-intro"><span className="workflow-icon"><Workflow size={19} /></span><div><h3>Active workflows</h3><p>Automations keeping your team in sync.</p></div><button className="new-workflow"><Plus size={14} /> New workflow</button></div>{[['Production efficiency report', 'Runs every Monday at 9:00 AM', 'Active', '98.4%'], ['Quality assurance alerts', 'Triggered when a threshold is reached', 'Active', '100%'], ['Monthly operations review', 'Runs on the first of each month', 'Paused', '96.2%']].map((item, index) => <div className="workflow-row" key={item[0]}><span className={`workflow-row-icon icon-${index}`}><Workflow size={16} /></span><span className="workflow-row-copy"><strong>{item[0]}</strong><small>{item[1]}</small></span><span className={`workflow-state ${item[2] === 'Active' ? 'state-active' : 'state-paused'}`}><i />{item[2]}</span><span className="workflow-success">{item[3]}<small>success rate</small></span><button aria-label={`More options for ${item[0]}`} className="row-more"><MoreHorizontal size={17} /></button></div>)}<div className="workflow-footer"><span><Check size={15} /> All workflows are up to date</span><a href="#workflow">View activity <ArrowRight size={14} /></a></div></div>}
              <div className="product-footer"><span>© 2025 Nexus Platform</span><span><span className="footer-status" /> Live data synced just now</span></div>
            </div>
          </div></div>}
        {!sharedId && <p className="preview-footnote"><ShieldCheck size={14} /> This is a safe, sample environment. No real prospect data is used.</p>}
      </section>
    </div>
    <footer className="app-footer"><span>Built for better conversations.</span><a href="#help">Need a hand? <ArrowRight size={13} /></a></footer>
  </main>
}
