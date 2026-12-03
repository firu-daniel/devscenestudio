import { describe, expect, it, vi } from "vitest";
import type { RepoId } from "../../../shared/domain/repo";
import { createFixtureStudio } from "../fixture";
import { scenarios } from "../fixtures";

describe("createFixtureStudio", () => {
  it("plays the default scenario when ?scenario= is absent", () => {
    expect(createFixtureStudio("").versions).toEqual(
      scenarios.default!.versions,
    );
    expect(createFixtureStudio("?speed=0").versions).toEqual(
      scenarios.default!.versions,
    );
  });

  it("plays the scenario named in ?scenario=", () => {
    expect(createFixtureStudio("?scenario=default").versions).toEqual(
      scenarios.default!.versions,
    );
  });

  it("rejects an unknown scenario and lists the known ones", () => {
    expect(() => createFixtureStudio("?scenario=nope")).toThrow(
      'Unknown scenario "nope". Known scenarios: default.',
    );
  });

  it("does not treat inherited object keys as scenarios", () => {
    expect(() => createFixtureStudio("?scenario=toString")).toThrow(
      /Unknown scenario/,
    );
  });

  it("gives each adapter its own frozen copy of the scenario data", () => {
    const api = createFixtureStudio("");
    expect(Object.isFrozen(api.versions)).toBe(true);
    expect(api.versions).not.toBe(scenarios.default!.versions);
  });
});

describe("createFixtureStudio live members", () => {
  const repo = "owner/repo" as RepoId;

  const subscribeAll = (cb: () => void) => {
    const api = createFixtureStudio("");
    return [
      api.onRunsUpdated(repo, cb),
      api.onIssuesUpdated(repo, cb),
      api.onLogLines(repo, "some-branch", cb),
    ];
  };

  it("subscribes to nothing: no callback ever fires", async () => {
    const cb = vi.fn();
    const unsubscribes = subscribeAll(cb);
    for (const unsubscribe of unsubscribes) {
      expect(typeof unsubscribe).toBe("function");
    }
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(cb).not.toHaveBeenCalled();
  });

  it("returns an unsubscribe that is safe to call twice", () => {
    for (const unsubscribe of subscribeAll(vi.fn())) {
      expect(unsubscribe()).toBeUndefined();
      expect(unsubscribe()).toBeUndefined();
    }
  });

  it("accepts setVisible either way", () => {
    const api = createFixtureStudio("");
    expect(api.setVisible(true)).toBeUndefined();
    expect(api.setVisible(false)).toBeUndefined();
  });
});
