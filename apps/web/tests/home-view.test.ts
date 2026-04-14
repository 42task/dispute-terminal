import { render, screen } from "@testing-library/vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HomeView from "../src/views/HomeView.vue";

describe("HomeView", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          items: [
            {
              id: "pending-1",
              title: "官网首页要不要重做",
              status: "pending",
              deadlineAt: "2030-01-01T00:00:00.000Z",
              opinionCount: 3,
              verdictSummary: null
            },
            {
              id: "judged-1",
              title: "要不要接这个定制项目",
              status: "judged",
              deadlineAt: "2025-01-01T00:00:00.000Z",
              opinionCount: 6,
              verdictSummary: {
                persona: "marvin",
                reasoning: "先活，再浪漫。"
              }
            }
          ]
        })
      })
    );
  });

  it("renders the guide cover, persona rail, and dispute archive", async () => {
    render(HomeView);

    expect(await screen.findByRole("heading", { name: "分歧终端机" })).toBeInTheDocument();
    expect(await screen.findByText("今日值班人格")).toBeInTheDocument();
    expect(await screen.findByText("待辩论")).toBeInTheDocument();
    expect(await screen.findByText("既往判例")).toBeInTheDocument();
    expect(await screen.findByText("官网首页要不要重做")).toBeInTheDocument();
    expect(await screen.findByText("马文：先活，再浪漫。")).toBeInTheDocument();
    expect(await screen.findByText("已收录 6 份意见")).toBeInTheDocument();
  });
});
