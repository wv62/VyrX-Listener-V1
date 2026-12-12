import type { Plugin } from "vite";

function contentSecurityPolicy(isDev: boolean): string {
  // no 'unsafe-eval' in a build: this page holds window.vyrxElectron, so remote code must
  // never be evaluated here (youtube's player snippet runs in the worker window instead)
  const scriptSources = [
    "'self'",
    "'wasm-unsafe-eval'",
    ...(isDev ? ["'unsafe-inline'", "'unsafe-eval'"] : []),
  ];
  return [
    "default-src 'self'",
    `script-src ${scriptSources.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' * http: https: data: blob: vyrx-local:",
    "media-src 'self' * http: https: data: blob: vyrx-local:",
    "connect-src 'self' * http: https: ws: wss: data: blob:",
    `frame-src https://*.tryvyrx.fun https://*.vyrx.wtf${isDev ? " http://localhost:* http://127.0.0.1:*" : ""}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join("; ");
}

export function contentSecurityPolicyPlugin(): Plugin {
  let isDev = false;
  return {
    name: "vyrx-content-security-policy",
    configResolved(config) {
      isDev = config.command === "serve";
    },
    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: contentSecurityPolicy(isDev),
          },
          injectTo: "head-prepend",
        },
      ];
    },
  };
}
