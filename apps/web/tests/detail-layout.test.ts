import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(resolve(__dirname, "../src/styles.css"), "utf8");
const detailView = readFileSync(resolve(__dirname, "../src/views/DisputeDetailView.vue"), "utf8");
const gallery = readFileSync(resolve(__dirname, "../src/components/AttachmentGallery.vue"), "utf8");
const composer = readFileSync(resolve(__dirname, "../src/components/OpinionComposer.vue"), "utf8");

describe("detail layout", () => {
  it("elevates the detail page into an archive and verdict layout", () => {
    expect(detailView).toContain('class="page-shell page-shell--wide detail-view"');
    expect(detailView).toContain("最终裁决公告");
    expect(detailView).toContain("裁决结果");
  });

  it("uses figure-based attachments and a themed opinion composer", () => {
    expect(gallery).toContain('class="attachment-figure"');
    expect(composer).toContain('class="opinion-composer ruled-form"');
  });

  it("collapses the detail grid on narrow screens and styles opinion composer fields", () => {
    expect(stylesheet).toContain(".detail-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);");
    expect(stylesheet).toContain("  .detail-main,\n  .detail-sidebar {\n    min-width: 0;");
    expect(stylesheet).toContain("@media (max-width: 900px) {\n  .detail-grid {\n    grid-template-columns: 1fr;");
    expect(stylesheet).toContain(".opinion-composer label {");
    expect(stylesheet).toContain(".opinion-composer input,\n.opinion-composer textarea,\n.opinion-composer select {");
  });
});
