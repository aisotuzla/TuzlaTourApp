import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  auth: false,
  aiGateway: true,
  buckets: {
    uploads: { access: "private" },
  },
  functions: {
    imageinsights: {
      name: "image-insights",
      source: "functions/imageInsights.ts",
    },
  },
  triggers: {
    imageuploaded: {
      type: "storage_object_created",
      function: "imageinsights",
      bucket: "uploads",
      prefix: "uploads/",
    },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
