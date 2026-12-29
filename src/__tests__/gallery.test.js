import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
test("Local portfolio integrates all three interactive views", () => {
  expect(readFileSync("src/App.jsx","utf8")).toContain("<Gallery");
  for (const name of ["community"]) {
    const html = readFileSync("src/gallery/"+name+".html","utf8");
    expect(html).toContain('id="next"');
    expect(html).not.toContain("NAVHERE");
  }
  expect(readFileSync("src/gallery/Jobs.jsx","utf8")).toContain("HangingBadges");
  expect(readFileSync("src/gallery/Jobs.jsx","utf8")).toContain("items={items}");
  expect(readFileSync("src/gallery/Collection.tsx","utf8")).toContain("Canvas");
});
