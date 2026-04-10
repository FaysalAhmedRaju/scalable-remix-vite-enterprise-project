/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    ecmaFeatures: { jsx: true },
  },
  env: { browser: true, commonjs: true, es6: true },
  ignorePatterns: ["!**/.server", "!**/.client"],

  overrides: [
    // --- TypeScript / TSX files ---
    {
      files: ["**/*.{ts,tsx}"],
      plugins: ["react", "react-hooks"],
      parser: "@typescript-eslint/parser",
      settings: { react: { version: "detect" } },
      extends: [
        "eslint:recommended",
        "plugin:react/recommended",
        "plugin:react/jsx-runtime",
        "plugin:react-hooks/recommended",
      ],
      rules: {
        // Enforce hooks rules (deps arrays, conditional hooks, etc.)
        "react-hooks/exhaustive-deps": "warn",
        // Prevent accidental console.log left in prod code.
        "no-console": ["warn", { allow: ["warn", "error"] }],
      },
    },

    // --- Plain JS files (config files, etc.) ---
    {
      files: ["**/*.{js,jsx}"],
      plugins: ["react", "react-hooks"],
      extends: ["eslint:recommended", "plugin:react/recommended", "plugin:react/jsx-runtime"],
    },
  ],
};
