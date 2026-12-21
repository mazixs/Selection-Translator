import assert from "node:assert/strict";
import test from "node:test";

import { getRuntimeMessage } from "../src/messages.js";

test("a translate request carries only the text: settings come from storage", () => {
  assert.deepEqual(
    getRuntimeMessage({ type: "ST_TRANSLATE", text: "Hello", targetLanguage: "de" }),
    { type: "ST_TRANSLATE", text: "Hello" },
  );
  assert.equal(getRuntimeMessage({ type: "ST_TRANSLATE" }), null);
});

test("language changes accept only supported targets and discard extra fields", () => {
  assert.equal(
    getRuntimeMessage({ type: "ST_SET_TARGET", targetLanguage: "unknown" }),
    null,
  );
  assert.deepEqual(
    getRuntimeMessage({
      type: "ST_SET_TARGET",
      targetLanguage: "en",
      provider: "yandex",
    }),
    { type: "ST_SET_TARGET", targetLanguage: "en" },
  );
});
