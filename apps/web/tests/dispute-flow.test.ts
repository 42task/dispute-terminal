import { fireEvent, render, screen } from "@testing-library/vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import App from "../src/App.vue";
import CreateDisputeView from "../src/views/CreateDisputeView.vue";
import DisputeDetailView from "../src/views/DisputeDetailView.vue";

describe("create and detail flow", () => {
  beforeEach(() => {
    let configured = true;

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = input.toString();
        const method = init?.method ?? "GET";

        if (url.endsWith("/api/system/bootstrap") && method === "GET") {
          return {
            ok: true,
            json: async () =>
              configured
                ? {
                    configured: true,
                    providerType: "openai_compatible",
                    baseUrl: "https://compatible.example.com/v1",
                    model: "deepseek-chat"
                  }
                : { configured: false }
          };
        }

        if (url.endsWith("/api/disputes") && method === "POST") {
          return {
            ok: true,
            json: async () => ({
              id: "new-dispute",
              title: "官网首页要不要重做",
              options: [
                { id: "a", label: "立刻重做" },
                { id: "b", label: "先不动" }
              ]
            })
          };
        }

        if (url.endsWith("/api/disputes/new-dispute") && method === "GET") {
          return {
            ok: true,
            json: async () => ({
              id: "new-dispute",
              title: "官网首页要不要重做",
              status: "judged",
              creatorNickname: "Arthur",
              problemStatement: "大家都受够了这个首页。",
              deadlineAt: "2030-01-01T00:00:00.000Z",
              attachments: [],
              options: [
                { id: "a", label: "立刻重做" },
                { id: "b", label: "先不动" }
              ],
              opinions: [],
              verdict: {
                chosenOptionId: "b",
                persona: "marvin",
                reasoning: "先别再次制造事故。",
                judgedAt: "2030-01-01T01:00:00.000Z"
              }
            })
          };
        }

        throw new Error(`Unexpected fetch: ${method} ${url}`);
      })
    );
  });

  it("submits a dispute and shows a judged detail view", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component: CreateDisputeView },
        { path: "/disputes/:id", component: DisputeDetailView }
      ]
    });

    render(App, {
      global: {
        plugins: [router]
      }
    });

    await router.push("/");
    await router.isReady();

    expect(await screen.findByText("案件投递表")).toBeInTheDocument();

    await fireEvent.update(screen.getByLabelText("发起人昵称"), "Arthur");
    await fireEvent.update(screen.getByLabelText("分歧标题"), "官网首页要不要重做");
    await fireEvent.update(screen.getByLabelText("问题正文"), "大家都受够了这个首页。");
    await fireEvent.update(screen.getByLabelText("候选方向"), "立刻重做\n先不动");
    await fireEvent.update(screen.getByLabelText("截止时间"), "2030-01-01T00:00");
    await fireEvent.click(screen.getByRole("button", { name: "提交给终端机" }));

    expect(await screen.findByText("先别再次制造事故。")).toBeInTheDocument();
  });
});
