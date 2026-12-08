/**
 * Loon Request Script: redirect observed Bilibili PCDN/MCDN video requests.
 * /vN/resource on IPv4 or mcdn hosts -> Bilibili proxy.
 * nexusedgeio / yirujs / os=mcdn upgcxcode -> ordinary CDN (experimental).
 * Keep signed query bytes intact; never read video bodies.
 */
(function () {
  var result = {};
  try {
    var original = $request.url;
    var method = ($request.method || "GET").toUpperCase();
    var parts = /^https?:\/\/([^\/?#]+)(\/[^?#]*)?(\?[^#]*)?(?:#.*)?$/i.exec(original);
    if ((method === "GET" || method === "HEAD") && parts) {
      var host = parts[1].replace(/:[0-9]+$/, "").toLowerCase();
      var path = parts[2] || "/";
      var query = parts[3] || "";
      var ipv4 = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(host);
      var mcdnHost = /(?:^|\.)mcdn\.bilivideo\.(?:com|cn|net)$/.test(host);
      var peerHost = /(?:^|\.)(?:nexusedgeio\.com|yirujs\.com)$/.test(host);
      var biliHost = /(?:^|\.)bilivideo\.(?:com|cn|net)$/.test(host);
      var mcdnParameter = /(?:^\?|&)os=mcdn(?:&|$)/.test(query);
      var target = "";

      if ((ipv4 || mcdnHost) && /^\/v[0-9]+\/resource\//.test(path)) {
        target = "https://proxy-tf-all-ws.bilivideo.com/?url=" + encodeURIComponent(original);
      } else if (peerHost || ((ipv4 || biliHost) && mcdnParameter)) {
        // nexusedgeio can prepend /upos-sz-302ppio.bilivideo.com/ to the media path.
        var media = /^\/(?:[^\/]+\/)?(upgcxcode\/.*)$/.exec(path);
        if (media) {
          target = "https://upos-sz-mirrorcos.bilivideo.com/" + media[1] + query;
        }
      }

      // The preserved query can still say os=mcdn on the ordinary CDN. Do not loop.
      if (target && target !== original) {
        result = {
          response: {
            status: 302,
            headers: { Location: target, "Cache-Control": "no-store" },
            body: ""
          }
        };
      }
    }
  } catch (error) {
    console.log("[BiliBili Video Proxy] Redirect failed; keeping original request.");
  }
  $done(result);
})();
