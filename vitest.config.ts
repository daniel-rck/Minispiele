import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Two projects, split by what a test needs — building a jsdom window (plus
// fake-indexeddb, jest-dom and the canvas stub) per file is the expensive part
// of a run, and the game-logic tests need none of it.
//
//   logic  *.test.ts   → `node`, no setup files
//   dom    *.test.tsx  → `jsdom` + setupFiles, plus the DOM_TS_TESTS below
//
// Every test file lands in exactly one project. A `.test.ts` that touches
// document/window/localStorage/indexedDB/canvas fails in the logic project
// with "… is not defined"; list it here (or name it `.test.tsx`) to move it.
const DOM_TS_TESTS = ["src/hooks/**/*.test.ts", "src/lib/themeInit.test.ts"];

const EXCLUDE = ["node_modules", "dist", "e2e", "playwright-report", "test-results"];

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_GIT_SHA__: JSON.stringify("test"),
    __APP_BUILD_DATE__: JSON.stringify("1970-01-01T00:00:00.000Z"),
  },
  resolve: {
    alias: {
      "virtual:pwa-register/react": fileURLToPath(
        new URL("./src/test/pwaRegisterStub.ts", import.meta.url),
      ),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "logic",
          environment: "node",
          globals: true,
          include: ["**/*.test.ts"],
          exclude: [...EXCLUDE, ...DOM_TS_TESTS],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          globals: true,
          // web-base's owned setup (fake-indexeddb, jest-dom, cleanup, matchMedia),
          // then the app's own (a no-op canvas 2D context for the canvas games).
          setupFiles: ["./src/test/setup.ts", "./src/test/canvas.ts"],
          css: false,
          include: ["**/*.test.tsx", ...DOM_TS_TESTS],
          exclude: EXCLUDE,
        },
      },
    ],
  },
});
