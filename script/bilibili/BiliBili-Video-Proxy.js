/**
 * Loon Request Script: redirect observed Bilibili MCDN URLs through Bilibili's proxy.
 * Returns 302 so the App starts a new request to the proxy host.
 * Does not read video bodies. App signature and Range support need playback testing.
 */
(function () {
  var result = {};
  try {
    var original = $request.url;
    var method = ($request.method || "GET").toUpperCase();
    var pattern = /^http:\/\/(?:[0-9]{1,3}\.){3}[0-9]{1,3}:8000\/v1\/resource\/upgcxcode\//;
    if ((method === "GET" || method === "HEAD") && pattern.test(original)) {
      result = {
        response: {
          status: 302,
          headers: {
            Location: "https://proxy-tf-all-ws.bilivideo.com/?url=" + encodeURIComponent(original),
            "Cache-Control": "no-store"
          },
          body: ""
        }
      };
    }
  } catch (error) {
    console.log("[BiliBili Video Proxy] Redirect failed; keeping original request.");
  }
  $done(result);
})();
