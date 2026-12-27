import test from "node:test";
import assert from "node:assert/strict";
import { isClickProductSlug, prefersPrivacy } from "../lib/affiliate-clicks.js";

test("acepta solo identificadores de producto válidos para la medición", () => {
  for (const slug of ["curso-uno", "a", "1-2", "a".repeat(120)]) {
    assert.equal(isClickProductSlug(slug), true, slug);
  }
  for (const slug of ["", "-curso", "curso-", "curso--uno", "Curso", "curso/otro", "../admin", "á", "a".repeat(121), null, 1]) {
    assert.equal(isClickProductSlug(slug), false, String(slug));
  }
});

test("respeta las señales de privacidad sin exigir cookies ni identificadores", () => {
  assert.equal(prefersPrivacy(true, null), true);
  assert.equal(prefersPrivacy(false, "1"), true);
  assert.equal(prefersPrivacy(false, "yes"), true);
  assert.equal(prefersPrivacy(false, "0"), false);
  assert.equal(prefersPrivacy(undefined, undefined), false);
});
