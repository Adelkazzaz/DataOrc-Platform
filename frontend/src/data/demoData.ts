export type ViewKey = 'overview' | 'country' | 'climate' | 'anomalies' | 'trust'

export type Country = {
  code: string
  name: string
  region: string
  renewableShare: number
  demand: number
  carbonIntensity: number
  gdp: number
  temperature: number
  delta: number
  status: 'Improving' | 'Stable' | 'Watch'
}

export type MonthlyPoint = {
  month: string
  demand: number
  renewable: number
  temperature: number
  carbon: number
  precipitation: number
}

export type Anomaly = {
  id: string
  severity: 'High' | 'Medium' | 'Low'
  country: string
  code: string
  metric: string
  value: string
  baseline: string
  when: string
  detail: string
}

export type Source = {
  name: string
  type: string
  coverage: string
  lastSync: string
  freshness: string
  quality: number
  status: 'Healthy' | 'Review'
  color: string
}

export const countries: Country[] = [
  { code: 'DEU', name: 'Germany', region: 'Europe', renewableShare: 54.8, demand: 41.2, carbonIntensity: 287, gdp: 4.52, temperature: 10.6, delta: 3.2, status: 'Improving' },
  { code: 'GBR', name: 'United Kingdom', region: 'Europe', renewableShare: 51.9, demand: 29.6, carbonIntensity: 193, gdp: 3.38, temperature: 10.4, delta: 4.8, status: 'Improving' },
  { code: 'USA', name: 'United States', region: 'North America', renewableShare: 26.7, demand: 421.8, carbonIntensity: 367, gdp: 27.72, temperature: 13.7, delta: 1.5, status: 'Stable' },
  { code: 'IND', name: 'India', region: 'Asia', renewableShare: 22.4, demand: 159.3, carbonIntensity: 681, gdp: 3.57, temperature: 25.1, delta: 2.1, status: 'Watch' },
  { code: 'BRA', name: 'Brazil', region: 'South America', renewableShare: 89.2, demand: 62.7, carbonIntensity: 87, gdp: 2.17, temperature: 24.6, delta: 6.2, status: 'Improving' },
  { code: 'AUS', name: 'Australia', region: 'Oceania', renewableShare: 39.8, demand: 22.9, carbonIntensity: 514, gdp: 1.74, temperature: 21.4, delta: -0.8, status: 'Watch' },
  { code: 'JPN', name: 'Japan', region: 'Asia', renewableShare: 25.1, demand: 84.6, carbonIntensity: 461, gdp: 4.21, temperature: 16.2, delta: 0.7, status: 'Stable' },
  { code: 'ZAF', name: 'South Africa', region: 'Africa', renewableShare: 12.4, demand: 25.8, carbonIntensity: 709, gdp: 0.38, temperature: 18.2, delta: -2.5, status: 'Watch' },
]

export const monthlySeries: MonthlyPoint[] = [
  { month: 'Jan', demand: 39.8, renewable: 47.2, temperature: 4.8, carbon: 318, precipitation: 58 },
  { month: 'Feb', demand: 38.6, renewable: 49.1, temperature: 5.2, carbon: 309, precipitation: 52 },
  { month: 'Mar', demand: 35.9, renewable: 51.8, temperature: 8.1, carbon: 294, precipitation: 45 },
  { month: 'Apr', demand: 32.1, renewable: 54.2, temperature: 11.6, carbon: 276, precipitation: 39 },
  { month: 'May', demand: 29.6, renewable: 56.8, temperature: 15.2, carbon: 262, precipitation: 41 },
  { month: 'Jun', demand: 28.8, renewable: 58.4, temperature: 18.9, carbon: 251, precipitation: 47 },
  { month: 'Jul', demand: 29.4, renewable: 59.2, temperature: 20.1, carbon: 246, precipitation: 51 },
  { month: 'Aug', demand: 28.9, renewable: 58.7, temperature: 19.6, carbon: 249, precipitation: 49 },
  { month: 'Sep', demand: 30.1, renewable: 57.4, temperature: 16.5, carbon: 255, precipitation: 43 },
  { month: 'Oct', demand: 33.7, renewable: 55.6, temperature: 12.4, carbon: 271, precipitation: 40 },
  { month: 'Nov', demand: 36.2, renewable: 52.5, temperature: 7.7, carbon: 293, precipitation: 55 },
  { month: 'Dec', demand: 40.5, renewable: 48.9, temperature: 5.1, carbon: 315, precipitation: 62 },
]

