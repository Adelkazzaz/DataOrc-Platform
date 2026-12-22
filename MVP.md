# DataOrc Climate — Recommended MVP Repository Architecture

> **Status:** proposed target architecture, not the current implementation. The current repository contains a React/Vite dashboard with local demo data and a small Ntex example backend; the dashboard does not use the backend.

## 1. Design principle

The MVP should be a modular Python ELT repository with clear separation between:

1. Source extraction
2. Raw storage
3. Staging and normalization
4. Analytical modeling
5. Data-quality validation
6. Serving and visualization

The repository should remain simple enough to run locally with Docker Compose, while being structured so that additional sources and cloud storage can be added later.

## 2. Recommended repository tree

```text
dataorc/

├── LICENSE
├── .env.example
├── .gitignore
├── Makefile
├── pyproject.toml
├── uv.lock                         # or poetry.lock / requirements.lock
├── docker-compose.yml
├── Dockerfile
│
├── config/
│   ├── sources.yml                 # source endpoints and extraction settings
│   ├── indicators.yml              # selected World Bank indicators
│   ├── geographies.yml             # canonical countries and coordinates
│   └── quality_thresholds.yml      # validation thresholds
│
├── src/
│   └── dataorc/
│       ├── __init__.py
│       ├── settings.py             # environment and application settings
│       ├── logging_config.py
│       │
│       ├── connectors/              # extract only; no business joins
│       │   ├── __init__.py
│       │   ├── base.py
│       │   ├── nasa_power.py
│       │   ├── ember.py
│       │   ├── world_bank.py
│       │   └── owid.py
│       │
│       ├── storage/                 # raw and curated file operations
│       │   ├── __init__.py
│       │   ├── paths.py
│       │   ├── raw_store.py
│       │   ├── parquet_store.py
│       │   └── checksums.py
│       │
│       ├── normalize/               # source-specific bronze -> silver logic
│       │   ├── __init__.py
│       │   ├── common.py
│       │   ├── nasa_power.py
│       │   ├── ember.py
│       │   ├── world_bank.py
│       │   └── owid.py
│       │
│       ├── quality/                 # validation and run scoring
│       │   ├── __init__.py
│       │   ├── schema_checks.py
│       │   ├── integrity_checks.py
│       │   ├── range_checks.py
│       │   └── run_report.py
│       │
│       ├── models/                  # typed application/domain models
│       │   ├── __init__.py
│       │   ├── source.py
│       │   ├── geography.py
│       │   ├── run.py
│       │   └── metric.py
│       │
│       ├── analytics/               # analysis after curated marts exist
│       │   ├── __init__.py
│       │   ├── metrics.py
│       │   ├── anomalies.py
│       │   └── correlations.py
│       │
│       └── cli.py                   # one command-line entry point
│
├── pipelines/
│   ├── __init__.py
│   ├── daily_weather.py             # NASA POWER daily flow
│   ├── monthly_energy.py            # Ember monthly flow
│   ├── economic_context.py          # World Bank flow
│   ├── annual_baseline.py           # OWID flow
│   └── build_marts.py               # silver -> gold build
│
├── dbt/
│   ├── dbt_project.yml
│   ├── profiles.yml.example
│   ├── packages.yml
│   ├── models/
│   │   ├── staging/
│   │   │   ├── stg_nasa_power_daily.sql
│   │   │   ├── stg_ember_monthly.sql
│   │   │   ├── stg_world_bank_indicators.sql
│   │   │   └── stg_owid_energy.sql
│   │   ├── intermediate/
│   │   │   ├── int_country_month_weather.sql
│   │   │   ├── int_country_month_energy.sql
│   │   │   └── int_country_month_climate_energy.sql
│   │   └── marts/
│   │       ├── mart_country_year_energy.sql
│   │       ├── mart_country_month_energy.sql
│   │       ├── mart_weather_day.sql
│   │       └── mart_country_month_climate_energy.sql
│   ├── seeds/
│   │   ├── dim_geography.csv
│   │   └── metric_definitions.csv
│   ├── macros/
│   └── tests/
│       ├── generic/
│       └── singular/
│
├── api/
│   ├── main.py                      # FastAPI application
│   ├── dependencies.py
│   ├── routes/
│   │   ├── health.py
│   │   ├── metrics.py
│   │   ├── countries.py
│   │   └── quality.py
│   └── schemas/
│       ├── metrics.py
│       └── quality.py
│
├── dashboard/
│   ├── app.py                        # Streamlit entry point
│   ├── components/
│   │   ├── overview.py
│   │   ├── country_explorer.py
│   │   ├── climate_energy.py
│   │   ├── anomaly_center.py
│   │   └── data_trust.py
│   └── queries/
│       ├── overview.sql
│       ├── country_trends.sql
│       └── quality_summary.sql
│
├── data/
│   ├── bronze/                       # gitignored immutable raw data
│   ├── silver/                       # gitignored normalized Parquet
│   ├── gold/                         # gitignored analytical outputs
│   └── sample/                       # small committed fixtures only
│
├── metadata/
│   ├── source_catalog.yml
│   ├── data_dictionary.md
│   ├── lineage.md
│   └── runs/                         # local run reports, gitignored
│
├── tests/
│   ├── unit/
│   │   ├── test_nasa_power.py
│   │   ├── test_ember.py
│   │   ├── test_world_bank.py
│   │   └── test_normalization.py
│   ├── integration/
│   │   ├── test_raw_to_silver.py
│   │   └── test_mart_build.py
│   └── fixtures/
│       ├── nasa_power_response.json
│       ├── ember_response.json
│       └── world_bank_response.json
│
├── infra/
│   ├── docker/
│   │   ├── Dockerfile.api
│   │   ├── Dockerfile.dashboard
│   │   └── Dockerfile.worker
│   └── prefect/
│       └── deployment.yml
│
├── docs/
│   ├── architecture.md
│   ├── design_decisions.md
│   ├── getting_started.md
│   └── runbook.md
│
└── .github/
    └── workflows/
        ├── ci.yml
        └── pipeline.yml
```

