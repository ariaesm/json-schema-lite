/**
 * Zero-dependency runtime validator for JSON objects and API payloads.
 *
 * Supported schema fields:
 * - type: "string" | "number" | "integer" | "boolean" | "array" | "object"
 * - required: boolean (default false)
 * - nullable: boolean (default false)
 * - enum: Array<any>
 * - min / max: number (value for numbers, length for strings/arrays)
 * - pattern: RegExp (for strings)
 * - items: Schema (for arrays)
 * - properties: Record<string, Schema> (for objects)
 * - additionalProperties: boolean (default true)
 */

function pushError(errors, path, message) {
  errors.push({ path: path || "$", message });
}

function checkType(value, type) {
  switch (type) {
    case "string":
      return typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "integer":
      return typeof value === "number" && Number.isInteger(value);
    case "boolean":
      return typeof value === "boolean";
    case "array":
      return Array.isArray(value);
    case "object":
      return typeof value === "object" && value !== null && !Array.isArray(value);
    default:
      throw new Error(`Unsupported schema type: ${type}`);
  }
}

export function validate(value, schema, path = "$", errors = []) {
  if (value === undefined) {
    if (schema.required) pushError(errors, path, "is required");
    return { valid: errors.length === 0, errors };
  }

  if (value === null) {
    if (!schema.nullable) pushError(errors, path, "cannot be null");
    return { valid: errors.length === 0, errors };
  }

  if (schema.type && !checkType(value, schema.type)) {
    pushError(errors, path, `expected type ${schema.type}`);
    return { valid: errors.length === 0, errors };
  }

  if (schema.enum && !schema.enum.includes(value)) {
    pushError(errors, path, `must be one of [${schema.enum.join(", ")}]`);
  }

  if (schema.type === "string") {
    if (schema.min !== undefined && value.length < schema.min) {
      pushError(errors, path, `length must be >= ${schema.min}`);
    }
    if (schema.max !== undefined && value.length > schema.max) {
      pushError(errors, path, `length must be <= ${schema.max}`);
    }
    if (schema.pattern && !schema.pattern.test(value)) {
      pushError(errors, path, `does not match pattern ${schema.pattern}`);
    }
  }

  if (schema.type === "number" || schema.type === "integer") {
    if (schema.min !== undefined && value < schema.min) {
      pushError(errors, path, `must be >= ${schema.min}`);
    }
    if (schema.max !== undefined && value > schema.max) {
      pushError(errors, path, `must be <= ${schema.max}`);
    }
  }

  if (schema.type === "array") {
    if (schema.min !== undefined && value.length < schema.min) {
      pushError(errors, path, `must contain at least ${schema.min} item(s)`);
    }
    if (schema.max !== undefined && value.length > schema.max) {
      pushError(errors, path, `must contain at most ${schema.max} item(s)`);
    }
    if (schema.items) {
      for (let i = 0; i < value.length; i += 1) {
        validate(value[i], schema.items, `${path}[${i}]`, errors);
      }
    }
  }

  if (schema.type === "object" && schema.properties) {
    for (const [key, propSchema] of Object.entries(schema.properties)) {
      validate(value[key], propSchema, `${path}.${key}`, errors);
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!Object.hasOwn(schema.properties, key)) {
          pushError(errors, `${path}.${key}`, "unexpected property");
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function createValidator(schema) {
  return (value) => validate(value, schema);
}
