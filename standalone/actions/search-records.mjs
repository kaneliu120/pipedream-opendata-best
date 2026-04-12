import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-search-records",
  name: "Search Records - opendata.best",
  description: "Search government and business data records from opendata.best. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    apiKey: {
      type: "string",
      label: "API Key",
      description: "Your opendata.best API key",
      secret: true,
    },
    productId: {
      type: "string",
      label: "Data Product",
      description: "Select the data product to search",
      options: [
        { label: "Federal Procurement (SAM.gov)", value: "us_federal_procurement" },
        { label: "Contract Awards (USASpending)", value: "us_federal_spending_awards_search" },
        { label: "OFAC Sanctions", value: "us_ofac_sanctions" },
        { label: "FDA Drug Recalls", value: "us_openfda_drug_enforcement_search" },
        { label: "NYC Building Permits", value: "us_permits_nyc" },
        { label: "Company Registry (GLEIF LEI)", value: "us_gleif_lei" },
        { label: "Healthcare Providers (NPI)", value: "us_npi_registry_providers_search" },
      ],
    },
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Search keywords",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum results (1-100)",
      default: 50,
      optional: true,
    },
  },
  async run({ $ }) {
    const params = { limit: this.limit || 50 };
    if (this.keyword) params.q = this.keyword;

    const response = await axios($, {
      url: `https://opendata.best/api/v1/data/products/${this.productId}/search`,
      headers: {
        "X-API-Key": this.apiKey,
        "Accept": "application/json",
        "User-Agent": "pipedream-opendata-best/0.0.1",
      },
      params,
    });
    const count = response.data?.length || 0;
    $.export("$summary", `Found ${count} record(s)`);
    return response;
  },
};
