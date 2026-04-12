import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-screen-sanctions",
  name: "Screen Sanctions - opendata.best",
  description: "Screen an entity against the OFAC sanctions list via opendata.best. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    apiKey: {
      type: "string",
      label: "API Key",
      description: "Your opendata.best API key",
      secret: true,
    },
    name: {
      type: "string",
      label: "Entity Name",
      description: "The name of the person or entity to screen",
    },
    entityType: {
      type: "string",
      label: "Entity Type",
      description: "Filter by entity type",
      optional: true,
      options: ["Individual", "Entity", "Vessel", "Aircraft"],
    },
    program: {
      type: "string",
      label: "Sanctions Program",
      description: "Filter by OFAC program (e.g. IRAN, SYRIA)",
      optional: true,
    },
  },
  async run({ $ }) {
    const params = { q: this.name, limit: 50 };
    if (this.entityType) params.entity_type = this.entityType;
    if (this.program) params.program = this.program;

    const response = await axios($, {
      url: "https://opendata.best/api/v1/data/products/us_ofac_sanctions/search",
      headers: {
        "X-API-Key": this.apiKey,
        "Accept": "application/json",
        "User-Agent": "pipedream-opendata-best/0.0.1",
      },
      params,
    });
    const count = response.data?.length || 0;
    $.export("$summary", count > 0
      ? `⚠️ ${count} potential match(es) for "${this.name}"`
      : `✅ No matches for "${this.name}"`);
    return response;
  },
};
