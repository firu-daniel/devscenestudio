import { describe, expect, expectTypeOf, it } from "vitest";
import { err, ok, type Result } from "../result";

describe("ok", () => {
  it("wraps the value as a success", () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 });
  });
});

describe("err", () => {
  it("wraps the error as a failure", () => {
    expect(err("not_found")).toEqual({ ok: false, error: "not_found" });
  });
});

describe("Result", () => {
  it("narrows on ok to the value or the error", () => {
    const results: readonly Result<number, string>[] = [ok(1), err("boom")];
    const seen = results.map((result) => {
      if (result.ok) {
        expectTypeOf(result.value).toEqualTypeOf<number>();
        return result.value;
      }
      expectTypeOf(result.error).toEqualTypeOf<string>();
      return result.error;
    });
    expect(seen).toEqual([1, "boom"]);
  });
});
