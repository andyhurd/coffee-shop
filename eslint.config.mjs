import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import preferArrowFunctions from "eslint-plugin-prefer-arrow-functions";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "prefer-arrow-functions": preferArrowFunctions,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "prefer-arrow-functions/prefer-arrow-functions": [
        "warn",
        {
          allowNamedFunctions: false,
          allowObjectProperties: false,
          classPropertiesAllowed: false,
          disallowPrototype: false,
          returnStyle: "unchanged",
          singleReturnOnly: false,
        },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
  {
    files: [
      "libs/coffee-shop/ui/**/*.{ts,tsx}",
      "libs/coffee-shop/api/client/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@coffee-shop/persistence*",
                "@coffee-shop/api/routes*",
                "**/persistence/**",
                "**/api/routes/**",
                "better-sqlite3",
                "node:*",
              ],
              message:
                "Client and UI modules cannot import server, route, or database modules.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["app/api/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@coffee-shop/persistence*", "**/persistence/**"],
              message:
                "Next.js API routes must go through @coffee-shop/api/routes.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "libs/coffee-shop/api/domain/**/*.{ts,tsx}",
      "libs/coffee-shop/utils/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@coffee-shop/persistence*",
                "@coffee-shop/api/routes*",
                "@coffee-shop/api/client*",
                "@coffee-shop/ui*",
                "**/persistence/**",
                "**/api/routes/**",
                "**/api/client/**",
                "**/ui/**",
              ],
              message:
                "Shared domain and utils cannot depend on server, client, route, or UI layers.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["libs/coffee-shop/ui/**/*.{ts,tsx}"],
    ignores: ["libs/coffee-shop/ui/state/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@coffee-shop/persistence*",
                "@coffee-shop/api/routes*",
                "@coffee-shop/api/client*",
                "@coffee-shop/ui/state*",
                "**/persistence/**",
                "**/api/routes/**",
                "**/api/client/**",
                "**/ui/state/**",
                "../state*",
                "./state*",
                "better-sqlite3",
                "node:*",
              ],
              message:
                "UI components cannot import server, API client, or ui/state modules.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
