import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-new-drug-recall",
  name: "New Drug Recall - opendata.best",
  description: "Emit new event when a new FDA drug recall or enforcement action is detected via opendata.best. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  dedupe: "unique",
  props: {
    apiKey: {
      type: "string",
      label: "API Key",
      description: "Your opendata.best API key",
      secret: true,
    },
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: { intervalSeconds: 900 },
    },
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Filter by keywords",
      optional: true,
    },
  },
  methods: {
    generateMeta(item) {
      return {
        id: item.item_id,
        summary: item.product_description || item.item_id,
        ts: new Date(item.collected_at).getTime(),
      };
    },
  },
  hooks: {
    async deploy() {
      const params = { limit: 25 };
      if (this.keyword) params.q = this.keyword;

      const response = await axios(this, {
        url: "https://opendata.best/api/v1/data/products/us_openfda_drug_enforcement_search/search",
        headers: {
          "X-API-Key": this.apiKey,
          "Accept": "application/json",
          "User-Agent": "pipedream-opendata-best/0.0.1",
        },
        params,
      });
      const items = response.data || [];
      for (const item of items.slice(0, 25)) {
        this.$emit(item, this.generateMeta(item));
      }
      if (items.length) {
        this.db.set("lastSeen", items[0].collected_at);
      }
    },
  },
  async run() {
    const lastSeen = this.db.get("lastSeen");
    const params = { limit: 100 };
    if (this.keyword) params.q = this.keyword;
    if (lastSeen) params.since = lastSeen;

    const response = await axios(this, {
      url: "https://opendata.best/api/v1/data/products/us_openfda_drug_enforcement_search/search",
      headers: {
        "X-API-Key": this.apiKey,
        "Accept": "application/json",
        "User-Agent": "pipedream-opendata-best/0.0.1",
      },
      params,
    });
    const items = response.data || [];
    for (const item of items) {
      this.$emit(item, this.generateMeta(item));
    }
    if (items.length) {
      this.db.set("lastSeen", items[0].collected_at);
    }
  },
};
