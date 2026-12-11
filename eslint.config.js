import js from "@eslint/js";

const browserGlobals = {
  window: "readonly",
  document: "readonly",
  console: "readonly",
  localStorage: "readonly",
  fetch: "readonly",
  URL: "readonly",
  URLSearchParams: "readonly",
  FormData: "readonly",
  AbortController: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly"
};

const nodeGlobals = {
  console: "readonly",
  process: "readonly"
};

export default [
  { ignores: ["dist/**", "docs/**", "node_modules/**"] },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: browserGlobals
    },
    rules: {
      "no-console": "off",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-undef": "error",
      eqeqeq: ["warn", "always"],
      curly: ["warn", "all"]
    }
  },
  {
    files: ["scripts/**/*.js", "*.config.js"],
    languageOptions: { globals: nodeGlobals }
  }
];
