/* TheLife — fame, fans, business and the big stages. */
TL.stardom = (function () {
  var U = TL.util, E = TL.engine;
  function S() { return TL.S; }
  function me() { return S().me; }
  function ui() { return TL.ui; }
  function done(result) { return TL.actions.done(result); }
  function good(text) { return { text: text, cls: 'good' }; }
  function bad(text) { return { text: text, cls: 'bad' }; }
  function def(id, o) { o.id = id; o.scripted = true; TL.events.defs[id] = o; }
  function st() {
    var s = S();
    if (!s || (!s.music && !s.acting)) return null;
    if (!s.star) s.star = { burn: 0, loyal: 50, fandom: null, team: {}, brands: [], rival: null, stages: {}, hiatus: null };
    if (s.star.burn == null || !isFinite(s.star.burn)) s.star.burn = 0;
    if (s.star.loyal == null || !isFinite(s.star.loyal)) s.star.loyal = 50;
    if (!s.star.team || typeof s.star.team !== 'object') s.star.team = {};
    if (!Array.isArray(s.star.brands)) s.star.brands = [];
    s.star.stages = s.star.stages || {};
    return s.star;
  }
  function kind() {
    var s = S(), m = s && s.music && !s.music.retired, a = s && s.acting && !s.acting.retired;
    return m && a ? 'both' : m ? 'music' : a ? 'acting' : null;
  }
  function active() {
    var s = S();
    return !!(s && !s.dead && !s.prison && s.year >= 1800 && !(E.ancient && E.ancient()) && kind());
  }
  function level() {
    var s = S(), vals = [];
    if (s && s.music) vals.push(U.clamp(Math.log10(1 + Math.max(0, s.music.fans || 0)) * 12.5, 0, 100));
    if (s && s.acting) vals.push(U.clamp(s.acting.rep || 0, 0, 100));
    return vals.length ? Math.max.apply(Math, vals) : 0;
  }
  function open() {
    var s = S();
    return !!(active() && (level() >= 25 || s.music && s.music.fans >= 1e4 || s.acting && s.acting.rep >= 20));
  }
  function money(n) { return E.$(n); }
  function clampLoyal(n) { var x = st(); if (x) x.loyal = U.clamp((x.loyal == null ? 50 : x.loyal) + n, 0, 100); }
  function bump(key, n) {
    var x = st();
    if (!x) return;
    if (key === 'loyal') clampLoyal(n || 0);
    if (key === 'active') x.activeYear = S().year;
  }
  function loyalty() { var x = st(); return x ? U.clamp(x.loyal == null ? 50 : x.loyal, 0, 100) : 50; }
  function shield() { var x = st(); return x && x.team.publicist ? 0.5 : 1; }
  function comebackFans() { return loyalty() / 400; }
  function repDecayFactor() { return 1.5 - loyalty() / 100; }
  function payMult(type, amt) {
    var x = st(), mgr = x && x.team.manager;
    if (type !== 'music' || !mgr) return amt;
    var cut = mgr === 'big' ? 0.2 : 0.1, mult = mgr === 'big' ? 1.3 : 1.15;
    return Math.round(amt * mult * (1 - cut));
  }
  function chance(p) {
    var x = st(), mgr = x && x.team.manager;
    return U.clamp(p * (mgr === 'big' ? 1.6 : mgr ? 1.3 : 1), 0, 0.95);
  }
  function fanDecay(x, isActive) {
    var star = st();
    if (!star || star.residency && S().year <= star.residency.until) return x.fans;
    var base = isActive ? U.randf(0.95, 0.99) : U.randf(0.82, 0.9);
    var add = (loyalty() - 50) / (isActive ? 2000 : 600);
    return Math.round(x.fans * Math.min(1, base + add));
  }
  function stageName() {
    var s = S(), n = s.music && s.music.name || me().first;
    return String(n || me().first).split(/\s+/)[0];
  }
  function generatedName() {
    var w = stageName();
    return U.pick([w + 'ies', w + 'ers', 'The ' + w + ' Army', w + ' Nation']);
  }
  function firm() {
    var y = S().year;
    return y >= 2014 ? 'Maverick' : y >= 2008 ? 'Roc Nation' : y >= 1991 ? 'Red Light Management' : 'a top management firm';
  }
  function rivalName() {
    return U.pick(['Alex', 'Jordan', 'Morgan', 'Riley', 'Taylor', 'Casey', 'Avery', 'Cameron']) + ' ' + U.pick(['Vale', 'Hart', 'Lane', 'Reed', 'Wells', 'Brooks', 'Ellis', 'Sage']);
  }
  function htmlInfo(x) {
    var rival = x.rival ? ' · Rival: ' + U.esc(x.rival.name) : '';
    var team = Object.keys(x.team).filter(function (k) { return !!x.team[k]; }).map(function (k) { return k; });
    return '<div class="card"><p><b>' + U.esc(x.fandom || 'No named fandom') + '</b> · Loyalty ' + Math.round(x.loyal) + '</p>' +
      '<div class="minibar wide"><span>Loyalty</span><span class="track"><span class="fill ' + (x.loyal >= 65 ? 'hi' : x.loyal >= 35 ? 'mid' : 'lo') + '" style="width:' + Math.round(x.loyal) + '%"></span></span></div>' +
      '<div class="minibar wide"><span>Burnout ' + Math.round(x.burn) + '</span><span class="track"><span class="fill ' + (x.burn < 40 ? 'hi' : x.burn < 70 ? 'mid' : 'lo') + '" style="width:' + Math.round(x.burn) + '%"></span></span></div>' +
      '<p class="small muted">Team: ' + U.esc(team.length ? team.join(', ') : 'none') + rival + '</p></div>';
  }
  function menu() {
    if (!open()) return;
    ui().menu('Fame & business ⭐', function () {
      var x = st(), s = S(), items = [{ info: true, html: htmlInfo(x) }];
      items.push({ section: 'Team' });
      if (s.music && !s.music.retired && me().age >= 16) {
        if (x.team.manager) items.push({ icon: '🤝', label: 'Fire my manager', sub: x.team.manager === 'big' ? 'Big firm · 20% cut' : 'Boutique · 10% cut', onClick: function () { delete x.team.manager; TL.ui.toast('I parted ways with my manager.'); ui().refresh(); } });
        else {
          if (s.music.fans >= 5e3) items.push({ icon: '🤝', label: 'Hire a boutique manager', sub: '10% cut · 15% better pay on gigs', onClick: function () { x.team.manager = 'boutique'; ui().refresh(); } });
          if (s.music.fans >= 2e5) items.push({ icon: '🏢', label: 'Sign with ' + firm(), sub: '20% cut · 30% better pay on gigs', onClick: function () { x.team.manager = 'big'; ui().refresh(); } });
        }
      }
      if (level() >= 30) items.push({ icon: '📣', label: x.team.publicist ? 'Fire my publicist' : 'Hire a publicist', sub: x.team.publicist ? 'Stop paying the annual fee' : E.fmt(money(60000 + level() * 4000)) + '/year · halves scandal damage', onClick: function () { if (x.team.publicist) delete x.team.publicist; else x.team.publicist = true; ui().refresh(); } });
      if (level() >= 55) items.push({ icon: '🛡️', label: x.team.bodyguard ? 'Fire my bodyguard' : 'Hire a bodyguard', sub: x.team.bodyguard ? 'No longer on protection detail' : E.fmt(money(120000)) + '/year · blocks stalkers', onClick: function () { if (x.team.bodyguard) delete x.team.bodyguard; else x.team.bodyguard = true; ui().refresh(); } });
      items.push({ section: 'Fans' });
      if (level() >= 40 && !x.fandom) items.push({ icon: '💖', label: 'Name my fandom', onClick: function () {
        var names = [generatedName(), generatedName(), generatedName(), generatedName()];
        ui().choose('💖 Name my fandom', 'What should I call my fans?', names.map(function (n) { return { label: n, fn: function () { x.fandom = n; done('My fans are now known as ' + n + '. 💖'); } }; }).concat([{ label: 'Keep them unnamed', fn: function () { done('I left the fandom unnamed.'); } }]));
      } });
      items.push({ icon: '🎟️', label: S().year >= 2010 ? 'Livestream with fans' : 'Fan club convention', disabled: x.metThisYear === s.year, onClick: function () { if (x.metThisYear === S().year) return; x.metThisYear = S().year; clampLoyal(U.rand(6, 12)); E.stat('happy', 3); E.stat('health', -1); done('I spent the day with my fans. They reminded me why I do this. 💖'); } });
      if (level() >= 58 && me().age >= 18) {
        items.push({ section: 'Business' });
        var brands = brandTypes().filter(function (b) { return s.year >= b.from && (!b.music || s.music) && (!b.one || level() >= 75); });
        if (brands.length && x.launchYear !== s.year) items.push({ icon: '🛍️', label: 'Launch a brand line', sub: 'One launch per year', onClick: function () {
          ui().choose('🛍️ Brand line', 'Which business should I launch?', brands.map(function (b) {
            var cost = money(b.cost);
            return { label: b.type.charAt(0).toUpperCase() + b.type.slice(1), sub: b.one ? 'Collab · $1M advance' : 'Startup ' + E.fmt(cost), fn: function () {
              var fee = b.one ? 0 : cost;
              if (!b.one && S().money < fee) return done(bad('I can’t afford the ' + E.fmt(fee) + ' startup cost.'));
              if (fee) E.addMoney(-fee);
              x.launchYear = S().year;
              var q = U.clamp(Math.round(U.gauss(50, 18) + level() / 5), 1, 100);
              var brand = { type: b.type, name: stageName() + ' ' + b.word, year: S().year, q: q, rev: 0, total: 0, sold: null };
              x.brands.push(brand);
              if (b.one) E.addMoney(money(1e6));
              done(good('I launched ' + brand.name + (b.one ? ' with a $1M advance.' : ' after investing ' + E.fmt(fee) + '.') + ' 🛍️'));
            } };
          }));
        } });
      }
      items.push({ section: 'Big stages' });
      if (S().year >= 1995 && level() >= 55 && me().age >= 18 && x.stages.metGala !== s.year) items.push({ icon: '👗', label: 'Attend the Met Gala', onClick: metGala });
      if (s.music && !s.music.retired && me().age >= 35 && s.music.fans >= 5e6 && s.year >= 1990 && !x.residency) items.push({ icon: '🎰', label: 'Book a Vegas residency', onClick: residency });
      if (x.residency) items.push({ icon: '🎰', label: 'Extend Vegas residency', disabled: x.residency.extended, onClick: function () { if (x.residency.extended) return; x.residency.until += 2; x.residency.extended = true; done(good('I extended the ' + x.residency.venue + ' residency through ' + x.residency.until + '.')); } });
      if (s.music && s.music.albums && !s.music.label && s.year >= 2005) {
        var old = s.music.albums.filter(function (a) { return a.label && !a.rerec && s.year - a.year >= 10; });
        old.forEach(function (a) { items.push({ icon: '📀', label: 'Re-record "' + a.title + '"', sub: 'Own my masters', disabled: x.rerecYear === s.year, onClick: function () { if (x.rerecYear === S().year || !TL.music.reRecord(a)) return; x.rerecYear = S().year; clampLoyal(8); E.achieve('own_masters'); ui().refresh(); } }); });
      }
      if (x.hiatus !== s.year) items.push({ section: 'Wellbeing' }, { icon: '🌿', label: 'Take a hiatus', sub: 'Once every three years', disabled: x.lastHiatus != null && s.year - x.lastHiatus < 3, onClick: takeHiatus });
      return items;
    });
  }
  function brandTypes() {
    return [
      { type: 'fragrance', word: 'Fragrance', from: 1950, cost: 5e5, base: 4e5 },
      { type: 'clothing', word: 'Clothing', from: 1970, cost: 1e6, base: 8e5 },
      { type: 'sneakers', word: 'Sneakers', from: 1985, cost: 0, base: 6e5, one: true },
      { type: 'beauty', word: 'Beauty', from: 1990, cost: 2e6, base: 1.5e6 },
      { type: 'headphones', word: 'Headphones', from: 2008, cost: 1.5e6, base: 1e6, music: true },
      { type: 'spirits', word: 'Tequila', from: 2000, cost: 3e6, base: 2e6 }
    ];
  }
  function metGala() {
    var x = st();
    ui().choose('👗 The Met Gala', 'The theme is impossible to ignore. How do I dress?', [
      { label: 'Play it safe', fn: function () { x.stages.metGala = S().year; E.fame(1); done('I looked elegant and avoided the worst-dressed lists.'); } },
      { label: 'Nail the theme', fn: function () { x.stages.metGala = S().year; if (U.chance(0.65)) { E.fame(3); clampLoyal(5); done(good('I understood the assignment. Best-dressed lists were unanimous. 👗')); } else done('The look was ambitious, but the theme got away from me.'); } },
      { label: 'Go wild', fn: function () { x.stages.metGala = S().year; if (U.chance(0.4)) { E.fame(5); clampLoyal(8); done(good('I went viral as the best-dressed star of the night. ✨')); } else { E.fame(1); clampLoyal(-3); done(bad('I went viral for all the wrong reasons. Worst dressed.')); } } }
    ]);
  }
  function residency() {
    var x = st(), y = S().year, venue = y >= 2021 ? 'Resorts World' : y >= 2016 ? 'Park MGM' : y >= 2003 ? 'the Colosseum at Caesars' : 'Caesars Palace';
    ui().confirm('🎰 Vegas residency', 'Sign a two-year residency at ' + venue + '?', function () {
      x.residency = { venue: venue, until: y + 2, extended: false };
      E.achieve('residency'); E.fame(4);
      done(good('I signed a two-year residency at ' + venue + '. 🎰'));
    });
  }
  function takeHiatus() {
    var x = st();
    x.hiatus = S().year + 1; x.lastHiatus = S().year; x.burn = 15;
    done('I stepped away for a year and came back with a clearer head. 🌿');
  }
  function queue(id, data, urgent) {
    var s = S(), n = s.pending.filter(function (p) { return /^st_/.test(p.id); }).length;
    var totalCeleb = s.pending.filter(function (p) { return /^(celeb_|spot_|st_)/.test(p.id); }).length;
    if (n < 1 && (urgent || totalCeleb < 1) && !s.pending.some(function (p) { return p.id === id; })) s.pending.push({ id: id, data: data || {} });
  }
  function yearly() {
    var s = S(), x = st();
    if (!x || !s || s.dead || s.prison || E.ancient && E.ancient()) return;
    residuals(s);
    if (x.stream && x.stream.until >= s.year && s.acting && !s.acting.retired) {
      s.acting.rep = U.clamp(s.acting.rep + 2, 0, 100);
      if (TL.acting && TL.acting.payTo) TL.acting.payTo(s.acting.rep * 10000);
      else E.addMoney(Math.round(money(s.acting.rep * 10000) * 0.75));
    }
    if (!active()) return;
    x.loyal = U.clamp((x.loyal == null ? 50 : x.loyal) + (50 - (x.loyal == null ? 50 : x.loyal)) * 0.1, 0, 100);
    var acted = (s.lastActs || s.yearActs || {}), music = s.music && !s.music.retired, acting = s.acting && !s.acting.retired;
    var worked = music && s.music.lastActive != null && s.music.lastActive >= s.year - 1 || acting && (s.acting.series || s.acting.credits.some(function (c) { return c.year === s.year; }));
    if (worked) x.activeYear = s.year;
    else clampLoyal(-2);
    var hiatus = x.hiatus === s.year;
    if (music && !hiatus) {
      var gigs = Object.keys(acted).filter(function (k) { return /^mu_gig_/.test(k); }).reduce(function (n, k) { return n + acted[k]; }, 0);
      x.burn += gigs * 6 + (acted.mu_album || 0) * 4;
      if (x.residency) {
        if (s.year <= x.residency.until) {
          if (TL.music && TL.music.pay) TL.music.pay((s.music.fans || 0) * 0.25 + 2e6);
          x.burn = Math.max(0, x.burn - 10);
        } else { E.log('🎰 My residency at ' + x.residency.venue + ' came to an end.', ''); x.residency = null; }
      }
    }
    if (acting && !hiatus) {
      var credits = s.acting.credits.filter(function (c) { return c.year === s.year; }).length;
      x.burn += Math.max(0, credits - 1) * 5 + (s.acting.series ? 4 : 0);
    }
    if (hiatus) x.burn = 15;
    else {
      if (level() >= 60) x.burn += 3;
      x.burn = U.clamp(x.burn - 8 - (acted.med ? 10 : 0) - (acted.vacation ? 10 : 0), 0, 100);
    }
    if (!hiatus && x.burn >= 60) { E.stat('health', -2); E.stat('happy', -3); E.log('🔥 I’m running on empty.', 'bad'); }
    if (x.team.publicist) E.addMoney(-money(60000 + level() * 4000));
    if (x.team.bodyguard) E.addMoney(-money(120000));
    var brands = x.brands.filter(function (b) { return !b.sold; }), income = 0;
    brands.forEach(function (b) {
      var type = brandTypes().filter(function (t) { return t.type === b.type; })[0], age = s.year - b.year;
      b.q = U.clamp((b.q || 50) + U.rand(-6, 6), 0, 100);
      if (b.q < 20) { b.sold = s.year; E.log('🛍️ ' + b.name + ' folded after a rough year.', 'bad'); return; }
      var rev = money(type.base * (b.q / 50) * Math.pow(level() / 70, 2) * (0.6 + loyalty() / 125) * (TL.spotlight ? TL.spotlight.imageMult() : 1) * U.randf(0.7, 1.3));
      b.rev = rev; b.total = (b.total || 0) + rev; income += rev;
      if (age >= 3 && b.q >= 60 && U.chance(0.06)) queue('st_buyout', { name: b.name, year: b.year });
    });
    if (income) {
      E.addMoney(Math.round(income * 0.75));
      E.log('🛍️ Brand income: ' + E.fmt(Math.round(income * 0.75)), 'money');
    }
    if (x.brands.reduce(function (n, b) { return n + (b.total || 0); }, 0) >= money(1e8)) E.achieve('mogul');
    if (x.rival) {
      x.rival.fame = U.clamp((x.rival.fame || level()) + U.rand(-5, 5) + (level() - x.rival.fame) * 0.08, 0, 100);
      if (U.chance(0.08)) E.log('📰 My rival ' + x.rival.name + ' just landed a major opportunity.', '');
    } else if (level() >= 35) x.rival = { name: rivalName(), fame: U.clamp(level() + U.rand(-15, 15), 1, 100), kind: kind() };
    if (!hiatus) {
      if (x.burn >= 85) queue('st_breakdown');
      if (level() >= 65 && U.chance(0.05)) queue('st_stalker');
      if (music && s.music.fans >= 2e7 && s.year >= 1993 && (x.lastHalftime == null || s.year - x.lastHalftime >= 8) && U.chance(0.15)) queue('st_halftime');
      if (level() >= 60 && s.year >= 1975 && (x.lastSnl == null || s.year - x.lastSnl >= 5) && U.chance(0.1)) queue('st_snl');
      if (s.acting && s.acting.rep >= 74 && s.year >= 1953 && (x.lastOscars == null || s.year - x.lastOscars >= 6) && U.chance(0.06)) queue('st_oscars');
      if (s.acting && s.year >= 2015 && s.acting.rep >= 60 && (x.stream && x.stream.until >= s.year || x.lastStream == null || s.year - x.lastStream >= 6) && U.chance(0.08)) queue('st_stream');
      if (s.acting && s.acting.rep >= 50 && U.chance(0.07)) queue('st_biopic');
      if (s.acting && s.acting.credits.some(function (c) { return c.kind === 'series' && s.year - c.year >= 10; }) && U.chance(0.08)) queue('st_reboot');
      if (x.rival && U.chance(0.1)) queue('st_rival');
    }
    if (hiatus) x.hiatus = null;
  }
  function residuals(s) {
    var a = s.acting, total = 0;
    if (!a || s.dead || s.prison) return;
    (a.credits || []).forEach(function (c) {
      var age = Math.max(0, s.year - (c.year || s.year)), decay = Math.max(0.2, 1 - age / 40), amount = 0;
      if (c.kind === 'series') {
        var seasons = c.seasons || (a.series && a.series.title === c.title ? a.series.seasons : 1);
        amount = 15000 * seasons * decay;
      } else if (c.kind !== 'commercial' && c.kind !== 'student' && /Lead/.test(c.part || '')) amount = c.gross ? c.gross * 1e6 * 0.0005 * decay : 20000 * decay;
      else if (c.kind !== 'commercial' && c.kind !== 'student' && c.part && !/Lead/.test(c.part)) amount = 5000 * decay;
      total += amount;
    });
    if (total > 0) {
      var paid = money(total);
      E.addMoney(Math.round(paid * 0.75));
      E.log('🎞️ Residuals: ' + E.fmt(Math.round(paid * 0.75)), 'money');
    }
  }
  function rows(type) {
    var x = st(), s = S(), out = [];
    if (!x) return out;
    if (x.fandom) out.push({ icon: '💖', label: 'Fandom: ' + x.fandom, sub: 'Loyalty ' + Math.round(x.loyal) });
    x.brands.forEach(function (b) { out.push({ icon: '🛍️', label: b.name, sub: b.year + '–' + (b.sold || s.year) + ' · ' + E.fmt(b.total || 0) + (b.sold ? ' · sold/folded ' + b.sold : '') }); });
    if (x.lastHalftime) out.push({ icon: '🏈', label: 'Super Bowl halftime show', sub: String(x.lastHalftime) });
    if (x.residency) out.push({ icon: '🎰', label: 'Vegas residency at ' + x.residency.venue, sub: 'Through ' + x.residency.until });
    if (x.lastSnl) out.push({ icon: '📺', label: 'Hosted Saturday Night Live', sub: String(x.lastSnl) });
    if (x.lastOscars) out.push({ icon: '🎤', label: 'Hosted the Academy Awards', sub: String(x.lastOscars) });
    if (s.music && s.music.albums) {
      var rerecs = s.music.albums.filter(function (a) { return a.rerec; });
      if (rerecs.length) out.push({ icon: '📀', label: U.plural(rerecs.length, 're-recording'), sub: rerecs.map(function (a) { return a.title; }).join(', ') });
    }
    if (x.rival) out.push({ icon: '📰', label: 'Rivalry with ' + x.rival.name, sub: x.rival.friend ? 'Now friends' : x.rival.outcome || 'Ongoing' });
    return out;
  }
  function buyout(d) {
    var x = st(), b = x && x.brands.filter(function (q) { return !q.sold && q.name === (d && d.name) && q.year === d.year; })[0];
    if (!active() || !b || S().year - b.year < 3 || b.q < 60) return null;
    var offer = money(Math.round((b.rev || 1e6) * U.randf(4, 9)));
    function sell(amount) { E.addMoney(amount); b.sold = S().year; return good('I sold ' + b.name + ' for ' + E.fmt(amount) + '. 🛍️'); }
    return { icon: '🛍️', title: 'Buyout offer', text: 'A company offered ' + E.fmt(offer) + ' for ' + b.name + '.', choices: [
      { label: 'Sell', run: function () { return sell(offer); } },
      { label: 'Keep building it', run: function () { return 'I turned down the buyout and kept ' + b.name + '.'; } },
      { label: 'Counter at ' + E.fmt(Math.round(offer * 1.3)), run: function () { if (U.chance(0.5)) return sell(Math.round(offer * 1.3)); return bad('They walked away from the deal.'); } }
    ] };
  }
  def('st_buyout', { scripted: true, build: buyout });
  def('st_breakdown', { scripted: true, build: function () {
    var x = st(); if (!active() || x.burn < 85) return null;
    return { icon: '🔥', title: 'Burnout', text: 'I can’t keep this pace up. What do I do?', choices: [
      { label: 'Take a hiatus', run: function () { x.lastHiatus = S().year; x.hiatus = S().year + 1; x.burn = 15; return good('I stepped away before I broke down.'); } },
      { label: 'Push through', run: function () { E.stat('health', -15); x.burn = 70; return bad('I pushed through and paid for it with my health.'); } }
    ] };
  } });
  def('st_halftime', { scripted: true, build: function () {
    var s = S(), x = st(), m = s && s.music;
    if (!active() || !m || m.retired || m.fans < 2e7 || s.year < 1993 || x.lastHalftime != null && s.year - x.lastHalftime < 8) return null;
    return { icon: '🏈', title: 'Super Bowl halftime', text: 'The NFL asked me to headline the Super Bowl halftime show.', choices: [
      { label: 'Go all out with guests', run: function () { return halftime(m, true); } },
      { label: 'Keep it about the music', run: function () { return halftime(m, false); } },
      { label: 'Decline', run: function () { x.lastHalftime = S().year; return 'I passed on the halftime show this year.'; } }
    ] };
  } });
  function halftime(m, guests) {
    var x = st(), skill = TL.music && TL.music.perf ? TL.music.perf() : 50, win = U.chance(U.clamp(0.35 + skill / 200 + (guests ? 0.1 : 0), 0.1, 0.9));
    x.lastHalftime = S().year;
    if (win) { if (TL.music.addFans) TL.music.addFans(m.fans * U.randf(0.08, 0.18)); E.fame(8); m.streams += Math.round(m.fans * 12); E.achieve('halftime'); return good('The performance was a cultural moment. Streams surged overnight. 🏈'); }
    clampLoyal(-5); return bad('The show fell flat. People talked about the staging more than the songs.');
  }
  def('st_snl', { scripted: true, build: function () {
    var s = S(), x = st();
    if (!active() || level() < 60 || s.year < 1975 || x.lastSnl != null && s.year - x.lastSnl < 5) return null;
    var music = s.music && !s.music.retired;
    return { icon: '📺', title: 'Saturday Night Live', text: 'SNL invited me to host and perform.', choices: [
      { label: music ? 'Be the musical guest' : 'Host the show', run: function () { return snl(true); } },
      { label: 'Host the show', run: function () { return snl(false); } },
      { label: 'Decline', run: function () { x.lastSnl = S().year; return 'I passed on SNL this time.'; } }
    ] };
  } });
  function snl(musical) {
    var x = st(), s = S(), score = U.rand(1, 100) + (me().looks - 50) / 5 + (me().smarts - 50) / 6;
    if (s.acting && TL.acting && TL.acting.comedy) score += (TL.acting.comedy() - 50) / 4;
    x.lastSnl = s.year; E.fame(U.rand(2, 5)); clampLoyal(score >= 60 ? 4 : 1);
    if (s.acting) s.acting.rep = U.clamp(s.acting.rep + 2, 0, 100);
    return score >= 55 ? good('My SNL episode was a hit, and the sketches are already circulating online. 📺') : 'The show had a few bright spots and a few awkward silences.';
  }
  def('st_oscars', { scripted: true, build: function () {
    var s = S(), x = st();
    if (!active() || !s.acting || s.acting.rep < 74 || s.year < 1953 || x.lastOscars != null && s.year - x.lastOscars < 6) return null;
    return { icon: '🎤', title: 'Host the Oscars', text: 'The Academy asked me to host the ceremony.', choices: [
      { label: 'Bring the house down', run: function () { x.lastOscars = S().year; if (U.chance(0.7)) { s.acting.rep = U.clamp(s.acting.rep + 3, 0, 100); E.fame(4); E.achieve('oscar_host'); return good('The monologue landed and the ceremony had a great night. 🎤'); } s.acting.rep = Math.max(0, s.acting.rep - 2); E.fame(1); return 'The monologue bombed. I became a meme before the after-party.'; } },
      { label: 'Keep it gracious', run: function () { x.lastOscars = S().year; s.acting.rep = U.clamp(s.acting.rep + 2, 0, 100); E.fame(2); E.achieve('oscar_host'); return good('I kept the ceremony moving and the Academy was happy.'); } },
      { label: 'Decline', run: function () { x.lastOscars = S().year; return 'I turned down the hosting gig.'; } }
    ] };
  } });
  def('st_rival', { scripted: true, build: function () {
    var s = S(), x = st(), r = x && x.rival;
    if (!active() || !r || r.friend) return null;
    var music = !!(s.music && !s.music.retired);
    return { icon: '📰', title: 'A rivalry', text: music ? r.name + ' is dropping an album the same week as me.' : r.name + ' and I are up for the same role.', choices: [
      { label: 'Move my date', run: function () { r.fame = Math.max(0, r.fame - 3); return 'I moved my release and let the headlines cool off.'; } },
      { label: 'Go head to head', run: function () { var win = level() + U.rand(1, 30) > r.fame + U.rand(1, 30); if (win) { r.fame = Math.max(0, r.fame - 5); clampLoyal(5); if (music && TL.music.addFans) TL.music.addFans(s.music.fans * 0.05 + 1000); r.outcome = 'I came out ahead'; return good('I won the head-to-head. The rivalry made both of us better.'); } clampLoyal(-5); r.outcome = 'They won this round'; return bad(r.name + ' won this round. I took the loss personally.'); } },
      { label: 'Collab instead', run: function () { r.friend = true; clampLoyal(3); if (music && TL.music.addFans) TL.music.addFans(s.music.fans * 0.03 + 1000); return good('We put the rivalry aside and worked together.'); } }
    ] };
  } });
  def('st_stalker', { scripted: true, build: function () {
    var x = st(); if (!active() || level() < 65) return null;
    if (x.team.bodyguard) return { icon: '🛡️', title: 'A fan crossed the line', text: 'My security team intercepted a stalker and handled it quietly.', choices: [{ label: 'Thank my team', run: function () { return 'My bodyguard kept me safe and the police took over.'; } }] };
    return { icon: '⚠️', title: 'A frightening fan', text: 'Someone has been following me and showing up at my home.', choices: [
      { label: 'Get a restraining order', run: function () { E.addMoney(-money(20000)); if (U.chance(0.8)) return good('The order was granted and the person stopped contacting me.'); return bad('The order was granted, but I still feel watched.'); } },
      { label: 'Ignore it', run: function () { if (U.chance(0.4)) { E.stat('health', -10); E.stat('happy', -15); return bad('The situation escalated. I’m shaken and barely sleeping.'); } return 'I kept my distance and nothing happened this time.'; } }
    ] };
  } });
  def('st_stream', { scripted: true, build: function () {
    var s = S(), x = st(); if (!active() || !s.acting || s.acting.rep < 60 || s.year < 2015 || x.stream && x.stream.until >= s.year) return null;
    var svc = U.pick(['Netflix', 'Amazon', 'Apple']);
    return { icon: '📺', title: 'First-look streaming deal', text: svc + ' offered a three-year first-look deal.', choices: [
      { label: 'Sign for ' + E.fmt(money(s.acting.rep * 10000)) + '/year', run: function () { x.stream = { svc: svc, until: S().year + 3 }; x.lastStream = S().year; return good('I signed a first-look deal with ' + svc + '. For three years, I’ll get an annual fee and a little more reputation.'); } },
      { label: 'Pass', run: function () { x.lastStream = S().year; return 'I passed on the deal and kept my options open.'; } }
    ] };
  } });
  def('st_biopic', { scripted: true, build: function () {
    var s = S(); if (!active() || !s.acting || s.acting.rep < 50) return null;
    var figure = U.pick(['a pioneering jazz singer', 'a celebrated silent-film director', 'a legendary civil-rights organizer', 'an early aviation hero', 'a renowned scientist', 'a groundbreaking stage performer', 'a wartime codebreaker', 'a famous explorer']);
    return { icon: '🎞️', title: 'A biopic offer', text: 'A director wants me to play ' + figure + ' in a new film.', choices: [
      { label: 'Prepare with method acting', run: function () { return biopic(s, figure, true); } },
      { label: 'Take a conventional approach', run: function () { return biopic(s, figure, false); } },
      { label: 'Pass', run: function () { return 'I passed on the biopic.'; } }
    ] };
  } });
  function biopic(s, figure, method) {
    var c = { kind: 'studio', part: 'Lead', title: 'The ' + U.pick(['Life', 'Story', 'Years']) + ' of ' + figure, studio: 'a respected studio', genre: 'drama', pay: 0, diff: 0, rep: 10, biopic: true, quality: method ? 8 : 0 };
    if (TL.acting.addProject) TL.acting.addProject(c); else s.acting.slate.push(c);
    if (method) E.stat('health', -5);
    return good('I signed on to portray ' + figure + ' in a biopic. 🎞️');
  }
  function onHiatus() { var x = st(); return !!(x && x.hiatus === S().year); }
  function allowGig(id) {
    var x = st();
    return !(x && x.residency && S().year <= x.residency.until && id !== 'arena' && id !== 'stadium');
  }
  function publicistFame() { var x = st(); return !!(x && x.team.publicist); }
  def('st_reboot', { scripted: true, build: function () {
    var s = S(), x = st(), old = s && s.acting && s.acting.credits.filter(function (c) { return c.kind === 'series' && s.year - c.year >= 10; })[0];
    if (!active() || !old) return null;
    return { icon: '📺', title: 'A series reboot', text: 'The studio wants to revive "' + old.title + '" for a new season.', choices: [
      { label: 'Return for one season', run: function () { if (TL.acting.payTo) TL.acting.payTo(500000 + (s.acting.rep || 0) * 10000); s.acting.rep = U.clamp(s.acting.rep + 3, 0, 100); clampLoyal(6); return good('I returned for the reboot and fans loved seeing me back.'); } },
      { label: 'Let the series rest', run: function () { return 'I let the old series stay in the past.'; } }
    ] };
  } });
  return {
    st: st, kind: kind, level: level, open: open, menu: menu, yearly: yearly, rows: rows, bump: bump,
    payMult: payMult, chance: chance, fanDecay: fanDecay, loyalty: loyalty, shield: shield,
    comebackFans: comebackFans, repDecayFactor: repDecayFactor, active: active, onHiatus: onHiatus,
    publicistFame: publicistFame, allowGig: allowGig
  };
})();