export const countryTrends: Record<string, MonthlyPoint[]> = {
  DEU: monthlySeries,
  GBR: monthlySeries.map((point, index) => ({ ...point, demand: point.demand * 0.73 + (index === 6 ? 1.2 : 0), renewable: point.renewable - 2 + index * 0.2, carbon: point.carbon * 0.72, temperature: point.temperature - 0.4 })),
  USA: monthlySeries.map((point, index) => ({ ...point, demand: point.demand * 5.8 + (index === 6 ? 12 : 0), renewable: point.renewable * 0.52, carbon: point.carbon * 1.28, temperature: point.temperature + 8.6 })),
  IND: monthlySeries.map((point, index) => ({ ...point, demand: point.demand * 3.85 + (index === 4 ? 22 : 0), renewable: point.renewable * 0.44, carbon: point.carbon * 2.1, temperature: point.temperature + 20.3 })),
  BRA: monthlySeries.map((point) => ({ ...point, demand: point.demand * 1.52, renewable: Math.min(96, point.renewable + 30), carbon: point.carbon * 0.3, temperature: point.temperature + 19.2 })),
}

export const climateScatter = countries.map((country) => ({
  x: country.temperature,
  y: country.demand,
  z: country.renewableShare,
  name: country.name,
  code: country.code,
}))

export const anomalies: Anomaly[] = [
  { id: 'AN-2048', severity: 'High', country: 'India', code: 'IND', metric: 'Electricity demand', value: '+18.6%', baseline: '+4.1% expected', when: '18 Jun 2025', detail: 'Demand spike aligned with a 4.8°C temperature anomaly across the northern grid. Cooling load is the leading hypothesis.' },
  { id: 'AN-2041', severity: 'Medium', country: 'Germany', code: 'DEU', metric: 'Wind generation', value: '-12.4%', baseline: '-2.0% expected', when: '07 May 2025', detail: 'Low wind output across the North Sea corridor. Solar generation partially offset the gap.' },
  { id: 'AN-2039', severity: 'Medium', country: 'Australia', code: 'AUS', metric: 'Carbon intensity', value: '+9.8%', baseline: '+1.7% expected', when: '29 Apr 2025', detail: 'Coal share rose during a regional transmission constraint. Flagged for source-level review.' },
  { id: 'AN-2032', severity: 'Low', country: 'Brazil', code: 'BRA', metric: 'Precipitation', value: '-21.0%', baseline: '-5.3% expected', when: '03 Mar 2025', detail: 'Dry-season deviation. No material change to renewable generation observed in the same period.' },
]

export const sources: Source[] = [
  { name: 'NASA POWER', type: 'REST API · Weather + solar', coverage: 'Global / daily', lastSync: '4 min ago', freshness: 'Healthy', quality: 99.2, status: 'Healthy', color: '#a7e84b' },
  { name: 'Ember', type: 'REST API · Electricity', coverage: '215 countries / monthly', lastSync: '18 min ago', freshness: 'Healthy', quality: 97.8, status: 'Healthy', color: '#8fe4cc' },
  { name: 'World Bank', type: 'REST API · Economy', coverage: '217 economies / annual', lastSync: '2h ago', freshness: 'Healthy', quality: 98.9, status: 'Healthy', color: '#ffb86b' },
  { name: 'OWID Energy', type: 'Parquet · Baseline', coverage: '195 countries / annual', lastSync: '1d ago', freshness: 'Review', quality: 95.4, status: 'Review', color: '#a9a5ff' },
]

export const metricDefinitions = [
  { label: 'Renewable share', definition: 'Renewable generation ÷ total generation', unit: '%' },
  { label: 'Carbon intensity', definition: 'Power-sector emissions per kWh generated', unit: 'gCO₂/kWh' },
  { label: 'Demand', definition: 'Total electricity demand in the selected period', unit: 'TWh' },
  { label: 'Temperature anomaly', definition: 'Observed temperature minus long-term monthly baseline', unit: '°C' },
]
