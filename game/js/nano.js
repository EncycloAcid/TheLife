/* Google Gemini Nano on-device AI integration for TheLife.
 * Supports both:
 *  1) Android APK bridge (window.TheLifeNano via ML Kit GenAI Prompt API)
 *  2) Chrome Built-in AI (global LanguageModel / window.ai.languageModel)
 * Always optional and non-blocking; falls back gracefully when unavailable. */
(function (root) {
  var TL = root.TL || (root.TL = {});
  var nextId = 0, pending = {};
  var PREAMBLE = 'You are writing for a family-friendly life simulation game. Reply in plain prose, no lists, no markdown.';

  // Chrome Built-in AI (Web Gemini Nano) state
  var webStatus = 'none';
  var webError = '';
  var webDownloadPct = -1;
  var webSession = null;
  var webDownloading = false;

  function androidBridge() { return root.TheLifeNano || null; }
  function webApi() {
    try {
      if (root.LanguageModel && typeof root.LanguageModel.availability === 'function') return { kind: 'lm', api: root.LanguageModel };
      if (root.ai && root.ai.languageModel && typeof root.ai.languageModel.capabilities === 'function') return { kind: 'legacy', api: root.ai.languageModel };
    } catch (e) { }
    return null;
  }
  function runtime() {
    if (androidBridge()) return 'android';
    if (webApi()) return 'web';
    return 'none';
  }
  function bridge() { return androidBridge(); }
  function available() { return runtime() !== 'none'; }

  function mapWebAvailability(val) {
    var s = String(val || '').toLowerCase();
    if (s === 'available' || s === 'readily') return 'available';
    if (s === 'downloadable' || s === 'after-download') return 'downloadable';
    if (s === 'downloading') return 'downloading';
    if (s === 'unavailable' || s === 'no') return 'unsupported';
    return 'unsupported';
  }

  function notifyStatus() {
    try {
      if (TL.ui && TL.ui.refreshSheet) TL.ui.refreshSheet();
      else if (TL.ui && TL.ui.refresh) TL.ui.refresh();
    } catch (e) { }
  }

  function checkWeb() {
    var w = webApi();
    if (!w) { webStatus = 'none'; return; }
    webStatus = 'checking';
    webError = '';
    try {
      var p = w.kind === 'lm' ? w.api.availability() : w.api.capabilities().then(function (c) { return c && c.available; });
      Promise.resolve(p).then(function (res) {
        webStatus = mapWebAvailability(res);
        notifyStatus();
      }).catch(function (err) {
        webStatus = 'error';
        webError = err && err.message ? String(err.message).slice(0, 120) : 'Could not check Chrome Gemini Nano';
        notifyStatus();
      });
    } catch (e) {
      webStatus = 'error';
      webError = e && e.message ? String(e.message).slice(0, 120) : 'Error checking Gemini Nano';
      notifyStatus();
    }
  }

  function downloadWeb() {
    var w = webApi();
    if (!w || webDownloading) return false;
    webDownloading = true;
    webStatus = 'downloading';
    webDownloadPct = 0;
    webError = '';
    notifyStatus();
    try {
      var opts = {
        monitor: function (m) {
          if (!m || typeof m.addEventListener !== 'function') return;
          m.addEventListener('downloadprogress', function (e) {
            var loaded = Number(e && e.loaded);
            var total = Number(e && e.total);
            if (isFinite(loaded)) {
              webDownloadPct = total > 0 ? Math.round((loaded / total) * 100) : Math.round(loaded * 100);
              webDownloadPct = Math.max(0, Math.min(100, webDownloadPct));
              notifyStatus();
            }
          });
        }
      };
      Promise.resolve(w.api.create(opts)).then(function (session) {
        webDownloading = false;
        webDownloadPct = 100;
        if (webSession && typeof webSession.destroy === 'function') {
          try { webSession.destroy(); } catch (e) { }
        }
        webSession = session;
        webStatus = 'available';
        notifyStatus();
      }).catch(function (err) {
        webDownloading = false;
        webStatus = 'error';
        webError = err && err.message ? String(err.message).slice(0, 120) : 'Download failed';
        notifyStatus();
      });
      return true;
    } catch (e) {
      webDownloading = false;
      webStatus = 'error';
      webError = e && e.message ? String(e.message).slice(0, 120) : 'Download failed';
      notifyStatus();
      return false;
    }
  }

  // Kick off initial web detection if running in a Gemini-Nano-capable browser.
  if (!androidBridge() && webApi()) checkWeb();

  function status() {
    var b = androidBridge();
    if (b) {
      try {
        var value = b.status();
        return ['checking', 'downloadable', 'downloading', 'available', 'unsupported', 'error'].indexOf(value) >= 0 ? value : 'unsupported';
      } catch (e) { return 'unsupported'; }
    }
    if (webApi()) return webStatus === 'none' ? 'checking' : webStatus;
    return 'none';
  }

  function downloadProgress() {
    var b = androidBridge();
    if (b && typeof b.downloadProgress === 'function') {
      try {
        var data = JSON.parse(b.downloadProgress());
        return data && typeof data === 'object' ? data : { pct: -1, downloading: false };
      } catch (e) { return { pct: -1, downloading: false }; }
    }
    if (webApi()) {
      return { pct: webDownloadPct, downloading: webDownloading };
    }
    return { pct: -1, downloading: false };
  }

  function models() {
    var b = androidBridge();
    if (b && typeof b.models === 'function') {
      try {
        var value = JSON.parse(b.models());
        return Array.isArray(value) ? value : [];
      } catch (e) { return []; }
    }
    if (webApi()) {
      return [{
        id: 'chrome_nano',
        label: 'Chrome · Gemini Nano',
        status: status(),
        model: 'On-device Gemini Nano',
        error: webError,
        selected: true
      }];
    }
    return [];
  }

  function select(id) {
    var b = androidBridge();
    if (!b || typeof b.select !== 'function') return false;
    try { b.select(String(id || '')); return true; } catch (e) { return false; }
  }

  function download() {
    var b = androidBridge();
    if (b && typeof b.download === 'function') {
      try { b.download(); return true; } catch (e) { return false; }
    }
    if (webApi()) return downloadWeb();
    return false;
  }

  function recheck() {
    var b = androidBridge();
    if (b && typeof b.recheck === 'function') {
      try { b.recheck(); return true; } catch (e) { return false; }
    }
    if (webApi()) { checkWeb(); return true; }
    return false;
  }

  function lastError() {
    var b = androidBridge();
    if (b && typeof b.lastError === 'function') {
      try { return String(b.lastError() || ''); } catch (e) { return ''; }
    }
    return webError || '';
  }

  function settingEnabled() {
    try {
      var g = TL.engine.loadGlobal();
      return !g.settings || g.settings.ai !== false;
    } catch (e) { return false; }
  }

  function on() { return status() === 'available' && settingEnabled(); }

  function clean(text, wordLimit) {
    var cap = Math.max(260, (wordLimit || 80) * 14);
    return String(text || '').trim()
      .replace(/^[\s"'“”‘’*]+|[\s"'“”‘’*]+$/g, '')
      .replace(/\*/g, '')
      .trim()
      .slice(0, cap);
  }

  function onStatus() { notifyStatus(); }

  function onResult(id, ok, text) {
    var item = pending[String(id)];
    if (!item) return;
    delete pending[String(id)];
    root.clearTimeout(item.timer);
    var result = ok ? clean(text, item.wordLimit) : '';
    try { item.cb(result || null); } catch (e) { }
  }
  root.__tlNano = { onStatus: onStatus, onResult: onResult };

  // Build a grounded summary of the player's current life for rich AI prompts.
  function context() {
    try {
      var s = TL.S, E = TL.engine;
      if (!s || !s.me) return '';
      var m = s.me;
      var era = TL.history && TL.history.eraName ? TL.history.eraName(s.year) : 'modern day';
      var job = s.job ? E.jobTitle(s.job) : (m.age < 18 ? 'student' : 'unemployed');
      var pt = E.partner ? E.partner() : null;
      var bits = [
        'Player: ' + m.first + ' ' + m.last + ', age ' + m.age + ' (' + (m.gender === 'M' ? 'male' : 'female') + ')',
        'Country: ' + E.countryName(s.country) + ', Year: ' + s.year + ' (' + era + ')',
        'Job: ' + job + ', Fame: ' + (s.fame || 0) + '/100, Money: ' + E.fmt(s.money || 0),
        'Stats: Happiness ' + m.happy + ', Health ' + m.health + ', Smarts ' + m.smarts + ', Looks ' + m.looks
      ];
      if (pt) {
        bits.push('Partner: ' + pt.first + ' ' + pt.last + ' (' + E.relWord(pt) + (pt.celeb ? ', celebrity ' + pt.job : '') + ', rel ' + pt.rel + '/100)');
      }
      if (TL.spotlight && TL.spotlight.on && TL.spotlight.on()) {
        bits.push('Public image: ' + TL.spotlight.imageLabel() + ' (' + TL.spotlight.image() + '/100)');
      }
      return bits.join('. ') + '.';
    } catch (e) {
      return '';
    }
  }

  function askWeb(id, input, temp) {
    var w = webApi();
    if (!w) { onResult(id, false, ''); return; }
    var runWithSession = function (session) {
      Promise.resolve(session.prompt(input)).then(function (text) {
        onResult(id, !!(text && String(text).trim()), String(text || ''));
      }).catch(function () {
        webSession = null;
        onResult(id, false, '');
      });
    };
    try {
      if (webSession && typeof webSession.clone === 'function') {
        Promise.resolve(webSession.clone()).then(function (cloned) {
          Promise.resolve(cloned.prompt(input)).then(function (text) {
            try { if (typeof cloned.destroy === 'function') cloned.destroy(); } catch (e) { }
            onResult(id, !!(text && String(text).trim()), String(text || ''));
          }).catch(function () {
            try { if (typeof cloned.destroy === 'function') cloned.destroy(); } catch (e) { }
            onResult(id, false, '');
          });
        }).catch(function () {
          runWithSession(webSession);
        });
      } else {
        var opts = { temperature: temp };
        Promise.resolve(w.api.create(opts)).then(function (session) {
          webSession = session;
          runWithSession(session);
        }).catch(function () {
          onResult(id, false, '');
        });
      }
    } catch (e) {
      onResult(id, false, '');
    }
  }

  function ask(prompt, maxTokens, cb, wordLimit, opts) {
    var callback = typeof cb === 'function' ? cb : function () { };
    var words = wordLimit || 80;
    if (!on()) {
      callback(null);
      return null;
    }
    var b = androidBridge();
    var w = !b ? webApi() : null;
    if (!b && !w) {
      callback(null);
      return null;
    }
    var id = String(++nextId);
    var temp = opts && typeof opts.temperature === 'number' ? opts.temperature : 0.8;
    var preamble = opts && opts.preamble ? String(opts.preamble) : PREAMBLE;
    var input = preamble + '\nKeep your reply to about ' + words + ' words.\n\n' + String(prompt || '');
    var timer = root.setTimeout(function () {
      var item = pending[id];
      if (!item) return;
      delete pending[id];
      item.cb(null);
    }, 60000);
    pending[id] = { cb: callback, timer: timer, wordLimit: words };
    try {
      var tokens = Math.max(1, Math.min(512, Number(maxTokens) || 144));
      if (b) {
        if (typeof b.generateWithTemp === 'function') b.generateWithTemp(id, input, tokens, temp);
        else if (typeof b.generate === 'function') b.generate(id, input, Math.min(256, tokens));
        else onResult(id, false, '');
      } else {
        askWeb(id, input, temp);
      }
    } catch (e) {
      onResult(id, false, '');
    }
    return id;
  }

  TL.nano = {
    bridge: bridge,
    runtime: runtime,
    available: available,
    status: status,
    downloadProgress: downloadProgress,
    models: models,
    select: select,
    download: download,
    recheck: recheck,
    lastError: lastError,
    on: on,
    ask: ask,
    clean: clean,
    context: context
  };
})(typeof window !== 'undefined' ? window : globalThis);