## 3. Dependency direction

Keep dependencies flowing in one direction:

```text
connectors
    |
    v
storage
    |
    v
normalize
    |
    v
dbt staging -> intermediate -> marts
    |
    +------------------+
    v                  v
analytics          API / Dashboard
```

Rules:

- Connectors do not import dbt, dashboard, or analytics code.
- Connectors extract and persist raw data only.
- Normalization does not perform cross-source joins.
- Cross-source joins belong in dbt intermediate models.
- Dashboards query gold marts or API endpoints, never provider APIs directly.
- Secrets are accessed only through settings/configuration code.
- Every source-specific transformation preserves provenance columns.

## 4. Minimal MVP components

Use this stack for the first implementation:

```text
Python 3.12
httpx                    HTTP extraction
Polars or pandas         local normalization
DuckDB                   analytical database
Parquet                  bronze/silver/gold file format
dbt-duckdb               SQL transformations and tests
Prefect                  orchestration
Streamlit                dashboard
pytest                   unit and integration tests
Docker Compose           reproducible local environment
```

Do not add Spark, Kafka, Kubernetes, MinIO, or a separate metadata service to the initial MVP. Add them only when they solve a demonstrated problem.

## 5. Source configuration

Keep extraction configuration outside Python code.

Example `config/sources.yml`:

```yaml
sources:
  nasa_power:
    enabled: true
    cadence: daily
    endpoint: https://power.larc.nasa.gov/api/temporal/daily/point
    output_format: json
    timeout_seconds: 60
    retry_attempts: 3
    variables:
      - T2M
      - T2M_MAX
      - T2M_MIN
      - PRECTOTCORR
      - WS2M
      - ALLSKY_SFC_SW_DWN

  ember:
    enabled: true
    cadence: monthly
    endpoint: https://api.ember-energy.org/v1
    api_key_env: EMBER_API_KEY
    retry_attempts: 3

  world_bank:
    enabled: true
    cadence: yearly
    endpoint: https://api.worldbank.org/v2
    indicators_file: config/indicators.yml

  owid_energy:
    enabled: true
    cadence: yearly
    url: https://catalog.ourworldindata.org/energy/owid_energy/owid_energy.parquet
```

## 6. Environment configuration

Commit only `.env.example`:

```bash
DATAORC_ENV=local
DATA_ROOT=./data
DUCKDB_PATH=./data/dataorc.duckdb
PREFECT_API_URL=http://prefect-server:4200/api
EMBER_API_KEY=
NOAA_TOKEN=
LOG_LEVEL=INFO
```

The real `.env` must be gitignored.

## 7. Canonical table strategy

### Source tables

Keep source-specific tables separate because each provider has different definitions and granularity:

