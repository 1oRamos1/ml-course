import next from "eslint-config-next";

const config = [
  ...next,
  // App Router loads fonts in the root layout, which applies to every page.
  { rules: { "@next/next/no-page-custom-font": "off" } },
  { ignores: [".next/**", "node_modules/**", "public/**"] },
];

export default config;
