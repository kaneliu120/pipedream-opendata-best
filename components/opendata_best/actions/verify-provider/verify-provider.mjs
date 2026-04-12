import opendata_best from "../../opendata_best.app.mjs";

export default {
  key: "opendata_best-verify-provider",
  name: "Verify Healthcare Provider",
  description: "Verify a healthcare provider by name in the NPI registry. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    opendata_best,
    providerName: {
      type: "string",
      label: "Provider Name",
      description: "The name of the healthcare provider to verify",
    },
    limit: {
      propDefinition: [opendata_best, "limit"],
    },
  },
  async run({ $ }) {
    const response = await this.opendata_best.searchRecords({
      $,
      productId: "us_npi_registry_providers_search",
      params: {
        q: this.providerName,
        limit: this.limit,
      },
    });
    const count = response.data?.length || 0;
    $.export("$summary", `Found ${count} provider(s) for "${this.providerName}"`);
    return response;
  },
};
