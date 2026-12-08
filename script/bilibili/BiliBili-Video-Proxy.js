/**
 * Loon Request Script: route observed Bilibili MCDN video URLs via Bilibili's proxy.
 * Only changes the URL. Does not read video bodies or fetch media in JavaScript.
 * Experimental: App signature and Range compatibility need a playback test.
 */
(function () {
  var result = {};
  try {
    var original = $request.url;
    var method = ($request.method || "GET").toUpperCase();
    var pattern = /^http:\/\/(?:[0-9]{1,3}\.){3}[0-9]{1,3}:8000\/v1\/resource\/upgcxcode\//;
    if ((method === "GET" || method === "HEAD") && pattern.test(original)) {
      result = {
        url: "https://proxy-tf-all-ws.bilivideo.com/?url=" + encodeURIComponent(original)
      };
    }
  } catch (error) {
    console.log("[BiliBili Video Proxy] URL rewrite failed; keeping original request.");
  }
  $done(result);
})();
