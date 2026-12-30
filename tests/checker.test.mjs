import { test } from "node:test";
import assert from "node:assert/strict";
import { check, batch, csv, types } from "../docs/checker.mjs";
test("six CIN fields, whitespace and case", () => {
  assert.deepEqual(check(" l17110mh1973plc019786 "), {
    id: "L17110MH1973PLC019786",
    entity: "Company",
    listing: "Listed",
    industry: "17110",
    state: "Maharashtra",
    year: "1973",
    type: "Public limited company",
    registration: "019786",
    errors: [],
  });
});
test("LLPIN does not imply company details", () => {
  assert.deepEqual(check("aaa-1234"), {
    id: "AAA-1234",
    entity: "LLP",
    type: "Limited liability partnership",
    errors: [],
  });
});
test("codes and leading zeros", () => {
  for (const type of Object.keys(types))
    assert.equal(check("U00001DL2020" + type + "000001").listing, "Unlisted");
});
test("report six separate errors", () =>
  assert.equal(check("X1O110ZZ2099XXX00000O", 2026).errors.length, 6));
test("malformed inputs", () => {
  for (const id of [
    "",
    "AAA1234",
    "AAA-12X4",
    "ABC–1234",
    "AB-1234",
    "AAA--1234",
    "AAA-12345",
    "123-4567",
    "ßA-1234",
    "AA A-1234",
    "U17110MH1973PLC01978",
    "U17110MH0000PLC019786",
    "U17110MH2027PLC019786",
  ])
    assert.ok(check(id, 2026).errors.length, id);
});
test("line numbers and duplicates", () =>
  assert.deepEqual(
    batch("AAA-1234\r\n  \nAAA-1234").map((r) => r.line),
    [1, 3],
  ));
test("escape CSV formulas and quotes", () =>
  assert.ok(csv(batch('=1,"A"')).includes(`"'=1,""A"""`)));
test("large batch", () =>
  assert.equal(batch("AAA-1234\n".repeat(10000)).length, 10000));
