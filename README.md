# Pipedream × opendata.best

> **Older product.** This repository belongs to the older opendata.best government and business records API (sanctions lists, procurement, drug recalls and similar, called with an `X-API-Key`). It is a different product from OpenData Shop's public web data API. For live public web data (e-commerce, travel, jobs, real estate, local businesses and more), use the [OpenData Shop REST API](https://shop.opendata.best/docs/api) or its MCP server at `https://ai.opendata.best/mcp` ([llms.txt](https://ai.opendata.best/llms.txt)).

Pipedream components for the [opendata.best](https://opendata.best) Government & Business Data API.

## Overview

opendata.best provides unified access to US government and public datasets including federal procurement, OFAC sanctions, FDA drug recalls, corporate registries, and healthcare provider data.

## Authentication

All components require an **API Key** obtained from [opendata.best](https://opendata.best). The key is passed via the `X-API-Key` header.

---

## Actions

| Action | Key | Description |
|--------|-----|-------------|
| **Search Records** | `opendata_best-search-records` | Search any data product by keyword |
| **Screen Sanctions** | `opendata_best-screen-sanctions` | Screen an entity against the OFAC sanctions list |
| **Lookup Company** | `opendata_best-lookup-company` | Look up a company in the GLEIF LEI registry |
| **Verify Healthcare Provider** | `opendata_best-verify-provider` | Verify a provider in the NPI registry |

### Search Records
Search across any of the available opendata.best products using keywords and pagination.

### Screen Sanctions
Checks a person or entity name against the OFAC SDN (Specially Designated Nationals) list. Returns potential matches with a warning indicator if any are found.

### Lookup Company
Search the GLEIF LEI (Legal Entity Identifier) registry to find company details including legal name, jurisdiction, and registration status.

### Verify Healthcare Provider
Query the NPI (National Provider Identifier) registry to verify a healthcare provider's credentials and status.

---

## Sources (Triggers)

| Source | Key | Product | Default Poll |
|--------|-----|---------|--------------|
| **New Federal Procurement Opportunity** | `opendata_best-new-procurement` | `us_federal_procurement` | Every 15 min |
| **New Sanctions Listing** | `opendata_best-new-sanctions-listing` | `us_ofac_sanctions` | Every 15 min |
| **New FDA Drug Recall** | `opendata_best-new-drug-recall` | `us_openfda_drug_enforcement_search` | Every 15 min |

### New Federal Procurement Opportunity
Polls SAM.gov procurement data. Supports filtering by keyword, NAICS code, and opportunity type.

### New Sanctions Listing
Polls OFAC sanctions updates. Supports filtering by keyword, entity type, and sanctions program.

### New FDA Drug Recall
Polls FDA drug enforcement/recall data. Supports filtering by keyword.

---

## Available Products

| Product ID | Description |
|-----------|-------------|
| `us_federal_procurement` | SAM.gov Federal Procurement Opportunities |
| `us_federal_spending_awards_search` | USASpending.gov Contract Awards |
| `us_ofac_sanctions` | OFAC SDN Sanctions List |
| `us_openfda_drug_enforcement_search` | FDA Drug Enforcement / Recalls |
| `us_permits_nyc` | NYC Building Permits |
| `us_gleif_lei` | GLEIF Legal Entity Identifier Registry |
| `us_npi_registry_providers_search` | NPI Healthcare Provider Registry |

---

## Development

```bash
# Run tests
node test/run.mjs
```

## License

MIT © 2026 opendata.best
