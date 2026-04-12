import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "opendata_best",
  propDefinitions: {
    productId: {
      type: "string",
      label: "Product ID",
      description: "The data product to query",
      async options() {
        const response = await this.listProducts();
        return response.data.map((product) => ({
          label: product.name || product.product_id,
          value: product.product_id,
        }));
      },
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
      description: "Maximum number of results (1-100)",
      default: 50,
      min: 1,
      max: 100,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://opendata.best/api/v1/data";
    },
    _headers() {
      return {
        "X-API-Key": this.$auth.api_key,
        "Accept": "application/json",
        "User-Agent": "pipedream-opendata-best/0.0.1",
      };
    },
    async _makeRequest({ $ = this, path, ...opts }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    async listProducts(opts = {}) {
      return this._makeRequest({
        path: "/products",
        ...opts,
      });
    },
    async searchRecords({ productId, ...opts }) {
      return this._makeRequest({
        path: `/products/${productId}/search`,
        ...opts,
      });
    },
  },
};
