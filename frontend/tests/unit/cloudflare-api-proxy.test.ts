import { describe, expect, it, vi } from "vitest";

import worker from "../../worker";

describe("proxy de la API en Cloudflare Workers", () => {
  it("reenvía método, ruta, consulta, cuerpo y cookies al origen HTTPS configurado", async () => {
    const fetchMock = vi.fn(async (request: Request) => {
      expect(request.url).toBe(
        "https://anunciosya-api.onrender.com/api/v1/advertiser/ads?page=2",
      );
      expect(request.method).toBe("POST");
      expect(request.headers.get("cookie")).toBe("anunciosya_session=sesion");
      expect(request.headers.get("x-csrf-token")).toBe("token-csrf");
      expect(request.redirect).toBe("manual");
      expect(await request.text()).toBe('{"title":"Aviso"}');
      return new Response("ok", { status: 201 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await worker.fetch(
      new Request(
        "https://anunciosya.pages.dev/api/v1/advertiser/ads?page=2",
        {
          method: "POST",
          headers: {
            cookie: "anunciosya_session=sesion",
            "content-type": "application/json",
            "x-csrf-token": "token-csrf",
          },
          body: '{"title":"Aviso"}',
        },
      ),
      {
        ASSETS: { fetch: vi.fn() },
        ANUNCIOSYA_API_ORIGIN: "https://anunciosya-api.onrender.com",
      },
    );

    expect(response.status).toBe(201);
    expect(await response.text()).toBe("ok");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("rechaza un origen ausente o no HTTPS sin hacer una llamada externa", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const request = new Request("https://anunciosya.pages.dev/api/v1/health");

    for (const origin of [undefined, "http://localhost:8000", "https://host/api"]) {
      const response = await worker.fetch(request, {
        ASSETS: { fetch: vi.fn() },
        ANUNCIOSYA_API_ORIGIN: origin,
      });
      expect(response.status).toBe(503);
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("conserva las redirecciones OAuth y cookies establecidas por la API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(null, {
          status: 303,
          headers: {
            location: "https://anunciosya.pages.dev/anunciante/panel",
            "set-cookie": "anunciosya_session=token; HttpOnly; Secure; SameSite=Lax; Path=/",
          },
        }),
      ),
    );

    const response = await worker.fetch(
      new Request(
        "https://anunciosya.pages.dev/api/v1/auth/google/callback?code=oauth",
      ),
      {
        ASSETS: { fetch: vi.fn() },
        ANUNCIOSYA_API_ORIGIN: "https://anunciosya-api.onrender.com",
      },
    );

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      "https://anunciosya.pages.dev/anunciante/panel",
    );
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("sirve archivos y rutas SPA desde el binding de assets", async () => {
    const request = new Request("https://anuncios.workers.dev/anunciante/panel");
    const assetResponse = new Response("<!doctype html>", {
      headers: { "content-type": "text/html" },
    });
    const assetsFetch = vi.fn(async () => assetResponse);
    const apiFetch = vi.fn();
    vi.stubGlobal("fetch", apiFetch);

    const response = await worker.fetch(request, {
      ASSETS: { fetch: assetsFetch },
    });

    expect(response).toBe(assetResponse);
    expect(assetsFetch).toHaveBeenCalledWith(request);
    expect(apiFetch).not.toHaveBeenCalled();
  });
});
