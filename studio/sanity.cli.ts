import { defineCliConfig } from "sanity/cli";
export default defineCliConfig({
  project: { basePath: "/studio" },
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "unconfigured",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  studioHost: process.env.SANITY_STUDIO_HOSTNAME || undefined,
  deployment: { autoUpdates: false },
});
