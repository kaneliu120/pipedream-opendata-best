import opendata_best from "../../opendata_best.app.mjs";

export default {
  key: "opendata_best-lookup-company",
  name: "Lookup Company",
  description: "Look up a company by name in the GLEIF LEI registry. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    opendata_best,
    companyName: {
      type: "string",
      label: "Company Name",
      description: "The company name to look up",
    },
    limit: {
      propDefinition: [opendata_best, "limit"],
    },
  },
  async run({ $ }) {
    const response = await this.opendata_best.searchRecords({
      $,
      productId: "us_gleif_lei",
      params: {
        q: this.companyName,
        limit: this.limit,
      },
    });
    const count = response.data?.length || 0;
    $.export("$summary", `Found ${count} company record(s) for "${this.companyName}"`);
    return response;
  },
};
