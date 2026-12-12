// Peter Donnelly site on Cloudflare.
// Keeps every page address exactly as it was on Vercel:
//   /                -> index.html
//   /some-page       -> some-page.html
//   /faq.html etc.   -> served as they are (Cloudflare does this before this code runs)
// Anything else is a normal "not found".
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The site lives on www. Send the bare domain there, keeping the page and any query.
    if (url.hostname === "peterdonnelly.co.uk") {
      return Response.redirect("https://www.peterdonnelly.co.uk" + url.pathname + url.search, 301);
    }

    // Photos were renamed on 12 Dec 2026. Old addresses still work and point to the new files.
    const movedPhoto = MOVED_PHOTOS[url.pathname];
    if (movedPhoto) {
      return Response.redirect("https://www.peterdonnelly.co.uk" + movedPhoto, 301);
    }

    let path = url.pathname;

    if (path === "/") {
      path = "/index.html";
    } else if (!path.endsWith("/") && !path.split("/").pop().includes(".")) {
      path = path + ".html";
    } else {
      return env.ASSETS.fetch(request);
    }

    const target = new URL(path + url.search, url.origin);
    const response = await env.ASSETS.fetch(new Request(target, request));
    if (response.status !== 404) return response;

    // Simple "not found" page so a mistyped address is not a blank screen.
    return new Response(NOT_FOUND, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
    });
  },
};

const NOT_FOUND = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Page not found | Peter Donnelly</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Georgia,serif;background:#f7f4ef;color:#2b2b2b;text-align:center;padding:24px}a{color:inherit}</style>
</head><body><main><h1>Page not found</h1><p>That page does not exist. <a href="/">Back to the home page</a></p></main></body></html>`;

const MOVED_PHOTOS = {
  "/img/peter_photo.webp": "/img/peter-donnelly-online-counsellor-psychotherapist.webp",
  "/img/peter_photo_desktop.webp": "/img/peter-donnelly-online-counsellor-psychotherapist-wide.webp",
  "/img/about_photo.webp": "/img/ecotherapy-bluebell-woodland-walk.webp",
  "/img/about_photo.jpg": "/img/ecotherapy-bluebell-woodland-walk.jpg",
};
