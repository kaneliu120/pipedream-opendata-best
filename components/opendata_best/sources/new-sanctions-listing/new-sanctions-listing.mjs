import opendata_best from "../../opendata_best.app.mjs";

export default {
  key: "opendata_best-new-sanctions-listing",
  name: "New Sanctions Listing",
  description: "Emit new event when a new entry is added to the OFAC sanctions list. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  dedupe: "unique",
  props: {
    opendata_best,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: { intervalSeconds: 900 },
    },
    keyword: {
      propDefinition: [opendata_best, "keyword"],
    },
    entityType: {
      type: "string",
      label: "Entity Type",
      description: "Filter by entity type",
      optional: true,
      options: [
        { label: "Individual", value: "Individual" },
        { label: "Entity", value: "Entity" },
        { label: "Vessel", value: "Vessel" },
        { label: "Aircraft", value: "Aircraft" },
      ],
    },
    program: {
      type: "string",
      label: "Sanctions Program",
      description: "Filter by OFAC program (e.g. IRAN, SYRIA)",
      optional: true,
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
      const response = await this.opendata_best.searchRecords({
        productId: "us_ofac_sanctions",
        params: { limit: 25, q: this.keyword },
      });
      for (const item of (response.data || []).slice(0, 25)) {
        this.$emit(item, this.generateMeta(item));
      }
      if (response.data?.length) {
        this.db.set("lastSeen", response.data[0].collected_at);
      }
    },
  },
  async run() {
    const lastSeen = this.db.get("lastSeen");
    const params = { limit: 100 };
    if (this.keyword) params.q = this.keyword;
    if (lastSeen) params.since = lastSeen;
    if (this.entityType) params.entity_type = this.entityType;
    if (this.program) params.program = this.program;

    const response = await this.opendata_best.searchRecords({
      productId: "us_ofac_sanctions",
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
