import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes, singles } from "./schemas";
import { structure } from "./structure";
export default defineConfig({
  name: "haleems",
  title: "Haleems Network · Public website",
  icon: () => <img src="/studio/static/haleems.svg" alt="" width="25" />,
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "unconfigured",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes, templates: (items) => items.filter((t) => !singles[t.schemaType]) },
  document: {
    actions: (items, ctx) =>
      singles[ctx.schemaType]
        ? items.filter((a) => a.action !== "duplicate" && a.action !== "delete")
        : items,
  },
});
