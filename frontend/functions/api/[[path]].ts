interface PagesFunctionContext {
  request: Request;
  env: {
    ANUNCIOSYA_API_ORIGIN?: string;
  };
}

/**
 * Forward the API through the Pages origin so session and CSRF cookies remain
 * first-party, including the Google OAuth callback under /api/v1.
 */
export async function onRequest({
  request,
  env,
}: PagesFunctionContext): Promise<Response> {
  const configuredOrigin = env.ANUNCIOSYA_API_ORIGIN;
  if (!configuredOrigin) {
    return Response.json(
      { error: { code: "api_unavailable", message: "La API no está configurada." } },
      { status: 503 },
    );
  }

  let apiOrigin: URL;
  try {
    apiOrigin = new URL(configuredOrigin);
  } catch {
    return Response.json(
      { error: { code: "api_unavailable", message: "La API no está configurada." } },
      { status: 503 },
    );
  }

  if (
    apiOrigin.protocol !== "https:" ||
    apiOrigin.pathname !== "/" ||
    apiOrigin.username ||
    apiOrigin.password ||
    apiOrigin.search ||
    apiOrigin.hash
  ) {
    return Response.json(
      { error: { code: "api_unavailable", message: "La API no está configurada." } },
      { status: 503 },
    );
  }

  const incomingUrl = new URL(request.url);
  apiOrigin.pathname = incomingUrl.pathname;
  apiOrigin.search = incomingUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    redirect: "manual",
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
    init.duplex = "half";
  }

  return fetch(new Request(apiOrigin, init));
}
