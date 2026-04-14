import { fireEvent, render, screen } from "@testing-library/vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import App from "../src/App.vue";
import SetupView from "../src/views/SetupView.vue";

const HomeStub = {
  template: "<div>分歧池首页</div>"
};

describe("bootstrap setup flow", () => {
  beforeEach(() => {
    let configured = false;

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

        if (url.endsWith("/api/system/bootstrap") && method === "POST") {
          configured = true;

          return {
            ok: true,
            json: async () => ({
              configured: true,
              providerType: "openai_compatible",
              baseUrl: "https://compatible.example.com/v1",
              model: "deepseek-chat"
            })
          };
        }

        throw new Error(`Unexpected fetch: ${method} ${url}`);
      })
    );
  });

  it("redirects to setup when unconfigured and returns home after saving", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component: HomeStub },
        { path: "/setup", component: SetupView }
      ]
    });

    render(App, {
      global: {
        plugins: [router]
      }
    });

    await router.push("/");
    await router.isReady();

    expect(await screen.findByText("初次接入指南")).toBeInTheDocument();
    expect(await screen.findByText("终端机校准")).toBeInTheDocument();

    await fireEvent.update(await screen.findByLabelText("API Key"), "sk-test");
    await fireEvent.update(
      await screen.findByLabelText("Base URL"),
      "https://compatible.example.com/v1"
    );
    await fireEvent.update(await screen.findByLabelText("模型名称"), "deepseek-chat");
    await fireEvent.click(await screen.findByRole("button", { name: "校准终端机" }));

    expect(await screen.findByText("分歧池首页")).toBeInTheDocument();
  });
});
