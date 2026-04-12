import opendata_best from "../../opendata_best.app.mjs";

export default {
  key: "opendata_best-screen-sanctions",
  name: "Screen Sanctions",
  description: "Screen an entity name against the OFAC sanctions list. [See the documentation](https://opendata.best/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    opendata_best,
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
  async run({ $ }) {
    const params = { q: this.name, limit: 50 };
    if (this.entityType) params.entity_type = this.entityType;
    if (this.program) params.program = this.program;

    const response = await this.opendata_best.searchRecords({
      $,
      productId: "us_ofac_sanctions",
      params,
    });
    const count = response.data?.length || 0;
    $.export("$summary", count > 0
      ? `⚠️ ${count} potential sanctions match(es) found for "${this.name}"`
      : `✅ No sanctions matches found for "${this.name}"`);
    return response;
  },
};
