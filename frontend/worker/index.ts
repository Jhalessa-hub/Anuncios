import {
  proxyApiRequest,
  type ApiProxyEnvironment,
} from "../src/lib/cloudflare-api-proxy";

interface WorkerEnvironment extends ApiProxyEnvironment {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

interface WorkerHandler {
  fetch(request: Request, env: WorkerEnvironment): Promise<Response>;
}

const worker: WorkerHandler = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return proxyApiRequest(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
