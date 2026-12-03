// ESLint flat config. A straight translation of the old .eslintrc.cjs (same presets,
// settings and rule overrides), plus Node globals for the *.mjs scripts, which
// ESLint 8 never linted.
import { fileURLToPath } from "node:url";
import { fixupConfigRules, includeIgnoreFile } from "@eslint/compat";
import js from "@eslint/js";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import importPlugin from "eslint-plugin-import";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

const REACT_FILES = ["**/*.{js,jsx,ts,tsx}"];
const TS_FILES = ["**/*.{ts,tsx}"];

// Presets that don't set `files` would apply to every file; scope them like the
// old `overrides` did.
const scoped = (files, configs) =>
  configs.map((config) => ({ ...config, files }));

export default [
  includeIgnoreFile(fileURLToPath(new URL(".gitignore", import.meta.url))),
  // Generated (minified) from storefront/trimmings.js
  { ignores: ["extensions/trimmings-cart/assets/trimmings.js"] },

  // Base config
  js.configs.recommended,
  {
    // In ESLint 8's recommended set but not ESLint 10's; kept so nothing loosens.
    // (no-new-symbol's replacement, no-new-native-nonconstructor, is in the new set.)
    rules: {
      "no-extra-semi": "error",
      "no-inner-declarations": "error",
      "no-mixed-spaces-and-tabs": "error",
    },
  },
  {
    ignores: ["**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: {
        ...globals.browser,
        ...globals.commonjs,
        shopify: "readonly",
      },
    },
  },

  // React
  // eslint-plugin-react 7.37 and jsx-a11y 6.10 still call context methods ESLint 10
  // removed (getFilename, getSourceCode…); fixupConfigRules adds them back. Drop
  // it once both declare ESLint 10 support.
  ...scoped(REACT_FILES, [
    ...fixupConfigRules([
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      jsxA11y.flatConfigs.recommended,
    ]),
    reactHooks.configs.flat.recommended,
  ]),
  {
    files: REACT_FILES,
    settings: {
      react: { version: "detect" },
      formComponents: ["Form"],
      linkComponents: [
        { name: "Link", linkAttribute: "to" },
        { name: "NavLink", linkAttribute: "to" },
      ],
    },
    rules: {
      "react/no-unknown-property": ["error", { ignore: ["variant"] }],
    },
  },

  // Typescript
  ...scoped(TS_FILES, [
    ...tsPlugin.configs["flat/recommended"],
    // eslint-plugin-import 2.32 has the same ESLint 10 gap as react above.
    ...fixupConfigRules([
      importPlugin.flatConfigs.recommended,
      importPlugin.flatConfigs.typescript,
    ]),
  ]),
  {
    files: TS_FILES,
    settings: {
      "import/internal-regex": "^~/",
      // Merged with import/typescript's `node` resolver settings above.
      "import/resolver": { typescript: { alwaysTryTypes: true } },
    },
  },

  // The storefront card is ES2017, which has no optional catch binding (`catch {}`),
  // so unused `catch (e)` names stay allowed there, as under ESLint 8.
  {
    files: ["storefront/trimmings.js"],
    rules: { "no-unused-vars": ["error", { caughtErrors: "none" }] },
  },

  // no-useless-assignment is new in ESLint 9's recommended set. These two dead
  // initialisers (`= null`, `= false`) are harmless and the files are being changed
  // in other PRs: delete the initialisers there, then this override.
  {
    files: ["app/models/stats.server.ts", "app/routes/app.setup.tsx"],
    rules: { "no-useless-assignment": "off" },
  },

  // Node
  {
    files: [
      "eslint.config.js",
      "vite.config.{js,ts}",
      ".graphqlrc.{js,ts}",
      "shopify.server.{js,ts}",
      "**/*.server.{js,ts}",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
  // Node scripts (scripts/, instrument.server.mjs) are ES modules: Node's own
  // globals, without CommonJS `require`/`__dirname` or the browser's.
  {
    files: ["**/*.mjs"],
    languageOptions: {
      globals: globals.nodeBuiltin,
    },
  },
];
