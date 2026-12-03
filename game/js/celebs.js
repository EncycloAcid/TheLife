/* TheLife — v2.57: expanded categorized celebrity dating with 500+ real stars,
 * authentic traits, bios, search, and on-device Gemini Nano DM roleplay.
 * Once I'm famous (or rich, or in a famous line of work), the exclusive side of
 * dating opens up: real and invented movie stars, musicians, athletes, models,
 * creators, moguls and other celebrities.
 * State: a celebrity person carries p.celeb = { kind, icon, fame, bio }. */
TL.celebs = (function () {
  var U = TL.util, E = TL.engine;
  function S() { return TL.S; }
  function me() { return S().me; }
  function ui() { return TL.ui; }
  function done(r) { return TL.actions.done(r); }
  function good(t) { return { text: t, cls: 'good' }; }
  function bad(t) { return { text: t, cls: 'bad' }; }

  // kind, icon, job title (by gender & year), first year, industry, category, label
  var KINDS = [
    { k: 'movie', icon: '🎬', label: 'Movie Stars', cat: 'film', job: function (g, y) { return y < 1960 ? 'Film Star' : 'Movie Star'; }, from: 1915, ind: 'acting' },
    { k: 'tv', icon: '📺', label: 'TV Stars', cat: 'film', job: function () { return 'TV Star'; }, from: 1955, ind: 'acting' },
    { k: 'director', icon: '🎥', label: 'Directors', cat: 'film', job: function () { return 'Film Director'; }, from: 1930, ind: 'acting' },
    { k: 'pop', icon: '🎤', label: 'Pop Stars', cat: 'music', job: function (g, y) { return y < 1955 ? 'Jazz Singer' : y < 1975 ? 'Pop Icon' : 'Pop Star'; }, from: 1925, ind: 'music' },
    { k: 'rap', icon: '🎧', label: 'Rappers', cat: 'music', job: function () { return 'Rapper'; }, from: 1985, ind: 'music' },
    { k: 'rb', icon: '🎵', label: 'R&B & Soul', cat: 'music', job: function () { return 'R&B Star'; }, from: 1955, ind: 'music' },
    { k: 'rock', icon: '🎸', label: 'Rock & Indie', cat: 'music', job: function () { return 'Rock Star'; }, from: 1955, ind: 'music' },
    { k: 'country', icon: '🤠', label: 'Country Stars', cat: 'music', job: function () { return 'Country Star'; }, from: 1950, ind: 'music' },
    { k: 'kpop', icon: '💜', label: 'K-Pop Idols', cat: 'music', job: function () { return 'K-pop Idol'; }, from: 1996, ind: 'music' },
    { k: 'nba', icon: '🏀', label: 'NBA & WNBA', cat: 'sports', job: function (g) { return g === 'F' ? 'WNBA Star' : 'NBA Star'; }, from: 1950, ind: 'hoops', ok: function (g, y) { return g === 'M' || y >= 1997; } },
    { k: 'nfl', icon: '🏈', label: 'NFL Stars', cat: 'sports', job: function () { return 'NFL Star'; }, from: 1950, ind: 'sports', ok: function (g) { return g === 'M'; } },
    { k: 'soccer', icon: '⚽', label: 'Soccer Stars', cat: 'sports', job: function () { return 'Soccer Star'; }, from: 1930, ind: 'sports', ok: function (g, y) { return g === 'M' || y >= 1995; } },
    { k: 'tennis', icon: '🎾', label: 'Tennis Champions', cat: 'sports', job: function () { return 'Tennis Champion'; }, from: 1925, ind: 'sports' },
    { k: 'f1', icon: '🏎️', label: 'Formula 1', cat: 'sports', job: function () { return 'F1 Driver'; }, from: 1950, ind: 'sports', ok: function (g, y) { return g === 'M' || y >= 1958; } },
    { k: 'boxer', icon: '🥊', label: 'Boxers', cat: 'sports', job: function () { return 'Boxer'; }, from: 1920, ind: 'sports' },
    { k: 'mma', icon: '🥋', label: 'MMA Fighters', cat: 'sports', job: function () { return 'MMA Fighter'; }, from: 1995, ind: 'sports' },
    { k: 'sport', icon: '🏅', label: 'Olympians & Legends', cat: 'sports', job: function () { return 'Sports Legend'; }, from: 1920, ind: 'sports' },
    { k: 'model', icon: '📸', label: 'Supermodels', cat: 'lifestyle', job: function () { return 'Supermodel'; }, from: 1965, ind: 'model' },
    { k: 'designer', icon: '👗', label: 'Fashion Designers', cat: 'lifestyle', job: function () { return 'Fashion Designer'; }, from: 1960, ind: 'model' },
    { k: 'chef', icon: '🍳', label: 'Celebrity Chefs', cat: 'lifestyle', job: function () { return 'Celebrity Chef'; }, from: 1990, ind: 'creator' },
    { k: 'comedian', icon: '🎙️', label: 'Comedians', cat: 'media', job: function () { return 'Comedian'; }, from: 1950, ind: 'acting' },
    { k: 'reality', icon: '🌴', label: 'Reality TV Stars', cat: 'media', job: function () { return 'Reality TV Star'; }, from: 2002, ind: 'creator' },
    { k: 'influencer', icon: '📱', label: 'Influencers & Creators', cat: 'media', job: function () { return 'Influencer'; }, from: 2012, ind: 'creator' },
    { k: 'tech', icon: '💻', label: 'Tech & Business Moguls', cat: 'tech', job: function () { return 'Tech Billionaire'; }, from: 1985, ind: 'business' }
  ];

  var CATEGORIES = [
    { id: 'film', icon: '🎬', name: 'Film & TV', desc: 'Movie stars, TV icons & directors', kinds: ['movie', 'tv', 'director'] },
    { id: 'music', icon: '🎤', name: 'Music', desc: 'Pop, rap, R&B, rock, country & K-pop', kinds: ['pop', 'rap', 'rb', 'rock', 'country', 'kpop'] },
    { id: 'sports', icon: '🏆', name: 'Sports', desc: 'NBA/WNBA, NFL, soccer, tennis, F1 & more', kinds: ['nba', 'nfl', 'soccer', 'tennis', 'f1', 'boxer', 'mma', 'sport'] },
    { id: 'lifestyle', icon: '📸', name: 'Fashion & Culinary', desc: 'Supermodels, designers & celebrity chefs', kinds: ['model', 'designer', 'chef'] },
    { id: 'media', icon: '🎙️', name: 'Comedy & Media', desc: 'Comedians, reality TV & digital creators', kinds: ['comedian', 'reality', 'influencer'] },
    { id: 'tech', icon: '💻', name: 'Tech & Moguls', desc: 'Billionaire founders & media titans', kinds: ['tech'] }
  ];

  function realList() { return (TL.celebdata && TL.celebdata.REAL_DATES) || []; }
  function kind(k) { return KINDS.filter(function (x) { return x.k === k; })[0]; }
  function categoryById(id) { return CATEGORIES.filter(function (c) { return c.id === id; })[0]; }

  function genderMatches(g, interest) {
    if (!interest || interest === 'A') return true;
    return g === interest;
  }

  function realEligible(q, interest, y, age, forceKinds, avoidNames, ageSpread) {
    var kd = kind(q[4]), actualAge = y - q[2], full = q[0].toLowerCase();
    if (!kd || !genderMatches(q[1], interest)) return false;
    if (forceKinds) {
      if (typeof forceKinds === 'string' && q[4] !== forceKinds) return false;
      if (Array.isArray(forceKinds) && forceKinds.indexOf(q[4]) < 0) return false;
    }
    var spread = ageSpread || 14;
    if (actualAge < 18 || actualAge > 85 || Math.abs(actualAge - age) > spread || (q[3] && y > q[3])) return false;
    if (y < kd.from || (kd.ok && !kd.ok(q[1], y))) return false;
    var meName = (String(me().first || '') + ' ' + String(me().last || '')).toLowerCase();
    if (full === meName || (avoidNames && avoidNames.indexOf(full) >= 0)) return false;
    return !(S().people || []).some(function (p) { return (String(p.first || '') + ' ' + String(p.last || '')).toLowerCase() === full; });
  }

  function buildFromReal(q) {
    var y = S().year, kd = kind(q[4]);
    var actualAge = U.clamp(y - q[2], 18, 88);
    var wealth = q[9] ? E.$(q[9] * 1e6) : E.$(U.rand(10, 180) * 1e6);
    var c = E.makePerson({ gender: q[1], age: actualAge, role: 'partner', job: kd.job(q[1], y), money: wealth });
    var parts = q[0].trim().split(/\s+/);
    c.first = parts.shift();
    c.last = parts.join(' ');
    c.real = true;
    c.looks = q[8] ? U.clamp(q[8], 60, 100) : U.rand(76, 97);
    if (Array.isArray(q[5]) && q[5].length) c.traits = q[5].slice();
    c.celeb = {
      kind: kd.k,
      icon: kd.icon,
      fame: q[7] ? U.clamp(q[7], 55, 99) : U.rand(75, 99),
      bio: q[6] || ''
    };
    return c;
  }

  function coupleName(p) {
    var a = String(me().first || ''), b = String(p.first || '');
    var name = a.slice(0, Math.ceil(a.length / 2)) + b.slice(Math.floor(b.length / 2));
    return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : '';
  }
  function ensureCouple(p) {
    if (!p || !p.celeb) return '';
    if (!p.celeb.couple) p.celeb.couple = coupleName(p);
    return p.celeb.couple;
  }
  function markEx(p) { if (p && p.celeb) p.celeb.exSince = S().year; }

  function available() { return !!(S() && me() && S().year >= 1915 && !(E.ancient && E.ancient()) && (!TL.ancient || !TL.ancient.on())); }
  // What industry am I in, if any (a star dates a star more easily).
  function myIndustry() {
    var s = S(), j = s.job || {};
    if (j.acting || s.acting) return 'acting';
    if (j.music || s.music) return 'music';
    if (j.hoops) return 'hoops';
    if (j.pro) return 'sports';
    if ((s.creator && s.creator.subs > 100000) || (s.channel && s.channel.subs > 100000)) return 'creator';
    return null;
  }
  // The famous side of dating opens with fame, serious money or a famous job.
  function unlocked() {
    var s = S();
    return s.fame >= 30 || s.money >= E.$(5e6) || !!myIndustry();
  }
  function lockReason() { return 'Get famous first (fame 30+), get rich, or work in entertainment or sports'; }

  function make(forceKind, avoidNames, attempts) {
    var m = me(), y = S().year;
    var interest = m.interest || 'A';
    var g = interest === 'A' ? (U.chance(0.5) ? 'M' : 'F') : interest;
    var pool = KINDS.filter(function (x) {
      if (forceKind && x.k !== forceKind) return false;
      return y >= x.from && (!x.ok || x.ok(g, y));
    });
    if (!pool.length && forceKind) {
      var fk = kind(forceKind);
      if (fk && y >= fk.from) pool = [fk];
    }
    if (!pool.length) return null; // before the age of celebrity
    var fits = realList().filter(function (q) { return realEligible(q, interest, y, m.age, forceKind, avoidNames, 16); });
    var real = fits.length && U.chance(0.7) ? U.pick(fits) : null;
    if (real) return buildFromReal(real);
    var kd = forceKind ? (kind(forceKind) || U.pick(pool)) : U.pick(pool);
    if (kd.ok && !kd.ok(g, y)) g = g === 'M' ? 'F' : 'M';
    var age = U.clamp(m.age + U.rand(-6, 6), 19, 75);
    if (kd.k === 'nba' || kd.k === 'nfl' || kd.k === 'soccer' || kd.k === 'tennis' || kd.k === 'mma') age = U.clamp(age, 20, 37);
    if (kd.k === 'model' || kd.k === 'influencer' || kd.k === 'kpop') age = U.clamp(age, 19, 40);
    var c = E.makePerson({ gender: g, age: age, role: 'partner', job: kd.job(g, y), money: E.$(U.rand(3, 120) * 1e6) });
    c.looks = U.clamp(Math.round(U.gauss(kd.k === 'model' ? 92 : 80, 7)), 60, 100);
    c.celeb = { kind: kd.k, icon: kd.icon, fame: U.rand(55, 95), bio: '' };
    if (U.chance(0.45)) {
      var t = U.pick(['Ambitious', 'Jealous', 'Moody', 'Outgoing', 'Greedy'].filter(function (x) { return c.traits.indexOf(x) < 0; }));
      if (t) c.traits[0] = t;
    }
    var fullName = (String(c.first || '') + ' ' + String(c.last || '')).toLowerCase();
    if (avoidNames && avoidNames.indexOf(fullName) >= 0 && (attempts || 0) < 8) return make(forceKind, avoidNames, (attempts || 0) + 1);
    return c;
  }

  // My odds with a star: fame and looks against theirs, plus a few edges.
  function odds(c, party) {
    var m = me(), s = S(), kd = kind(c.celeb.kind);
    var p = 0.08 + s.fame / 250 + (m.looks - 60) / 300 - (c.celeb.fame - 55) / 250 + (TL.talents && TL.talents.has('charm') ? 0.08 : 0)
      + (kd && myIndustry() && myIndustry() === kd.ind ? 0.1 : 0) + (s.money >= E.$(1e7) ? 0.05 : 0) + (party ? 0.12 : 0);
    return U.clamp(p, 0.03, 0.82);
  }
  function oddsWord(p) { return p >= 0.5 ? 'Good chance' : p >= 0.3 ? 'Decent chance' : p >= 0.15 ? 'Long shot' : 'Very long shot'; }

  function startDating(c, how) {
    var pt = E.partner();
    c.id = U.uid(); c.rel = U.rand(55, 75); c.since = me().age;
    if (pt) { c.role = 'friend'; S().people.push(c); return done(good('We hit it off, but I\'m taken. ' + c.first + ' and I are friends now. 🤫')); }
    c.role = 'partner'; S().people.push(c); S().counts.dates++;
    var couple = ensureCouple(c);
    E.stat('happy', 12); E.fame(4);
    E.log(c.celeb.icon + ' ' + couple + ' is the internet\'s new power couple: I\'m dating ' + c.first + ' ' + c.last + ', the ' + c.job.toLowerCase() + '!', 'good');
    if (TL.social && TL.social.celebrityBuzz) {
      TL.social.celebrityBuzz(c, 'dating');
    } else if (TL.world && TL.world.pushWorldFeed) {
      TL.world.pushWorldFeed({
        icon: '💞', who: 'TabloidWire', handle: '@tabloidwire',
        text: 'BREAKING: ' + me().first + ' ' + me().last + ' and ' + c.first + ' ' + c.last + ' are officially dating! Fans are already calling them #' + couple + ' 🔥',
        kind: 'player'
      });
    }
    return done(good(how + ' ' + c.first + ' ' + c.last + ' and I are officially dating! Social media is blowing up over #' + couple + '! ' + c.celeb.icon + '💕'));
  }

  // Track which celebrity names have been tried this year so status persists across menus.
  function triedMap() {
    var ya = S().yearActs;
    if (!ya.celebTried) ya.celebTried = {};
    return ya.celebTried;
  }
  function celebKey(c) { return (String(c.first || '') + ' ' + String(c.last || '')).trim().toLowerCase(); }
  function triedState(c) { return triedMap()[celebKey(c)] || (c.tried ? (c.won ? 'won' : 'no') : null); }
  function markTried(c, won) { c.tried = true; c.won = !!won; triedMap()[celebKey(c)] = won ? 'won' : 'no'; }

  // Cached real-star objects for this year so fame/age stay stable while browsing.
  function realPool(kindsFilter) {
    var m = me(), y = S().year, ya = S().yearActs;
    if (!ya.celebCache) ya.celebCache = {};
    var interest = m.interest || 'A';
    var eligible = realList().filter(function (q) {
      return realEligible(q, interest, y, m.age, kindsFilter || null, null, 20);
    });
    return eligible.map(function (q) {
      var key = q[0].toLowerCase();
      if (!ya.celebCache[key]) ya.celebCache[key] = buildFromReal(q);
      return ya.celebCache[key];
    }).sort(function (a, b) {
      return (b.celeb.fame - a.celeb.fame) || (b.looks - a.looks);
    });
  }

  function celebRow(c) {
    var p = odds(c), st = triedState(c);
    var bio = c.celeb.bio ? c.celeb.bio + ' · ' : '';
    var sub = c.job + ' · ' + bio + 'Fame ' + c.celeb.fame + ' · Looks ' + c.looks + '% · ' + (c.traits || []).join(', ') + (st ? '' : ' · ' + oddsWord(p));
    return {
      icon: c.celeb.icon,
      label: c.first + (c.last ? ' ' + c.last : '') + ', ' + c.age + (c.real ? ' ⭐' : ''),
      sub: sub,
      right: st ? (st === 'won' ? '💕' : '✖') : '👉',
      disabled: !!st,
      onClick: function () { approach(c); }
    };
  }

  function kindListMenu(kd) {
    ui().menu(kd.icon + ' ' + kd.label, function () {
      var stars = realPool(kd.k);
      var ya = S().yearActs;
      var genKey = 'cgen_' + kd.k;
      var generated = ya[genKey] || [];
      var items = [{ info: true, html: '<p class="muted">' + U.esc(kd.label) + ' eligible in ' + S().year + ' (' + stars.length + ' real ' + (stars.length === 1 ? 'star' : 'stars') + '). Tap anyone to shoot your shot.</p>' }];
      if (E.partner()) items.push({ info: true, html: '<p class="small muted">I\'m in a relationship, so anything here stays friendly.</p>' });
      if (stars.length) {
        items.push({ section: '⭐ Real ' + kd.label });
        stars.forEach(function (c) { items.push(celebRow(c)); });
      }
      if (generated.length) {
        items.push({ section: '✨ Rising & VIP Faces' });
        generated.forEach(function (c) { items.push(celebRow(c)); });
      }
      if (generated.length < 3 && S().year >= kd.from) {
        items.push({ section: 'Meet Someone New' });
        items.push({
          icon: '🎲',
          label: 'Scout a rising ' + kd.job(me().interest === 'F' ? 'F' : 'M', S().year).toLowerCase(),
          sub: (3 - generated.length) + ' scouts left this year',
          onClick: function () {
            var avoid = stars.concat(generated).map(celebKey);
            var mk = make(kd.k, avoid);
            if (!mk) return done('No new faces in ' + kd.label.toLowerCase() + ' right now.');
            ya[genKey] = generated.concat([mk]);
            ui().refresh();
          }
        });
      }
      if (!stars.length && !generated.length) {
        items.push({ info: true, html: '<p class="muted">No real stars in this category match your era and age range right now. Try scouting a rising star above or browsing another category.</p>' });
      }
      return items;
    });
  }

  function categoryMenu(cat) {
    ui().menu(cat.icon + ' ' + cat.name, function () {
      var y = S().year;
      var activeKinds = cat.kinds.map(kind).filter(function (kd) { return kd && y >= kd.from; });
      if (activeKinds.length === 1) {
        // Single-kind category (like Tech & Moguls): render directly.
        var kd = activeKinds[0], stars = realPool(kd.k);
        var ya = S().yearActs, genKey = 'cgen_' + kd.k, generated = ya[genKey] || [];
        var single = [{ info: true, html: '<p class="muted">' + U.esc(cat.desc) + ' · ' + stars.length + ' real ' + (stars.length === 1 ? 'star' : 'stars') + ' eligible in ' + y + '.</p>' }];
        if (E.partner()) single.push({ info: true, html: '<p class="small muted">I\'m in a relationship, so anything here stays friendly.</p>' });
        if (stars.length) {
          single.push({ section: '⭐ Real ' + kd.label });
          stars.forEach(function (c) { single.push(celebRow(c)); });
        }
        if (generated.length) {
          single.push({ section: '✨ Rising & VIP Faces' });
          generated.forEach(function (c) { single.push(celebRow(c)); });
        }
        if (generated.length < 3) {
          single.push({ section: 'Meet Someone New' });
          single.push({
            icon: '🎲',
            label: 'Meet a rising mogul',
            sub: (3 - generated.length) + ' introductions left this year',
            onClick: function () {
              var mk = make(kd.k, stars.concat(generated).map(celebKey));
              if (!mk) return done('Nobody new right now.');
              ya[genKey] = generated.concat([mk]);
              ui().refresh();
            }
          });
        }
        return single;
      }
      var allInCat = realPool(cat.kinds);
      var items = [{ info: true, html: '<p class="muted">' + U.esc(cat.desc) + ' · ' + allInCat.length + ' real stars eligible in ' + y + '.</p>' }];
      if (E.partner()) items.push({ info: true, html: '<p class="small muted">I\'m in a relationship, so anything here stays friendly.</p>' });
      items.push({ section: 'Sub-categories' });
      activeKinds.forEach(function (kd) {
        var count = realPool(kd.k).length;
        items.push({
          icon: kd.icon,
          label: kd.label,
          sub: count ? U.plural(count, 'real star') + ' available' : 'Scout rising stars',
          right: count ? String(count) : '›',
          onClick: function () { kindListMenu(kd); }
        });
      });
      if (allInCat.length) {
        items.push({ section: '🔥 Top Stars in ' + cat.name });
        allInCat.slice(0, 8).forEach(function (c) { items.push(celebRow(c)); });
      }
      return items;
    });
  }

  function searchCelebrities() {
    ui().prompt('🔎 Search celebrities', 'Search by name, trait (e.g. Funny, Romantic, Athletic), or vibe:', '', function (q) {
      var term = String(q || '').trim().toLowerCase();
      if (!term) return;
      var matches = realPool(null).filter(function (c) {
        var hay = (c.first + ' ' + c.last + ' ' + (c.job || '') + ' ' + (c.celeb.bio || '') + ' ' + (c.traits || []).join(' ')).toLowerCase();
        return hay.indexOf(term) >= 0;
      });
      ui().menu('🔎 "' + q.trim().slice(0, 24) + '"', function () {
        if (!matches.length) return [{ info: true, html: '<p class="muted">No eligible celebrities matched "' + U.esc(q.trim()) + '" in ' + S().year + ' for your age and dating preferences.</p>' }];
        var items = [{ info: true, html: '<p class="muted">' + U.plural(matches.length, 'match') + ' found.</p>' }];
        matches.slice(0, 40).forEach(function (c) { items.push(celebRow(c)); });
        return items;
      });
    }, 60);
  }

  function browseAllStars() {
    var all = realPool(null);
    ui().menu('⭐ All eligible stars (' + all.length + ')', function () {
      if (!all.length) return [{ info: true, html: '<p class="muted">No real stars match your era and age range right now.</p>' }];
      var items = [{ info: true, html: '<p class="muted">Top real celebrities active in ' + S().year + ' matching your dating preferences, sorted by fame.</p>' }];
      all.slice(0, 60).forEach(function (c) { items.push(celebRow(c)); });
      if (all.length > 60) items.push({ info: true, html: '<p class="small muted">Showing top 60 of ' + all.length + '. Browse by category or use Search to find specific stars.</p>' });
      return items;
    });
  }

  function menu() {
    if (!unlocked()) return done(TL.actions.nope ? TL.actions.nope(lockReason() + '.') : lockReason() + '.');
    var ya = S().yearActs, list = ya.celebs;
    if (!list) {
      list = ya.celebs = [];
      var names = [];
      for (var i = 0; i < 5; i++) {
        var mk = make(null, names);
        if (mk) { list.push(mk); names.push(celebKey(mk)); }
      }
    }
    ui().menu('Celebrity dating ⭐', function () {
      var y = S().year, totalReal = realPool(null).length;
      var items = [{ info: true, html: '<p class="muted">An invite-only dating network for famous people. Your fame, looks, and industry decide your odds. ' + (totalReal ? '<b>' + totalReal + ' real stars</b> are active in your circle right now.' : 'New faces arrive every year.') + '</p>' }];
      if (E.partner()) items.push({ info: true, html: '<p class="small muted">I\'m in a relationship, so anything here stays friendly.</p>' });

      items.push({ section: '🗂️ Browse by Category' });
      CATEGORIES.forEach(function (cat) {
        var activeKinds = cat.kinds.map(kind).filter(function (kd) { return kd && y >= kd.from; });
        if (!activeKinds.length) return;
        var count = realPool(cat.kinds).length;
        items.push({
          icon: cat.icon,
          label: cat.name,
          sub: cat.desc + (count ? ' · ' + U.plural(count, 'real star') : ''),
          right: count ? String(count) : '›',
          onClick: function () { categoryMenu(cat); }
        });
      });

      items.push({ section: '🔍 Discover' });
      items.push({ icon: '🔎', label: 'Search celebrities', sub: 'Filter by name, trait, or vibe', onClick: searchCelebrities });
      if (totalReal) items.push({ icon: '🌟', label: 'Top eligible real stars', sub: 'Browse ' + totalReal + ' active stars sorted by fame', right: String(totalReal), onClick: browseAllStars });

      items.push({ section: '✨ Featured Matches This Year' });
      ya.celebs.forEach(function (c) { items.push(celebRow(c)); });
      return items;
    });
  }

  function approach(c) {
    var party = E.$(20000);
    var full = c.first + (c.last ? ' ' + c.last : '');
    var bio = c.celeb.bio ? c.celeb.bio + '. ' : '';
    var desc = full + ' is ' + E.an(c.job.toLowerCase()) + ' (' + E.fmt(c.money || 0) + ' net worth). ' + bio
      + 'Traits: ' + (c.traits || []).join(', ') + '. How do I make my move?';
    var choices = [
      { label: '💬 Slide into their DMs (' + oddsWord(odds(c)).toLowerCase() + ')', fn: function () { tryIt(c, false); } }
    ];
    if (TL.nano && TL.nano.on()) {
      choices.push({ label: '✨ Write a custom DM (Gemini Nano)', fn: function () { customNanoDm(c); } });
    }
    choices.push({
      label: '🥂 Get introduced at an exclusive party (' + E.fmt(party) + ', ' + oddsWord(odds(c, true)).toLowerCase() + ')',
      fn: function () {
        if (S().money < party) return done(bad('I can\'t afford the party circuit right now.'));
        E.addMoney(-party);
        tryIt(c, true);
      }
    });
    ui().choose(c.celeb.icon + ' ' + full, desc, choices);
  }

  function customNanoDm(c) {
    var full = c.first + (c.last ? ' ' + c.last : '');
    ui().prompt('✨ DM ' + full, 'Write your opening message to ' + full + ' (' + (c.traits || []).join(', ').toLowerCase() + '):', '', function (msg) {
      if (!msg) return;
      var s0 = S(), y0 = s0.year;
      var won = U.chance(U.clamp(odds(c, false) + 0.06, 0.05, 0.86));
      markTried(c, won);
      var prompt = (TL.nano.context ? TL.nano.context() + '\n' : '') +
        'Celebrity: ' + full + ', ' + c.job + ', age ' + c.age + (c.celeb.bio ? ' (' + c.celeb.bio + ')' : '') +
        ', traits: ' + (c.traits || []).join(', ') + ', fame ' + c.celeb.fame + '/100.\n' +
        'The player slid into ' + full + '\'s DMs with: "' + msg + '".\n' +
        (won
          ? 'Write a short, charming, in-character DM reply from ' + c.first + ' saying yes to going out on a date.'
          : 'Write a short, polite or witty in-character DM reply from ' + c.first + ' turning down the date.');
      ui().toast('Waiting for ' + c.first + ' to reply…');
      TL.nano.ask(prompt, 120, function (reply) {
        if (S() !== s0 || s0.year !== y0 || s0.dead) return;
        if (won) {
          var intro = reply ? c.first + ' replied: "' + reply + '"' : c.first + ' slid right back into my DMs.';
          startDating(c, intro);
        } else {
          E.stat('happy', -3);
          done(reply ? c.first + ' replied: "' + reply + '"' : 'Left on read by ' + c.first + '. 💀');
        }
      }, 45);
    }, 180);
  }

  function tryIt(c, party) {
    var won = U.chance(odds(c, party));
    markTried(c, won);
    if (won) return startDating(c, party ? 'We talked all night at the party.' : c.first + ' slid back into my DMs.');
    E.stat('happy', -3);
    return done(U.pick(party ? [c.first + ' was polite, then disappeared with their entourage.', c.first + '\'s publicist steered them away from me all night.'] : ['Left on read by ' + c.first + '. 💀', c.first + ' never answered. Their team probably filters DMs.', c.first + ' replied with a single 👍. That\'s a no.']));
  }

  // ---- meeting real stars. Encounters can be brief moments; some can also
  // become real relationships with the full celebrity fallout.
  // [name, first year, last year active, genre]
  var MUSIC = [['Billie Holiday', 1935, 1959, 'Jazz'], ['Ella Fitzgerald', 1935, 1990, 'Jazz'], ['Louis Armstrong', 1925, 1971, 'Jazz'], ['Duke Ellington', 1925, 1974, 'Jazz'], ['Frank Sinatra', 1940, 1990, 'Pop'], ['Miles Davis', 1949, 1991, 'Jazz'], ['Elvis Presley', 1956, 1977, 'Rock'], ['Johnny Cash', 1955, 2003, 'Country'], ['Ray Charles', 1955, 2004, 'R&B'], ['Aretha Franklin', 1961, 2017, 'R&B'], ['Paul McCartney', 1962, 2030, 'Rock'], ['Bob Dylan', 1962, 2030, 'Indie'], ['Mick Jagger', 1963, 2030, 'Rock'], ['Stevie Wonder', 1963, 2030, 'R&B'], ['Diana Ross', 1964, 2020, 'R&B'], ['Dolly Parton', 1967, 2035, 'Country'], ['Elton John', 1970, 2025, 'Pop'], ['Willie Nelson', 1970, 2030, 'Country'], ['Michael Jackson', 1971, 2009, 'Pop'], ['Bruce Springsteen', 1973, 2030, 'Rock'], ['Prince', 1979, 2016, 'R&B'], ['Madonna', 1983, 2030, 'Pop'], ['Whitney Houston', 1985, 2012, 'R&B'], ['Gloria Estefan', 1985, 2020, 'Latin'], ['Mariah Carey', 1990, 2035, 'R&B'], ['Celine Dion', 1990, 2030, 'Pop'], ['Garth Brooks', 1989, 2030, 'Country'], ['Tupac Shakur', 1991, 1996, 'Hip Hop'], ['Dr. Dre', 1992, 2030, 'Hip Hop'], ['Thom Yorke', 1993, 2030, 'Indie'], ['Jay-Z', 1996, 2035, 'Hip Hop'], ['Usher', 1997, 2035, 'R&B'], ['Beyoncé', 1998, 2040, 'R&B'], ['Britney Spears', 1998, 2016, 'Pop'], ['Shakira', 1998, 2035, 'Latin'], ['Ricky Martin', 1998, 2030, 'Latin'], ['Eminem', 1999, 2035, 'Hip Hop'], ['Avicii', 2011, 2018, 'EDM'], ['Travis Scott', 2015, 2040, 'Hip Hop'], ['Rihanna', 2005, 2035, 'Pop'], ['Taylor Swift', 2006, 2045, 'Pop'], ['Adele', 2008, 2040, 'Pop'], ['Lady Gaga', 2008, 2045, 'Pop'], ['Drake', 2009, 2040, 'Hip Hop'], ['David Guetta', 2009, 2035, 'EDM'], ['Calvin Harris', 2009, 2035, 'EDM'], ['Bruno Mars', 2010, 2040, 'Pop'], ['Skrillex', 2011, 2035, 'EDM'], ['Ed Sheeran', 2011, 2040, 'Pop'], ['Kendrick Lamar', 2011, 2045, 'Hip Hop'], ['Lana Del Rey', 2012, 2040, 'Indie'], ['Ariana Grande', 2013, 2045, 'Pop'], ['Luke Combs', 2017, 2045, 'Country'], ['SZA', 2017, 2045, 'R&B'], ['Phoebe Bridgers', 2017, 2045, 'Indie'], ['Bad Bunny', 2018, 2045, 'Latin'], ['Karol G', 2018, 2045, 'Latin'], ['Billie Eilish', 2019, 2050, 'Pop'], ['Marshmello', 2016, 2045, 'EDM'], ['Olivia Rodrigo', 2021, 2050, 'Pop'], ['Morgan Wallen', 2020, 2045, 'Country']];
  var SPORT = [['Babe Ruth', 1920, 1935], ['Jackie Robinson', 1947, 1956], ['Pelé', 1957, 1977], ['Muhammad Ali', 1960, 1981], ['Billie Jean King', 1966, 1983], ['Wayne Gretzky', 1979, 1999], ['Tiger Woods', 1996, 2020], ['Venus Williams', 1997, 2020], ['Serena Williams', 1998, 2022], ['Tom Brady', 2000, 2022], ['Cristiano Ronaldo', 2003, 2028], ['Lionel Messi', 2005, 2030], ['Megan Rapinoe', 2006, 2023], ['Usain Bolt', 2008, 2017], ['Simone Biles', 2013, 2024], ['Patrick Mahomes', 2018, 2035], ['Shohei Ohtani', 2018, 2035]];
  function active(list, y) { return list.filter(function (q) { return y >= q[1] && y <= q[2]; }).map(function (q) { return q[0]; }); }
  // A real star who fits the year (and my line of work, when I have one).
  function realStar(prefer) {
    var y = S().year, out = [];
    var actors = TL.acting && TL.acting.COSTARS ? TL.acting.COSTARS.filter(function (q) { return y >= q[2] && y <= q[3]; }).map(function (q) { return q[0]; }) : [];
    var hoops = [];
    if (TL.nba) ['M', 'F'].forEach(function (g) { try { var n = TL.nba.anyStar(g, y); if (n) hoops.push([n, g === 'F' ? 'WNBA star' : 'NBA star']); } catch (e) { } });
    actors.forEach(function (n) { out.push([n, 'actor', 'acting']); });
    active(MUSIC, y).forEach(function (n) { out.push([n, 'singer', 'music']); });
    active(SPORT, y).forEach(function (n) { out.push([n, 'athlete', 'sports']); });
    hoops.forEach(function (h) { out.push([h[0], h[1], 'hoops']); });
    var mine = me().first + ' ' + me().last, seen = (S().metStars || []).map(function (m) { return m.name; });
    out = out.filter(function (q) { return q[0] !== mine && seen.indexOf(q[0]) < 0; });
    if (!out.length) return null;
    var fav = out.filter(function (q) { return q[2] === prefer; });
    return U.pick(fav.length && U.chance(0.7) ? fav : out);
  }
  // A real musician to collaborate with: same genre when possible, active this year.
  function realMusician(genre, not) {
    var y = S().year, mine = me().first + ' ' + me().last;
    var live = MUSIC.filter(function (q) { return y >= q[1] && y <= q[2] && q[0] !== mine && (not || []).indexOf(q[0]) < 0; });
    var same = live.filter(function (q) { return q[3] === genre; });
    var pick = same.length && U.chance(0.85) ? same : live;
    return pick.length ? U.pick(pick)[0] : null;
  }
  var KIND_WORD = { actor: 'the actor', singer: 'the singer', athlete: 'the sports legend', 'NBA star': 'the NBA star', 'WNBA star': 'the WNBA star' };
  function where(ind) {
    var y = S().year;
    var big = { acting: ['the Oscars after-party', 'a movie premiere', 'a table read', 'the Golden Globes'], music: ['the Grammys', 'a studio session', 'a music festival backstage', 'an album release party'], hoops: ['the All-Star Game', 'a charity game', 'a summer pro-am'], sports: ['the ESPYs', 'a charity golf event', 'a sneaker launch'] }[ind];
    var any = ['the airport', 'a coffee shop', 'a restaurant in ' + (y < 1960 ? 'Hollywood' : 'Beverly Hills'), 'a charity gala', 'a hotel lobby'];
    return U.pick(big && U.chance(0.7) ? big : any);
  }
  def('celeb_meet', { build: function (d) {
    var r = d && d.name ? [d.name, d.kind, d.ind] : realStar(myIndustry());
    if (!r) return null;
    var at = d && d.at || where(myIndustry()), s = S(), famous = s.fame >= 60;
    var log = function (how) { (s.metStars = s.metStars || []).push({ name: r[0], kind: r[1], year: s.year, how: how }); };
    var selfie = y0() >= 2008 ? 'Ask for a selfie' : y0() >= 1950 ? 'Ask for a photo' : 'Ask for an autograph';
    return { icon: '🤳', title: 'Star sighting', text: 'I ran into ' + (KIND_WORD[r[1]] || '') + ' ' + r[0] + ' at ' + at + '.', choices: [
      { label: selfie, run: function () { log(selfie.replace(/^Ask for an? /, '').toLowerCase()); E.stat('happy', 6); if (y0() >= 2008) s.followers = (s.followers || 0) + U.rand(20, 400); return good(r[0] + ' was so nice about it. ' + (y0() >= 2008 ? 'My post blew up. 📸' : 'I\'m framing it. ✍️')); } },
      { label: famous ? 'Say hi as a peer' : 'Chat for a minute', run: function () { log('chatted'); E.stat('happy', 5); if (famous) { E.fame(2); return good(r[0] + ' said they\'re a fan of my work! We talked for twenty minutes. 🤯'); } return 'We talked for a minute. ' + r[0] + ' was kind, and a little in a hurry.'; } },
      { label: 'Play it cool and let them be', run: function () { E.karma(1); return 'I gave ' + r[0] + ' some space. Still, what a story.'; } }
    ] };
  } });
  function y0() { return S().year; }
  function starsMenu() {
    ui().menu('Stars I\'ve met 🤳', function () {
      var list = (S().metStars || []).slice().reverse();
      if (!list.length) return [{ info: true, html: '<p class="muted">No star sightings yet. Fame, a famous job or just luck brings them.</p>' }];
      return list.map(function (m) { return { icon: m.kind === 'singer' ? '🎤' : m.kind === 'actor' ? '🎬' : /NBA/.test(m.kind) ? '🏀' : '🏅', label: m.name, sub: U.cap(m.kind) + ' · ' + m.year + ' · ' + m.how }; });
    });
  }

  // ---- life with a famous partner
  function famous() {
    var p = E.partner && E.partner();
    return p && p.celeb && p.alive && ['partner', 'fiance', 'spouse'].indexOf(p.role) >= 0 ? p : null;
  }
  function celebPopupCount() {
    return (S().pending || []).filter(function (x) { return /^(celeb_|spot_|st_)/.test(x.id); }).length;
  }
  function queueCeleb(id, data) {
    var s = S();
    if (celebPopupCount() >= 1) return false;
    if ((s.pending || []).some(function (x) { return x.id === id; })) return false;
    s.pending.push({ id: id, data: data || {} });
    return true;
  }
  function careerPerkLabel(p) {
    if (!p || !p.celeb) return '';
    var kd = kind(p.celeb.kind);
    if (!kd) return 'VIP Fame & Press Access';
    return {
      acting: '🎬 Hollywood & Acting Doors',
      music: '🎤 Studio & Music Industry Access',
      hoops: '🏀 Courtside & Pro Sports Circle',
      sports: '🏆 VIP Sports & Endorsement Network',
      model: '📸 High-Fashion & Brand Deals',
      creator: '📱 Viral Clout & Media Circle',
      business: '💻 Venture Capital & Mogul Network'
    }[kd.ind] || '⭐ VIP Fame & Press Access';
  }
  function bigNightLabel(k) {
    return {
      movie: 'Walk their movie premiere red carpet', tv: 'Attend the Emmys together', director: 'Attend Cannes Film Festival',
      pop: 'Go backstage at their stadium tour', rap: 'Hit their album release after-party', rb: 'Attend the Grammys together',
      rock: 'Go backstage at their arena show', country: 'Walk the CMA Awards carpet', kpop: 'Attend their Seoul showcase VIP',
      nba: 'Sit courtside at their big game', nfl: 'Watch from their VIP stadium suite', soccer: 'Sit VIP at their championship match',
      tennis: 'Sit in their players’ box at a major', f1: 'Join them in the F1 Paddock Club', boxer: 'Sit ringside at their title fight',
      mma: 'Sit cageside at their main event', sport: 'Walk the ESPYs red carpet',
      model: 'Attend the Met Gala together', designer: 'Sit front row at Paris Fashion Week', chef: 'Host a private Michelin tasting',
      comedian: 'Attend their comedy special taping', reality: 'Film a cameo on their show', influencer: 'Co-host a viral livestream',
      tech: 'Join them at their keynote & gala'
    }[k] || 'Attend a VIP gala together';
  }
  function partnerItems(p) {
    if (!p || !p.celeb) return [];
    var ya = S().yearActs || (S().yearActs = {});
    var used = function (k) { return ya[k] || 0; };
    var use = function (k) { ya[k] = (ya[k] || 0) + 1; };
    var items = [];
    var couple = ensureCouple(p);
    var kd = kind(p.celeb.kind);
    var bigKey = 'celebbig' + p.id;
    items.push({
      icon: p.celeb.icon,
      label: bigNightLabel(p.celeb.kind),
      sub: used(bigKey) ? 'Done this year' : 'Fame, rel & press boost',
      disabled: !!used(bigKey),
      onClick: function () {
        use(bigKey);
        E.rel(p, U.rand(6, 12)); E.fame(U.rand(2, 4)); E.stat('happy', 6);
        if (S().year >= 2008) S().followers = (S().followers || 0) + p.celeb.fame * U.rand(120, 400);
        if (TL.spotlight) TL.spotlight.image(2);
        if (TL.world && TL.world.pushWorldFeed) {
          TL.world.pushWorldFeed({
            icon: '✨', who: 'PopCultureDaily', handle: '@popculturedaily',
            text: '#' + couple + ' stole the show tonight as ' + me().first + ' joined ' + p.first + ' ' + p.last + ' in the spotlight! 📸',
            kind: 'player'
          });
        }
        done(good('I went with ' + p.first + ' to ' + bigNightLabel(p.celeb.kind).toLowerCase() + '. Cameras couldn\'t stop flashing! ✨'));
      }
    });
    var jetKey = 'celebjet' + p.id;
    var jetCost = (p.money || 0) >= E.$(5e7) ? 0 : E.$(25000);
    items.push({
      icon: '✈️',
      label: 'Private jet getaway',
      sub: used(jetKey) ? 'Done this year' : (jetCost ? E.fmt(jetCost) : p.first + ' is covering the jet'),
      disabled: !!used(jetKey),
      onClick: function () {
        if (jetCost && S().money < jetCost) return done(bad('I can\'t afford a private jet right now.'));
        if (jetCost) E.addMoney(-jetCost);
        use(jetKey);
        var dest = U.pick(['Monaco', 'Lake Como', 'St. Barts', 'Aspen', 'Kyoto', 'Amalfi Coast', 'Bora Bora']);
        E.rel(p, U.rand(8, 15)); E.stat('happy', 10); E.stat('health', 3); E.fame(1);
        done(good('We flew private to ' + dest + ' for a weekend away from the noise. ' + p.first + ' couldn\'t stop smiling. ✈️🥂'));
      }
    });
    var doorKey = 'celebdoor' + p.id;
    items.push({
      icon: '🚪',
      label: 'Leverage their connections',
      sub: used(doorKey) ? 'Done this year' : careerPerkLabel(p),
      disabled: !!used(doorKey),
      onClick: function () {
        use(doorKey);
        var s = S(), ind = kd ? kd.ind : '';
        if (ind === 'acting' && s.acting && !s.acting.retired) {
          s.acting.rep = U.clamp((s.acting.rep || 0) + 6, 0, 100); E.fame(2);
          return done(good(p.first + ' introduced me to top casting directors and studio heads. Acting reputation +6! 🎬'));
        }
        if (ind === 'music' && s.music && !s.music.retired) {
          var fans = Math.round(p.celeb.fame * U.rand(1500, 4500));
          if (TL.music && TL.music.addFans) TL.music.addFans(fans); else s.music.fans += fans;
          s.music.buzz = U.clamp((s.music.buzz || 0) + 10, 0, 100);
          return done(good(p.first + ' shouted out my music and got me into an A-list studio. Huge buzz! 🎤'));
        }
        if (ind === 'business') {
          var grant = E.$(U.rand(150, 600) * 1000);
          E.addMoney(grant); E.fame(1);
          return done(good(p.first + ' introduced me to Silicon Valley investors and landed me a ' + E.fmt(grant) + ' advisory deal! 💻'));
        }
        if (s.job && typeof s.job.perf === 'number') {
          s.job.perf = U.clamp(s.job.perf + 12, 0, 100); E.fame(1);
          return done(good(p.first + '\'s name opened every door in the building. My job performance jumped! 📈'));
        }
        var bonus = E.$(U.rand(40, 200) * 1000);
        E.addMoney(bonus); E.fame(2);
        return done(good(p.first + ' got me an exclusive VIP appearance and brand intro worth ' + E.fmt(bonus) + '. 🌟'));
      }
    });
    var circleKey = 'celebcircle' + p.id;
    items.push({
      icon: '🥂',
      label: 'Meet their famous inner circle',
      sub: used(circleKey) ? 'Done this year' : 'Get introduced to another real celebrity',
      disabled: !!used(circleKey),
      onClick: function () {
        use(circleKey);
        var pool = realPool(null).filter(function (c) {
          return celebKey(c) !== celebKey(p) && !(S().people || []).some(function (q) { return celebKey(q) === celebKey(c); });
        });
        var same = pool.filter(function (c) { return c.celeb && c.celeb.kind === p.celeb.kind; });
        var star = U.pick(same.length ? same : pool);
        if (!star) return done('Everyone in ' + p.first + '\'s circle was out of town this year.');
        star.id = U.uid(); star.role = 'friend'; star.rel = U.rand(45, 68); star.viaPid = p.id; star.viaRel = 'celebrity friend';
        S().people.push(star);
        E.fame(1); E.rel(p, 3);
        E.log('🥂 Through ' + p.first + ', I became friends with ' + star.first + ' ' + star.last + ' (' + star.job + ').', 'good');
        done(good(p.first + ' introduced me to ' + star.first + ' ' + star.last + ' (' + star.job + ')! They\'re now in my Relationships. 🌟'));
      }
    });
    var dblKey = 'celebdbl' + p.id;
    items.push({
      icon: '🍽️',
      label: 'Double date with another star couple',
      sub: used(dblKey) ? 'Done this year' : 'Dinner at an A-list hotspot',
      disabled: !!used(dblKey),
      onClick: function () {
        use(dblKey);
        var pool = realPool(null).filter(function (c) { return celebKey(c) !== celebKey(p); });
        var other = pool.length ? U.pick(pool) : null;
        var who2 = other ? (other.first + ' ' + other.last) : 'another famous couple';
        E.rel(p, U.rand(5, 10)); E.stat('happy', 6); E.fame(2);
        if (TL.world && TL.world.pushWorldFeed) {
          TL.world.pushWorldFeed({
            icon: '🍽️', who: 'TabloidWire', handle: '@tabloidwire',
            text: '#' + couple + ' was spotted on a legendary double date with ' + who2 + ' in Beverly Hills last night! 🥂',
            kind: 'player'
          });
        }
        done(good('We had an unforgettable double date with ' + who2 + '. Everyone was talking about the table by morning! 🍽️✨'));
      }
    });
    return items;
  }

  function yearly() {
    if (!available()) return;
    var s = S(), p = famous();
    if (p) {
      var fame = U.clamp(Math.round(p.celeb.fame || 20), 20, 100);
      var lowFame = s.fame < 50;
      var couple = ensureCouple(p);
      E.fame(Math.round(fame / 30));
      if (s.year >= 2008) s.followers = (s.followers || 0) + fame * U.rand(50, 200);
      p.celeb.fame = U.clamp(fame + U.rand(-4, 3), 20, 100);
      if (s.money < (p.money || 0) / 40 && lowFame) {
        E.rel(p, -3);
        if (U.chance(0.3)) E.log('💸 I can\'t keep up with ' + p.first + '\'s celebrity lifestyle.', 'bad');
      }
      // At most 1 celebrity partner pop-up (~28% chance); otherwise ambient buzz in feed/log!
      if (!s.prison && U.chance(0.28)) {
        var r = U.rand(1, 100);
        if (r <= 45) queueCeleb(U.pick(['celeb_paps', 'celeb_carpet', 'celeb_rumor']), { pid: p.id });
        else if (r <= 80) queueCeleb('celeb_collab', { pid: p.id });
        else queueCeleb('celeb_scandal', { pid: p.id });
      } else if (U.chance(0.45) && TL.world && TL.world.pushWorldFeed) {
        TL.world.pushWorldFeed({
          icon: '💞', who: 'PopCultureDaily', handle: '@popculturedaily',
          text: U.pick([
            '#' + couple + ' was voted Fan Favorite Power Couple of ' + s.year + '! 💕',
            'Paparazzi caught ' + me().first + ' and ' + p.first + ' ' + p.last + ' laughing over coffee in Malibu ☕📸',
            'Fans are obsessed with ' + p.first + ' and ' + me().first + '\'s latest red-carpet look ✨'
          ]),
          kind: 'player'
        });
      }
    }
    // Famous and single: a star may make the first move.
    else if (!E.partner() && me().age >= 18 && s.fame >= 50 && U.chance(0.08)) queueCeleb('celeb_dm', {});
    var exes = s.people.filter(function (q) {
      if (!q.celeb || q.role !== 'ex') return false;
      if (q.celeb.exSince == null) q.celeb.exSince = s.year;
      return s.year - q.celeb.exSince <= 10;
    });
    if (exes.length && U.chance(0.08)) {
      var ex = U.pick(exes);
      queueCeleb('celeb_ex', { pid: ex.id });
    }
    // Real stars cross my path: throttled so being famous doesn't spam pop-ups.
    var a = me().age, ch = a < 10 ? 0 : s.fame >= 50 || myIndustry() ? 0.12 : s.fame >= 20 ? 0.08 : 0.03;
    if (!s.prison && U.chance(ch)) queueCeleb('celeb_meet', {});
  }

  var defs = TL.events.defs;
  function def(id, o) { o.id = id; o.scripted = true; o.w = 10; TL.events.defs[id] = o; }
  function who(d) { var p = d && d.pid ? E.person(d.pid) : null; return p && p.alive && p.celeb ? p : null; }
  def('celeb_paps', { build: function (d) {
    var p = who(d); if (!p) return null;
    return { icon: '📸', title: 'Paparazzi', text: 'Photographers swarmed ' + p.first + ' and me outside ' + U.pick(['a sushi restaurant', 'the airport', 'a club', 'the gym', 'a farmers market']) + '.', choices: [
      { label: 'Smile and wave', run: function () { E.fame(2); E.rel(p, 3); return good('We gave them the shot. Our photo was everywhere by morning. 📸'); } },
      { label: 'Shove a camera away', run: function () { if (TL.spotlight) TL.spotlight.image(-5); E.fame(4); E.karma(-3); E.addMoney(-E.$(15000)); return bad('The video went viral. I paid ' + E.fmt(E.$(15000)) + ' to settle with the photographer.'); } },
      { label: 'Duck out the back', run: function () { E.rel(p, 6); return p.first + ' loved that I protect our privacy. 🤫'; } }
    ] };
  } });
  def('celeb_carpet', { build: function (d) {
    var p = who(d); if (!p) return null;
    var k = p.celeb.kind, ev = {
      movie: 'the premiere of their new movie', tv: 'the Emmys', director: 'the Cannes Film Festival',
      pop: 'the Grammys', rap: 'the Grammys', rb: 'the Grammys', rock: 'the Rock Hall induction',
      country: 'the CMA Awards', kpop: 'a Seoul world tour premiere',
      nba: 'the All-Star Game', nfl: 'the Super Bowl', soccer: 'the championship final',
      tennis: 'the Wimbledon final', f1: 'the Monaco Grand Prix', boxer: 'a Vegas title fight',
      mma: 'a championship fight night', sport: 'the ESPYs',
      model: 'the Met Gala', designer: 'Paris Fashion Week', chef: 'a Michelin gala',
      comedian: 'a Netflix comedy special premiere', reality: 'the reunion taping',
      influencer: 'a brand launch in Paris', tech: 'a keynote product launch'
    }[k] || 'a gala';
    var outfit = E.$(U.rand(3, 15) * 1000);
    return { icon: '✨', title: 'Red carpet', text: p.first + ' wants me there for ' + ev + '.', choices: [
      { label: 'Go all out (' + E.fmt(outfit) + ' outfit)', run: function () { E.addMoney(-outfit); E.fame(3 + (TL.stardom && TL.stardom.publicistFame() ? 1 : 0)); E.stat('happy', 8); E.rel(p, 8); return good('We stole the red carpet. Best-dressed lists, everywhere. ✨'); } },
      { label: 'Go, keep it low-key', run: function () { E.fame(1 + (TL.stardom && TL.stardom.publicistFame() ? 1 : 0)); E.stat('happy', 4); E.rel(p, 4); return 'We had a great night, mostly away from the cameras.'; } },
      { label: 'Skip it', run: function () { E.rel(p, -8); return bad(p.first + ' went alone. The tabloids noticed I wasn\'t there.'); } }
    ] };
  } });
  def('celeb_rumor', { build: function (d) {
    var p = who(d); if (!p) return null;
    var truth = U.chance((p.traits || []).indexOf('Loyal') >= 0 ? 0.08 : 0.28);
    return { icon: '🗞️', title: 'Tabloid rumor', text: 'A tabloid says ' + p.first + ' was spotted getting close with ' + U.pick(['a co-star', 'a backup dancer', 'a teammate\'s ex', 'a model', 'their personal trainer']) + '.', choices: [
      { label: 'Trust ' + p.first, run: function () {
        if (truth && U.chance(0.5)) { E.stat('happy', -15); E.rel(p, -40); return bad('It was true. I found out the hard way, months later. 💔'); }
        E.rel(p, 8); return good('It was nothing. ' + p.first + ' appreciated that I didn\'t believe the gossip.');
      } },
      { label: 'Confront them', run: function () {
        if (truth) { E.stat('happy', -12); p.role = 'ex'; S().counts.exes++; markEx(p); E.fame(3); return bad(p.first + ' admitted it. We broke up, and it was a headline for a week. 💔'); }
        E.rel(p, -10); return bad(p.first + ' was hurt I believed a tabloid over them.');
      } },
      { label: 'Post a cryptic quote', run: function () { E.fame(2); E.rel(p, -4); return 'My cryptic post got a million likes and made everything weirder. 🙃'; } }
    ] };
  } });
  def('celeb_dm', { build: function () {
    if (E.partner()) return null;
    var c = make(); if (!c) return null;
    return { icon: c.celeb.icon, title: 'A famous DM', text: c.first + ' ' + c.last + ' (' + c.job.toLowerCase() + ', fame ' + c.celeb.fame + ') slid into my DMs.', choices: [
      { label: 'Ask them out', run: function () { c.id = U.uid(); c.rel = U.rand(60, 78); c.role = 'partner'; c.since = me().age; S().people.push(c); S().counts.dates++; var couple = ensureCouple(c); E.stat('happy', 12); E.fame(4); E.log(c.celeb.icon + ' ' + couple + ' is the internet\'s new power couple: ' + c.first + ' and I are dating!', 'good'); if (TL.social && TL.social.celebrityBuzz) TL.social.celebrityBuzz(c, 'dating'); return good('First date: a private dinner on a rooftop. ' + c.first + ' and I are dating, and #' + couple + ' is blowing up online! ' + c.celeb.icon + '💕'); } },
      { label: 'Leave them on read', run: function () { E.fame(1); return 'I left ' + c.first + ' on read. Power move. 😎'; } }
    ] };
  } });

  def('celeb_collab', { build: function (d) {
    var s = S(), p = who(d);
    if (!s || s.prison || !p || ['partner', 'fiance', 'spouse'].indexOf(p.role) < 0) return null;
    var kd = kind(p.celeb.kind), industry = myIndustry();
    var activeCareer = TL.stardom && TL.stardom.active() && TL.stardom.kind ? TL.stardom.kind() : null;
    if (kd && kd.ind === 'music' && industry === 'music' && (activeCareer === 'music' || activeCareer === 'both')) {
      return { icon: '🎵', title: 'Duet single', text: p.first + ' wants to record a duet with me. The label thinks it could be a hit.', choices: [
        { label: 'Record it together', run: function () { var fans = Math.round(p.celeb.fame * U.rand(2000, 6000)), pay = U.rand(50, 300) * 1000; TL.music.addFans(fans); TL.music.pay(pay); E.rel(p, 5); return good('Our duet blew up. I gained ' + TL.music.formatCount(fans) + ' fans, and the single paid ' + E.fmt(E.$(pay)) + '. 🎤'); } },
        { label: 'Keep the song private', run: function () { E.rel(p, -3); return bad('We decided not to release it. The studio was disappointed.'); } }
      ] };
    }
    if (kd && kd.ind === 'acting' && industry === 'acting' && (activeCareer === 'acting' || activeCareer === 'both')) {
      return { icon: '🎬', title: 'Film together', text: p.first + ' has a role for me in an upcoming film.', choices: [
        { label: 'Take the role', run: function () {
          var fee = U.rand(100, 800) * 1000;
          if (TL.acting && TL.acting.payTo && TL.acting.st) {
            TL.acting.payTo(fee);
            var acting = TL.acting.st();
            acting.rep = U.clamp((acting.rep || 0) + 3, 0, 100);
          } else { E.addMoney(E.$(fee)); E.fame(2); }
          E.rel(p, 5);
          return good('We filmed together, and critics loved seeing us on screen. I earned ' + E.fmt(E.$(fee)) + '. 🎬');
        } },
        { label: 'Pass on the part', run: function () { E.rel(p, -3); return bad('I turned down the role. The studio moved on without me.'); } }
      ] };
    }
    return { icon: '🥂', title: 'Plus-one at an industry party', text: p.first + ' invited me to a party full of people in their world.', choices: [
      { label: 'Work the room', run: function () {
        if (S().job && typeof S().job.perf === 'number') S().job.perf = U.clamp(S().job.perf + 5, 0, 100);
        else E.fame(2);
        E.rel(p, 3);
        return good(S().job ? 'I made useful connections at the party.' : 'I met everyone, and people started recognizing me too.');
      } },
      { label: 'Stay home together', run: function () { E.rel(p, 2); return good('We skipped the cameras and had the evening to ourselves.'); } }
    ] };
  } });
  def('celeb_scandal', { build: function (d) {
    var p = who(d);
    if (!p || ['partner', 'fiance', 'spouse'].indexOf(p.role) < 0) return null;
    return { icon: '🗞️', title: 'Celebrity scandal', text: 'A story about ' + p.first + ' is everywhere, and reporters want to know where I stand.', choices: [
      { label: 'Stand by them', run: function () { var shield = TL.stardom && TL.stardom.publicistFame && TL.stardom.publicistFame() ? 1 : 0; if (TL.spotlight) TL.spotlight.image(-2); E.rel(p, 10); E.fame(-2 + shield); E.stat('happy', -4); return good('I stood by ' + p.first + '. We will get through this together.'); } },
      { label: 'Distance myself publicly', run: function () { if (TL.spotlight) TL.spotlight.image(-3); E.rel(p, -20); E.karma(-1); E.fame(1); return bad('I publicly distanced myself from ' + p.first + '. The headline made things worse between us.'); } },
      { label: 'Say nothing', run: function () { E.rel(p, -5); return 'I kept quiet and waited for the story to pass.'; } }
    ] };
  } });
  def('celeb_ex', { build: function (d) {
    var p = who(d);
    if (!p || p.role !== 'ex') return null;
    if (p.celeb.exSince == null) p.celeb.exSince = S().year;
    if (S().year - p.celeb.exSince > 10) return null;
    var kd = kind(p.celeb.kind), story = kd && kd.ind === 'music' ? 'a breakup song' : 'a tell-all interview';
    return { icon: '🎤', title: 'An ex goes public', text: p.first + ' has made ' + story + ' about me. Everyone wants a response.', choices: [
      { label: 'Take a tell-all book deal', run: function () { var pay = E.$(U.rand(1, 5) * 1e5); E.addMoney(pay); E.fame(3); E.karma(-2); return good('I told my side in a bestselling book and earned ' + E.fmt(pay) + '.'); } },
      { label: 'Stay classy', run: function () { E.karma(3); E.stat('happy', -2); return good('I wished ' + p.first + ' well and refused to add to the spectacle.'); } },
      { label: 'Clap back online', run: function () { E.fame(2); E.stat('happy', -3); return bad('My response went viral, but it reopened every old wound.'); } }
    ] };
  } });

  return {
    CATEGORIES: CATEGORIES, KINDS: KINDS,
    realMusician: realMusician, starsMenu: starsMenu, realStar: realStar,
    available: available, unlocked: unlocked, lockReason: lockReason,
    menu: menu, yearly: yearly, make: make, odds: odds, ensureCouple: ensureCouple,
    realPool: realPool, partnerItems: partnerItems, careerPerkLabel: careerPerkLabel
  };
})();
