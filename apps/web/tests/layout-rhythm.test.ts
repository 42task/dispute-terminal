import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(resolve(__dirname, "../src/styles.css"), "utf8");
const appShell = readFileSync(resolve(__dirname, "../src/App.vue"), "utf8");

describe("layout rhythm", () => {
  it("defines guide-inspired shell tokens and masthead rules", () => {
    expect(stylesheet).toContain("--paper: #f4e2a5;");
    expect(stylesheet).toContain("--guide-blue: #2c63d6;");
    expect(stylesheet).toContain(".app-masthead {");
    expect(stylesheet).toContain(".meta-chip {");
    expect(appShell).toContain('class="app-masthead"');
    expect(appShell).toContain("分歧终端机");
  });

  it("keeps shared page shells for wide, narrow, and form layouts", () => {
    expect(stylesheet).toContain("--cream: #fff0b2;");
    expect(stylesheet).toContain("--media-radius: 12px;");
    expect(stylesheet).toContain("--page-width-wide: 1180px;");
    expect(stylesheet).toContain("--page-width-narrow: 980px;");
    expect(stylesheet).toContain("--page-width-form: 1080px;");
    expect(stylesheet).toContain(".page-shell {");
    expect(stylesheet).toContain("width: min(100%, var(--page-width-wide));");
  });

  it("defines responsive guide layouts and restrained hero motion", () => {
    expect(stylesheet).toContain("@keyframes guideFloat");
    expect(stylesheet).toContain("@media (prefers-reduced-motion: reduce)");
    expect(stylesheet).toContain("animation: none;");
    expect(stylesheet).toContain("@media (max-width: 960px)");
    expect(stylesheet).toContain(".guide-cover {");
    expect(stylesheet).toContain("  .app-masthead {\n    display: grid;");
    expect(stylesheet).toContain("grid-template-columns: 1fr;");
    expect(stylesheet).toContain(".detail-grid {");
  });
});
