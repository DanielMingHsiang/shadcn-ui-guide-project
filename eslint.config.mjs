import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated / vendored / transient paths (see spec section 4, ownership rule).
    "registry/**",
    "components/ui/**",
    "components/ui-rtl/**",
    "public/r/**",
    ".claude/**",
    "templates/**",
    ".verify/**",
    ".superpowers/**",
  ]),
]);

export default eslintConfig;
