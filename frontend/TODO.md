# DataOrc Climate Dashboard — MVP TODO

## Dashboard shell and navigation

- [x] Deliver a responsive dashboard shell with DataOrc branding, persistent navigation, page titles, and desktop/tablet/mobile layouts.
- [x] Provide navigation for Global Overview, Country Explorer, Climate × Energy, Anomaly Center, and Data Trust.

## Global Overview

- [x] Show headline KPIs for renewable share, electricity demand, carbon intensity, and data freshness.
- [x] Show geographic comparisons and trend charts using realistic local demo data.
- [x] Keep filters for time range, geography, metric, and source available to the view.

## Country Explorer

- [x] Allow country selection and show profile metrics, historical trends, peer comparisons, and focused drill-down details.
- [x] Make the country view use the same shared filter state as the rest of the dashboard.

## Climate × Energy analysis

- [x] Show relationships among weather, electricity, renewable share, and economic indicators.
- [x] Provide interactive charts, tooltips, comparison controls, and explanatory context.

## Anomaly Center

- [x] Surface unusual values and trend deviations with severity, timing, affected metric, and contextual detail.
- [x] Provide a useful anomaly detail panel without requiring a backend.

## Data Trust Center

- [x] Show freshness, source lineage, quality status, coverage, and validation signals for each dataset.
- [x] Show the local demo data source definitions in a way that can later map to DataOrc gold marts or API metadata.

## Data and integration boundary

- [x] Keep realistic local demo datasets behind a clean frontend data-access layer.
- [x] Make the data-access layer replaceable with DataOrc analytical mart or API endpoints later.

## Validation and delivery

- [x] Serve `/manus-routes.json` with the complete frontend route manifest.
- [x] Run diagnostics/build checks and resolve actionable errors.
- [x] Verify the dashboard at desktop, tablet, and mobile widths.
