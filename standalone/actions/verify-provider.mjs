import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-verify-provider",
  name: "Verify Healthcare Provider - opendata.best",
  description: "Verify a healthcare provider in the NPI registry via opendata.best. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    apiKey: {
      type: "string",
      label: "API Key",
      description: "Your opendata.best API key",
      secret: true,
    },
    providerName: {
      type: "string",
      label: "Provider Name",
      description: "The healthcare provider name to verify",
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
    const response = await axios($, {
      url: "https://opendata.best/api/v1/data/products/us_npi_registry_providers_search/search",
      headers: {
        "X-API-Key": this.apiKey,
        "Accept": "application/json",
        "User-Agent": "pipedream-opendata-best/0.0.1",
      },
      params: { q: this.providerName, limit: this.limit || 50 },
    });
    const count = response.data?.length || 0;
    $.export("$summary", `Found ${count} provider(s) for "${this.providerName}"`);
    return response;
  },
};
