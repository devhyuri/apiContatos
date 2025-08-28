import { describe, it, expect, vi, beforeEach } from "vitest";
import { WeatherService } from "../../src/infra/services/WeatherService";

describe("WeatherService", () => {
  beforeEach(() => {
    // token fake só para não cair no erro de token ausente
    process.env.HG_WEATHER_KEY = "test-key";
  });

  it("retorna status ok e sugestão para dia ensolarado ≥ 30°", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({
        results: { temp: 31, condition: "clear_day", description: "Ensolarado" }
      })
    })) as any);

    const svc = new WeatherService(process.env.HG_WEATHER_KEY);
    const res = await svc.byCity("Vitória");
    expect(res.status).toBe("ok");
    if (res.status === "ok") {
      expect(res.suggestion).toMatch(/praia/i);
    }
  });

  it("retorna status error quando API falha", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: false,
      json: async () => ({ })
    })) as any);

    const svc = new WeatherService(process.env.HG_WEATHER_KEY);
    const res = await svc.byCity("Vitória");
    expect(res.status).toBe("error");
  });
});
