import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const houseRules = {
  "no-var": "error",
  "prefer-const": "error",
  "no-nested-ternary": "error",
  "no-else-return": "error",
  "no-restricted-syntax": [
    "error",
    {
      selector: "VariableDeclaration[kind='let']",
      message: "Use const. Compute the value in a small function instead."
    },
    {
      selector: "LogicalExpression[operator='||']",
      message: "Use ?? for fallbacks, or name the condition."
    },
    {
      selector: "IfStatement > BlockStatement > IfStatement",
      message: "No if inside an if. Return early or combine the conditions."
    }
  ]
};

const eslintConfig = [
  { ignores: [".next/**", ".claude/**", "next-env.d.ts"] },
  ...tseslint.configs.recommended,
  {
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...houseRules,
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error"
    }
  }
];

export default eslintConfig;
