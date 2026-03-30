import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: {
      PORT: "3000",
      JWT_SECRET: "test-jwt-secret-must-be-at-least-32-chars!",
      BACKEND_API_URL: "http://localhost:3001",
      BACKEND_INTERNAL_API_KEY: "test-internal-key",
      LOG_LEVEL: "info",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      exclude: [
        "src/index.ts",
        "src/config/env.ts",
        "src/__tests__/**",
        "dist/**",
        "*.config.ts",
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
});
