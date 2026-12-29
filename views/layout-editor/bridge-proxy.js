(() => {
  const bridge = window.AstrBotPluginView;
  if (!bridge) {
    console.error("AstrBot plugin view bridge was not injected.");
    return;
  }

  const browserFetch = window.fetch.bind(window);
  const pageOrigin = new URL(window.location.href).origin;
  const encodeMetadata = (value) => {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  };

  window.fetch = async (input, options = {}) => {
    const rawUrl = typeof input === "string" || input instanceof URL ? input : input.url;
    const url = new URL(rawUrl, window.location.href);
    if (url.origin !== pageOrigin || !url.pathname.startsWith("/api/")) {
      return browserFetch(input, options);
    }

    const method = String(options.method || "GET").toUpperCase();
    const query = Object.fromEntries(url.searchParams.entries());
    try {
      await bridge.ready();
      let result;
      if (options.body instanceof FormData) {
        const form = options.body;
        const file = form.get("file");
        if (!(file instanceof File)) throw new Error("Upload file is missing.");
        const fields = {};
        for (const [key, value] of form.entries()) {
          if (key !== "file") fields[key] = String(value);
        }
        const metadata = encodeMetadata({ path: url.pathname, query, fields });
        result = await bridge.upload(`webui-upload/${metadata}`, file);
      } else if (method === "GET") {
        result = await bridge.apiGet("webui-proxy", {
          path: url.pathname,
          method,
          query: JSON.stringify(query),
        });
      } else {
        let body = {};
        if (typeof options.body === "string" && options.body) {
          body = JSON.parse(options.body);
        }
        result = await bridge.apiPost("webui-proxy", {
          path: url.pathname,
          method,
          query: JSON.stringify(query),
          body,
        });
      }

      const binary = atob(result.body_base64 || "");
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return new Response(bytes, {
        status: Number(result.status) || 200,
        headers: { "Content-Type": result.content_type || "application/octet-stream" },
      });
    } catch (error) {
      return new Response(String(error?.message || error), {
        status: 502,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  };
})();