```text
stg_nasa_power_daily
stg_ember_monthly
stg_ember_yearly
stg_world_bank_indicator
stg_owid_energy
```

### Dimensions

```text
dim_geography
dim_date
dim_source
dim_metric
```

### Gold facts

```text
fct_weather_day
fct_energy_month
fct_energy_year
fct_economic_indicator
```

### Main joined mart

```text
mart_country_month_climate_energy
```

The joined mart is the table consumed by the dashboard and analysis notebooks. It should include both values and provenance columns.

## 8. Primary keys and idempotency

Use deterministic keys for each source.

```text
NASA POWER:
  source + latitude + longitude + date + variable

Ember:
  source + entity_code + period + series + fuel

World Bank:
  source + country_code + indicator_code + period

OWID:
  source + entity_code + year + variable
```

The pipeline must be safe to run twice. Use an upsert or overwrite-by-partition strategy instead of blindly appending records.

Example partition strategy:

```text
data/silver/source=ember/year=2025/month=01/
data/gold/mart=country_month_energy/year=2025/month=01/
```

## 9. CLI commands

Expose a small, consistent CLI:

```bash
# Install dependencies
make install

# Run source extraction
make extract SOURCE=nasa_power START=2025-01-01 END=2025-01-31

# Normalize raw data
make normalize SOURCE=nasa_power

# Run dbt transformations and tests
make build
make test-data

# Run the complete local pipeline
make pipeline

# Start the dashboard
make dashboard

# Start API and dashboard services
make up
```

The complete pipeline should be understandable as:

```text
extract -> raw -> normalize -> quality -> dbt build -> dashboard
```

## 10. Initial pipeline order

Implement in this order:

### Step 1: Foundation

Create settings, logging, storage paths, DuckDB connection, source configuration, and a run metadata table.

### Step 2: OWID connector

Use OWID to prove the raw-to-silver process with a stable Parquet input and build the first annual energy mart.

### Step 3: World Bank connector

Add a small indicator allowlist for GDP, population, and GDP per capita. Build the country-year context mart.

### Step 4: Ember connector

Add API-key handling, options discovery, monthly extraction, retry logic, and a correction window. Build the monthly electricity mart.

### Step 5: NASA POWER connector

Add representative country coordinates and daily extraction. Build the weather-day mart.

### Step 6: Joined analytical mart

Join country, date, weather, energy, and economic data using dbt. Add tests for duplicate joins and unexpected row multiplication.

### Step 7: Dashboard

Build overview, country explorer, climate-energy analysis, and data-trust pages.

### Step 8: CI and documentation

Add unit tests, dbt tests, linting, sample fixtures, an architecture diagram, and a one-command setup.

## 11. Recommended Makefile targets

```makefile
install:
	uv sync

format:
	uv run ruff format .

lint:
	uv run ruff check .

unit-test:
	uv run pytest tests/unit -q

extract:
	uv run python -m dataorc.cli extract --source $(SOURCE) --start $(START) --end $(END)

normalize:
	uv run python -m dataorc.cli normalize --source $(SOURCE)

build:
	uv run dbt build --project-dir dbt --profiles-dir dbt

pipeline:
	uv run python -m dataorc.cli pipeline

quality:
	uv run python -m dataorc.cli quality

dashboard:
	uv run streamlit run dashboard/app.py

up:
	docker compose up --build
```

## 12. MVP acceptance criteria

The repository is ready for portfolio presentation when:

- A new developer can start it with documented commands.
- At least four sources load successfully.
- Raw responses are retained and traceable to source requests.
- Re-running the same date range does not create duplicates.
- dbt builds the gold marts from silver data.
- Data-quality failures are visible and do not silently disappear.
- The dashboard uses curated marts rather than direct API calls.
- Every metric has a definition, unit, and source.
- Tests run without requiring live API access by using fixtures.
- The README includes an architecture diagram, sample dashboard image, setup instructions, and design decisions.

## 13. Portfolio positioning

Use this description in the README:

> DataOrc Climate is a modular open-data ELT platform that ingests weather, electricity, energy-transition, and economic datasets; preserves raw source lineage; normalizes heterogeneous schemas; validates every load; and produces trusted country-level climate-energy marts for interactive analysis.

The strongest engineering story is not the number of APIs. It is the reliability of the complete path:

```text
messy public data
    -> reproducible ingestion
    -> immutable raw storage
    -> typed normalization
    -> tested analytical models
    -> documented metrics
    -> decision-ready dashboard
```
