import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    reporters: ["default"],
    coverage: {
      reporter: ["text", "html", "lcov"],
      provider: "v8",
      all: true,
      include: ["src/**/*.ts"],
      exclude: [
        "src/server.ts",
        "src/**/__tests__/**",
        "src/**/*.d.ts"
      ],
      lines: 80,
      functions: 80,
      branches: 70,
      statements: 80
    },
    testTimeout: 30000
  },
});
