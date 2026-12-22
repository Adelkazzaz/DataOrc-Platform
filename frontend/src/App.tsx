import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  CircleDot,
  CloudSun,
  Database,
  Download,
  Globe2,
  Info,
  LayoutDashboard,
  Leaf,
  Menu,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  ThermometerSun,
  X,
  Zap,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ScatterShapeProps } from 'recharts'
import type { Anomaly, Country, MonthlyPoint, Source, ViewKey } from './data/demoData'
import { dataClient } from './lib/dataClient'

type DashboardData = ReturnType<typeof dataClient.getOverview>
type MetricDefinition = ReturnType<typeof dataClient.getTrust>['metricDefinitions'][number]

const routeByView: Record<ViewKey, string> = { overview: '/', country: '/country', climate: '/climate', anomalies: '/anomalies', trust: '/trust' }

function viewFromPath(pathname: string): ViewKey {
  const match = (Object.entries(routeByView) as Array<[ViewKey, string]>).find(([, path]) => path === pathname)
  return match?.[0] ?? 'overview'
}

function visibleSeries(series: MonthlyPoint[], range: string) {
  if (range === '3 months') return series.slice(-3)
  if (range === '6 months') return series.slice(-6)
  return series
}

function downloadCsv(filename: string, rows: Array<Array<string | number>>) {
  const csv = rows.map((row) => row.map((value) => {
    const text = typeof value === 'string' && /^[=+@-]/.test(value) ? `'${value}` : String(value)
    return `"${text.replace(/"/g, '""')}"`
  }).join(',')).join(String.fromCharCode(13, 10))
  const blob = new Blob([String.fromCharCode(0xfeff), csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function mean(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
}

function summarizeSources(sourceList: Source[]) {
  const reviewCount = sourceList.filter((source) => source.status === 'Review').length
  const count = sourceList.length
  return {
    quality: count ? mean(sourceList.map((source) => source.quality)).toFixed(1) : '—',
    status: !count ? 'No sample sources' : reviewCount ? 'Review required' : 'Healthy',
    description: !count ? 'No sample sources match this filter.' : reviewCount ? `${reviewCount} of ${count} sample source${count === 1 ? '' : 's'} need${reviewCount === 1 ? 's' : ''} review.` : `All ${count} sample source${count === 1 ? ' is' : 's are'} marked healthy.`,
  }
}

const navItems: Array<{ key: ViewKey; label: string; icon: typeof LayoutDashboard; section?: string }> = [
  { key: 'overview', label: 'Global overview', icon: LayoutDashboard },
  { key: 'country', label: 'Country explorer', icon: Globe2 },
  { key: 'climate', label: 'Climate × energy', icon: CloudSun, section: 'Explore' },
  { key: 'anomalies', label: 'Anomaly center', icon: AlertTriangle },
  { key: 'trust', label: 'Data trust', icon: ShieldCheck, section: 'Operate' },
]

const chartTooltip = {
  contentStyle: { background: '#18232d', border: '1px solid #2d3c49', borderRadius: 12, color: '#f5f7f8', fontSize: 12 },
  itemStyle: { color: '#f5f7f8' },
  labelStyle: { color: '#9baab5', marginBottom: 4 },
}

function App() {
  const dashboardData = useMemo(() => dataClient.getOverview(), [])
  const trustData = useMemo(() => dataClient.getTrust(), [])
  const [activeView, setActiveView] = useState<ViewKey>(() => viewFromPath(window.location.pathname))
  const [selectedCountry, setSelectedCountry] = useState('DEU')
  const [range, setRange] = useState('12 months')
  const [region, setRegion] = useState('All regions')
  const [source, setSource] = useState('All sources')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const filteredCountries = useMemo(() => {
    return region === 'All regions' ? dashboardData.countries : dashboardData.countries.filter((country) => country.region === region)
  }, [dashboardData.countries, region])
  const trendCountries = useMemo(() => filteredCountries.filter((country) => Boolean(dashboardData.countryTrends[country.code]?.length)), [filteredCountries, dashboardData.countryTrends])
  const overviewMonthlySeries = useMemo(() => dashboardData.monthlySeries.map((point, index) => {
    const monthPoints = trendCountries.map((country) => dashboardData.countryTrends[country.code]?.[index]).filter((item): item is MonthlyPoint => Boolean(item))
    return {
      ...point,
      demand: mean(monthPoints.map((item) => item.demand)),
      renewable: mean(monthPoints.map((item) => item.renewable)),
      temperature: mean(monthPoints.map((item) => item.temperature)),
      carbon: mean(monthPoints.map((item) => item.carbon)),
      precipitation: mean(monthPoints.map((item) => item.precipitation)),
    }
  }), [dashboardData.countryTrends, dashboardData.monthlySeries, trendCountries])

  const filteredSeries = useMemo(() => visibleSeries(dashboardData.monthlySeries, range), [dashboardData.monthlySeries, range])
  const visibleSources = useMemo(() => source === 'All sources' ? dashboardData.sources : dashboardData.sources.filter((item) => item.name === source), [dashboardData.sources, source])
  const visibleAnomalies = useMemo(() => region === 'All regions' ? dashboardData.anomalies : dashboardData.anomalies.filter((item) => dashboardData.countries.find((country) => country.code === item.code)?.region === region), [dashboardData.anomalies, dashboardData.countries, region])

  const matchingCountries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []
    return dashboardData.countries.filter((country) => `${country.name} ${country.code}`.toLowerCase().includes(query)).slice(0, 6)
  }, [dashboardData.countries, searchQuery])

  const viewTitle = navItems.find((item) => item.key === activeView)?.label ?? 'Global overview'
  const viewKicker = activeView === 'overview' ? 'Signal room · sample-country pulse' : activeView === 'trust' ? 'Operational layer · provenance' : 'Signal room · decision workspace'

  useEffect(() => {
    const onPopState = () => setActiveView(viewFromPath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function updateRegion(nextRegion: string) {
    const nextCountries = nextRegion === 'All regions' ? dashboardData.countries : dashboardData.countries.filter((country) => country.region === nextRegion)
    setRegion(nextRegion)
    if (nextCountries.length && !nextCountries.some((country) => country.code === selectedCountry)) {
      setSelectedCountry(nextCountries[0].code)
    }
  }

  function navigate(key: ViewKey) {
    setActiveView(key)
    window.history.pushState({}, '', routeByView[key])
    setSidebarOpen(false)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-orc" aria-hidden="true"><span /> <span /> <span /></div>
          <div>
            <div className="brand-name">DataOrc</div>
            <div className="brand-subtitle">Climate intelligence</div>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <div className="workspace-chip">DEMO WORKSPACE <span className="chip-chevron">⌄</span></div>

        <nav className="main-nav" aria-label="Dashboard navigation">
          <div className="nav-section-label">Workspace</div>
          {navItems.map((item, index) => {
            const Icon = item.icon
            return (
              <div key={item.key}>
                {item.section && <div className="nav-section-label nav-section-spaced">{item.section}</div>}
                <button className={`nav-item ${activeView === item.key ? 'active' : ''}`} onClick={() => navigate(item.key)}>
                  <Icon size={17} strokeWidth={activeView === item.key ? 2.4 : 1.7} />
                  <span>{item.label}</span>
                  {item.key === 'anomalies' && <span className="nav-count">4</span>}
                  {activeView === item.key && <span className="nav-active-line" />}
                </button>
              </div>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="pipeline-card">
            <div className="pipeline-card-top">Demo pipeline</div>
            <div className="pipeline-meta"><span>4 sample sources</span><span>static data</span></div>
          </div>
          <button className="nav-item quiet"><Settings2 size={17} /><span>Workspace settings</span></button>
          <div className="sidebar-footnote"><span>v0.1.0 · demo data</span><span>UTC</span></div>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation overlay" />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
            <div className="breadcrumbs"><span>DataOrc</span><span className="breadcrumb-slash">/</span><strong>{viewTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" onClick={() => { setSearchOpen((open) => !open); setSearchQuery('') }} aria-label="Search"><Search size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><span /></button>
            <div className="avatar">AM</div>
          </div>
        </header>

        <div className="page-wrap">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-mark" /> {viewKicker}</div>
              <h1>{activeView === 'overview' ? <>The pulse of <em>energy</em> is changing.</> : viewTitle}</h1>
              <p className="page-description">{activeView === 'overview' ? 'Averages across sample countries with monthly trend data for the selected region.' : getViewDescription(activeView)}</p>
            </div>
            <div className="heading-actions">
              <button className="secondary-button" onClick={() => {}}><Download size={15} /> Export view</button>
              <span className="secondary-button"><Database size={15} /> Demo data</span>
            </div>
          </section>

          {searchOpen && <>
            <div className="search-drawer" role="search"><Search size={17} /><input autoFocus aria-label="Search countries" placeholder="Search countries by name or code" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') { setSearchOpen(false); setSearchQuery('') } }} /><kbd aria-hidden="true">ESC</kbd></div>
            {searchQuery.trim() && <div className="search-results" role="group" aria-label="Country search results">{matchingCountries.length ? matchingCountries.map((country) => <button key={country.code} type="button" className="search-result" onClick={() => { setSelectedCountry(country.code); navigate('country'); setSearchOpen(false); setSearchQuery('') }}><strong>{country.name}</strong><span>{country.code} · {country.region}</span></button>) : <div className="search-empty">No matching countries in the demo data.</div>}</div>}
          </>}

          <FilterBar range={range} setRange={setRange} region={region} setRegion={updateRegion} source={source} setSource={setSource} resultCount={filteredCountries.length} onReset={() => { setRange('12 months'); setRegion('All regions'); setSource('All sources') }} />

          {activeView === 'overview' && <OverviewView filteredCountries={filteredCountries} trendCountries={trendCountries} monthlyData={visibleSeries(overviewMonthlySeries, range)} sourceList={visibleSources} />}
          {activeView === 'country' && <CountryView dataset={dashboardData} selectedCountry={selectedCountry} setSelectedCountry={setSelectedCountry} region={region} range={range} />}
          {activeView === 'climate' && <ClimateView dataset={dashboardData} metricDefinitions={trustData.metricDefinitions} monthlyData={filteredSeries} region={region} />}
          {activeView === 'anomalies' && <AnomaliesView anomalyList={visibleAnomalies} />}
          {activeView === 'trust' && <TrustView sourceList={visibleSources} />}
        </div>
      </main>
    </div>
  )
}

function getViewDescription(view: ViewKey) {
  const descriptions: Record<ViewKey, string> = {
    overview: 'A living view of how climate, economies, and electrons move together.',
    country: 'Move from the global signal to the story inside one country.',
    climate: 'Explore the relationship between weather patterns and energy systems.',
    anomalies: 'The moments that deserve a closer look, before they become a trend.',
    trust: 'Know where each number came from, how fresh it is, and how much to trust it.',
  }
  return descriptions[view]
}

function FilterBar({ range, setRange, region, setRegion, source, setSource, resultCount, onReset }: { range: string; setRange: (value: string) => void; region: string; setRegion: (value: string) => void; source: string; setSource: (value: string) => void; resultCount: number; onReset: () => void }) {
  return (
    <div className="filter-bar">
      <div className="filter-context"><span className="filter-label">Filters</span><span className="filter-separator" /><span className="filter-result">Showing {resultCount} sample countries</span></div>
      <div className="filter-controls">
        <FilterSelect label="Time range" value={range} options={['12 months', '6 months', '3 months', 'This year']} onChange={setRange} />
        <FilterSelect label="Region" value={region} options={['All regions', 'Europe', 'Asia', 'North America', 'South America', 'Africa', 'Oceania']} onChange={setRegion} />
        <FilterSelect label="Source" value={source} options={['All sources', 'NASA POWER', 'Ember', 'World Bank', 'OWID Energy']} onChange={setSource} />
        <button className="reset-filter" onClick={onReset}>Reset</button>
      </div>
    </div>
  )
}

function FilterSelect({ value, options, onChange, label }: { value: string; options: string[]; onChange: (value: string) => void; label: string }) {
  return <label className="filter-select"><select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} /></label>
}

function OverviewView({ filteredCountries, trendCountries, monthlyData, sourceList }: { filteredCountries: Country[]; trendCountries: Country[]; monthlyData: MonthlyPoint[]; sourceList: Source[] }) {
  const topCountries = [...filteredCountries].sort((a, b) => b.renewableShare - a.renewableShare).slice(0, 5)
  const sourceSummary = summarizeSources(sourceList)
  const metricMean = (select: (country: Country) => number) => trendCountries.length ? mean(trendCountries.map(select)).toFixed(1) : '—'
  const sampleScope = trendCountries.length ? `mean of ${trendCountries.length} sample countries` : 'no trend data for this region'
  return (
    <>
      <div className="kpi-grid">
        <KpiCard label="Renewable share" value={metricMean((country) => country.renewableShare)} unit="%" trend="—" trendLabel={sampleScope} icon={Leaf} tone="lime" />
        <KpiCard label="Electricity demand" value={metricMean((country) => country.demand)} unit="TWh" trend="—" trendLabel={sampleScope} icon={Zap} tone="teal" />
        <KpiCard label="Carbon intensity" value={metricMean((country) => country.carbonIntensity)} unit="gCO₂/kWh" trend="—" trendLabel={sampleScope} icon={Activity} tone="orange" />
        <KpiCard label="Data freshness" value="Demo" unit="static sample data" trend="—" trendLabel="no live sync configured" icon={ShieldCheck} tone="violet" />
      </div>

      <div className="content-grid grid-main">
        <section className="panel trend-panel">
          <PanelHeader title="Energy transition pulse" eyebrow={trendCountries.length ? `Mean of ${trendCountries.length} trend series` : 'No regional trend data'} action="View detail" />
          <div className="legend-row"><span><i className="legend-dot lime" /> Renewable share</span><span><i className="legend-dot orange" /> Electricity demand</span><span className="legend-note">{trendCountries.length ? 'Monthly average · 2025' : 'No data for this region'}</span></div>
          {trendCountries.length ? <div className="chart-large"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={monthlyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs><linearGradient id="renewableFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a7e84b" stopOpacity={0.28} /><stop offset="100%" stopColor="#a7e84b" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#26343f" vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" domain={['auto', 'auto']} tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
            <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}`} />
            <Tooltip {...chartTooltip} formatter={(value, name) => { const numeric = Number(value ?? 0); const label = String(name); return [label === 'renewable' ? `${numeric}%` : `${numeric} TWh`, label === 'renewable' ? 'Renewable share' : 'Demand'] }} />
            <Area yAxisId="left" type="monotone" dataKey="renewable" stroke="#a7e84b" strokeWidth={2.5} fill="url(#renewableFill)" dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="demand" stroke="#ff9b62" strokeWidth={2.2} dot={false} />
          </ComposedChart></ResponsiveContainer></div> : <div className="chart-large chart-empty" role="status">No country trend series are available for this region in the demo dataset.</div>}
          <div className="chart-caption"><span><strong>{trendCountries.length}</strong> trend series averaged</span><span>Selected-region sample data</span></div>
        </section>

        <section className="panel signal-panel">
          <PanelHeader title="Signal summary" eyebrow="What changed" action="Open notebook" />
          <div className="signal-list">
            <SignalItem icon={ThermometerSun} tone="orange" label="Climate pressure" value="+1.7°C" detail="Average temperature anomaly" direction="up" />
            <SignalItem icon={Leaf} tone="lime" label="Renewable momentum" value="+4.6%" detail="Year-over-year share gain" direction="up" />
            <SignalItem icon={Zap} tone="teal" label="Demand intensity" value="−2.1%" detail="Energy per $1k GDP" direction="down" />
          </div>
          <div className="signal-callout"><Sparkles size={16} /><span><strong>The useful signal:</strong> warmer months are coinciding with a cleaner, not dirtier, grid.</span></div>
        </section>
      </div>

      <div className="content-grid grid-bottom">
        <section className="panel leaderboard-panel">
          <PanelHeader title="Renewable leaders" eyebrow="Share of generation" action="Compare all" />
          <div className="leaderboard-list">{topCountries.map((country, index) => <div className="leader-row" key={country.code}><span className="leader-rank">0{index + 1}</span><div className="country-avatar">{country.code.slice(0, 1)}</div><div className="leader-name"><strong>{country.name}</strong><span>{country.region}</span></div><div className="leader-bar"><span style={{ width: `${country.renewableShare}%` }} /></div><strong className="leader-value">{country.renewableShare}%</strong><span className={`status-tag ${country.status.toLowerCase()}`}>{country.status}</span></div>)}</div>
        </section>

        <section className="panel quality-panel">
          <PanelHeader title="Data trust" eyebrow="Sample source status" action="Open center" />
          <div className="quality-score"><div className="score-ring"><div><strong>{sourceSummary.quality}</strong><span>/ 100</span></div></div><div><strong>{sourceSummary.status}</strong><p>{sourceSummary.description}</p></div></div>
          <div className="mini-source-list">{sourceList.map((source) => <div key={source.name} className="mini-source"><span className="source-status" style={{ background: source.color }} /><span>{source.name}</span><span className="mini-source-value">{source.status} · {source.quality}%</span></div>)}</div>
        </section>
      </div>
    </>
  )
}

function CountryView({ dataset, selectedCountry, setSelectedCountry, region, range }: { dataset: DashboardData; selectedCountry: string; setSelectedCountry: (value: string) => void; region: string; range: string }) {
  const availableCountries = region === 'All regions' ? dataset.countries : dataset.countries.filter((item) => item.region === region)
  const country = availableCountries.find((item) => item.code === selectedCountry) ?? availableCountries[0] ?? dataset.countries[0]
  const countryTrend = dataset.countryTrends[country.code]
  const trend = countryTrend ? visibleSeries(countryTrend, range) : []
  const peers = dataset.countries.filter((item) => item.region === country.region).slice(0, 4)
  const downloadCountryTrend = () => downloadCsv(`${country.code.toLowerCase()}-country-trend.csv`, [
    ['Month', 'Renewable share (%)', 'Electricity demand (TWh)'],
    ...trend.map((point) => [point.month, point.renewable, point.demand]),
  ])
  return (
    <>
      <section className="country-toolbar panel"><div><div className="eyebrow small"><span className="eyebrow-mark" /> Selected geography</div><h2 className="country-title">{country.name} <span>{country.code}</span></h2></div><label className="country-picker"><Globe2 size={16} /><select aria-label="Country" value={country.code} onChange={(event) => setSelectedCountry(event.target.value)}>{availableCountries.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select><ChevronDown size={15} /></label></section>
      <div className="kpi-grid country-kpis"><KpiCard label="Renewable share" value={`${country.renewableShare}%`} trend={`+${country.delta}%`} trendLabel="year-over-year" icon={Leaf} tone="lime" /><KpiCard label="Electricity demand" value={`${country.demand}`} unit="TWh / month" trend="−1.8%" trendLabel="vs. last month" icon={Zap} tone="teal" negative /><KpiCard label="Carbon intensity" value={`${country.carbonIntensity}`} unit="gCO₂/kWh" trend="−8.4%" trendLabel="vs. baseline" icon={Activity} tone="orange" negative /><KpiCard label="Temperature" value={`${country.temperature}°`} unit="annual mean" trend="+1.7°" trendLabel="anomaly" icon={ThermometerSun} tone="violet" /> </div>
      <div className="content-grid grid-main"><section className="panel trend-panel"><PanelHeader title="Country signal" eyebrow={trend.length ? 'Monthly trend · 2025' : 'Trend unavailable'} action={trend.length ? 'Download CSV' : undefined} onAction={downloadCountryTrend} />{trend.length > 0 && <div className="legend-row"><span><i className="legend-dot lime" /> Renewable share</span><span><i className="legend-dot teal" /> Demand</span><span className="legend-note">Source: Ember + NASA POWER</span></div>}{trend.length ? <div className="chart-large"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid stroke="#26343f" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis yAxisId="left" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} /><YAxis yAxisId="right" orientation="right" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip {...chartTooltip} /><Line yAxisId="left" dataKey="renewable" type="monotone" stroke="#a7e84b" strokeWidth={2.5} dot={false} /><Area yAxisId="right" dataKey="demand" type="monotone" stroke="#7ddfd0" fill="#7ddfd0" fillOpacity={0.08} strokeWidth={2} /></LineChart></ResponsiveContainer></div> : <div className="chart-large chart-empty" role="status">Monthly trend data is not available for {country.name} in this demo dataset.</div>}<div className="chart-caption"><span><strong>{country.name}</strong> is in the <span className="text-lime">top 20%</span> for renewable momentum.</span><span>Explore the relationship <ArrowUpRight size={14} /></span></div></section><section className="panel profile-panel"><PanelHeader title="Profile read" eyebrow="Context at a glance" /><div className="profile-copy"><div className="profile-icon"><Globe2 size={22} /></div><p>{country.name} is showing a <strong>{country.status.toLowerCase()}</strong> transition profile. Renewable share is up <strong>{country.delta}%</strong> year-over-year while average carbon intensity remains at <strong>{country.carbonIntensity} gCO₂/kWh</strong>.</p></div><div className="profile-facts"><div><span>Region</span><strong>{country.region}</strong></div><div><span>GDP</span><strong>${country.gdp}T</strong></div><div><span>Mean temp</span><strong>{country.temperature}°C</strong></div></div><div className="profile-note"><Info size={14} /><span>Figures combine monthly electricity data with daily climate features.</span></div></section></div>
      <section className="panel peer-panel"><PanelHeader title="Regional peers" eyebrow={`${country.region} · renewable share`} action="Open comparison" /><div className="peer-grid">{peers.map((peer) => <div className="peer-card" key={peer.code}><div className="peer-card-top"><span className="country-avatar">{peer.code.slice(0, 1)}</span><span className={`status-tag ${peer.status.toLowerCase()}`}>{peer.status}</span></div><strong>{peer.name}</strong><div className="peer-number">{peer.renewableShare}% <span>renewable</span></div><div className="peer-bar"><span style={{ width: `${peer.renewableShare}%` }} /></div></div>)}</div></section>
    </>
  )
}

function RenewableBubble(props: ScatterShapeProps) {
  const renewableShare = Number(props.payload?.z ?? 0)
  const radius = Math.max(4, Math.sqrt(Math.max(renewableShare, 0)) * 1.2)
  return <circle cx={props.cx} cy={props.cy} r={radius} fill="#a7e84b" />
}

function ClimateView({ dataset, metricDefinitions, monthlyData, region }: { dataset: DashboardData; metricDefinitions: MetricDefinition[]; monthlyData: MonthlyPoint[]; region: string }) {
  const scatterData = region === 'All regions' ? dataset.climateScatter : dataset.climateScatter.filter((point) => dataset.countries.find((country) => country.code === point.code)?.region === region)
  return (
    <>
      <div className="content-grid grid-main climate-top"><section className="panel scatter-panel"><PanelHeader title="Heat ↔ demand relationship" eyebrow="Country-level correlation" action="Change variables" /><div className="legend-row"><span><i className="legend-dot orange" /> Energy demand (TWh)</span><span><i className="legend-dot lime" /> Bubble size = renewable share</span></div><div className="chart-scatter"><ResponsiveContainer width="100%" height="100%"><ScatterChart margin={{ top: 12, right: 20, left: -10, bottom: 12 }}><CartesianGrid stroke="#26343f" strokeDasharray="3 3" /><XAxis type="number" dataKey="x" name="Temperature" unit="°C" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis type="number" dataKey="y" name="Demand" unit=" TWh" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip {...chartTooltip} cursor={{ strokeDasharray: '3 3' }} /><Scatter data={scatterData} fill="#a7e84b" shape={RenewableBubble} /></ScatterChart></ResponsiveContainer></div><div className="chart-caption"><span><strong>0.62 correlation</strong> between heat and electricity demand.</span><span>Correlation ≠ causation <Info size={13} /></span></div></section><section className="panel insight-panel"><PanelHeader title="Analyst notes" eyebrow="Auto-generated from the mart" /><div className="insight-block"><div className="insight-number">01</div><div><strong>Heat is the loudest signal.</strong><p>Across the selected geographies, a 1°C increase in average temperature is associated with a <b>+3.4%</b> lift in electricity demand.</p></div></div><div className="insight-block"><div className="insight-number">02</div><div><strong>Cleaner does not mean cooler.</strong><p>Renewable share is rising even as temperature anomalies persist — led by Europe and South America.</p></div></div><button className="text-button"><BookOpen size={15} /> Read methodology</button></section></div>
      <div className="content-grid grid-bottom"><section className="panel climate-chart-panel"><PanelHeader title="Climate-energy overlay" eyebrow="Global monthly signal" action="Inspect data" /><div className="chart-medium"><ResponsiveContainer width="100%" height="100%"><LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}><CartesianGrid stroke="#26343f" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis yAxisId="temp" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}°`} /><YAxis yAxisId="renew" orientation="right" tick={{ fill: '#7f929f', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} /><Tooltip {...chartTooltip} /><Line yAxisId="temp" dataKey="temperature" stroke="#ff9b62" strokeWidth={2} dot={false} /><Line yAxisId="renew" dataKey="renewable" stroke="#a7e84b" strokeWidth={2.2} dot={false} /></LineChart></ResponsiveContainer></div></section><section className="panel metric-panel"><PanelHeader title="Metric definitions" eyebrow="Semantic layer" /><div className="metric-list">{metricDefinitions.map((metric) => <div key={metric.label} className="metric-row"><div><strong>{metric.label}</strong><span>{metric.definition}</span></div><code>{metric.unit}</code></div>)}</div></section></div>
    </>
  )
}

function AnomaliesView({ anomalyList }: { anomalyList: Anomaly[] }) {
  const [selectedId, setSelectedId] = useState(anomalyList[0]?.id ?? '')
  const selected = anomalyList.find((anomaly) => anomaly.id === selectedId) ?? anomalyList[0]
  if (!selected) return <section className="panel empty-state"><AlertTriangle size={20} /><h2>No anomalies in this region</h2><p>Try switching the region filter to inspect the latest signals.</p></section>
  return <div className="anomaly-layout"><section className="panel anomaly-table-panel"><PanelHeader title="Detected anomalies" eyebrow={`Last 30 days · ${anomalyList.length} signals`} action="Tune detection" /><div className="anomaly-table"><div className="anomaly-row anomaly-header"><span>Signal</span><span>Metric</span><span>Value</span><span>When</span></div>{anomalyList.map((anomaly) => <button key={anomaly.id} className={`anomaly-row anomaly-button ${selected.id === anomaly.id ? 'selected' : ''}`} onClick={() => setSelectedId(anomaly.id)}><span className="anomaly-signal"><span className={`severity-dot ${anomaly.severity.toLowerCase()}`} /> <strong>{anomaly.country}</strong><small>{anomaly.id}</small></span><span>{anomaly.metric}</span><span className={`anomaly-value ${anomaly.severity.toLowerCase()}`}>{anomaly.value}</span><span className="anomaly-date">{anomaly.when}</span></button>)}</div></section><aside className="panel anomaly-detail"><div className="detail-top"><span className={`severity-pill ${selected.severity.toLowerCase()}`}>{selected.severity} signal</span><span>{selected.id}</span></div><h2>{selected.metric}</h2><p className="detail-country"><span className="country-avatar">{selected.code.slice(0, 1)}</span>{selected.country} · {selected.when}</p><div className="detail-value">{selected.value}<span>vs. baseline</span></div><div className="baseline-row"><span>Observed</span><strong>{selected.value}</strong></div><div className="baseline-row"><span>Expected</span><strong>{selected.baseline}</strong></div><div className="detail-context"><div className="context-label"><CircleDot size={15} /> Context</div><p>{selected.detail}</p></div><button className="primary-button full-button">Open investigation <ArrowUpRight size={15} /></button></aside></div>
}

function TrustView({ sourceList }: { sourceList: Source[] }) {
  const sourceSummary = summarizeSources(sourceList)
  return <><div className="trust-hero panel"><div className="trust-hero-copy"><div className="eyebrow"><span className="eyebrow-mark" /> Data reliability layer</div><h2>Trust every number.</h2><p>DataOrc keeps the full path from source to insight visible — so your analysis can move quickly without losing its footing.</p></div><div className="trust-score-large"><div className="trust-score-circle"><strong>{sourceSummary.quality}</strong><span>/ 100</span></div><div><span>Mean source quality</span><strong>{sourceSummary.status}</strong><small>{sourceSummary.description} Demo values · not live</small></div></div></div><div className="source-grid">{sourceList.map((source) => <div className="panel source-card" key={source.name}><div className="source-card-top"><div className="source-logo" style={{ color: source.color, borderColor: `${source.color}44` }}>{source.name.slice(0, 1)}</div><span className={`status-tag ${source.status.toLowerCase()}`}>{source.status === 'Healthy' ? <Check size={12} /> : <AlertTriangle size={12} />}{source.status}</span></div><h3>{source.name}</h3><p>{source.type}</p><div className="source-stat-row"><div><span>Coverage</span><strong>{source.coverage}</strong></div><div><span>Quality</span><strong>{source.quality}%</strong></div></div><div className="source-freshness"><span className="source-status" style={{ background: source.color }} /> Sample timestamp {source.lastSync}<ArrowUpRight size={14} /></div></div>)}</div><section className="panel lineage-panel"><PanelHeader title="Pipeline lineage" eyebrow="Current data path" action="View dbt docs" /><div className="lineage-flow"><LineageNode label="Source APIs" detail="4 sample sources" tone="muted" /><span className="lineage-arrow">→</span><LineageNode label="Bronze" detail="Raw + immutable" tone="orange" /><span className="lineage-arrow">→</span><LineageNode label="Silver" detail="Typed + clean" tone="teal" /><span className="lineage-arrow">→</span><LineageNode label="Gold marts" detail="4 models" tone="lime" /><span className="lineage-arrow">→</span><LineageNode label="Dashboard" detail="Demo view" tone="violet" /></div></section></>
}

function LineageNode({ label, detail, tone }: { label: string; detail: string; tone: string }) { return <div className={`lineage-node ${tone}`}><span>{label}</span><small>{detail}</small></div> }

function KpiCard({ label, value, unit, trend, trendLabel, icon: Icon, tone, negative }: { label: string; value: string; unit?: string; trend: string; trendLabel: string; icon: typeof Leaf; tone: string; negative?: boolean }) {
  return <div className="kpi-card"><div className="kpi-card-head"><span>{label}</span><span className={`kpi-icon ${tone}`}><Icon size={16} /></span></div><div className="kpi-value">{value} {unit && <small>{unit}</small>}</div><div className="kpi-trend"><span className={negative ? 'trend-good' : 'trend-positive'}>{trend.startsWith('−') ? <ArrowDownRight size={13} /> : trend !== '—' ? <ArrowUpRight size={13} /> : null}{trend}</span><span>{trendLabel}</span></div></div>
}

function PanelHeader({ title, eyebrow, action, onAction }: { title: string; eyebrow: string; action?: string; onAction?: () => void }) { return <div className="panel-header"><div><div className="panel-eyebrow">{eyebrow}</div><h2>{title}</h2></div>{action && <button type="button" className="panel-action" onClick={onAction}>{action} <ArrowUpRight size={13} /></button>}</div> }

function SignalItem({ icon: Icon, tone, label, value, detail, direction }: { icon: typeof Leaf; tone: string; label: string; value: string; detail: string; direction: 'up' | 'down' }) { return <div className="signal-item"><span className={`signal-icon ${tone}`}><Icon size={17} /></span><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><span className={`signal-direction ${direction}`} >{direction === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}</span></div> }

export default App
