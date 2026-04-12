import opendata_best from "../../opendata_best.app.mjs";

export default {
  key: "opendata_best-new-procurement",
  name: "New Federal Procurement Opportunity",
  description: "Emit new event when a new federal procurement opportunity is published on SAM.gov. [See the documentation](https://opendata.best/docs)",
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
    naicsCode: {
      type: "string",
      label: "NAICS Code",
      description: "Filter by NAICS industry code (e.g. 541511)",
      optional: true,
    },
    opportunityType: {
      type: "string",
      label: "Opportunity Type",
      description: "Filter by opportunity type",
      optional: true,
      options: [
        "Solicitation",
        "Award Notice",
        "Special Notice",
      ],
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
      const response = await this.opendata_best.searchRecords({
        productId: "us_federal_procurement",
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
    if (this.naicsCode) params.naics_code = this.naicsCode;
    if (this.opportunityType) params.opportunity_type = this.opportunityType;

    const response = await this.opendata_best.searchRecords({
      productId: "us_federal_procurement",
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
