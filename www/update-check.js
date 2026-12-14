/* Fynora Play — in-app update check via GitHub Releases.
 * The release workflow rewrites CURRENT_VERSION to the version being built,
 * so each published APK knows its own version. No token is embedded:
 * this only works because the repository and its releases are public.
 */
(function () {
  'use strict';

  var CURRENT_VERSION = '1.0.0';
  var REPO = 'foysalahamad102-devAppQ/fynora-play';
  var API_URL = 'https://api.github.com/repos/' + REPO + '/releases/latest';
  var DISMISS_KEY = 'fynora_dismissed_update_version';

  function parseVersion(value) {
    var match = String(value || '').trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
    if (!match) return null;
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  function isNewer(latest, current) {
    for (var i = 0; i < 3; i++) {
      if (latest[i] !== current[i]) return latest[i] > current[i];
    }
    return false;
  }

  function dismissedVersion() {
    try { return localStorage.getItem(DISMISS_KEY); } catch (e) { return null; }
  }

  function rememberDismissal(version) {
    try { localStorage.setItem(DISMISS_KEY, version); } catch (e) {}
  }

  function pickApkAsset(release) {
    var assets = Array.isArray(release.assets) ? release.assets : [];
    var apks = assets.filter(function (asset) {
      return asset && typeof asset.name === 'string' &&
        /\.apk$/i.test(asset.name) &&
        typeof asset.browser_download_url === 'string' &&
        asset.browser_download_url.indexOf(
          'https://github.com/' + REPO + '/releases/download/') === 0;
    });
    apks.sort(function (a, b) {
      var aScore = /fynora/i.test(a.name) ? 0 : 1;
      var bScore = /fynora/i.test(b.name) ? 0 : 1;
      return aScore - bScore;
    });
    return apks[0] || null;
  }

  function showBanner(version, downloadUrl) {
    if (!document.body || document.getElementById('fynora-update-banner')) return;

    var banner = document.createElement('div');
    banner.id = 'fynora-update-banner';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.style.cssText = [
      'position:fixed', 'left:12px', 'right:12px',
      'bottom:calc(12px + env(safe-area-inset-bottom, 0px))',
      'z-index:2147483000', 'display:flex', 'align-items:center', 'gap:12px',
      'padding:12px 14px', 'border-radius:16px',
      'background:rgba(24,16,48,0.96)', 'color:#fff',
      'border:1px solid rgba(167,139,250,0.55)',
      'box-shadow:0 12px 40px rgba(0,0,0,0.45)',
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',
      'font-size:14px', 'line-height:1.35'
    ].join(';');

    var text = document.createElement('div');
    text.style.cssText = 'flex:1;min-width:0';
    var title = document.createElement('div');
    title.textContent = 'Update available — Fynora Play v' + version;
    title.style.cssText = 'font-weight:700';
    var sub = document.createElement('div');
    sub.textContent = 'You are on v' + CURRENT_VERSION + '. Download the new APK to update.';
    sub.style.cssText = 'opacity:0.82;font-size:12.5px';
    text.appendChild(title);
    text.appendChild(sub);

    var download = document.createElement('a');
    download.href = downloadUrl;
    download.textContent = 'Download APK';
    download.setAttribute('rel', 'noopener');
    download.style.cssText = [
      'flex:none', 'padding:9px 14px', 'border-radius:999px',
      'background:#7c3aed', 'color:#fff', 'font-weight:700',
      'text-decoration:none', 'white-space:nowrap'
    ].join(';');
    // In the Capacitor WebView a plain navigation to the APK is handed to
    // the system browser/downloader; target=_blank keeps the app page intact
    // when a browser is used instead.
    download.target = '_blank';

    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '\u00d7';
    close.setAttribute('aria-label', 'Dismiss update notification');
    close.style.cssText = [
      'flex:none', 'width:32px', 'height:32px', 'border:0',
      'border-radius:999px', 'background:rgba(255,255,255,0.12)',
      'color:#fff', 'font-size:20px', 'line-height:1', 'cursor:pointer'
    ].join(';');
    close.addEventListener('click', function () {
      rememberDismissal(version);
      banner.remove();
    });

    banner.appendChild(text);
    banner.appendChild(download);
    banner.appendChild(close);
    document.body.appendChild(banner);
  }

  function checkForUpdate() {
    var current = parseVersion(CURRENT_VERSION);
    if (!current || typeof fetch !== 'function') return;

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;

    fetch(API_URL, {
      headers: { 'Accept': 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        if (!response.ok) throw new Error('GitHub release check failed: ' + response.status);
        return response.json();
      })
      .then(function (release) {
        if (!release || release.draft || release.prerelease) return;
        var latest = parseVersion(release.tag_name);
        if (!latest || !isNewer(latest, current)) return;
        var version = latest.join('.');
        if (dismissedVersion() === version) return;
        var asset = pickApkAsset(release);
        var url = asset ? asset.browser_download_url : release.html_url;
        if (typeof url === 'string' && url.indexOf('https://github.com/' + REPO + '/') === 0) {
          showBanner(version, url);
        }
      })
      .catch(function () {
        // Offline, rate-limited, or no release yet: stay silent.
      })
      .then(function () { if (timer) clearTimeout(timer); });
  }

  // Let the app paint first; never block startup on the update check.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(checkForUpdate, 2500);
    });
  } else {
    setTimeout(checkForUpdate, 2500);
  }
})();
