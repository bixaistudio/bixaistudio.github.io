import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
          exclude: ["tests/unit/dom/**", "tests/unit/dist.test.ts", "tests/unit/agent-dist.test.ts", "tests/unit/http-smoke.test.ts"],
        },
      },
      {
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["tests/unit/dom/**/*.test.ts"],
        },
      },
      {
        // Need a built dist/: run through `npm run test:dist` / `npm run test:http`.
        test: {
          name: "built",
          environment: "node",
          include: ["tests/unit/dist.test.ts", "tests/unit/agent-dist.test.ts", "tests/unit/http-smoke.test.ts"],
        },
      },
    ],
  },
});
