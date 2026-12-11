export interface ApiProxyEnvironment {
  ANUNCIOSYA_API_ORIGIN?: string;
}

function unavailableApiResponse(): Response {
  return Response.json(
    { error: { code: "api_unavailable", message: "La API no está configurada." } },
    { status: 503 },
  );
}

export async function proxyApiRequest(
  request: Request,
  env: ApiProxyEnvironment,
): Promise<Response> {
  const configuredOrigin = env.ANUNCIOSYA_API_ORIGIN;
  if (!configuredOrigin) {
    return unavailableApiResponse();
  }

  let apiOrigin: URL;
  try {
    apiOrigin = new URL(configuredOrigin);
  } catch {
    return unavailableApiResponse();
  }

  if (
    apiOrigin.protocol !== "https:" ||
    apiOrigin.pathname !== "/" ||
    apiOrigin.username ||
    apiOrigin.password ||
    apiOrigin.search ||
    apiOrigin.hash
  ) {
    return unavailableApiResponse();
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
