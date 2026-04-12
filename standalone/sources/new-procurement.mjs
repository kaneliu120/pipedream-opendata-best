import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-new-procurement",
  name: "New Federal Procurement - opendata.best",
  description: "Emit new event when a federal procurement opportunity is published on SAM.gov via opendata.best. [See the documentation](https://opendata.best/docs)",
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
    naicsCode: {
      type: "string",
      label: "NAICS Code",
      description: "Filter by NAICS industry code (e.g. 541511)",
      optional: true,
    },
  },
  methods: {
    generateMeta(item) {
      return {
        id: item.item_id,
        summary: item.title || item.item_id,
        ts: new Date(item.collected_at).getTime(),
      };
    },
  },
  hooks: {
    async deploy() {
      const params = { limit: 25 };
      if (this.keyword) params.q = this.keyword;

      const response = await axios(this, {
        url: "https://opendata.best/api/v1/data/products/us_federal_procurement/search",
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
    if (this.naicsCode) params.naics_code = this.naicsCode;

    const response = await axios(this, {
      url: "https://opendata.best/api/v1/data/products/us_federal_procurement/search",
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
