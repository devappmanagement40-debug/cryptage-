import assert from "node:assert/strict";
import test from "node:test";
import { ALL_CONTENT_FIELDS } from "./content-fields";

test("admin home content no longer exposes announcement popup settings", () => {
  assert.equal(
    ALL_CONTENT_FIELDS.some(({ key }) =>
      key === "content_home_popupTitle" || /^content_home_popupLine[1-8]$/.test(key),
    ),
    false,
  );
  assert.equal(
    ALL_CONTENT_FIELDS.some(({ key }) => key === "content_home_activityLabel"),
    true,
  );
});
