# Proposed target architecture

> This tree describes a future Python/dbt data platform, not the current React/Vite dashboard and small Ntex example backend.

```text
dataorc/
├── README.md
├── .env.example
├── Makefile
├── pyproject.toml
├── docker-compose.yml
│
├── config/
│   ├── sources.yml
│   ├── indicators.yml
│   ├── geographies.yml
│   └── quality_thresholds.yml
│
├── src/dataorc/
│   ├── connectors/
│   │   ├── base.py
│   │   ├── nasa_power.py
│   │   ├── ember.py
│   │   ├── world_bank.py
│   │   └── owid.py
│   ├── storage/
│   ├── normalize/
│   ├── quality/
│   ├── models/
│   ├── analytics/
│   └── cli.py
│
├── pipelines/
│   ├── daily_weather.py
│   ├── monthly_energy.py
│   ├── economic_context.py
│   ├── annual_baseline.py
│   └── build_marts.py
│
├── dbt/
│   ├── models/
│   │   ├── staging/
│   │   ├── intermediate/
│   │   └── marts/
│   ├── seeds/
│   ├── macros/
│   └── tests/
│
├── api/
├── dashboard/
├── data/
│   ├── bronze/
│   ├── silver/
│   ├── gold/
│   └── sample/
│
├── metadata/
├── tests/
├── infra/
├── docs/
└── .github/workflows/
```
