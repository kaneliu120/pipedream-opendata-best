import opendata_best from "../../opendata_best.app.mjs";

export default {
  key: "opendata_best-search-records",
  name: "Search Records",
  description: "Search government and business data records from any opendata.best product. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    opendata_best,
    productId: {
      propDefinition: [opendata_best, "productId"],
    },
    keyword: {
      propDefinition: [opendata_best, "keyword"],
    },
    limit: {
      propDefinition: [opendata_best, "limit"],
    },
  },
  async run({ $ }) {
    const response = await this.opendata_best.searchRecords({
      $,
      productId: this.productId,
      params: {
        q: this.keyword,
        limit: this.limit,
      },
    });
    const count = response.data?.length || 0;
    $.export("$summary", `Found ${count} record(s)`);
    return response;
  },
};
