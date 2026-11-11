import { anomalies, climateScatter, countries, countryTrends, metricDefinitions, monthlySeries, sources } from '../data/demoData'

/**
 * DataOrc's frontend boundary. Replace these local reads with API calls to
 * DataOrc gold marts without changing dashboard components.
 */
export const dataClient = {
  getOverview() {
    return { countries, monthlySeries, climateScatter, sources, anomalies, countryTrends }
  },
  getCountry(code: string) {
    return {
      country: countries.find((country) => country.code === code) ?? countries[0],
      trend: countryTrends[code] ?? monthlySeries,
      peers: countries.filter((country) => country.region === (countries.find((item) => item.code === code)?.region ?? 'Europe')),
    }
  },
  getTrust() {
    return { sources, metricDefinitions }
  },
}
