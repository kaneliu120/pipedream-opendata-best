import { axios } from "@pipedream/platform";

export default {
  key: "opendata_best-new-sanctions-listing",
  name: "New Sanctions Listing - opendata.best",
  description: "Emit new event when a new OFAC sanctions listing is detected via opendata.best. [See the documentation](https://opendata.best/docs)",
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
    entityType: {
      type: "string",
      label: "Entity Type",
      description: "Filter by entity type",
      optional: true,
      options: ["Individual", "Entity", "Vessel", "Aircraft"],
    },
  },
  methods: {
    generateMeta(item) {
      return {
        id: item.item_id,
        summary: item.name || item.item_id,
        ts: new Date(item.collected_at).getTime(),
      };
    },
  },
  hooks: {
    async deploy() {
      const params = { limit: 25 };
      if (this.keyword) params.q = this.keyword;

      const response = await axios(this, {
        url: "https://opendata.best/api/v1/data/products/us_ofac_sanctions/search",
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
    if (this.entityType) params.entity_type = this.entityType;

    const response = await axios(this, {
      url: "https://opendata.best/api/v1/data/products/us_ofac_sanctions/search",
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
