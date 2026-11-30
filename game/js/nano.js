/* Optional Gemini Nano bridge for the Android app. */
(function (root) {
  var TL = root.TL || (root.TL = {});
  var nextId = 0, pending = {};
  var PREAMBLE = 'You are writing for a family-friendly life simulation game. Reply in plain prose, no lists, no markdown.';

  function bridge() { return root.TheLifeNano || null; }
  function status() {
    var b = bridge();
    if (!b) return 'none';
    try {
      var value = b.status();
      return ['checking', 'downloadable', 'downloading', 'available', 'unsupported', 'error'].indexOf(value) >= 0 ? value : 'unsupported';
    } catch (e) { return 'unsupported'; }
  }
  function models() {
    var b = bridge();
    if (!b || typeof b.models !== 'function') return [];
    try {
      var value = JSON.parse(b.models());
      return Array.isArray(value) ? value : [];
    } catch (e) { return []; }
  }
  function select(id) {
    var b = bridge();
    if (!b || typeof b.select !== 'function') return false;
    try { b.select(String(id || '')); return true; } catch (e) { return false; }
  }
  function recheck() {
    var b = bridge();
    if (!b || typeof b.recheck !== 'function') return false;
    try { b.recheck(); return true; } catch (e) { return false; }
  }
  function lastError() {
    var b = bridge();
    if (!b || typeof b.lastError !== 'function') return '';
    try { return String(b.lastError() || ''); } catch (e) { return ''; }
  }
  function settingEnabled() {
    try {
      var g = TL.engine.loadGlobal();
      return !g.settings || g.settings.ai !== false;
    } catch (e) { return false; }
  }
  function on() { return status() === 'available' && settingEnabled(); }
  function clean(text, wordLimit) {
    var cap = Math.max(240, (wordLimit || 80) * 12);
    return String(text || '').trim()
      .replace(/^[\s"'“”‘’*]+|[\s"'“”‘’*]+$/g, '')
      .replace(/\*/g, '')
      .trim()
      .slice(0, cap);
  }
  function onStatus() {
    try {
      if (TL.ui && TL.ui.refreshSheet) TL.ui.refreshSheet();
      else if (TL.ui && TL.ui.refresh) TL.ui.refresh();
    } catch (e) { }
  }
  function onResult(id, ok, text) {
    var item = pending[String(id)];
    if (!item) return;
    delete pending[String(id)];
    root.clearTimeout(item.timer);
    var result = ok ? clean(text, item.wordLimit) : '';
    try { item.cb(result || null); } catch (e) { }
  }
  root.__tlNano = { onStatus: onStatus, onResult: onResult };

  function ask(prompt, maxTokens, cb, wordLimit) {
    var callback = typeof cb === 'function' ? cb : function () { };
    var b = bridge(), words = wordLimit || 80;
    if (!b || !on() || !b.generate) {
      callback(null);
      return null;
    }
    var id = String(++nextId);
    var input = PREAMBLE + '\nKeep your reply to about ' + words + ' words.\n\n' + String(prompt || '');
    var timer = root.setTimeout(function () {
      var item = pending[id];
      if (!item) return;
      delete pending[id];
      item.cb(null);
    }, 60000);
    pending[id] = { cb: callback, timer: timer, wordLimit: words };
    try {
      b.generate(id, input, Math.max(1, Math.min(256, Number(maxTokens) || 128)));
    } catch (e) {
      onResult(id, false, '');
    }
    return id;
  }

  TL.nano = { bridge: bridge, status: status, models: models, select: select, recheck: recheck, lastError: lastError, on: on, ask: ask, clean: clean };
})(typeof window !== 'undefined' ? window : globalThis);
