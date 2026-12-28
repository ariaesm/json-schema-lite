# json-schema-lite

[![CI](https://github.com/ariaesm/json-schema-lite/actions/workflows/ci.yml/badge.svg)](https://github.com/ariaesm/json-schema-lite/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#)

A tiny, **zero-dependency runtime JSON validator** for Node.js, Edge runtimes, and browsers. Ideal for validating API request payloads, config objects, and forms without pulling in heavy validation frameworks.

## Quickstart

```js
import { createValidator } from "./src/validator.js";

const validateUser = createValidator({
  type: "object",
  additionalProperties: false,
  properties: {
    email: { type: "string", required: true, pattern: /^[^@]+@[^@]+\.[^@]+$/ },
    age: { type: "integer", min: 18, max: 120 },
    role: { type: "string", enum: ["admin", "user"], required: true },
    tags: { type: "array", items: { type: "string", min: 2 }, max: 5 },
  },
});

const result = validateUser({ email: "bad", role: "guest" });
// {
//   valid: false,
//   errors: [
//     { path: "$.email", message: "does not match pattern ..." },
//     { path: "$.role", message: "must be one of [admin, user]" }
//   ]
// }
```

## Supported Rules

- `type`: `"string"`, `"number"`, `"integer"`, `"boolean"`, `"array"`, `"object"`
- `required`, `nullable`, `enum`
- `min`, `max` (value for numbers; length for strings/arrays)
- `pattern` (`RegExp` for strings)
- Nested `properties`, `items`, and `additionalProperties: false`

## Running Tests

```bash
npm test
```

## License

MIT © Aria Esmaeilzadeh
