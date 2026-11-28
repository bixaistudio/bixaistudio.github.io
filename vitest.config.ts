import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
          exclude: ["tests/unit/dom/**"],
        },
      },
      {
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["tests/unit/dom/**/*.test.ts"],
        },
      },
    ],
  },
});
