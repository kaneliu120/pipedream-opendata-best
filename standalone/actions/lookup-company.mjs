import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-lookup-company",
  name: "Lookup Company - opendata.best",
  description: "Look up a company in the GLEIF LEI registry via opendata.best. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    apiKey: {
      type: "string",
      label: "API Key",
      description: "Your opendata.best API key",
      secret: true,
    },
    companyName: {
      type: "string",
      label: "Company Name",
      description: "The company name to look up",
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
      url: "https://opendata.best/api/v1/data/products/us_gleif_lei/search",
      headers: {
        "X-API-Key": this.apiKey,
        "Accept": "application/json",
        "User-Agent": "pipedream-opendata-best/0.0.1",
      },
      params: { q: this.companyName, limit: this.limit || 50 },
    });
    const count = response.data?.length || 0;
    $.export("$summary", `Found ${count} company record(s) for "${this.companyName}"`);
    return response;
  },
};
