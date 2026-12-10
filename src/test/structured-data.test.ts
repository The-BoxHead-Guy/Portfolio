import { describe, expect, it } from "vitest";

import {
  PERSON_ID,
  WEBSITE_ID,
  homeGraph,
  serializeJsonLd,
  stackGraph,
} from "@/lib/structured-data";

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function walk(value: unknown, visit: (node: JsonObject) => void): void {
  if (Array.isArray(value)) {
    value.forEach((entry) => walk(entry, visit));
    return;
  }
  if (!isObject(value)) return;
  visit(value);
  Object.values(value).forEach((entry) => walk(entry, visit));
}

describe("structured data", () => {
  it("serialises the home graph as parseable JSON", () => {
    const serialised = serializeJsonLd(homeGraph());

    expect(() => JSON.parse(serialised)).not.toThrow();
    expect(JSON.parse(serialised)).toEqual(homeGraph());
  });

  it("resolves every nested @id reference inside the home graph", () => {
    const graph = homeGraph();
    const defined = new Set(
      (graph["@graph"] as JsonObject[])
        .map((node) => node["@id"])
        .filter((id): id is string => typeof id === "string"),
    );
    const references: string[] = [];

    walk(graph, (node) => {
      const id = node["@id"];
      if (typeof id === "string" && Object.keys(node).length === 1) references.push(id);
    });

    expect(references.length).toBeGreaterThan(0);
    references.forEach((id) => expect(defined.has(id)).toBe(true));
  });

  it("shares the Person and WebSite identities with the stack graph", () => {
    const ids = (stackGraph()["@graph"] as JsonObject[]).map((node) => node["@id"]);

    expect(ids).toContain(PERSON_ID);
    expect(ids).toContain(WEBSITE_ID);
  });

  it("never lets a payload close the script element", () => {
    const hostile = { value: "</script><script>alert(1)</script>" };
    const serialised = serializeJsonLd(hostile);

    expect(serialised).not.toContain("</script>");
    expect(serialised).not.toContain("<script>");
    expect(JSON.parse(serialised)).toEqual(hostile);
  });
});
