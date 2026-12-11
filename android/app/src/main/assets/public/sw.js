/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "0eab231463581de72a389aafd98b9e14"
  }, {
    "url": "pwa-512x512.png",
    "revision": "15da5ec6fe745429582909ff869f2233"
  }, {
    "url": "pwa-192x192.png",
    "revision": "20df9d30d141fe123e4dec8b95c2132f"
  }, {
    "url": "privacy-policy.html",
    "revision": "ba3ff1d715deaf5cd3ecf31cf2212c57"
  }, {
    "url": "play-store-icon-512.png",
    "revision": "ab474dc032aa192b37d216a6573f1379"
  }, {
    "url": "index.html",
    "revision": "15ccbf2553c5874e997505e15d6de166"
  }, {
    "url": "icon.svg",
    "revision": "1cf9ea8248df6e7c1e7b42495275c121"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "115ee159d600e8b2025b79fb6ae0c182"
  }, {
    "url": "assets/web-wNAUzi4Z.js",
    "revision": null
  }, {
    "url": "assets/web-DIz6okzo.js",
    "revision": null
  }, {
    "url": "assets/web-DIyBGpof.js",
    "revision": null
  }, {
    "url": "assets/web-CCuW1wdt.js",
    "revision": null
  }, {
    "url": "assets/web-6DNPdw9t.js",
    "revision": null
  }, {
    "url": "assets/index-FC6az5lG.css",
    "revision": null
  }, {
    "url": "assets/index-Djgwkv6a.js",
    "revision": null
  }, {
    "url": "assets/aistudio/WordNova___Unlimited_Word_Search__1__42e0d3b4.html",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "115ee159d600e8b2025b79fb6ae0c182"
  }, {
    "url": "icon.svg",
    "revision": "1cf9ea8248df6e7c1e7b42495275c121"
  }, {
    "url": "pwa-192x192.png",
    "revision": "20df9d30d141fe123e4dec8b95c2132f"
  }, {
    "url": "pwa-512x512.png",
    "revision": "15da5ec6fe745429582909ff869f2233"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "0eab231463581de72a389aafd98b9e14"
  }, {
    "url": "manifest.webmanifest",
    "revision": "7e921416af3d465c4d425cbb520e2d0d"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
