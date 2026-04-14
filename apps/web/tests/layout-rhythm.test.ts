import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(resolve(__dirname, "../src/styles.css"), "utf8");
const homeView = readFileSync(resolve(__dirname, "../src/views/HomeView.vue"), "utf8");
const createView = readFileSync(resolve(__dirname, "../src/views/CreateDisputeView.vue"), "utf8");
const detailView = readFileSync(resolve(__dirname, "../src/views/DisputeDetailView.vue"), "utf8");

describe("layout rhythm", () => {
  it("defines tighter shared radii for the main UI surfaces", () => {
    expect(stylesheet).toContain("--panel-radius: 16px;");
    expect(stylesheet).toContain("--field-radius: 10px;");
    expect(stylesheet).toContain("--media-radius: 12px;");
  });

  it("defines shared page shells for wide and narrow layouts", () => {
    expect(stylesheet).toContain("--page-width-wide: 1120px;");
    expect(stylesheet).toContain("--page-width-narrow: 960px;");
    expect(stylesheet).toContain(".page-shell {");
    expect(stylesheet).toContain("width: min(100%, var(--page-width-narrow));");
    expect(stylesheet).toContain(".page-shell--wide {");
    expect(stylesheet).toContain("max-width: var(--page-width-wide);");
  });

  it("applies the shared shells to the page-level views", () => {
    expect(homeView).toContain('class="page-shell page-shell--wide home-grid"');
    expect(createView).toContain('class="page-shell page-shell--form page-panel panel-form"');
    expect(detailView).toContain('class="page-shell page-shell--narrow detail-layout"');
  });
});
