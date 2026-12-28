import test from "node:test";
import assert from "node:assert/strict";
import { createValidator, validate } from "../src/validator.js";

const userSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    email: { type: "string", required: true, pattern: /^[^@]+@[^@]+\.[^@]+$/ },
    age: { type: "integer", min: 18, max: 120 },
    role: { type: "string", enum: ["admin", "user"], required: true },
    tags: { type: "array", items: { type: "string", min: 2 }, max: 3 },
  },
};

test("validates conforming object", () => {
  const checkUser = createValidator(userSchema);
  const res = checkUser({
    email: "aria@techvibe.ir",
    age: 26,
    role: "admin",
    tags: ["dev", "ai"],
  });
  assert.equal(res.valid, true);
  assert.equal(res.errors.length, 0);
});

test("reports clear path-level errors", () => {
  const res = validate(
    {
      email: "invalid-email",
      age: 15,
      role: "guest",
      tags: ["ok", "x"],
      extra: true,
    },
    userSchema
  );
  assert.equal(res.valid, false);
  const paths = res.errors.map((e) => e.path);
  assert.ok(paths.includes("$.email"));
  assert.ok(paths.includes("$.age"));
  assert.ok(paths.includes("$.role"));
  assert.ok(paths.includes("$.tags[1]"));
  assert.ok(paths.includes("$.extra"));
});

test("handles nullable and required fields", () => {
  const schema = {
    type: "object",
    properties: {
      bio: { type: "string", nullable: true },
      name: { type: "string", required: true },
    },
  };
  const res = validate({ bio: null }, schema);
  assert.equal(res.valid, false);
  assert.equal(res.errors[0].path, "$.name");
});
