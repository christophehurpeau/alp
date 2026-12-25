import assert from "node:assert/strict";
import { describe, test } from "node:test";
// oxlint-disable-next-line import/extensions
import { parseArgv } from "./parseArgv.ts";

describe("parseArgv", () => {
  test("keeps values as strings", () => {
    const argv = parseArgv(["--port=3000", "--version", "1.2.3"], ["version"]);
    assert.equal(argv.port, "3000");
    assert.equal(argv.version, "1.2.3");
  });

  test("declared string option takes the next argument", () => {
    const argv = parseArgv(["--port", "3000", "--a.b", "c"], ["port", "a.b"]);
    assert.equal(argv.port, "3000");
    assert.deepEqual(argv.a, { b: "c" });
  });

  test("undeclared option does not take the next argument", () => {
    const argv = parseArgv(["--port", "3000"]);
    assert.equal(argv.port, true);
    assert.deepEqual(argv._, ["3000"]);
  });

  test("flag without value is true", () => {
    assert.equal(parseArgv(["--tls"]).tls, true);
  });

  test("--no-x gives false", () => {
    assert.equal(parseArgv(["--no-tls"]).tls, false);
  });

  test("nests dotted keys", () => {
    const argv = parseArgv(["--a.b=c", "--a.d.e=f", "--a.g"]);
    assert.deepEqual(argv.a, { b: "c", d: { e: "f" }, g: true });
  });

  test("last repeated flag wins", () => {
    assert.equal(parseArgv(["--x=1", "--x=2"]).x, "2");
  });

  test("allows positionals", () => {
    assert.deepEqual(parseArgv(["start", "--x=1"])._, ["start"]);
  });
});
