/* TheLife — social.js
 * Complete Social Media Ecosystem.
 * Era-accurate platforms (MySpace, Facebook, YouTube, Twitter/X, Instagram,
 * Snapchat, TikTok), live Inbox & Notifications (celebrity DMs, stan accounts,
 * brand offers, collabs, podcasts, haters, scams), interactive World & Life Feed
 * (Like, Comment, Quote-Repost, Clap Back, Gemini Nano custom replies),
 * Celebrity Couple Buzz (viral follower explosions, Soft Launch, Hard Launch,
 * Couple Q&A Livestream, Stan Rumor Control, Power Couple Deals), Create Post
 * Studio (real-life moments, career promos, custom posts, viral shorts, live
 * streams), Trending Hashtags & Online Beefs/Feuds, Creator Merch / Product Line,
 * Brand Deals & Ambassadors, and Analytics.
 * State: S().social { platform, acc{id:{f,yr,posts,ver,joined}}, handle, niche,
 *   sentiment, buzz, inbox[], feed[], hist[], deals, amb, merch, feuds[], fake, ... }.
 * S().followers stays the total across platforms.
 */
TL.social = (function () {
  var U = TL.util, E = TL.engine;
  function S() { return TL.S; }
  function me() { return S().me; }
  function ui() { return TL.ui; }
  function good(t) { return { text: t, cls: 'good' }; }
  function bad(t) { return { text: t, cls: 'bad' }; }
  function done(r) { return TL.actions.done(r); }
  function nope(t) { return TL.actions.nope(t); }
  function def(id, o) { o.id = id; o.scripted = true; TL.events.defs[id] = o; }
  function count(key) { var y = S().yearActs || (S().yearActs = {}); return y[key] || 0; }
  function bump(key) { var y = S().yearActs || (S().yearActs = {}); y[key] = (y[key] || 0) + 1; }
  function big(n) {
    n = Math.round(n || 0);
    return n >= 1e9 ? (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B'
      : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
      : n >= 1e4 ? Math.round(n / 1e3) + 'K'
      : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'
      : String(n);
  }

  // ------------------------------------------------------------ platforms & tiers
  // [id, name, icon, from, until, what it rewards]
  var PLATS = [
    ['myspace', 'MySpace', '🎸', 2003, 2010, 'music and top-8 drama'],
    ['fb', 'Facebook', '👍', 2004, 9999, 'family, friends and long life updates'],
    ['yt', 'YouTube', '▶️', 2005, 9999, 'vlogs, storytimes and long-form video'],
    ['tw', 'Twitter', '🐦', 2006, 9999, 'hot takes, breaking news and online beef'],
    ['ig', 'Instagram', '📸', 2010, 9999, 'aesthetics, soft launches, reels and clout'],
    ['snap', 'Snapchat', '👻', 2011, 9999, 'friends, streaks and raw stories'],
    ['tt', 'TikTok', '🎵', 2017, 9999, 'viral trends, edits, storytimes and the FYP']
  ];
  function plat(id) { return PLATS.filter(function (p) { return p[0] === id; })[0]; }
  function pname(id, y) { y = y || S().year; var p = plat(id); if (!p) return 'Social'; return id === 'tw' && y >= 2023 ? 'X' : p[1]; }
  function picon(id, y) { y = y || S().year; var p = plat(id); if (!p) return '📱'; return id === 'tw' && y >= 2023 ? '𝕏' : p[2]; }
  function live(id, y) { var p = plat(id); if (!p) return false; y = y || S().year; return y >= p[3] && y <= p[4]; }

  var NICHES = [
    ['Lifestyle', '✨'], ['Comedy', '😂'], ['Fitness', '💪'], ['Fashion', '👗'],
    ['Food', '🍜'], ['Travel', '✈️'], ['Gaming', '🎮'], ['Music', '🎶'],
    ['Sports', '🏅'], ['Beauty', '💄'], ['Pop Culture', '🍿'], ['Tech', '💻']
  ];
  var TIERS = [
    [0, 'Regular User'],
    [1000, 'Rising Account'],
    [10000, 'Micro Creator'],
    [100000, 'Verified Creator'],
    [500000, 'Viral Star'],
    [2e6, 'Main Character'],
    [1e7, 'Internet Icon'],
    [5e7, 'Global Megastar']
  ];
  function tier(f) { var t = TIERS[0][1]; TIERS.forEach(function (q) { if (f >= q[0]) t = q[1]; }); return t; }

  var TRENDS = {
    2007: 'Chocolate Rain covers', 2008: 'Rickrolling', 2009: 'the Single Ladies dance',
    2010: 'Double Rainbow reactions', 2011: 'planking', 2012: 'the Gangnam Style dance',
    2013: 'the Harlem Shake', 2014: 'the Ice Bucket Challenge', 2015: 'the dress (blue or gold?)',
    2016: 'the Mannequin Challenge', 2017: 'fidget spinner tricks', 2018: 'the In My Feelings challenge',
    2019: 'the bottle cap challenge', 2020: 'whipped coffee and sourdough', 2021: 'Squid Game challenges',
    2022: 'the Wednesday dance', 2023: '"How often do you think about the Roman Empire?"',
    2024: 'brat summer and "very demure"', 2025: 'the "6-7" meme'
  };
  var FAKE_TRENDS = [
    'a dance to a sped-up throwback', 'the AI twin challenge', 'a 5-second recipe hack',
    'POV skits about first jobs', 'day-in-my-life silent vlogs', 'a chaotic storytime trend',
    'the 24-hour photo-dump challenge', 'ranking celebrity red-carpet looks'
  ];
  function trend() {
    var s = S(), c = st();
    if (!c.trend || c.trend.y !== s.year) c.trend = { y: s.year, t: TRENDS[s.year] || (s.year > 2025 ? U.pick(FAKE_TRENDS) : null) };
    return c.trend.t;
  }

  // ------------------------------------------------------------ state
  function st() {
    var s = S(), c = s.social || (s.social = { platform: false });
    if (!c.acc) {
      c.acc = {}; c.feed = []; c.hist = [];
      if (c.platform) { var p = best(); if (p) c.acc[p] = { f: s.followers || 0, yr: 0, posts: 0, joined: s.year }; }
    }
    if (typeof c.sentiment !== 'number') c.sentiment = 62;
    if (!c.inbox) c.inbox = [];
    if (!c.feuds) c.feuds = [];
    if (!c.feed) c.feed = [];
    if (!c.hist) c.hist = [];
    return c;
  }
  function best() { var y = S().year; var l = ['tt', 'ig', 'tw', 'yt', 'fb', 'myspace'].filter(function (id) { return live(id, y); }); return l[0] || null; }
  function accounts() { var c = st(); return Object.keys(c.acc).filter(function (id) { return c.acc[id]; }); }
  function main() { var c = st(); return accounts().sort(function (a, b) { return c.acc[b].f - c.acc[a].f; })[0]; }
  function liveMain(prefer) {
    var c = st();
    if (prefer && c.acc[prefer] && live(prefer)) return prefer;
    return accounts().filter(function (id) { return live(id); }).sort(function (a, b) { return c.acc[b].f - c.acc[a].f; })[0] || null;
  }
  function total() { var c = st(); return accounts().reduce(function (t, id) { return t + (c.acc[id].f || 0); }, 0); }

  function sync() {
    var s = S(), c = st(), ids = accounts();
    if (!ids.length && c.platform && best()) { c.acc[best()] = { f: s.followers || 0, yr: 0, posts: 0, joined: s.year }; ids = accounts(); c.lastSynced = s.followers || 0; }
    if (!ids.length) return;
    c.platform = true;
    var base = typeof c.lastSynced === 'number' ? c.lastSynced : (s.followers || 0);
    var externalDiff = (s.followers || 0) - base;
    var m = main();
    if (externalDiff && m) c.acc[m].f = Math.max(0, c.acc[m].f + externalDiff);
    s.followers = total();
    c.lastSynced = s.followers;
    ids.forEach(function (id) {
      var a = c.acc[id];
      if (!a.ver && (a.f >= 100000 || (s.fame || 0) >= 60) && (id !== 'tw' || S().year < 2023)) { a.ver = S().year; }
    });
    if (s.followers >= 1e6) E.achieve('influencer');
  }

  function handle() {
    var m = me(), c = st();
    return c.handle || (c.handle = '@' + (m.first + m.last).toLowerCase().replace(/[^a-z0-9]/g, '') + (U.chance(0.4) ? U.rand(1, 99) : ''));
  }

  function shiftSentiment(delta) {
    var c = st();
    c.sentiment = U.clamp((typeof c.sentiment === 'number' ? c.sentiment : 62) + delta, 0, 100);
    return c.sentiment;
  }
  function sentiment() {
    var v = st().sentiment;
    if (v >= 82) return { v: v, label: 'Beloved', icon: '💖' };
    if (v >= 65) return { v: v, label: 'Buzzing', icon: '🔥' };
    if (v >= 48) return { v: v, label: 'Liked', icon: '👍' };
    if (v >= 32) return { v: v, label: 'Divisive', icon: '⚡' };
    if (v >= 16) return { v: v, label: 'Under Fire', icon: '🚨' };
    return { v: v, label: 'Canceled', icon: '💀' };
  }

  function buzzMult() {
    var s = S(), c = st();
    var m = 1;
    if (c.buzz && c.buzz.y === s.year) m *= (c.buzz.mult || 1.5);
    var pt = E.partner && E.partner();
    if (pt && pt.celeb) m *= (1.25 + (pt.celeb.fame || 40) / 140);
    return Math.min(4.0, m);
  }
  function setBuzz(tag, reason, mult) {
    var c = st();
    c.buzz = { y: S().year, tag: tag, reason: reason, mult: Math.max(mult || 1.6, (c.buzz && c.buzz.y === S().year ? c.buzz.mult : 1)) };
  }

  function engagement() {
    var c = st(), f = Math.max(1, total());
    var sentBoost = 0.8 + (c.sentiment / 200);
    return U.clamp(0.09 / Math.pow(f, 0.12) * 4 * sentBoost * (1 - Math.min(0.8, (c.fake || 0) / f)) * (c.drama && S().year - c.drama < 2 ? 0.75 : 1), 0.005, 0.28);
  }

  function algoStatus() {
    var s = S(), c = st(), f = Math.max(1, total());
    if ((c.fake && c.fake > f * 0.22) || c.shadowban === s.year) return { key: 'shadow', icon: '👻', label: 'Shadowbanned', mult: 0.55 };
    if ((c.buzz && c.buzz.y === s.year) || c.viralY === s.year) return { key: 'viral', icon: '🔥', label: 'Viral Era', mult: 1.35 };
    if (c.sentiment >= 72) return { key: 'favored', icon: '📈', label: 'Algorithm Favored', mult: 1.15 };
    return { key: 'normal', icon: '⚖️', label: 'Normal Reach', mult: 1.0 };
  }

  function buildPostReplies(p) {
    var s = S(), c = st(), out = [];
    var pt = E.partner && E.partner();
    if (pt) {
      var pHdl = '@' + (pt.first + pt.last).toLowerCase().replace(/[^a-z0-9]/g, '');
      out.push({
        id: U.uid(), who: pt.first + ' ' + pt.last + (pt.celeb ? ' ✔️' : ''), handle: pHdl, kind: 'partner',
        text: p.bad ? 'ignore the haters babe, I got your back ❤️' : U.pick(['mine ❤️🔥', 'obsessed with you 😍', 'best view ever ✨', 'literally my favorite human ❤️']),
        likes: Math.max(12, Math.round((p.l || 20) * (pt.celeb ? 0.28 : 0.06)))
      });
    }
    var close = s.people.filter(function (x) { return x.alive && x.id !== (pt && pt.id) && x.rel >= 45 && /mother|father|best friend|friend|sibling/.test(x.role); })[0];
    if (close) {
      out.push({
        id: U.uid(), who: close.first + ' ' + close.last, handle: '@' + close.first.toLowerCase() + U.rand(10, 99), kind: 'friend',
        text: p.bad ? 'call me rn lol are you okay??' : (close.role === 'mother' ? 'So proud of you sweetheart!! ❤️❤️❤️' : U.pick(['THAT\'S MY BESTIE!! 🔥', 'don\'t forget us when you\'re famous 😭', 'ate and left no crumbs ✨'])),
        likes: Math.max(4, Math.round((p.l || 20) * 0.04))
      });
    }
    var fanTag = c.fanbase ? c.fanbase.name : 'fan';
    out.push({
      id: U.uid(), who: U.pick(['Maya', 'Jordan', 'Chloe', 'Kai', 'Sienna', 'Devon']), handle: '@' + fanTag.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) + U.rand(10, 99), kind: 'fan',
      text: p.c || (p.bad ? 'oof this is rough 😬' : 'literally made my whole day 😍'),
      likes: Math.max(3, Math.round((p.l || 20) * 0.08))
    });
    out.push({
      id: U.uid(), who: 'Burner' + U.rand(100, 999), handle: '@anon' + U.rand(1000, 9999), kind: 'hater',
      text: p.bad ? U.pick(['delete your account 💀', 'ratio + you fell off', 'the screenshots are forever 😂']) : U.pick(['mid tbh', 'who asked?? 💀', 'overrated af', 'industry plant energy']),
      likes: Math.max(1, Math.round((p.l || 10) * (p.bad ? 0.18 : 0.01)))
    });
    return out;
  }

  function addFeedPost(p) {
    var c = st();
    p.id = p.id || U.uid();
    p.rep = p.rep || Math.max(0, Math.round((p.l || 0) * U.randf(0.05, 0.22)));
    p.cmts = p.cmts || Math.max(1, Math.round((p.l || 0) * U.randf(0.015, 0.06)));
    if (p.v) c.viralY = S().year;
    if (!p.replies) p.replies = buildPostReplies(p);
    c.feed.push(p);
    if (c.feed.length > 40) c.feed.shift();
    nanoHydratePostComments(p);
  }

  // ------------------------------------------------------------ GEMINI NANO SOCIAL ENGINE
  var nanoBusy = { feed: false, draft: false };
  var NANO_SOCIAL_PREAMBLE = 'You run the live social media feed for a fun life simulation game. Follow the exact pipe-separated format requested. No markdown, no numbering, no extra commentary.';

  function nanoOn() { return !!(TL.nano && TL.nano.on && TL.nano.on()); }

  function nanoSocialContext() {
    var s = S(), c = st(), pt = celebPartner();
    var recentLog = '';
    if (s.log && s.log.length) {
      var last = s.log[s.log.length - 1];
      if (last && last.entries && last.entries.length) {
        recentLog = last.entries.slice(-2).map(function (x) { return x.t; }).join(' ');
      }
    }
    return (TL.nano && TL.nano.context ? TL.nano.context() + ' ' : '') +
      'Handle: ' + handle() + ', Followers: ' + big(total()) + ', Sentiment: ' + sentiment().label +
      (c.niche ? ', Niche: ' + c.niche : '') +
      (c.fanbase ? ', Fanbase: ' + c.fanbase.name : '') +
      (pt ? ', Dating celebrity: ' + pt.first + ' ' + pt.last + ' (' + pt.job + ', #' + coupleTag(pt) + ')' : '') +
      (recentLog ? '. Recent life: ' + recentLog.slice(0, 140) : '') + '.';
  }

  function parsePipeLines(text, maxLines) {
    var out = [];
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var clean = line.replace(/^[-*•\d.)\s]+/, '').trim();
      var parts = clean.split('|').map(function (x) { return x.trim(); });
      if (parts.length >= 3 && parts[0] && parts[2]) {
        var hdl = parts[1].charAt(0) === '@' ? parts[1] : '@' + parts[1].replace(/[^a-zA-Z0-9_.]/g, '');
        out.push({ who: parts[0].slice(0, 32), handle: hdl.slice(0, 26), text: parts.slice(2).join(' ').slice(0, 180) });
      }
    });
    return out.slice(0, maxLines || 3);
  }

  function nanoHydratePostComments(post) {
    if (!nanoOn() || !post || post._nanoDone) return;
    post._nanoDone = true;
    var s0 = S(), y0 = s0.year, pt = E.partner && E.partner();
    var prompt = nanoSocialContext() + '\n' +
      'The player just posted on ' + pname(post.p, post.y) + ': "' + post.t + '"\n' +
      'Write 3 short realistic social media comments reacting to this exact post. ' +
      (pt ? 'Line 1 must be from their partner ' + pt.first + ' ' + pt.last + '. ' : 'Line 1 from a hyped fan. ') +
      'Line 2 from a funny follower. Line 3 from a snarky commenter or hater.\n' +
      'Format each line strictly as: Name|@handle|Comment';
    TL.nano.ask(prompt, 170, function (res) {
      if (!res || S() !== s0 || s0.year !== y0 || s0.dead) return;
      var parsed = parsePipeLines(res, 3);
      if (!parsed.length) return;
      post.replies = parsed.map(function (r, idx) {
        return {
          id: U.uid(),
          who: r.who + (idx === 0 && pt && pt.celeb ? ' ✔️' : ''),
          handle: r.handle,
          kind: idx === 0 && pt ? 'partner' : idx === 2 ? 'hater' : 'fan',
          text: r.text,
          likes: Math.max(5, Math.round((post.l || 40) * (idx === 0 ? 0.22 : idx === 1 ? 0.08 : 0.02)))
        };
      });
      post.c = parsed[0].text;
      post.ai = true;
      E.save();
      if (ui().refreshSheet) ui().refreshSheet();
    }, 65, { preamble: NANO_SOCIAL_PREAMBLE, temperature: 0.85 });
  }

  function nanoGenerateFeed(force) {
    if (!nanoOn() || nanoBusy.feed) return;
    var s0 = S(), y0 = s0.year, c = st();
    if (!force && c.nanoFeedY === y0) return;
    nanoBusy.feed = true;
    c.nanoFeedY = y0;
    if (force && ui().toast) ui().toast('✨ Gemini Nano is updating your feed…');
    if (ui().refreshSheet) ui().refreshSheet();
    var pt = celebPartner();
    var prompt = nanoSocialContext() + '\n' +
      'Write 3 lively, original social media timeline posts reacting to the player\'s life right now' +
      (pt ? ' (especially the buzz around #' + coupleTag(pt) + ' dating ' + pt.first + ' ' + pt.last + ')' : '') + '.\n' +
      'Line 1: PopCrave or DeuxMoi news post. Line 2: A stan or fan account. Line 3: A friend, rival, or celebrity.\n' +
      'Format each line strictly as: AccountName|@handle|Post text with hashtags';
    TL.nano.ask(prompt, 210, function (res) {
      nanoBusy.feed = false;
      if (S() !== s0 || s0.year !== y0 || s0.dead) return;
      var parsed = parsePipeLines(res, 3);
      parsed.reverse().forEach(function (item, idx) {
        pushWorld({
          icon: idx === 2 ? '🚨' : idx === 1 ? '🗣️' : '✨',
          who: item.who,
          handle: item.handle,
          text: item.text,
          kind: 'player',
          ai: true
        });
      });
      if (parsed.length) {
        E.save();
        if (force && ui().toast) ui().toast('✨ Gemini Nano refreshed your feed!', 'good');
      }
      if (ui().refreshSheet) ui().refreshSheet();
    }, 85, { preamble: NANO_SOCIAL_PREAMBLE, temperature: 0.9 });
  }

  function nanoCelebBuzz(p, kind) {
    if (!nanoOn() || !p || !p.celeb) return;
    var s0 = S(), y0 = s0.year;
    var couple = coupleTag(p), pFull = p.first + ' ' + p.last;
    var pHandle = '@' + pFull.toLowerCase().replace(/[^a-z0-9]/g, '');
    var eventWord = kind === 'married' ? 'just got MARRIED to' : kind === 'engaged' ? 'just got ENGAGED to' : kind === 'breakup' ? 'just BROKE UP with' : 'just started DATING';
    var prompt = nanoSocialContext() + '\n' +
      'BREAKING NEWS: The player ' + eventWord + ' celebrity ' + pFull + ' (' + p.job + (p.celeb.bio ? ', ' + p.celeb.bio : '') + ', couple name #' + couple + ').\n' +
      'Write 3 lines:\n' +
      'Line 1: A viral PopCrave breaking tweet about #' + couple + '.\n' +
      'Line 2: A wild fan/stan reaction.\n' +
      'Line 3: A private DM from ' + pFull + ' to the player reacting to the internet blowing up.\n' +
      'Format each line strictly as: Name|@handle|Message';
    TL.nano.ask(prompt, 220, function (res) {
      if (!res || S() !== s0 || s0.year !== y0 || s0.dead) return;
      var parsed = parsePipeLines(res, 3);
      if (parsed[0]) pushWorld({ icon: '✨', who: parsed[0].who, handle: parsed[0].handle, text: parsed[0].text, kind: 'player', ai: true });
      if (parsed[1]) pushWorld({ icon: '🗣️', who: parsed[1].who, handle: parsed[1].handle, text: parsed[1].text, kind: 'player', ai: true });
      if (parsed[2]) {
        pushInbox({ icon: p.celeb.icon || '💞', from: pFull, handle: pHandle, kind: 'celeb_partner', text: parsed[2].text, data: { pid: p.id } });
      }
      E.save();
      if (ui().refreshSheet) ui().refreshSheet();
    }, 90, { preamble: NANO_SOCIAL_PREAMBLE, temperature: 0.9 });
  }

  function nanoDraftCaption(inpEl) {
    if (!nanoOn() || nanoBusy.draft) return;
    nanoBusy.draft = true;
    if (ui().toast) ui().toast('✨ Gemini Nano is writing a post…');
    var s0 = S(), y0 = s0.year;
    var prompt = nanoSocialContext() + '\n' +
      'Write ONE short, punchy, realistic social media post caption (under 22 words, with 1-2 hashtags) that the player would post right now. Output ONLY the caption text.';
    TL.nano.ask(prompt, 80, function (res) {
      nanoBusy.draft = false;
      if (!res || S() !== s0 || s0.year !== y0 || s0.dead) return;
      if (inpEl) { inpEl.value = res.slice(0, 180); inpEl.focus(); }
      if (ui().toast) ui().toast('✨ Draft ready — tap Post!', 'good');
    }, 28, { preamble: NANO_SOCIAL_PREAMBLE, temperature: 0.9 });
  }

  function pushInbox(item) {
    var c = st();
    var entry = {
      id: U.uid(),
      y: S().year,
      read: false,
      icon: item.icon || '📩',
      from: item.from || 'Someone',
      handle: item.handle || '@user',
      kind: item.kind || 'fan',
      text: item.text || '',
      data: item.data || {}
    };
    c.inbox.unshift(entry);
    if (c.inbox.length > 25) c.inbox.length = 25;
    return entry;
  }
  function unreadCount() {
    var c = st();
    return c.inbox.filter(function (m) { return !m.read; }).length;
  }

  function pushWorld(entry) {
    if (TL.world && TL.world.pushWorldFeed) TL.world.pushWorldFeed(entry);
  }

  function celebPartner() {
    var pt = E.partner && E.partner();
    return pt && pt.celeb ? pt : null;
  }
  function coupleTag(p) {
    if (!p || !p.celeb) return '';
    return TL.celebs && TL.celebs.ensureCouple ? TL.celebs.ensureCouple(p) : (p.celeb.couple || (me().first.slice(0, 3) + p.first.slice(0, 4)));
  }

  function randomRealStar(excludeName) {
    if (!TL.celebs || !TL.celebs.realPool) return null;
    var pool = TL.celebs.realPool(null).filter(function (x) {
      return !excludeName || (x.first + ' ' + x.last).toLowerCase() !== excludeName.toLowerCase();
    });
    return pool.length ? U.pick(pool.slice(0, 60)) : null;
  }

  // ------------------------------------------------------------ CELEBRITY DATING BUZZ ENGINE
  // Called whenever you start dating, get engaged to, marry, or break up with a celebrity!
  function celebrityBuzz(p, kind) {
    var s = S();
    if (!p || !p.celeb || s.year < 2004 || E.ancient()) return;
    var c = st();
    var couple = coupleTag(p);
    var myFull = me().first + ' ' + me().last;
    var pFull = p.first + ' ' + p.last;
    var pHandle = '@' + (p.first + p.last).toLowerCase().replace(/[^a-z0-9]/g, '');
    var cFame = p.celeb.fame || 55;
    var scale = cFame >= 85 ? 1.8 : cFame >= 65 ? 1.2 : 0.7;

    // 1. Massive follower explosion across active accounts!
    var baseGain = Math.round((2500 + cFame * cFame * 9) * scale * U.randf(0.8, 1.4));
    if (kind === 'married') baseGain = Math.round(baseGain * 1.5);
    else if (kind === 'engaged') baseGain = Math.round(baseGain * 1.15);
    else if (kind === 'breakup') baseGain = Math.round(baseGain * 0.7);

    var liveIds = accounts().filter(function (id) { return live(id); });
    if (liveIds.length) {
      var primary = liveMain('ig') || liveIds[0];
      c.acc[primary].f += Math.round(baseGain * 0.65);
      liveIds.forEach(function (id) {
        if (id !== primary) c.acc[id].f += Math.round((baseGain * 0.35) / Math.max(1, liveIds.length - 1));
      });
      s.followers = total();
      sync();
      E.log('📱 Social media exploded over #' + couple + '! +' + big(baseGain) + ' new followers overnight.', 'good');
    } else if (me().age >= 13 && best()) {
      c.pendingCelebBoost = (c.pendingCelebBoost || 0) + baseGain;
      E.log('📱 #' + couple + ' is trending everywhere — fans are desperately searching for your social media accounts!', 'good');
    }

    // 2. Set active buzz multiplier & trending hashtag
    setBuzz('#' + couple, (kind === 'breakup' ? 'split with ' : kind === 'married' ? 'married ' : kind === 'engaged' ? 'engaged to ' : 'dating ') + pFull, kind === 'married' ? 2.6 : 2.2);

    // 3. Multi-account World Feed wave (Tabloids, Stans, Friends, Industry!)
    var closeFriend = s.people.filter(function (x) { return x.alive && x.id !== p.id && /best friend|friend|sibling/.test(x.role); })[0];
    var stanHandle = '@' + p.first.toLowerCase().replace(/[^a-z]/g, '') + U.pick(['updates', 'nation', 'daily', 'central', 'crave']);

    if (kind === 'dating') {
      c.celebLaunch = { pid: p.id, soft: false, hard: false };
      shiftSentiment(4);
      pushWorld({
        icon: '🚨', who: 'PopCrave', handle: '@PopCrave', kind: 'player',
        text: 'BREAKING: ' + pFull + ' and ' + myFull + ' are officially dating! The internet has already dubbed them #' + couple + ' 🔥💞'
      });
      pushWorld({
        icon: '👀', who: 'DeuxMoi', handle: '@deuxmoi', kind: 'player',
        text: 'Confirmed blind item: ' + pFull + ' was spotted sneaking out the back door of a Beverly Hills dinner with ' + myFull + ' — sources say they\'re inseparable 👀'
      });
      var stanPost = (s.fame || 0) >= 45
        ? 'WAIT ' + myFull.toUpperCase() + ' AND ' + p.first.toUpperCase() + '?! Oh this is the power couple of the decade, I\'m seated 😭🔥 #' + couple
        : U.pick([
            'WHO IS ' + myFull.toUpperCase() + '?! How did they pull ' + pFull + '?? Drop the tutorial immediately 😭💀 #' + couple,
            'Not me refreshing ' + handle() + '\'s page every 5 seconds to see who stole ' + p.first + '\'s heart 👀 #' + couple,
            'Okay wait... ' + p.first + ' actually looks SO happy with ' + me().first + ' 🥺❤️ #' + couple
          ]);
      pushWorld({ icon: '🗣️', who: p.first + ' Nation', handle: stanHandle, kind: 'player', text: stanPost });
      if (closeFriend) {
        pushWorld({
          icon: '🤯', who: closeFriend.first + ' ' + closeFriend.last,
          handle: '@' + (closeFriend.first + closeFriend.last).toLowerCase().replace(/[^a-z0-9]/g, ''),
          kind: 'player', pid: closeFriend.id,
          text: 'WAIT ' + me().first.toUpperCase() + ' YOU\'RE DATING ' + pFull.toUpperCase() + '?! Why am I finding out from PopCrave?! 😭📱'
        });
      }

      // 4. Instant Inbox DMs!
      pushInbox({
        icon: p.celeb.icon || '💞', from: pFull, handle: pHandle, kind: 'celeb_partner',
        text: 'My phone won\'t stop buzzing lol. "' + couple + '" is #1 trending worldwide. Ready to break the internet with a launch post or keep them guessing? 😘',
        data: { pid: p.id }
      });
      pushInbox({
        icon: '🎙️', from: 'Call Her Tea Podcast', handle: '@callhertea', kind: 'podcast',
        text: 'OMG congrats on #' + couple + '!! Come on the podcast this week to spill how you and ' + p.first + ' met? Guaranteed viral episode.',
        data: { couple: couple, partner: pFull }
      });
      pushInbox({
        icon: '🗣️', from: p.first + ' Stans', handle: stanHandle, kind: 'stan',
        text: 'You better treat ' + p.first + ' right!! Our entire group chat is watching your account like hawks 👀',
        data: { partner: pFull }
      });
    } else if (kind === 'engaged') {
      shiftSentiment(6);
      pushWorld({
        icon: '💍', who: 'PopCrave', handle: '@PopCrave', kind: 'player',
        text: 'ENGAGED! ' + myFull + ' and ' + pFull + ' are officially engaged! Fans are freaking out over #' + couple + ' 💍✨'
      });
      pushWorld({
        icon: '😭', who: p.first + ' Nation', handle: stanHandle, kind: 'player',
        text: 'NOT #' + couple.toUpperCase() + ' GETTING ENGAGED!! I\'m literally crying in the club right now 💍😭😭'
      });
      pushInbox({
        icon: '💍', from: 'Vogue Weddings', handle: '@vogueweddings', kind: 'brand_couple',
        text: 'Congratulations to #' + couple + '! We\'d love to feature your engagement shoot on the digital cover.',
        data: { pay: Math.round(cFame * 1500), brand: 'Vogue Weddings' }
      });
    } else if (kind === 'married') {
      shiftSentiment(8);
      pushWorld({
        icon: '💒', who: 'PopCrave', handle: '@PopCrave', kind: 'player',
        text: 'THE WEDDING OF THE YEAR: ' + myFull + ' and ' + pFull + ' are officially MARRIED! #' + couple + 'Wedding has 40M+ views 💒🥂'
      });
      pushWorld({
        icon: '✨', who: p.first + ' Nation', handle: stanHandle, kind: 'player',
        text: 'My parents just got married 😭💒 #' + couple + ' forever!!'
      });
    } else if (kind === 'breakup') {
      shiftSentiment(-5);
      pushWorld({
        icon: '💔', who: 'PopCrave', handle: '@PopCrave', kind: 'player',
        text: 'BREAKING: ' + myFull + ' and ' + pFull + ' have officially split. #' + couple + ' is trending as fans pick sides 💔'
      });
      pushWorld({
        icon: '🍿', who: p.first + ' Nation', handle: stanHandle, kind: 'player',
        text: 'Wait WHAT happened between ' + me().first + ' and ' + p.first + '?! Someone drop the storytime immediately 🍿💔'
      });
      pushInbox({
        icon: '🗞️', from: 'TMZ Live', handle: '@tmz', kind: 'podcast',
        text: 'We heard about the #' + couple + ' split. Want to give us your side of the story before ' + p.first + '\'s team spins it?',
        data: { couple: couple, partner: pFull, breakup: true }
      });
    }
    nanoCelebBuzz(p, kind);
  }

  // ------------------------------------------------------------ CELEBRITY COUPLE STUDIO
  function celebCoupleMenu() {
    var pt = celebPartner();
    if (!pt) return done(nope('I\'m not dating a celebrity right now.'));
    var couple = coupleTag(pt);
    ui().menu('💞 #' + couple + ' Buzz', function () {
      var s = S(), c = st(), items = [];
      var cl = c.celebLaunch && c.celebLaunch.pid === pt.id ? c.celebLaunch : (c.celebLaunch = { pid: pt.id, soft: false, hard: false });
      var cFame = pt.celeb.fame || 55;
      var status = cl.hard ? 'Hard-launched (official everywhere!)' : cl.soft ? 'Soft-launched (sleuths are spiraling)' : 'Unlaunched on your grid';
      items.push({
        info: true,
        html: '<div class="hb-arch">💞 #' + U.esc(couple) + ' · ' + U.esc(pt.first + ' ' + pt.last) + '</div>' +
          '<p class="small muted">Status: <b>' + status + '</b> · Partner fame ' + cFame + '/100 · Buzz multiplier ' + buzzMult().toFixed(1) + 'x</p>'
      });

      if (!cl.soft && !cl.hard) {
        items.push({
          icon: '👀', label: 'Soft-launch the relationship',
          sub: 'Post a cryptic hand-holding / dinner photo without tagging them — drives sleuths wild',
          disabled: !liveMain(),
          onClick: function () {
            cl.soft = true;
            var id = liveMain('ig') || liveMain();
            var a = c.acc[id];
            var likes = Math.round((a.f * engagement() * 3.5 + cFame * 400) * U.randf(0.9, 1.5));
            var gain = Math.round(likes * U.randf(0.08, 0.16));
            a.f += gain; a.yr++; a.posts++;
            setBuzz('#' + couple, 'soft-launched ' + pt.first, 2.3);
            E.fame(2); E.rel(pt, 4); shiftSentiment(4);
            addFeedPost({ y: s.year, p: id, t: 'Soft launch 👀🍷 (cryptic dinner pic)', l: likes, c: 'WAIT IS THAT ' + pt.first.toUpperCase() + '\'S WATCH?! ZOOM IN!! 🔍', v: 1 });
            pushWorld({ icon: '🔍', who: 'DeuxMoi', handle: '@deuxmoi', kind: 'player', text: me().first + ' just posted a soft-launch dinner pic and sleuths ALREADY matched the watch to ' + pt.first + ' ' + pt.last + ' 🔍👀 #' + couple });
            sync();
            done(good('I soft-launched #' + couple + ' on ' + pname(id) + '! Sleuths zoomed in on the reflection in 4 minutes flat. ' + big(likes) + ' likes, +' + big(gain) + ' followers! 👀'));
          }
        });
      }

      if (!cl.hard) {
        items.push({
          icon: '💥', label: 'Hard-launch #' + couple + ' (tag ' + pt.first + ')',
          sub: 'Post the official couple photo — breaks the internet & triggers a massive follower surge',
          disabled: !liveMain(),
          onClick: function () {
            cl.hard = true; cl.soft = true;
            var id = liveMain('ig') || liveMain();
            var a = c.acc[id];
            var likes = Math.round((a.f * engagement() * 5.5 + cFame * 950) * U.randf(1.0, 1.6));
            var gain = Math.round(likes * U.randf(0.1, 0.2));
            a.f += gain; a.yr++; a.posts++;
            setBuzz('#' + couple, 'hard-launched ' + pt.first + ' ' + pt.last, 2.8);
            E.fame(4); E.rel(pt, 7); E.stat('happy', 8); shiftSentiment(6);
            addFeedPost({ y: s.year, p: id, t: 'Hard launch with ' + pt.first + ' ' + pt.last + ' 💞 #' + couple, l: likes, c: pt.first + ' commented: "mine ❤️" — 240K likes on the comment alone', v: 1 });
            pushWorld({ icon: '💥', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: 'INSTAGRAM OFFICIAL: ' + me().first + ' ' + me().last + ' and ' + pt.first + ' ' + pt.last + ' just hard-launched #' + couple + ' — the post hit ' + big(likes) + ' likes in an hour! 💥💞' });
            sync();
            done(good('💥 HARD LAUNCH! Our official #' + couple + ' post broke ' + pname(id) + ': ' + big(likes) + ' likes and +' + big(gain) + ' followers! ' + pt.first + ' commented "mine ❤️".'));
          }
        });
      }

      items.push({
        icon: '🎥', label: 'Go live together (Couple Q&A)',
        sub: count('sp_cpl_live') ? 'Already went live together this year' : 'Answer fan questions live with ' + pt.first + ' for huge viewers & tips',
        disabled: count('sp_cpl_live') > 0 || !liveMain(),
        onClick: function () {
          bump('sp_cpl_live');
          var id = liveMain('ig') || liveMain('tt') || liveMain();
          var a = c.acc[id];
          var viewers = Math.round(a.f * 0.12 + cFame * 420 + U.rand(500, 5000));
          ui().choose('🎥 Live with ' + pt.first + ' (' + big(viewers) + ' watching!)', 'Chat is moving at 1,000 mph. A top comment asks: "How did you two actually meet and who fell first?!"', [
            { label: '🥰 Tell the sweet, romantic version', fn: function () {
              var gain = Math.round(viewers * U.randf(0.25, 0.5));
              a.f += gain; E.rel(pt, 6); E.stat('happy', 6); shiftSentiment(5); sync();
              addFeedPost({ y: s.year, p: id, t: 'Couple Q&A Live with ' + pt.first, l: Math.round(viewers * 2.5), c: 'they\'re literally glowing 🥺❤️', v: 1 });
              done(good('Our Q&A livestream peaked at ' + big(viewers) + ' live viewers! Clips are all over TikTok. +' + big(gain) + ' followers. 🥰'));
            } },
            { label: '😂 Roast each other & tell a chaotic story', fn: function () {
              var gain = Math.round(viewers * U.randf(0.4, 0.75));
              a.f += gain; E.rel(pt, 4); E.fame(2); shiftSentiment(4); sync();
              addFeedPost({ y: s.year, p: id, t: 'Chaotic Couple Live with ' + pt.first, l: Math.round(viewers * 3.8), c: 'I\'M CRYING THEY HAVE NO FILTER 😭🔥', v: 1 });
              done(good('The clip of us roasting each other on Live went MEGA viral! ' + big(viewers) + ' viewers, +' + big(gain) + ' followers! 😂🔥'));
            } },
            { label: '🔥 Spill a little industry tea', fn: function () {
              var gain = Math.round(viewers * U.randf(0.5, 0.9));
              a.f += gain; E.fame(3); shiftSentiment(-3); sync();
              pushWorld({ icon: '☕', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: '#' + couple + ' just spilled major Hollywood tea on Instagram Live and fans are decoding every word ☕👀' });
              done(good('We dropped a little tea on Live and every gossip blog picked it up! +' + big(gain) + ' followers, Fame +3. ☕'));
            } }
          ]);
        }
      });

      items.push({
        icon: '🛡️', label: 'Respond to stan chaos & rumors',
        sub: count('sp_cpl_stan') ? 'Handled this year' : 'Deal with obsessive stans, breakup rumors, or haters',
        disabled: count('sp_cpl_stan') > 0 || !liveMain(),
        onClick: function () {
          bump('sp_cpl_stan');
          var id = liveMain('tw') || liveMain();
          var a = c.acc[id];
          ui().choose('🛡️ Stan Army Chaos', pt.first + '\'s stans are dissecting your every move and starting wild rumors.', [
            { label: '💖 Kill them with kindness & wholesome humor', fn: function () {
              var gain = Math.round(a.f * 0.04 + cFame * 80);
              a.f += gain; shiftSentiment(7); E.rel(pt, 3); sync();
              done(good('My wholesome response won over ' + pt.first + '\'s fandom! Stans are now making fancams of us. +' + big(gain) + ' followers. 💖'));
            } },
            { label: '💅 Clap back with receipts', fn: function () {
              var gain = Math.round(a.f * 0.07 + cFame * 120);
              a.f += gain; E.fame(2);
              if (U.chance(0.55)) { shiftSentiment(2); sync(); done(good('My clapback got ratio-of-the-year love! +' + big(gain) + ' followers. 💅')); }
              else { shiftSentiment(-8); sync(); done(bad('The stan army went nuclear in my mentions, though my engagement skyrocketed (+' + big(gain) + ' followers). ⚡')); }
            } },
            { label: '😂 Make a funny skit poking fun at the rumors', fn: function () {
              var gain = Math.round(a.f * 0.08 + cFame * 150);
              a.f += gain; shiftSentiment(6); E.fame(2); E.rel(pt, 4); sync();
              addFeedPost({ y: s.year, p: id, t: 'Poking fun at #' + couple + ' rumors', l: Math.round(gain * 14), c: 'okay they\'re actually hilarious for this 💀❤️', v: 1 });
              done(good('Our skit mocking the rumors went viral! +' + big(gain) + ' followers and the fandom loves us. 😂'));
            } }
          ]);
        }
      });

      items.push({
        icon: '🎬', label: 'Film a Couple YouTube Vlog / Mini-Doc',
        sub: count('sp_cpl_vlog') ? 'Filmed this year' : '"24 Hours With #' + couple + '" — huge views, ad revenue & relationship boost',
        disabled: count('sp_cpl_vlog') > 0 || !liveMain(),
        onClick: function () {
          bump('sp_cpl_vlog');
          var id = liveMain('yt') || liveMain('tt') || liveMain();
          var a = c.acc[id];
          var views = Math.round((a.f * 0.45 + cFame * 18000 + U.rand(20000, 120000)) * U.randf(0.85, 1.5));
          var gain = Math.round(views * U.randf(0.015, 0.04));
          var adRev = E.$(Math.round(views * U.randf(0.002, 0.005)));
          a.f += gain; E.addMoney(adRev); E.rel(pt, 5); E.fame(2); shiftSentiment(4); sync();
          addFeedPost({ y: s.year, p: id, t: '24 Hours With #' + couple + ' 🎬', l: Math.round(views * 0.09), c: 'this felt like a Netflix rom-com 😭❤️', v: 1 });
          pushWorld({ icon: '🎬', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: '#' + couple + '\'s "24 Hours Together" vlog just crossed ' + big(views) + ' views in 24 hours! 🎬🔥' });
          done(good('🎬 Our #' + couple + ' vlog racked up ' + big(views) + ' views! +' + big(gain) + ' followers and ' + E.fmt(adRev) + ' in ad revenue.'));
        }
      });

      items.push({
        icon: '📸', label: 'Drop a Red Carpet / Vacation Photo Dump',
        sub: count('sp_cpl_dump') ? 'Posted this year' : 'Break Instagram with candid couple photos & fan edits',
        disabled: count('sp_cpl_dump') > 0 || !liveMain(),
        onClick: function () {
          bump('sp_cpl_dump');
          var id = liveMain('ig') || liveMain();
          var a = c.acc[id];
          var place = U.pick(['Amalfi Coast', 'Paris', 'Cannes', 'Malibu', 'Tokyo', 'Lake Como']);
          var likes = Math.round((a.f * engagement() * 4.5 + cFame * 650) * U.randf(0.9, 1.5));
          var gain = Math.round(likes * U.randf(0.07, 0.14));
          a.f += gain; E.rel(pt, 4); E.stat('happy', 5); shiftSentiment(3); sync();
          addFeedPost({ y: s.year, p: id, t: place + ' photo dump with ' + pt.first + ' 📸✨', l: likes, c: 'the fancam editors are working OVERTIME tonight 🔥', v: 1 });
          done(good('📸 Our ' + place + ' photo dump blew up on ' + pname(id) + ': ' + big(likes) + ' likes, +' + big(gain) + ' followers!'));
        }
      });

      items.push({
        icon: '💼', label: 'Pitch a Power Couple brand campaign',
        sub: count('sp_cpl_deal') ? 'Done this year' : 'Land a joint luxury campaign with ' + pt.first,
        disabled: count('sp_cpl_deal') > 0,
        onClick: function () {
          bump('sp_cpl_deal');
          var brand = U.pick(['Calvin Klein', 'Gucci', 'Tiffany & Co.', 'Louis Vuitton', 'Dior', 'Saint Laurent', 'Nike', 'Rimowa']);
          var pay = E.$(Math.round((cFame * 2800 + Math.min(200000, total() * 0.015)) * U.randf(0.85, 1.35) / 1000) * 1000);
          E.addMoney(pay); E.fame(2); E.rel(pt, 3);
          addFeedPost({ y: s.year, p: liveMain() || main(), t: brand + ' campaign with ' + pt.first + ' 📸', l: Math.round(total() * engagement() * 4 + cFame * 300), c: 'billboard couple energy 🔥' });
          pushWorld({ icon: '📸', who: 'FashionDaily', handle: '@fashiondaily', kind: 'player', text: '#' + couple + ' just dropped their ' + brand + ' campaign and it\'s everywhere! 📸✨' });
          done(good(pt.first + ' and I starred in a ' + brand + ' campaign! Earned ' + E.fmt(pay) + '. 💼✨'));
        }
      });

      return items;
    });
  }

  // ------------------------------------------------------------ INBOX & NOTIFICATIONS
  function inboxMenu() {
    ui().menu('📥 Inbox & Notifications', function () {
      var c = st(), items = [];
      var unread = unreadCount();
      items.push({
        info: true,
        html: '<div class="hb-arch">📥 ' + (unread ? unread + ' Unread Messages' : 'All Caught Up') + '</div>' +
          '<p class="small muted">DMs from celebrities, brands, podcasts, fans, stans & haters.</p>'
      });
      if (!c.inbox.length) {
        items.push({ info: true, html: '<p class="muted">No messages yet. Post content, date someone famous, or grow your following to fill your inbox!</p>' });
        return items;
      }
      c.inbox.forEach(function (m) {
        items.push({
          icon: m.read ? '✉️' : m.icon,
          label: (m.read ? '' : '🔵 ') + m.from + ' (' + m.handle + ')',
          sub: m.text.slice(0, 95) + (m.text.length > 95 ? '…' : '') + ' · ' + m.y,
          onClick: function () { openDM(m); }
        });
      });
      if (unread > 0) {
        items.push({ icon: '✅', label: 'Mark all as read', onClick: function () { c.inbox.forEach(function (x) { x.read = true; }); ui().refresh(); } });
      }
      return items;
    });
  }

  function openDM(m) {
    var s = S(), c = st(), pl = liveMain() || main();
    m.read = true;
    var choices = [];

    if (m.kind === 'celeb_partner') {
      choices = [
        { label: '💞 Open #' + coupleTag(celebPartner() || E.person(m.data.pid)) + ' Couple Buzz Studio', fn: function () { celebCoupleMenu(); } },
        { label: '😘 Reply flirty & private', fn: function () { var pt = E.person(m.data.pid); if (pt) E.rel(pt, 4); E.stat('happy', 4); done(good('I sent a sweet private reply to ' + m.from + '. ❤️')); } }
      ];
    } else if (m.kind === 'podcast') {
      choices = [
        { label: '🎙️ Go on the podcast (huge reach + fame)', fn: function () {
          var gain = Math.round(total() * U.randf(0.06, 0.14) + (s.fame || 10) * 180 + 1500);
          if (pl) c.acc[pl].f += gain;
          E.fame(3); E.stat('happy', 5); shiftSentiment(m.data.breakup ? -2 : 4); sync();
          pushWorld({ icon: '🎙️', who: m.from, handle: m.handle, kind: 'player', text: 'OUT NOW: ' + me().first + ' ' + me().last + ' sat down with us and spilled EVERYTHING! Clips already going viral 🎙️🔥' });
          done(good('I went on ' + m.from + '! The clips went viral everywhere: +' + big(gain) + ' followers, Fame +3. 🎙️'));
        } },
        { label: '🙅 Decline politely', fn: function () { done('I passed on the ' + m.from + ' invite.'); } }
      ];
    } else if (m.kind === 'brand_couple') {
      var pay = E.$(m.data.pay || 25000);
      choices = [
        { label: '🤝 Accept feature (' + E.fmt(pay) + ')', fn: function () {
          E.addMoney(pay); E.fame(2); shiftSentiment(4);
          done(good('Our ' + (m.data.brand || 'cover') + ' feature went live! Earned ' + E.fmt(pay) + '. ✨'));
        } },
        { label: 'Pass', fn: function () { done('I passed on the feature.'); } }
      ];
    } else if (m.kind === 'stan') {
      choices = [
        { label: '❤️ Reply warmly & win them over', fn: function () {
          shiftSentiment(4); E.stat('happy', 3);
          if (pl) { c.acc[pl].f += U.rand(200, 1500); sync(); }
          done(good('They screenshotted my sweet reply and posted "OKAY WAIT WE LOVE THEM 😭❤️".'));
        } },
        { label: '😂 Send a funny meme back', fn: function () {
          shiftSentiment(3);
          if (pl) { c.acc[pl].f += U.rand(400, 2000); sync(); }
          done(good('The stan account posted my meme and it got 40K likes! 😂'));
        } },
        { label: '🚫 Mute & ignore', fn: function () { done('Muted. Protecting my peace.'); } }
      ];
    } else if (m.kind === 'celeb_dm') {
      choices = [
        { label: '🤝 Reply & become friends', fn: function () {
          var gain = Math.round(total() * 0.05 + 1500);
          if (pl) { c.acc[pl].f += gain; sync(); }
          E.fame(2); E.stat('happy', 6);
          done(good(m.from + ' and I hit it off in the DMs! They even followed me back. +' + big(gain) + ' followers. 🌟'));
        } },
        { label: '📸 Leak the screenshot for clout (messy!)', fn: function () {
          var gain = Math.round(total() * 0.1 + 4000);
          if (pl) { c.acc[pl].f += gain; sync(); }
          E.fame(3); shiftSentiment(-9); E.karma(-3);
          pushWorld({ icon: '📸', who: 'TabloidWire', handle: '@tabloidwire', kind: 'player', text: me().first + ' ' + me().last + ' just leaked private DMs from ' + m.from + '! The internet is divided 👀🔥' });
          done(bad('I leaked ' + m.from + '\'s DM! Massive clout (+' + big(gain) + ' followers) but everyone calls it messy.'));
        } },
        { label: 'Leave on read', fn: function () { done('Left ' + m.from + ' on read. Power move.'); } }
      ];
    } else if (m.kind === 'collab') {
      choices = [
        { label: '🎬 Film the collab', fn: function () {
          var g = Math.round((m.data.their || 5000) * U.randf(0.03, 0.12));
          if (pl) { c.acc[pl].f += g; sync(); }
          addFeedPost({ y: s.year, p: pl || 'ig', t: 'Collab with ' + m.handle, l: Math.round(g * 12), c: 'the duo we didn\'t know we needed 😭🔥', v: g >= 5000 ? 1 : 0 });
          done(good('The collab with ' + m.from + ' did huge numbers! +' + big(g) + ' followers. 🤝'));
        } },
        { label: 'Decline', fn: function () { done('I passed on the collab.'); } }
      ];
    } else if (m.kind === 'hater') {
      choices = [
        { label: '🔥 Screenshot & roast them publicly', fn: function () {
          if (U.chance(0.6)) {
            var g = Math.round(total() * 0.04 + 250);
            if (pl) { c.acc[pl].f += g; sync(); }
            E.fame(1); shiftSentiment(2);
            done(good('My public clapback went viral! +' + big(g) + ' followers. 🔥'));
          } else {
            shiftSentiment(-6); E.stat('happy', -5);
            done(bad('The clapback backfired and started a pile-on.'));
          }
        } },
        { label: '🚫 Block & protect peace', fn: function () { E.stat('happy', 2); done('Blocked. Peace restored.'); } }
      ];
    } else if (m.kind === 'scam') {
      var loss = E.$(m.data.loss || 500);
      choices = [
        { label: '🔗 Click the link', fn: function () {
          E.addMoney(-loss);
          if (pl) { c.acc[pl].f = Math.max(0, c.acc[pl].f - Math.round(c.acc[pl].f * 0.02)); sync(); }
          done(bad('Scam! They hijacked my account and drained ' + E.fmt(loss) + ' before I recovered it.'));
        } },
        { label: '🛡️ Report & block', fn: function () { E.stat('smarts', 1); done('Reported and blocked. Nice try.'); } }
      ];
    } else {
      choices = [
        { label: '🥹 Write a heartfelt reply', fn: function () { E.stat('happy', 5); E.karma(1); shiftSentiment(2); done(good('I wrote back to ' + m.from + '. They posted the screenshot and it made their whole week! 🥹')); } },
        { label: '❤️ Heart message', fn: function () { E.stat('happy', 2); done('I hearted the message.'); } }
      ];
    }

    if (TL.nano && TL.nano.on() && m.kind !== 'scam') {
      choices.push({
        label: '✨ Write custom DM reply (Gemini Nano)',
        fn: function () {
          ui().prompt('💬 Reply to ' + m.from, '“' + m.text + '”', '', function (reply) {
            if (!reply) return;
            var s0 = S(), y0 = s0.year;
            var prompt = (TL.nano.context ? TL.nano.context() + '\n' : '') +
              m.from + ' (' + m.handle + ') sent a social media DM: "' + m.text + '"\n' +
              'The player replied: "' + reply + '"\n' +
              'Write a short, realistic DM reply back from ' + m.from + '.';
            ui().toast('Sending DM…');
            TL.nano.ask(prompt, 120, function (aiRes) {
              if (S() !== s0 || s0.year !== y0 || s0.dead) return;
              E.stat('happy', 3); E.save(); ui().refresh();
              (ui().safeAlert || ui().alert || function () {})('💬 ' + m.from, aiRes || (m.from + ' loved your message!'));
            }, 55);
          }, 160);
        }
      });
    }

    ui().choose(m.icon + ' ' + m.from + ' (' + m.handle + ')', '“' + m.text + '”', choices);
  }

  // ------------------------------------------------------------ CREATE POST STUDIO
  var POST_FORMATS = [
    ['short', '🎬', 'Film a short-form viral video (Reel / TikTok)', 'looks', ['tt', 'ig', 'yt'], ['Comedy', 'Fashion', 'Fitness', 'Music', 'Lifestyle'], 0.02],
    ['photodump', '📸', 'Post an aesthetic photo dump', 'looks', ['ig', 'fb', 'snap'], ['Lifestyle', 'Travel', 'Fashion', 'Food', 'Beauty'], 0],
    ['storytime', '🎙️', 'Post a chaotic storytime / vlog', 'smarts', ['tt', 'yt', 'ig'], ['Comedy', 'Pop Culture', 'Lifestyle'], 0.04],
    ['hottake', '🗣️', 'Post a spicy hot take / thread', 'smarts', ['tw', 'fb'], ['Pop Culture', 'Sports', 'Tech', 'Comedy'], 0.16],
    ['meme', '😂', 'Post a relatable meme / skit', 'smarts', ['tw', 'tt', 'ig', 'fb'], ['Comedy', 'Gaming', 'Pop Culture'], 0],
    ['thirst', '🔥', 'Post a thirst trap', 'looks', ['ig', 'tt'], ['Fashion', 'Fitness', 'Beauty'], 0.05],
    ['workout', '💪', 'Post a fitness / training clip', 'athl', ['ig', 'tt', 'yt'], ['Fitness', 'Sports'], 0],
    ['live', '🎥', 'Go live with followers', null, ['tt', 'ig', 'yt', 'tw', 'fb'], [], 0.03]
  ];

  var COMMENTS_GOOD = [
    'this is literally everything 😍', 'the algorithm finally blessed my feed',
    'main character energy fr 🔥', 'saving this forever', 'obsessed with this era',
    'how do you never miss?!', 'posting this at peak hours is diabolical 😂🔥'
  ];
  var COMMENTS_MID = ['first', 'lol okay', 'lowkey valid', 'not bad tbh', 'who else is here from FYP?'];
  var COMMENTS_BAD = ['unfollowing', 'this ain\'t it chief', 'delete this while you still can 💀', 'ratio + touch grass'];

  function pickComment(score, id) {
    if (id === 'tt' && score >= 45 && U.chance(0.25)) return 'who else is here from the For You page?';
    return score >= 68 ? U.pick(COMMENTS_GOOD) : score >= 42 ? U.pick(COMMENTS_MID) : U.pick(COMMENTS_BAD);
  }

  function runPost(id, p, onTrend) {
    var s = S(), c = st(), a = c.acc[id];
    if (!a || !live(id)) return done(nope('Pick an active platform first.'));
    if (c.breakY === s.year) return done(nope('I\'m on a social media break this year.'));
    if (count('sp_post_total') >= 4) return done(nope('I\'ve posted enough this year — my followers are starting to mute me.'));
    bump('sp_post_total'); a.yr++; a.posts++;

    var q = p[3] ? E.statValue(p[3]) : 55;
    var fit = (c.niche && p[5].indexOf(c.niche) >= 0 ? 18 : 0) + (onTrend ? 22 : 0) + (id === 'tt' ? 8 : 0);
    var score = U.clamp(q * 0.55 + fit + U.rand(5, 38) + (s.fame || 0) / 5 + (TL.talents && TL.talents.has('charm') ? 8 : 0), 1, 100);
    var bm = buzzMult();
    var reach = (a.f * engagement() * 1.8 + U.rand(10, 80) + (s.fame || 0) * 35) * bm;
    var viral = U.chance(U.clamp(0.03 + score / 1300 + (onTrend ? 0.06 : 0) + (id === 'tt' ? 0.04 : 0) + (bm > 1.3 ? 0.05 : 0), 0.02, 0.35));
    var likes = Math.round(reach * (0.45 + score / 55) * (viral ? U.rand(12, 95) : 1));
    var gain = Math.round(likes * U.randf(0.04, 0.12) * (score >= 45 ? 1 : 0.3));
    var cancel = p[6] && U.chance(p[6] * ((s.karma || 50) < 35 ? 1.5 : 1));
    var label = onTrend ? 'Joined ' + trend() : U.cap(p[2].replace(/^(Post|Film|Go) /, '').replace(/^a |^an /, ''));

    if (cancel) {
      var lost = Math.round(a.f * U.randf(0.04, 0.16));
      a.f = Math.max(0, a.f - lost); c.drama = s.year;
      E.stat('happy', -7); E.karma(-2); shiftSentiment(-12);
      addFeedPost({ y: s.year, p: id, t: label, l: likes, c: U.pick(['this aged horribly', 'ratio + you fell off', 'the screenshots are forever 💀']), bad: 1 });
      sync();
      return done(bad('My post on ' + pname(id) + ' went viral for the WRONG reasons! Lost ' + big(lost) + ' followers.'));
    }

    a.f += gain;
    var tips = 0;
    if (p[0] === 'live' && a.f >= 2000) {
      tips = E.$(Math.round(a.f * U.randf(0.003, 0.012) * bm));
      E.addMoney(tips);
    }
    if (viral) {
      E.fame(U.rand(2, 5));
      shiftSentiment(4);
      react('viral');
      pushWorld({ icon: '🚀', who: me().first + ' ' + me().last, handle: handle(), kind: 'player', text: label + ' just went VIRAL on ' + pname(id) + ' with ' + big(likes) + ' likes! 🚀' });
    } else if (score >= 65) {
      shiftSentiment(1);
    }
    E.stat('happy', score >= 60 ? 3 : score < 35 ? -2 : 1);
    var cmt = pickComment(score, id);
    addFeedPost({ y: s.year, p: id, t: label, l: likes, c: cmt, v: viral ? 1 : 0 });
    sync();

    var msg = (viral ? '🚀 VIRAL! ' : '') + label + ' on ' + pname(id) + ' got ' + big(likes) + ' likes and +' + big(gain) + ' followers.' + (bm > 1.2 ? ' (' + bm.toFixed(1) + 'x buzz boost!)' : '') + ' Top comment: "' + cmt + '"';
    if (tips) msg += ' Live viewers tipped ' + E.fmt(tips) + '.';
    return done(viral || score >= 75 ? good(msg) : msg);
  }

  function customPost() {
    var s = S(), c = st(), id = liveMain();
    if (!id) return done(nope('Join an active platform first.'));
    if (c.breakY === s.year) return done(nope('I\'m on a social media break this year.'));
    if (count('sp_custom') >= 2) return done(nope('I\'ve already written two custom posts this year.'));

    ui().prompt('✍️ Write a Post on ' + pname(id), 'What do you want to post to your ' + big(total()) + ' followers?', '', function (text) {
      var body = String(text || '').trim();
      if (!body) return;
      bump('sp_custom');
      var a = c.acc[id];
      var bm = buzzMult();
      var viral = U.chance(0.12 * bm);
      var likes = Math.round((a.f * engagement() * 2.4 + (s.fame || 0) * 50 + U.rand(25, 250)) * bm * (viral ? U.rand(8, 40) : 1));
      var gain = Math.max(10, Math.round(likes * U.randf(0.05, 0.14)));
      a.f += gain; a.yr++; a.posts++;
      if (viral) E.fame(2);
      var pt = celebPartner();
      var fallbackReplies = [
        '@' + U.pick(['alex', 'maya', 'jay', 'chloe', 'zoe', 'marcus']) + U.rand(10, 99) + ': ' + U.pick(COMMENTS_GOOD),
        (pt ? '@' + (pt.first + pt.last).toLowerCase().replace(/[^a-z0-9]/g, '') + ' ✔️: "❤️❤️❤️"' : '@popwatch: "Wait why is this actually so real 😭"')
      ].join('\n');

      addFeedPost({ y: s.year, p: id, t: body.slice(0, 120), l: likes, c: viral ? 'GOING VIRAL RN 🚀' : U.pick(COMMENTS_GOOD), v: viral ? 1 : 0 });
      if (viral || s.fame >= 35) {
        pushWorld({ icon: '📱', who: me().first + ' ' + me().last, handle: handle(), kind: 'player', text: '“' + body.slice(0, 110) + '” — ' + big(likes) + ' likes on ' + pname(id) });
      }
      sync();

      if (TL.nano && TL.nano.on()) {
        var s0 = S(), y0 = s0.year;
        var prompt = (TL.nano.context ? TL.nano.context() + '\n' : '') +
          'Platform: ' + pname(id) + ', Handle: ' + handle() + ', Followers: ' + big(total()) + (pt ? ', Dating celebrity: ' + pt.first + ' ' + pt.last : '') + '.\n' +
          'The player posted: "' + body + '"\n' +
          'Write 2-3 short, lively social media replies from followers reacting to this post.';
        ui().toast('Posting…');
        TL.nano.ask(prompt, 150, function (replies) {
          if (S() !== s0 || s0.year !== y0 || s0.dead) return;
          E.log('📱 Posted on ' + pname(id) + ': "' + body.slice(0, 60) + '" (+' + big(gain) + ' followers).');
          E.save(); ui().refresh();
          (ui().safeAlert || ui().alert || function () {})('📱 ' + pname(id) + (viral ? ' · 🚀 VIRAL!' : ''), big(likes) + ' likes · +' + big(gain) + ' followers!\n\nTop replies:\n' + (replies || fallbackReplies));
        }, 65);
      } else {
        E.log('📱 Posted on ' + pname(id) + ': "' + body.slice(0, 60) + '" (+' + big(gain) + ' followers).');
        (ui().safeAlert || ui().alert || function () {})('📱 ' + pname(id) + (viral ? ' · 🚀 VIRAL!' : ''), big(likes) + ' likes · +' + big(gain) + ' followers!\n\nTop replies:\n' + fallbackReplies);
        ui().refresh();
      }
    }, 200);
  }

  // ------------------------------------------------------------ REAL-LIFE MOMENTS & PROMOS
  var LIFE = [
    [/graduated/i, '🎓', 'my graduation'],
    [/got engaged|said yes/i, '💍', 'our engagement'],
    [/married|wedding/i, '💒', 'our wedding'],
    [/(gave birth|had a baby|welcomed|adopted a baby)/i, '👶', 'the new baby'],
    [/bought .*(house|home|apartment|condo|mansion|villa)/i, '🏡', 'my new home'],
    [/(got the job|was hired|I got a job|I'm now a|new job)/i, '💼', 'my new job'],
    [/promoted/i, '📈', 'my promotion'],
    [/broke up|divorced|dumped/i, '💔', 'my breakup'],
    [/(fired|laid off)/i, '📦', 'getting laid off'],
    [/adopted (a|an) (?!baby)/i, '🐾', 'my new pet'],
    [/(vacation|trip to|traveled to|backpacked|flew private)/i, '✈️', 'my trip'],
    [/(championship|won the|named an All-Star|Academy Award|Oscar|Grammy|Emmy|elected|platinum|box office)/i, '🏆', 'my big win'],
    [/bought a .*(car|truck|motorcycle|yacht|jet)/i, '🚗', 'my new ride'],
    [/(opened|launched|founded) /i, '🚀', 'my new venture'],
    [/(scandal|sued|caught|arrested|released from prison)/i, '🗞️', 'the recent drama']
  ];

  function lifeUpdates() {
    var s = S(), c = st(), out = [], seen = {};
    var add = function (icon, what, key, sub) {
      if (seen[what] || (c.shared || {})[key]) return;
      seen[what] = 1;
      out.push({ icon: icon, what: what, key: key, sub: sub || '' });
    };
    var pt = E.partner && E.partner();
    if (pt && pt.celeb) {
      add('💞', 'life with ' + pt.first + ' ' + pt.last + ' (#' + coupleTag(pt) + ')', 'celeb_couple_' + pt.id + '_' + s.year, 'Power couple content goes mega viral');
    } else if (pt) {
      add('❤️', 'life with ' + pt.first, 'couple_' + pt.id + '_' + s.year, 'Relationship update');
    }
    if (s.music && !s.music.retired && s.music.albums && s.music.albums.length) {
      var alb = s.music.albums[s.music.albums.length - 1];
      if (alb && alb.year >= s.year - 1) add('💿', 'my album "' + alb.title + '"', 'alb_' + alb.title + '_' + s.year, 'Promote your music');
    }
    if (s.acting && !s.acting.retired && s.acting.credits && s.acting.credits.length) {
      var cr = s.acting.credits[s.acting.credits.length - 1];
      if (cr && cr.year >= s.year - 1) add('🎬', 'starring in "' + cr.title + '"', 'film_' + cr.title + '_' + s.year, 'Behind-the-scenes buzz');
    }
    if (c.sentiment < 40) {
      add('📝', 'addressing the backlash against me', 'backlash_' + s.year, 'Try to rebuild public sentiment');
    }
    s.log.slice(-2).forEach(function (e) {
      (e.entries || []).forEach(function (x) {
        var t = x.t || '';
        if (/^(📣|💒 My|👶 My|🧳|🏥|🎉 My|📰|💬|🛡️|🗡️|📱)/.test(t) || /\bMy (friend|best friend|brother|sister|mother|father|son|daughter|coworker|partner|ex|grand\w+)\b/.test(t)) return;
        LIFE.forEach(function (L) { if (L[0].test(t)) add(L[1], L[2], L[2] + e.year, 'Real moment from your life'); });
      });
    });
    return out.slice(0, 5);
  }

  function shareLife(u) {
    var s = S(), c = st(), id = liveMain(c.acc.ig && live('ig') ? 'ig' : 'fb'), a = c.acc[id];
    if (!id) return done(nope('Join an active platform first.'));
    var postWithAngle = function (angle) {
      (c.shared = c.shared || {})[u.key] = 1;
      var close = s.people.filter(function (p) { return p.alive && p.age >= 10 && /friend|sibling|mother|father|grand|partner|spouse|child|fiance/.test(p.role); });
      var mult = (angle === 'spicy' ? 3.5 : angle === 'flex' ? 2.8 : angle === 'cryptic' ? 2.4 : 2.1) * buzzMult();
      var likes = Math.round(a.f * engagement() * mult + close.length * 5 + (s.fame || 0) * 40 + U.rand(15, 90));
      var gain = Math.round(likes * U.randf(0.05, 0.12));
      if (angle === 'spicy' && U.chance(0.26)) {
        var lost = Math.round(a.f * U.randf(0.02, 0.08));
        a.f = Math.max(0, a.f - lost);
        shiftSentiment(-8);
        if (TL.spotlight && TL.spotlight.on()) TL.spotlight.image(-4);
        E.fame(2); E.stat('happy', -4); sync();
        addFeedPost({ y: s.year, p: id, t: 'Spilled tea about ' + u.what, l: likes, c: 'oh the comments are WILD rn 🍿', bad: 1 });
        return done(bad('My spicy post about ' + u.what + ' started a massive argument online! Fame +2, lost ' + big(lost) + ' followers.'));
      }
      a.f += gain; a.yr++; a.posts++;
      if (angle === 'humble') {
        close.slice(0, 6).forEach(function (p) { E.rel(p, 2); });
        shiftSentiment(4);
        if (TL.spotlight && TL.spotlight.on()) TL.spotlight.image(3);
      } else if (angle === 'flex') {
        E.fame(1); shiftSentiment(1);
      } else if (angle === 'cryptic') {
        E.fame(2);
      } else {
        E.fame(2); shiftSentiment(-2);
      }
      E.stat('happy', 5); sync();
      var who = close.filter(function (p) { return p.rel >= 50; })[0];
      var cmt = angle === 'humble' ? (who ? who.first + ': so proud of you ❤️' : 'you deserve every bit of this ❤️')
        : angle === 'flex' ? 'main character energy 🔥🔥🔥'
        : angle === 'cryptic' ? 'WAIT WHAT DOES THIS MEAN?! 👀🔍'
        : 'WAIT SAY MORE 👀🍿';
      addFeedPost({ y: s.year, p: id, t: 'Posted about ' + u.what, l: likes, c: cmt, v: angle === 'spicy' || angle === 'cryptic' ? 1 : 0 });
      if (s.fame >= 25 || angle === 'spicy' || celebPartner()) {
        pushWorld({ icon: u.icon, who: me().first + ' ' + me().last, handle: handle(), text: 'Just shared an update about ' + u.what + ' — ' + big(likes) + ' likes already!', kind: 'player' });
      }
      return done(good('I posted about ' + u.what + ' on ' + pname(id) + '. ' + big(likes) + ' likes and +' + big(gain) + ' followers! Top comment: "' + cmt + '" ' + u.icon));
    };
    ui().choose(u.icon + ' Post about ' + u.what, 'How do you want to frame this on ' + pname(id) + '?', [
      { label: '🙏 Humble & heartfelt (sentiment + family love)', fn: function () { postWithAngle('humble'); } },
      { label: '💅 Flex & show off (big reach & likes)', fn: function () { postWithAngle('flex'); } },
      { label: '👀 Cryptic & mysterious (drives sleuths wild)', fn: function () { postWithAngle('cryptic'); } },
      { label: '🔥 Spicy / spill tea (viral upside, drama risk)', fn: function () { postWithAngle('spicy'); } }
    ]);
  }

  function promos() {
    var s = S(), out = [], ac = s.acting, mu = s.music;
    if (ac && ac.slate && ac.slate.length) { var film = ac.slate[0].title; out.push({ icon: '🎬', label: 'Promote "' + film + '"', sub: 'Boosts box office & buzz', fn: function () { ac.press = S().year; return 'I posted behind-the-scenes clips from "' + film + '". Fans are hyped.'; } }); }
    if (mu && mu.fans) out.push({ icon: '🎵', label: 'Tease my new music', sub: 'Turn followers into streaming fans', fn: function () { var n = Math.round(total() * U.randf(0.03, 0.08) + 80); mu.fans += n; return 'I teased a snippet of a new track. ' + big(n) + ' new fans started streaming me!'; } });
    s.assets.filter(function (a) { return a.kind === 'business'; }).slice(0, 2).forEach(function (b) { out.push({ icon: '🏪', label: 'Promote ' + b.name, sub: 'Drives real customers this year', fn: function () { b.hype = (b.hype || 0) + 2 + Math.min(4, Math.round(Math.log10(1 + total()) - 2)); return 'I posted about ' + b.name + '. Followers are lining up out the door!'; } }); });
    if (s.job && s.job.politics) out.push({ icon: '🗳️', label: 'Post a campaign message', sub: 'Boosts voter approval', fn: function () { var j = S().job; if (U.chance(0.72)) { j.perf = Math.min(100, (j.perf || 50) + 3); return 'My message to voters got shared thousands of times.'; } j.perf = Math.max(0, (j.perf || 50) - 3); return bad('Someone dug up an old post that contradicted it.'); } });
    if ((s.hoops && s.hoops.stage === 'pro') || (s.pro && s.pro.team)) out.push({ icon: '🏟️', label: 'Drop a season hype edit', sub: 'Fans eat it up', fn: function () { E.fame(1); return 'I posted a training montage edit. Fans are fired up for the season!'; } });
    return out;
  }

  function createPostMenu() {
    ui().menu('✍️ Create Post Studio', function () {
      var s = S(), c = st(), id = liveMain(), items = [];
      if (!id) return [{ info: true, html: '<p class="muted">Join an active platform first to start posting.</p>' }];
      items.push({
        info: true,
        html: '<div class="hb-arch">✍️ Posting as ' + U.esc(handle()) + '</div>' +
          '<p class="small muted">Main platform: <b>' + picon(id) + ' ' + pname(id) + '</b> · ' + (4 - count('sp_post_total')) + ' creator posts left this year' + (buzzMult() > 1.1 ? ' · 🔥 ' + buzzMult().toFixed(1) + 'x buzz active!' : '') + '</p>'
      });

      items.push({
        icon: '✨', label: 'Write a custom post' + (TL.nano && TL.nano.on() ? ' (Gemini Nano)' : ''),
        sub: count('sp_custom') >= 2 ? 'Posted twice this year' : 'Type anything and see live fan replies',
        disabled: count('sp_custom') >= 2 || c.breakY === s.year,
        onClick: customPost
      });

      var lu = lifeUpdates(), pr = promos();
      if (lu.length || pr.length) {
        items.push({ section: '🌟 Share From Your Real Life' });
        lu.forEach(function (u) {
          items.push({ icon: u.icon, label: 'Post about ' + u.what, sub: u.sub, disabled: c.breakY === s.year, onClick: function () { shareLife(u); } });
        });
        pr.forEach(function (q, i) {
          var key = 'sp_promo' + i;
          items.push({
            icon: q.icon, label: q.label, sub: q.sub,
            disabled: count(key) > 0 || c.breakY === s.year,
            onClick: function () {
              bump(key);
              var r = q.fn();
              c.acc[id].f += Math.round(total() * U.randf(0.008, 0.025) * buzzMult());
              sync(); done(r);
            }
          });
        });
      }

      var t = trend();
      if (t) {
        items.push({ section: '🔥 Ride the Viral Trend' });
        items.push({
          icon: '🔥', label: 'Jump on: ' + t,
          sub: count('sp_trend') ? 'Already joined this year\'s trend' : 'High viral upside on ' + pname(id),
          disabled: count('sp_trend') > 0 || c.breakY === s.year,
          onClick: function () { bump('sp_trend'); runPost(id, ['trend', '🔥', 'Join the trend', 'looks', [id], [], 0.02], true); }
        });
      }

      items.push({ section: '🎬 Creator Formats' });
      POST_FORMATS.forEach(function (p) {
        var target = p[4].filter(function (pid) { return c.acc[pid] && live(pid); })[0] || id;
        items.push({
          icon: p[1], label: p[2],
          sub: 'Best on ' + pname(target) + (c.niche && p[5].indexOf(c.niche) >= 0 ? ' · 🎯 matches ' + c.niche : '') + (p[6] >= 0.1 ? ' · ⚡ spicy' : ''),
          disabled: c.breakY === s.year || count('sp_post_total') >= 4,
          onClick: function () { runPost(target, p, false); }
        });
      });

      return items;
    });
  }

  // ------------------------------------------------------------ LIVE FEED (INTERACTIVE)
  function timeline() {
    var c = st();
    ui().menu('🌍 Live Feed', function () {
      var s = S(), y = s.year, items = [], liked = c.liked && c.liked.y === y ? c.liked : (c.liked = { y: y, ids: {} });
      var worldItems = (s.worldFeed || []).slice(0, 18);
      var playerBuzz = worldItems.filter(function (w) { return w.kind === 'player'; });
      var worldBuzz = worldItems.filter(function (w) { return w.kind !== 'player'; });

      function interactPost(key, whoName, text, personObj) {
        var id = liveMain();
        var opts = [
          { label: '❤️ Like it', fn: function () { liked.ids[key] = 'liked'; if (personObj) E.rel(personObj, 2); done('I liked ' + whoName + '\'s post.'); } },
          { label: '💬 Leave a supportive reply', fn: function () { liked.ids[key] = 'replied'; if (personObj) E.rel(personObj, 4); shiftSentiment(1); if (TL.spotlight && TL.spotlight.on()) TL.spotlight.image(1); done(good('I replied warmly to ' + whoName + '. Fans loved seeing the love.')); } },
          { label: '🔁 Quote-repost to my followers', fn: function () {
            liked.ids[key] = 'quoted';
            if (id) {
              var gain = Math.round(total() * U.randf(0.01, 0.03) + 40);
              c.acc[id].f += gain; sync();
              addFeedPost({ y: s.year, p: id, t: 'Quoted ' + whoName + ': "' + text.slice(0, 60) + '"', l: Math.round(gain * 11), c: 'facts!! 🔥' });
              done(good('I quote-reposted ' + whoName + ' to my followers! +' + big(gain) + ' followers. 🔁'));
            } else done('I shared ' + whoName + '\'s post.');
          } },
          { label: '😈 Clap back / start beef', fn: function () {
            liked.ids[key] = 'clapped back';
            if (personObj) E.rel(personObj, -10);
            E.karma(-1); E.fame(2); shiftSentiment(-4);
            if (id) { c.acc[id].f += Math.round(total() * 0.03 + 200); sync(); }
            done(bad('I clapped back at ' + whoName + ' in the quotes! Screenshots are flying everywhere. 🔥'));
          } }
        ];
        if (TL.nano && TL.nano.on()) {
          opts.push({
            label: '✨ Write a custom reply (Gemini Nano)',
            fn: function () {
              ui().prompt('💬 Reply to ' + whoName, '“' + text + '”', '', function (replyMsg) {
                if (!replyMsg) return;
                liked.ids[key] = 'replied';
                var s0 = S(), y0 = s0.year;
                var prompt = (TL.nano.context ? TL.nano.context() + '\n' : '') +
                  whoName + ' posted on social media: "' + text + '"\n' +
                  'The player replied: "' + replyMsg + '"\n' +
                  'Write a short, realistic reply back from ' + whoName + ' and a quick comment from another follower.';
                ui().toast('Sending reply…');
                TL.nano.ask(prompt, 130, function (aiRes) {
                  if (S() !== s0 || s0.year !== y0 || s0.dead) return;
                  if (personObj) E.rel(personObj, 3);
                  E.save(); ui().refresh();
                  (ui().safeAlert || ui().alert || function () {})('💬 Replies', aiRes || (whoName + ' liked your reply!'));
                }, 55);
              }, 160);
            }
          });
        }
        ui().choose('💬 ' + whoName, '“' + text + '”', opts);
      }

      if (playerBuzz.length) {
        items.push({ section: '🔴 Buzz About You' });
        playerBuzz.slice(0, 8).forEach(function (w) {
          var key = 'wf_' + w.id, done1 = liked.ids[key];
          var fakeLikes = big(Math.max(120, (s.fame || 10) * 850 + (w.id.charCodeAt(0) * 137)));
          items.push({
            icon: w.icon || '📰',
            label: w.text,
            sub: w.who + ' (' + (w.handle || '@feed') + ') · ❤️ ' + fakeLikes + ' · ' + w.y + (done1 ? ' · you ' + done1 : ''),
            disabled: !!done1,
            onClick: function () { interactPost(key, w.who, w.text, w.pid ? E.person(w.pid) : null); }
          });
        });
      }

      if (worldBuzz.length) {
        items.push({ section: '⭐ Celebrity & World Feed' });
        worldBuzz.slice(0, 8).forEach(function (w) {
          var key = 'wf_' + w.id, done1 = liked.ids[key];
          items.push({
            icon: w.icon || '🌍',
            label: w.text,
            sub: w.who + ' (' + (w.handle || '@world') + ') · ' + w.y + (done1 ? ' · you ' + done1 : ''),
            disabled: !!done1,
            onClick: function () { interactPost(key, w.who, w.text, w.pid ? E.person(w.pid) : null); }
          });
        });
      }

      var NEWS_POSTS = { promo: 'Some personal news: I got promoted! 🥂', laidoff: 'Laid off today. If anyone hears of anything, let me know 🙏', newjob: 'First day at the new job! 💼', married: 'Just married 💍', baby: 'Welcome to the world, little one 👶', moved: 'New city, new me 🧳', health: 'Rough few weeks, but I\'m on the mend 💛', retired: 'Officially retired! 🎉' };
      var friends = s.people.filter(function (p) { return p.alive && p.age >= 13 && /friend|sibling|mother|father|partner|spouse|child|ex|coworker|cousin|grand/.test(p.role); }).slice(0, 8);
      if (friends.length) {
        items.push({ section: '👥 Friends & Family' });
        friends.forEach(function (p) {
          var news = p.news && y - p.news[0] <= 1 ? NEWS_POSTS[p.news[1]] : null, md = TL.mind ? TL.mind.mood(p) : 'Content';
          var famStatus = p.fam && p.fam.partner && ['partner', 'fiance', 'spouse'].indexOf(p.role) < 0 ? 'Date night with ' + p.fam.partner.first + ' ❤️' : null;
          var text = news || (famStatus && U.chance(0.4) ? famStatus : null) || (md === 'Happy' ? U.pick(['Best weekend in a long time ☀️', 'Grateful for the little things.', 'Life’s been good lately ✨']) : md === 'Miserable' ? U.pick(['Some days are just hard.', 'Not doing great, ngl.']) : U.pick(['Busy week at work as a ' + (p.job || 'worker').toLowerCase() + ' ☕', 'Who else is watching the game tonight?', 'Throwback to the good old days 📸']));
          var done1 = liked.ids[p.id];
          items.push({
            icon: TL.actions.personIcon ? TL.actions.personIcon(p) : '👤',
            label: text,
            sub: p.first + ' ' + p.last + ' · ' + (TL.actions.roleLabel ? TL.actions.roleLabel(p) : p.role) + (done1 ? ' · you ' + done1 : ''),
            disabled: !!done1,
            onClick: function () { interactPost(p.id, p.first + ' ' + p.last, text, p); }
          });
        });
      }

      if (!items.length) items.push({ info: true, html: '<p class="muted">The feed is quiet so far. Live your life, meet people, and check back!</p>' });
      return items;
    });
  }

  // ------------------------------------------------------------ TRENDING & ONLINE BEEF
  function topics() {
    var s = S(), c = st(), y = s.year;
    if (c.topics && c.topics.y === y) return c.topics.l;
    var l = [], H = TL.history, P = TL.phone;
    var pt = celebPartner();
    if (pt) l.push({ k: 'pop', icon: '💞', t: '#' + coupleTag(pt) + ' is trending worldwide', what: '#' + coupleTag(pt) });
    if (trend()) l.push({ k: 'trend', icon: '🔥', t: trend(), what: trend() });
    if (H && H.moments) H.moments(y).forEach(function (m) { l.push({ k: 'news', icon: m[1], t: m[4], what: m[4], serious: /🕯️|📉|😷|🌊|☢️/.test(m[1]) }); });
    if (H && H.marketNews && H.marketNews(y)) l.push({ k: 'money', icon: '📈', t: H.marketNews(y).replace(/\.$/, ''), what: 'the stock market' });
    if (P && P.HITS && P.HITS[y]) l.push({ k: 'pop', icon: '🍿', t: '"' + P.HITS[y] + '" is the movie of the year', what: '"' + P.HITS[y] + '"' });
    if (P && P.OSCARS && P.OSCARS[y - 1]) l.push({ k: 'pop', icon: '🏆', t: '"' + P.OSCARS[y - 1] + '" won Best Picture', what: 'the Oscars' });
    if (y % 4 === 0 && E.country().name === 'United States') l.push({ k: 'politics', icon: '🗳️', t: 'The presidential election', what: 'the election', risky: true });
    if (y % 4 === 0 && y !== 2020) l.push({ k: 'sports', icon: '🥇', t: 'The Summer Olympics', what: 'the Olympics' });
    if (y % 4 === 2) l.push({ k: 'sports', icon: '⚽', t: 'The World Cup', what: 'the World Cup' });
    l.push(U.pick([
      { k: 'pop', icon: '💔', t: 'A celebrity breakup everyone has opinions on', what: 'the celebrity breakup' },
      { k: 'tech', icon: '📱', t: 'A new phone everyone is arguing about', what: 'the new phone' },
      { k: 'pop', icon: '🎤', t: 'A pop star\'s surprise album drop', what: 'the surprise album' }
    ]));
    c.topics = { y: y, l: l.slice(0, 6) };
    return c.topics.l;
  }

  function topicPost(t) {
    var c = st(), id = liveMain('tw');
    if (!id) return done(nope('Join an active platform first.'));
    if (count('sp_topic') >= 2) return done(nope('I\'ve posted enough takes this year.'));
    var takes = [
      { label: '💬 Share my honest take', stat: 'smarts', risk: t.risky ? 0.08 : 0.01, line: 'shared my take on ' + t.what },
      { label: t.serious ? '🕯️ Post a respectful tribute' : '😂 Make a joke about it', stat: t.serious ? null : 'smarts', risk: t.serious ? 0 : 0.05, line: t.serious ? 'posted a tribute about ' + t.what : 'joked about ' + t.what },
      { label: '🔥 Post a spicy hot take', stat: 'smarts', risk: t.serious ? 0.45 : t.risky ? 0.32 : 0.16, spicy: true, line: 'dropped a hot take about ' + t.what }
    ];
    ui().choose(t.icon + ' ' + t.t, 'Everyone on ' + pname(id) + ' is talking about it. What do I post?', takes.map(function (k) {
      return {
        label: k.label,
        fn: function () {
          bump('sp_topic');
          var s = S(), a = c.acc[id], q = k.stat ? E.statValue(k.stat) : 60;
          var score = U.clamp(q * 0.5 + U.rand(10, 40) + (id === 'tw' ? 10 : 0) + (k.spicy ? 15 : 0), 1, 100);
          var viral = U.chance(0.04 + score / 1100 + (k.spicy ? 0.06 : 0));
          if (k.risk && U.chance(k.risk)) {
            var lost = Math.round(a.f * U.randf(0.04, 0.14));
            a.f = Math.max(0, a.f - lost); c.drama = s.year; E.karma(-2); E.stat('happy', -6); shiftSentiment(-8);
            addFeedPost({ y: s.year, p: id, t: U.cap(k.line), l: Math.round(a.f * engagement()), c: U.pick(['read the room', 'deleted in 3… 2…']), bad: 1 });
            sync();
            return done(bad('I ' + k.line + ' on ' + pname(id) + '. It did NOT land. Lost ' + big(lost) + ' followers.'));
          }
          var likes = Math.round((a.f * engagement() * 1.8 + U.rand(10, 60)) * buzzMult() * (0.5 + score / 55) * (viral ? U.rand(12, 75) : 1));
          var gain = Math.round(likes * U.randf(0.04, 0.11));
          a.f += gain; if (viral) { E.fame(U.rand(1, 4)); react('viral'); }
          addFeedPost({ y: s.year, p: id, t: U.cap(k.line), l: likes, c: pickComment(score, id), v: viral ? 1 : 0 });
          sync();
          return done((viral ? good : function (x) { return x; })((viral ? '🚀 VIRAL! ' : '') + 'I ' + k.line + ' on ' + pname(id) + '. ' + big(likes) + ' likes, +' + big(gain) + ' followers.'));
        }
      };
    }));
  }

  function trendingAndBeefMenu() {
    ui().menu('🔥 Trending & Online Beef', function () {
      var s = S(), c = st(), items = [];
      items.push({ section: '🔥 Trending Right Now' });
      topics().forEach(function (t) {
        items.push({
          icon: t.icon, label: t.t,
          sub: 'Post a take on ' + t.what + (t.serious ? ' · handle with care' : t.risky ? ' · divisive' : ''),
          disabled: count('sp_topic') >= 2 || c.breakY === s.year || !liveMain(),
          onClick: function () { topicPost(t); }
        });
      });

      items.push({ section: '⚡ Online Beefs & Feuds' });
      if (c.feuds.length) {
        c.feuds.forEach(function (f) {
          if (f.status !== 'active') return;
          items.push({
            icon: '⚔️', label: 'Beef with ' + f.who + ' (' + f.handle + ')',
            sub: 'Heat: ' + f.heat + '/100 · Started ' + f.y + ' · Tap to respond or squash',
            onClick: function () { feudActions(f); }
          });
        });
      }
      items.push({
        icon: '🔥', label: 'Start an online beef for clout',
        sub: count('sp_beef') ? 'Already stirred the pot this year' : 'Subtweet an influencer or a real celebrity — huge viral upside, sentiment risk',
        disabled: count('sp_beef') > 0 || !liveMain() || c.breakY === s.year,
        onClick: startBeef
      });
      return items;
    });
  }

  function startBeef() {
    var s = S(), c = st(), id = liveMain('tw') || liveMain();
    var star = randomRealStar(celebPartner() ? celebPartner().first + ' ' + celebPartner().last : null);
    var infName = E.randomName(U.pick(['M', 'F']));
    var infFull = infName.first + ' ' + infName.last;
    var opts = [
      { label: '📱 Subtweet a rival influencer (' + infFull + ')', fn: function () { launchBeef(infFull, '@' + (infName.first + infName.last).toLowerCase(), false, id); } }
    ];
    if (star) {
      opts.push({ label: '⭐ Call out ' + star.first + ' ' + star.last + ' (' + star.job + ')', fn: function () { launchBeef(star.first + ' ' + star.last, '@' + (star.first + star.last).toLowerCase().replace(/[^a-z0-9]/g, ''), true, id); } });
    }
    ui().choose('🔥 Start an Online Beef', 'Who are you throwing shade at?', opts);
  }

  function launchBeef(who, hdl, isCeleb, id) {
    var s = S(), c = st(), a = c.acc[id];
    bump('sp_beef');
    var feud = { id: U.uid(), who: who, handle: hdl, celeb: isCeleb, y: s.year, heat: U.rand(55, 85), status: 'active' };
    c.feuds.unshift(feud);
    var gain = Math.round((a.f * 0.08 + (isCeleb ? 4500 : 800)) * U.randf(0.8, 1.5));
    a.f += gain; E.fame(isCeleb ? 4 : 2); shiftSentiment(-6);
    setBuzz('#' + me().last + 'Vs' + who.split(' ')[0], 'feuding with ' + who, 2.0);
    pushWorld({ icon: '⚔️', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: 'BEEF ALERT: ' + me().first + ' ' + me().last + ' just threw major shade at ' + who + ' on ' + pname(id) + '! Popcorn is out 🍿⚔️' });
    addFeedPost({ y: s.year, p: id, t: 'Threw shade at ' + who + ' 👀', l: Math.round(gain * 15), c: 'OH WE ARE SO BACK 🍿🔥', v: 1 });
    sync();
    done(good('⚔️ I started an online feud with ' + who + '! The timeline is on fire: +' + big(gain) + ' followers, Fame +' + (isCeleb ? 4 : 2) + '.'));
  }

  function feudActions(f) {
    var c = st(), id = liveMain('tw') || liveMain(), a = c.acc[id];
    ui().choose('⚔️ Beef with ' + f.who, 'The internet is watching every move. What\'s next?', [
      { label: '💣 Drop receipts & escalate', fn: function () {
        var win = U.chance(0.55);
        if (win) {
          var gain = Math.round((a ? a.f * 0.1 : 0) + (f.celeb ? 8000 : 1500));
          if (a) a.f += gain;
          f.status = 'won'; E.fame(3); shiftSentiment(5); sync();
          pushWorld({ icon: '🏆', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: me().first + ' ' + me().last + ' just dropped receipts and ENDED the feud with ' + f.who + '! 🏆🔥' });
          done(good('💣 My receipts completely won the internet over! ' + f.who + ' went silent. +' + big(gain) + ' followers!'));
        } else {
          var lost = a ? Math.round(a.f * 0.08) : 0;
          if (a) a.f = Math.max(0, a.f - lost);
          f.status = 'lost'; shiftSentiment(-12); E.stat('happy', -6); sync();
          done(bad(f.who + ' clapped back with even better receipts. Lost ' + big(lost) + ' followers. 💀'));
        }
      } },
      { label: '🤝 Squash the beef publicly', fn: function () {
        f.status = 'squashed'; shiftSentiment(8); E.karma(2);
        done(good('🤝 ' + f.who + ' and I squashed the beef publicly. Fans respected the maturity!'));
      } }
    ]);
  }

  // ------------------------------------------------------------ MONETIZATION: BRAND DEALS & MERCH
  var BRANDS = {
    Lifestyle: ['a luxury candle line', 'a meal-kit company', 'a mattress brand'],
    Comedy: ['a mobile game', 'a snack brand', 'a streaming service'],
    Fitness: ['a protein brand', 'an athleticwear label', 'a smartwatch'],
    Fashion: ['a streetwear label', 'a luxury sunglasses brand', 'a sneaker brand'],
    Food: ['a hot sauce brand', 'a delivery app', 'a cookware line'],
    Travel: ['a luxury luggage brand', 'a boutique hotel chain', 'an airline'],
    Gaming: ['an energy drink', 'a gaming headset brand', 'a PC maker'],
    Music: ['a headphone brand', 'a streaming app', 'a festival sponsor'],
    Sports: ['a sports drink', 'a sneaker brand', 'a recovery tech brand'],
    Beauty: ['a skincare line', 'a makeup brand', 'a hair-care line'],
    'Pop Culture': ['a streaming platform', 'a podcast network', 'a fashion app'],
    Tech: ['a VPN', 'a phone maker', 'an AI productivity app']
  };
  var SKETCHY = ['a mystery crypto token', 'a "detox" tea', 'a get-rich-quick course', 'a shady dropshipping store'];

  function offers() {
    var s = S(), c = st(), f = total();
    if (c.offers && c.offers.y === s.year) return c.offers.l;
    var l = [], n = f >= 1e6 ? 3 : f >= 50000 ? 2 : f >= 5000 ? 1 : 0;
    var pool = U.shuffle((BRANDS[c.niche] || BRANDS.Lifestyle).slice());
    for (var i = 0; i < n; i++) {
      var sk = U.chance(0.22), amb = !sk && f >= 250000 && U.chance(0.35);
      var pay = Math.round(f * U.randf(0.007, 0.022) * (c.niche && !sk ? 1.3 : 1) * (sk ? 1.8 : 1) * (amb ? 2.5 : 1) * (0.5 + engagement() * 10) / 100) * 100 + 300;
      l.push({ b: sk ? U.pick(SKETCHY) : pool[i % pool.length], pay: pay, sk: sk, amb: amb });
    }
    c.offers = { y: s.year, l: l };
    return l;
  }

  function takeDeal(o, how) {
    var s = S(), c = st();
    c.offers.l = c.offers.l.filter(function (q) { return q !== o; });
    var pay = o.pay;
    if (how === 'haggle') {
      if (U.chance(0.45 + engagement() * 2)) pay = Math.round(pay * U.randf(1.3, 1.8));
      else return done(bad(U.cap(o.b) + ' walked away from the table.'));
    }
    if (o.amb) {
      c.amb = { b: o.b, pay: pay, until: s.year + 2 };
      E.addMoney(E.$(pay));
      addFeedPost({ y: s.year, p: main(), t: 'Ambassador for ' + o.b, l: Math.round(total() * engagement() * 8), c: 'get that bag!! 👏' });
      return done(good('I\'m now a brand ambassador for ' + o.b + ': ' + E.fmt(E.$(pay)) + '/yr for 3 years! 🤝'));
    }
    E.addMoney(E.$(pay));
    if (o.sk) { c.sketchy = (c.sketchy || 0) + 1; shiftSentiment(-4); }
    addFeedPost({ y: s.year, p: main(), t: '#ad for ' + o.b, l: Math.round(total() * engagement() * 6), c: o.sk ? 'is this a scam? 💀' : 'ok the ad was actually funny' });
    return done(good('Sponsored post for ' + o.b + ' paid ' + E.fmt(E.$(pay)) + '. 💰'));
  }

  function dealsMenu() {
    var c = st();
    ui().menu('💰 Creator Business & Deals', function () {
      var s = S(), f = total(), items = [];
      var estFund = f >= 10000 ? E.$(Math.round(f * 0.01)) : 0;
      items.push({
        info: true,
        html: '<div class="hb-arch">💰 Creator Monetization</div>' +
          '<p class="small muted">Creator Fund: <b>' + (estFund ? E.fmt(estFund) + '/yr' : 'Unlocks at 10K followers') + '</b>' +
          (c.amb && c.amb.until >= s.year ? '<br>🤝 Ambassador for ' + U.esc(c.amb.b) + ' (' + E.fmt(E.$(c.amb.pay)) + '/yr through ' + c.amb.until + ')' : '') +
          (c.merch ? '<br>🛍️ ' + U.esc(c.merch.name) + ' (' + c.merch.kind + ') · earning ~' + E.fmt(E.$(c.merch.lastRev || 0)) + '/yr' : '') + '</p>'
      });

      items.push({ section: '🤝 Brand Deals' });
      var ol = offers();
      ol.forEach(function (o) {
        items.push({
          icon: o.amb ? '🤝' : o.sk ? '🚩' : '💼',
          label: U.cap(o.b) + (o.amb ? ' · ambassador' : ''),
          sub: (o.amb ? '3-year deal · ' : 'One post · ') + (o.sk ? 'pays huge, smells sketchy' : 'reputable brand'),
          right: E.fmt(E.$(o.pay)),
          onClick: function () {
            ui().choose('💼 ' + U.cap(o.b), 'Offer: ' + E.fmt(E.$(o.pay)) + (o.amb ? '/yr for 3 years' : ' for one post') + '.', [
              { label: 'Accept', fn: function () { takeDeal(o, 'yes'); } },
              { label: 'Negotiate for more', fn: function () { takeDeal(o, 'haggle'); } },
              { label: 'Decline', fn: function () { c.offers.l = c.offers.l.filter(function (q) { return q !== o; }); if (o.sk) E.karma(1); done('I passed on ' + o.b + '.'); } }
            ]);
          }
        });
      });
      if (!ol.length) items.push({ info: true, html: '<p class="small muted">' + (f < 5000 ? 'Brands start reaching out around 5K followers.' : 'No open brand offers left this year.') + '</p>' });

      items.push({ section: '🛍️ Creator Merch & Product Line' });
      if (!c.merch) {
        var cost = E.$(25000);
        items.push({
          icon: '🛍️', label: 'Launch my own brand / merch line',
          sub: f < 100000 ? 'Requires 100K+ followers' : 'Sell hoodies, skincare, energy drinks, or a fragrance to your fans every year',
          right: E.fmt(cost),
          disabled: f < 100000 || s.money < cost,
          onClick: function () {
            ui().choose('🛍️ Choose Your Product Line', 'Launch cost: ' + E.fmt(cost) + '. Earns passive yearly revenue scaled by your followers & sentiment.', [
              { label: '👕 Streetwear & Merch Drop', fn: function () { launchMerch('Streetwear & Merch', cost); } },
              { label: '🧴 Skincare / Beauty Line', fn: function () { launchMerch('Skincare & Beauty', cost); } },
              { label: '⚡ Creator Energy Drink', fn: function () { launchMerch('Energy Drink', cost); } },
              { label: '🌸 Signature Fragrance', fn: function () { launchMerch('Signature Fragrance', cost); } }
            ]);
          }
        });
      } else {
        items.push({
          icon: '🚀', label: 'Drop a limited-edition ' + c.merch.name + ' collection',
          sub: count('sp_merch') ? 'Dropped this year' : 'Promote a fresh drop to your followers for an instant payout',
          disabled: count('sp_merch') > 0,
          onClick: function () {
            bump('sp_merch');
            var dropRev = E.$(Math.round(total() * U.randf(0.012, 0.035) * (0.6 + c.sentiment / 100) * buzzMult()));
            E.addMoney(dropRev); c.merch.lastRev = (c.merch.lastRev || 0) + Math.round(dropRev / E.$(1));
            addFeedPost({ y: s.year, p: liveMain() || main(), t: 'Limited-edition ' + c.merch.name + ' drop! 🛍️', l: Math.round(total() * engagement() * 3), c: 'SOLD OUT IN 4 MINUTES 😭🔥' });
            done(good('🛍️ My limited-edition ' + c.merch.name + ' drop sold out! Earned ' + E.fmt(dropRev) + '.'));
          }
        });
      }
      return items;
    });
  }

  function launchMerch(kind, cost) {
    var s = S(), c = st();
    ui().prompt('🛍️ Name Your Brand', 'What will you call your ' + kind.toLowerCase() + ' brand?', me().last + ' Co.', function (nm) {
      var name = String(nm || '').trim() || (me().last + ' Co.');
      E.addMoney(-cost);
      c.merch = { name: name, kind: kind, launched: s.year, lastRev: 0 };
      E.fame(2);
      pushWorld({ icon: '🛍️', who: me().first + ' ' + me().last, handle: handle(), kind: 'player', text: 'I just launched ' + name + ' (' + kind + ')! Link in bio 🛍️✨' });
      done(good('🚀 Launched ' + name + ' (' + kind + ')! It will generate passive revenue every year.'));
    }, 36);
  }

  // ------------------------------------------------------------ PLATFORMS, PROFILE & ANALYTICS
  function join(id) {
    var s = S(), c = st();
    if (c.acc[id]) return done(nope('I already have ' + E.an(pname(id)) + ' account.'));
    var boost = c.pendingCelebBoost || 0;
    c.pendingCelebBoost = 0;
    var start = U.rand(10, 80) + (s.fame || 0) * U.rand(60, 320) + Math.round(total() * U.randf(0.08, 0.25)) + boost;
    c.acc[id] = { f: start, yr: 0, posts: 0, joined: s.year };
    sync();
    return done(good('I joined ' + pname(id) + ' as ' + handle() + '. ' + big(start) + ' people followed me right away!' + (boost ? ' (Massive celebrity dating buzz!)' : '')));
  }

  function platformsMenu() {
    ui().menu('📱 Platforms & Accounts', function () {
      var c = st(), ids = accounts(), items = [];
      items.push({ section: 'Your Accounts' });
      ids.forEach(function (id) {
        var a = c.acc[id];
        items.push({
          icon: picon(id),
          label: pname(id) + (a.ver ? ' ✔️' : ''),
          sub: big(a.f) + ' followers' + (live(id) ? ' · ' + U.plural(a.yr || 0, 'post') + ' this year' : ' · shut down'),
          onClick: function () { account(id); }
        });
      });
      var more = PLATS.filter(function (p) { return live(p[0]) && !c.acc[p[0]]; });
      if (more.length) {
        items.push({ section: 'Join Another Platform' });
        more.forEach(function (p) {
          items.push({ icon: picon(p[0]), label: 'Join ' + pname(p[0]), sub: U.cap(p[5]), onClick: function () { join(p[0]); } });
        });
      }
      return items;
    });
  }

  function account(id) {
    var c = st();
    ui().menu(picon(id) + ' ' + pname(id), function () {
      var a = c.acc[id], items = [{ info: true, html: '<div class="hb-arch">' + picon(id) + ' ' + U.esc(handle()) + (a.ver ? ' ✔️' : '') + '</div><p class="small muted">' + big(a.f) + ' followers · ' + U.plural(a.posts, 'post') + ' · joined ' + a.joined + '<br>' + U.cap(plat(id)[5]) + '.</p>' }];
      if (!live(id)) { items.push({ info: true, html: '<p class="muted">' + pname(id) + ' is a ghost town now.</p>' }); }
      else {
        POST_FORMATS.filter(function (p) { return p[4].indexOf(id) >= 0; }).forEach(function (p) {
          items.push({ icon: p[1], label: p[2], sub: (c.niche && p[5].indexOf(c.niche) >= 0 ? '🎯 fits ' + c.niche : 'Post directly on ' + pname(id)), onClick: function () { runPost(id, p, false); } });
        });
      }
      items.push({ icon: '🗑️', label: 'Delete my ' + pname(id) + ' account', danger: true, onClick: function () { delete c.acc[id]; if (!accounts().length) { c.platform = false; S().followers = 0; c.lastSynced = 0; } else sync(); ui().back(); done('I deleted my ' + pname(id) + ' account.'); } });
      return items;
    });
  }

  function profileAndSettingsMenu() {
    ui().menu('⚙️ Profile, PR & Wellbeing', function () {
      var s = S(), c = st(), f = total(), sent = sentiment(), items = [];
      items.push({
        icon: '✏️', label: 'Change my @handle',
        sub: 'Current: ' + handle(),
        onClick: function () {
          ui().prompt('✏️ New @handle', 'Choose your social media handle (letters/numbers/underscores):', handle().replace(/^@/, ''), function (val) {
            var clean = String(val || '').trim().toLowerCase().replace(/[^a-z0-9_.]/g, '');
            if (!clean) return;
            c.handle = '@' + clean.slice(0, 24);
            done(good('My handle is now ' + c.handle + '!'));
          }, 26);
        }
      });
      items.push({ icon: '🎯', label: c.niche ? 'Change my niche (' + c.niche + ')' : 'Pick a niche', sub: 'Focused accounts grow faster and earn 30% more from brands', onClick: pickNiche });
      if (sent.v < 55) {
        var prCost = E.$(Math.max(5000, Math.round(f * 0.02)));
        items.push({
          icon: '🧼', label: 'Hire a PR crisis team',
          sub: 'Sentiment is ' + sent.label + ' (' + sent.v + '/100) — clean up your image fast',
          right: E.fmt(prCost),
          disabled: s.money < prCost || count('sp_pr') > 0,
          onClick: function () {
            bump('sp_pr'); E.addMoney(-prCost); shiftSentiment(22); c.drama = 0;
            done(good('🧼 My PR team ran a masterclass image rehab campaign. Public sentiment is back up!'));
          }
        });
      }
      if (f >= 1000) items.push({ icon: '🤖', label: 'Buy bot followers', sub: 'Fast numbers, drags down engagement', disabled: count('sp_buy') > 0, onClick: buy });
      if (c.acc.tw && s.year >= 2023 && !c.acc.tw.ver) items.push({ icon: '✔️', label: 'Buy a blue check on X', right: E.fmt(E.$(96)) + '/yr', onClick: function () { E.addMoney(-E.$(96)); c.acc.tw.ver = s.year; c.paidCheck = 1; done('I paid for a blue check on X.'); } });
      items.push({ icon: '🌀', label: 'Doomscroll', sub: 'Lose three hours of your life', disabled: count('sp_doom') > 0, onClick: doomscroll });
      items.push({ icon: '🧘', label: c.breakY === s.year ? 'On a break this year' : 'Take a social media break', sub: 'Better mental health, slower growth', disabled: c.breakY === s.year, onClick: function () { c.breakY = s.year; E.stat('happy', 7); E.stat('health', 2); done(good('I logged off for the year. Slept better and felt human again. 🧘')); } });
      return items;
    });
  }

  function pickNiche() {
    var c = st();
    ui().choose('🎯 My Niche', 'Posts that fit your niche get a reach boost and brands pay 30% more.', NICHES.map(function (n) {
      return {
        label: n[1] + ' ' + n[0],
        fn: function () {
          var was = c.niche; c.niche = n[0];
          if (was && was !== n[0]) {
            var m = main(); if (m) c.acc[m].f = Math.round(c.acc[m].f * 0.94);
            sync(); return done('I rebranded from ' + was + ' to ' + n[0] + '. A few followers dipped, but the new crowd is locked in.');
          }
          done(good('My account is all about ' + n[0].toLowerCase() + ' now! ' + n[1]));
        }
      };
    }));
  }

  function buy() {
    var c = st(), n = U.pick([1000, 10000, 50000]), cost = E.$(Math.round(n * 0.012));
    ui().choose('🤖 Buy Followers', 'A sketchy site sells ' + big(n) + ' bot followers for ' + E.fmt(cost) + '. Engagement will drop and people can tell.', [
      { label: 'Buy ' + big(n), fn: function () { if (S().money < cost) return done(nope('I can\'t afford it.')); bump('sp_buy'); E.addMoney(-cost); c.fake = (c.fake || 0) + n; S().followers += n; sync(); done('+' + big(n) + ' bot followers overnight. 🤖'); } },
      { label: 'Never mind', fn: function () { done(null); } }
    ]);
  }

  function doomscroll() {
    bump('sp_doom');
    var r = U.rand(1, 4);
    E.stat('happy', -2);
    if (r === 1) { E.stat('smarts', 1); return done('I fell down a 3-hour history rabbit hole. At least I learned something.'); }
    if (r === 2) return done('I doomscrolled until 3 a.m. and now I know everything about a stranger\'s divorce.');
    if (r === 3) { E.stat('happy', -3); return done(bad('I compared my life to everyone\'s highlight reel for hours. I feel awful.')); }
    return done('I scrolled so long my phone asked if I was okay. 🌀');
  }

  function openPostThread(p) {
    ui().menu('💬 Post Comments', function () {
      var s = S(), c = st(), items = [];
      if (!p.replies) p.replies = buildPostReplies(p);
      items.push({
        info: true,
        html: '<div class="hb-arch">' + (p.v ? '🚀 ' : p.bad ? '😬 ' : picon(p.p, p.y) + ' ') + U.esc(p.t) + '</div>' +
          '<p class="small muted">' + pname(p.p, p.y) + ' · ' + p.y + ' · ❤️ ' + big(p.l) + ' · 🔁 ' + big(p.rep || 0) + ' · 💬 ' + big(p.cmts || p.replies.length) +
          (p.pinned ? '<br>📌 Pinned: ' + U.esc(p.pinned) : '') + '</p>'
      });

      items.push({ section: '💬 Top Comments (Tap to Interact)' });
      p.replies.forEach(function (r) {
        items.push({
          icon: r.kind === 'partner' ? '💞' : r.kind === 'friend' ? '👥' : r.kind === 'hater' ? '😡' : '💬',
          label: r.who + ' (' + r.handle + ')',
          sub: '“' + r.text + '” · ❤️ ' + big(r.likes) + (r.hearted ? ' · ❤️ by you' : '') + (p.pinnedId === r.id ? ' · 📌 Pinned' : ''),
          onClick: function () {
            var opts = [
              { label: '❤️ Heart comment', fn: function () { r.hearted = true; r.likes += U.rand(5, 50); shiftSentiment(1); done('I hearted ' + r.who + '\'s comment.'); } },
              { label: '📌 Pin comment to top', fn: function () { p.pinnedId = r.id; p.pinned = r.who + ': "' + r.text + '"'; done('Pinned ' + r.who + '\'s comment to the top!'); } }
            ];
            if (r.kind === 'hater') {
              opts.push({
                label: '🔥 Ratio / clap back at hater',
                fn: function () {
                  if (U.chance(0.65)) {
                    var g = Math.round(total() * 0.015 + 120);
                    var m0 = liveMain(); if (m0) { c.acc[m0].f += g; sync(); }
                    p.l += Math.round(g * 4); shiftSentiment(2);
                    done(good('I ratio\'d ' + r.who + ' in my own comments! +' + big(g) + ' followers. 🔥'));
                  } else {
                    shiftSentiment(-3); E.stat('happy', -3);
                    done(bad('The hater screenshotted my reply and got more likes than me. 💀'));
                  }
                }
              });
            }
            ui().choose('💬 ' + r.who, '“' + r.text + '”', opts);
          }
        });
      });

      items.push({ section: '⚡ Post Actions' });
      var boostCost = E.$(Math.max(500, Math.round(total() * 0.008)));
      items.push({
        icon: '🚀', label: 'Boost post (Paid Promo)',
        sub: p.boosted ? 'Already boosted' : 'Push this post to new audiences for more likes & followers',
        right: E.fmt(boostCost),
        disabled: !!p.boosted || s.money < boostCost,
        onClick: function () {
          p.boosted = true; E.addMoney(-boostCost);
          var gain = Math.round(total() * U.randf(0.03, 0.08) + U.rand(400, 2500));
          var m0 = liveMain(); if (m0) { c.acc[m0].f += gain; sync(); }
          p.l += Math.round(gain * 6);
          done(good('🚀 Promoted post reached new feeds! +' + big(gain) + ' followers.'));
        }
      });
      items.push({
        icon: '🗑️', label: 'Delete post',
        sub: p.bad ? 'Damage control — recover a little sentiment' : 'Remove from your grid',
        danger: true,
        onClick: function () {
          c.feed = c.feed.filter(function (x) { return x !== p; });
          if (p.bad) shiftSentiment(4);
          ui().back();
          done(p.bad ? 'Deleted the messy post. Sentiment nudged back up.' : 'Post deleted.');
        }
      });
      return items;
    });
  }

  function feedView() {
    var c = st();
    ui().menu('📰 My Posts', function () {
      if (!c.feed.length) return [{ info: true, html: '<p class="muted">Nothing posted yet.</p>' }];
      return c.feed.slice().reverse().map(function (p) {
        return {
          icon: p.v ? '🚀' : p.bad ? '😬' : picon(p.p, p.y),
          label: p.t,
          sub: pname(p.p, p.y) + ' · ' + p.y + ' · ❤️ ' + big(p.l) + ' · 💬 ' + big(p.cmts || 1) + ' · Tap to view comments',
          onClick: function () { openPostThread(p); }
        };
      });
    });
  }

  // ------------------------------------------------------------ CELEBRITY CONNECT (SLIDE INTO DMs / TAG)
  function celebConnectMenu() {
    ui().menu('🌟 Connect With Celebrities', function () {
      var s = S(), c = st(), items = [];
      items.push({
        info: true,
        html: '<div class="hb-arch">🌟 Celebrity Network</div>' +
          '<p class="small muted">Slide into a real star\'s DMs or tag them in a viral post. Higher followers, fame & sentiment improve your odds!</p>'
      });
      if (!TL.celebs || !TL.celebs.realPool) {
        items.push({ info: true, html: '<p class="muted">No celebrities active in this era.</p>' });
        return items;
      }
      var stars = U.shuffle(TL.celebs.realPool(null).slice(0, 45)).slice(0, 8);
      if (!stars.length) {
        items.push({ info: true, html: '<p class="muted">No celebrities available right now.</p>' });
        return items;
      }
      stars.forEach(function (st0) {
        var full = st0.first + ' ' + st0.last;
        var hdl = '@' + full.toLowerCase().replace(/[^a-z0-9]/g, '');
        items.push({
          icon: st0.celeb.icon || '⭐',
          label: full + ' ✔️',
          sub: st0.job + ' · Fame ' + st0.celeb.fame + (st0.celeb.bio ? ' · ' + st0.celeb.bio : ''),
          disabled: count('sp_celeb_dm') >= 2,
          onClick: function () {
            ui().choose(st0.celeb.icon + ' ' + full, 'How do you want to reach out on social media?', [
              { label: '💌 Slide into their DMs', fn: function () { interactCelebSocial(st0, 'dm', hdl); } },
              { label: '📣 Tag them in a viral shoutout / collab pitch', fn: function () { interactCelebSocial(st0, 'tag', hdl); } }
            ]);
          }
        });
      });
      return items;
    });
  }

  function interactCelebSocial(st0, mode, hdl) {
    bump('sp_celeb_dm');
    var s = S(), c = st(), id = liveMain();
    var full = st0.first + ' ' + st0.last;
    var fScore = Math.min(0.45, Math.log10(1 + total()) * 0.065);
    var chance = U.clamp(0.12 + fScore + (s.fame || 0) / 180 + (me().looks - 50) / 250 - (st0.celeb.fame - 50) / 220, 0.06, 0.85);
    if (U.chance(chance)) {
      var gain = Math.round((total() * 0.07 + st0.celeb.fame * 180) * U.randf(0.8, 1.5));
      if (id) { c.acc[id].f += gain; sync(); }
      E.fame(2); shiftSentiment(3);
      if (mode === 'dm') {
        pushInbox({
          icon: st0.celeb.icon || '⭐', from: full, handle: hdl, kind: 'celeb_dm',
          text: 'Hey!! Just saw your DM — I actually follow your stuff, you\'re hilarious 😂 Let\'s link up soon!'
        });
        pushWorld({ icon: '👀', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: full + ' just followed ' + me().first + ' ' + me().last + ' (' + handle() + ') back and fans are already shipping them 👀🔥' });
        done(good('🌟 ' + full + ' replied to your DM AND followed you back! Check your Inbox! +' + big(gain) + ' followers.'));
      } else {
        addFeedPost({ y: s.year, p: id || 'ig', t: 'Tagged ' + full + ' in a viral post ⭐', l: Math.round(gain * 14), c: full + ' commented: "wait this is actually fire 🔥🔥"', v: 1 });
        pushWorld({ icon: '🔥', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: full + ' just reposted ' + me().first + ' ' + me().last + '\'s post to millions of followers! 🔥' });
        done(good('🔥 ' + full + ' saw your tag, commented, AND reposted it! +' + big(gain) + ' followers!'));
      }
    } else {
      if (U.chance(0.25)) {
        shiftSentiment(-2);
        done(bad(full + ' left you on Seen and someone screenshotted it. Tough scene. 💀'));
      } else {
        done(full + '\'s inbox has 10,000 unread DMs — they didn\'t see it this time.');
      }
    }
  }

  // ------------------------------------------------------------ FANBASE & STAN ARMY
  function fanbaseMenu() {
    ui().menu('📣 Fanbase & Stan Army', function () {
      var s = S(), c = st(), f = total(), items = [];
      if (!c.fanbase) {
        items.push({
          info: true,
          html: '<div class="hb-arch">📣 Build Your Stan Army</div>' +
            '<p class="small muted">Once you hit 50K+ followers, name your fanbase! Loyal stans defend you from cancel culture, trend hashtags, and sell out your merch.</p>'
        });
        items.push({
          icon: '✨', label: 'Name my fanbase',
          sub: f < 50000 ? 'Unlocks at 50K followers' : 'Give your loyal fans an official fandom name',
          disabled: f < 50000,
          onClick: function () {
            ui().prompt('📣 Name Your Fanbase', 'What will your fans call themselves?', 'The ' + me().last + 's', function (nm) {
              var clean = String(nm || '').trim() || ('The ' + me().last + 's');
              c.fanbase = { name: clean.slice(0, 28), loyalty: 60, founded: s.year };
              shiftSentiment(5);
              pushWorld({ icon: '📣', who: me().first + ' ' + me().last, handle: handle(), kind: 'player', text: 'It\'s official — my fans are now called "' + c.fanbase.name + '"! Love y\'all forever 📣❤️' });
              done(good('📣 Your fanbase is officially "' + c.fanbase.name + '"! Loyalty starts at 60/100.'));
            }, 28);
          }
        });
        return items;
      }
      var fb = c.fanbase;
      items.push({
        info: true,
        html: '<div class="hb-arch">📣 ' + U.esc(fb.name) + ' · Loyalty ' + fb.loyalty + '/100</div>' +
          '<p class="small muted">Founded ' + fb.founded + ' · High loyalty protects you during drama and multiplies merch & promo drops.</p>'
      });
      items.push({
        icon: '🫂', label: 'Shout out fan edits & fanpages',
        sub: count('sp_fb_shout') ? 'Done this year' : 'Boost fanbase loyalty & sentiment',
        disabled: count('sp_fb_shout') > 0,
        onClick: function () {
          bump('sp_fb_shout');
          fb.loyalty = U.clamp(fb.loyalty + U.rand(6, 12), 0, 100);
          shiftSentiment(4);
          var id = liveMain(); if (id) { c.acc[id].f += Math.round(total() * 0.025); sync(); }
          done(good('📣 I reposted edits from ' + fb.name + '! They\'re crying in the quotes. Loyalty -> ' + fb.loyalty + '/100.'));
        }
      });
      items.push({
        icon: '🎤', label: 'Host a ' + fb.name + ' Spaces / Meetup Q&A',
        sub: count('sp_fb_meet') ? 'Hosted this year' : 'Big loyalty & follower boost',
        disabled: count('sp_fb_meet') > 0,
        onClick: function () {
          bump('sp_fb_meet');
          fb.loyalty = U.clamp(fb.loyalty + U.rand(8, 15), 0, 100);
          E.stat('happy', 6); shiftSentiment(5);
          var g = Math.round(total() * U.randf(0.03, 0.07) + 500);
          var id = liveMain(); if (id) { c.acc[id].f += g; sync(); }
          done(good('🎤 Hosted an unforgettable Q&A for ' + fb.name + '! +' + big(g) + ' followers, Loyalty ' + fb.loyalty + '/100.'));
        }
      });
      items.push({
        icon: '⚔️', label: 'Unleash ' + fb.name + ' on the timeline',
        sub: count('sp_fb_raid') ? 'Done this year' : 'Trend your name #1 worldwide — huge clout, spicy reputation risk',
        disabled: count('sp_fb_raid') > 0 || fb.loyalty < 50,
        onClick: function () {
          bump('sp_fb_raid');
          setBuzz('#' + fb.name.replace(/[^a-zA-Z0-9]/g, ''), 'stan army takeover', 2.0);
          E.fame(3); shiftSentiment(-5); E.karma(-2);
          var g = Math.round(total() * U.randf(0.05, 0.1) + 1200);
          var id = liveMain(); if (id) { c.acc[id].f += g; sync(); }
          pushWorld({ icon: '🔥', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: fb.name + ' have completely taken over the trending tab tonight — over 500K posts in 2 hours! 🔥' });
          done(good('⚔️ ' + fb.name + ' flooded the trending tab! +' + big(g) + ' followers, Fame +3.'));
        }
      });
      return items;
    });
  }

  // ------------------------------------------------------------ PODCAST STUDIO
  function podcastMenu() {
    ui().menu('🎙️ Podcast Studio', function () {
      var s = S(), c = st(), f = total(), items = [];
      if (!c.podcast) {
        var cost = E.$(5000);
        items.push({
          info: true,
          html: '<div class="hb-arch">🎙️ Launch Your Own Podcast</div>' +
            '<p class="small muted">Unlocks at 25K+ followers. Record episodes with celebrity guests or your partner, clip viral moments, and earn yearly sponsorship revenue!</p>'
        });
        items.push({
          icon: '🎙️', label: 'Start a podcast',
          sub: f < 25000 ? 'Requires 25K+ followers' : 'Pick a format and name your show',
          right: E.fmt(cost),
          disabled: f < 25000 || s.money < cost,
          onClick: function () {
            ui().choose('🎙️ Choose Your Podcast Format', 'Launch cost: ' + E.fmt(cost), [
              { label: '🍿 Pop Culture & Celebrity Tea', fn: function () { startPodcast('Pop Culture & Tea', cost); } },
              { label: '😂 Comedy & Chaotic Stories', fn: function () { startPodcast('Comedy & Chaos', cost); } },
              { label: '🎤 Deep Celebrity Interviews', fn: function () { startPodcast('Celebrity Interviews', cost); } },
              { label: '🏆 Sports, Money & Culture', fn: function () { startPodcast('Sports & Culture', cost); } }
            ]);
          }
        });
        return items;
      }
      var pod = c.podcast;
      items.push({
        info: true,
        html: '<div class="hb-arch">🎙️ ' + U.esc(pod.name) + '</div>' +
          '<p class="small muted">' + pod.kind + ' · <b>' + big(pod.listeners) + '</b> weekly listeners · ' + U.plural(pod.eps, 'episode') +
          (pod.lastRev ? ' · ~' + E.fmt(E.$(pod.lastRev)) + '/yr sponsors' : '') + '</p>'
      });
      items.push({
        icon: '🔴', label: 'Record a new episode',
        sub: count('sp_pod_ep') >= 2 ? 'Recorded 2 episodes this year' : 'Invite a celebrity guest, your partner, or go solo',
        disabled: count('sp_pod_ep') >= 2,
        onClick: recordPodcastEp
      });
      return items;
    });
  }

  function startPodcast(kind, cost) {
    var s = S(), c = st();
    ui().prompt('🎙️ Name Your Podcast', 'What is your show called?', 'Unfiltered with ' + me().first, function (nm) {
      var name = String(nm || '').trim() || ('Unfiltered with ' + me().first);
      E.addMoney(-cost);
      c.podcast = { name: name.slice(0, 40), kind: kind, listeners: Math.round(total() * 0.12 + 1500), eps: 1, launched: s.year, lastRev: 0 };
      E.fame(2);
      pushWorld({ icon: '🎙️', who: me().first + ' ' + me().last, handle: handle(), kind: 'player', text: 'Episode 1 of "' + c.podcast.name + '" is OUT NOW! Subscribe everywhere 🎙️🔥' });
      done(good('🎙️ Launched "' + c.podcast.name + '"! Starting with ' + big(c.podcast.listeners) + ' weekly listeners.'));
    }, 40);
  }

  function recordPodcastEp() {
    var s = S(), c = st(), pod = c.podcast, pt = E.partner && E.partner();
    var star = randomRealStar(pt ? pt.first + ' ' + pt.last : null);
    var opts = [
      { label: '🎙️ Solo hot-take / storytime episode', fn: function () { finishPodcastEp('solo', null, 1.0); } }
    ];
    if (pt) opts.push({ label: '💞 Bring ' + pt.first + (pt.celeb ? ' (Celebrity Partner!)' : '') + ' on the mic', fn: function () { finishPodcastEp('partner', pt, pt.celeb ? 2.4 : 1.35); } });
    if (star) opts.push({ label: '⭐ Invite ' + star.first + ' ' + star.last + ' (' + star.job + ')', fn: function () { finishPodcastEp('star', star, 1.9); } });
    ui().choose('🔴 Record Episode #' + (pod.eps + 1), 'Who is joining you on "' + pod.name + '"?', opts);
  }

  function finishPodcastEp(whoKind, guest, mult) {
    bump('sp_pod_ep');
    var s = S(), c = st(), pod = c.podcast, id = liveMain();
    pod.eps++;
    var newL = Math.round((pod.listeners * U.randf(0.1, 0.28) + total() * 0.02 + 1000) * mult);
    pod.listeners += newL;
    var fGain = Math.round(newL * U.randf(0.25, 0.55));
    if (id) { c.acc[id].f += fGain; sync(); }
    var guestName = guest ? (guest.first + ' ' + guest.last) : 'solo';
    if (whoKind === 'partner' && guest) E.rel(guest, 4);
    E.fame(mult >= 1.8 ? 3 : 1);
    addFeedPost({ y: s.year, p: id || 'yt', t: pod.name + ' Ep. ' + pod.eps + (guest ? ' ft. ' + guestName : ''), l: Math.round(newL * 2.5), c: 'CLIP OF THE YEAR 😭🎙️', v: mult >= 1.8 ? 1 : 0 });
    if (mult >= 1.8 && guest) {
      pushWorld({ icon: '🎙️', who: 'PopCrave', handle: '@PopCrave', kind: 'player', text: guestName + ' just went on "' + pod.name + '" with ' + me().first + ' ' + me().last + ' and the clips are going MEGA viral! 🎙️🔥' });
    }
    done(good('🎙️ Episode #' + pod.eps + (guest ? ' with ' + guestName : '') + ' dropped! +' + big(newL) + ' podcast listeners, +' + big(fGain) + ' followers.'));
  }

  function analytics() {
    var c = st();
    ui().menu('📊 Analytics & Posts', function () {
      var items = [], h = c.hist.slice(-12), top = Math.max.apply(null, h.map(function (q) { return q.f; }).concat([1])), sent = sentiment(), algo = algoStatus();
      items.push({
        info: true,
        html: '<div class="hb-arch">📊 ' + tier(total()) + ' · ' + sent.icon + ' ' + sent.label + ' (' + sent.v + '/100)</div>' +
          '<p class="small muted"><b>' + big(total()) + '</b> followers · ' + (engagement() * 100).toFixed(1) + '% eng · Algorithm: <b>' + algo.icon + ' ' + algo.label + '</b>' +
          (c.fanbase ? '<br>📣 Fanbase: <b>' + U.esc(c.fanbase.name) + '</b> (Loyalty ' + c.fanbase.loyalty + '/100)' : '') +
          (c.fake ? ' · ~' + big(c.fake) + ' bots' : '') + '</p>'
      });
      items.push({ icon: '📰', label: 'My Posts & Comments (' + c.feed.length + ')', sub: c.feed.length ? 'Tap any post to read comments, pin, clap back or boost' : 'Nothing posted yet', onClick: feedView });
      if (h.length) {
        items.push({ section: 'Follower Growth' });
        h.forEach(function (q) {
          var w = Math.max(2, Math.round(q.f / top * 100));
          items.push({ info: true, html: '<div class="minibar wide"><span>' + q.y + ' · ' + big(q.f) + '</span><span class="track"><span class="fill hi" style="width:' + w + '%"></span></span></div>' });
        });
      }
      var bestP = c.feed.slice().sort(function (a, b) { return (b.l || 0) - (a.l || 0); })[0];
      if (bestP) {
        items.push({ section: 'Top Post' });
        items.push({ icon: '🏆', label: bestP.t, sub: pname(bestP.p, bestP.y) + ' · ' + bestP.y + ' · ❤️ ' + big(bestP.l) + ' likes', onClick: function () { openPostThread(bestP); } });
      }
      items.push({ section: 'By Platform' });
      accounts().forEach(function (id) {
        var a = c.acc[id];
        items.push({ icon: picon(id), label: pname(id) + (a.ver ? ' ✔️' : ''), sub: big(a.f) + ' followers · ' + U.plural(a.posts, 'post'), right: Math.round(a.f / Math.max(1, total()) * 100) + '%' });
      });
      return items;
    });
  }

  // ------------------------------------------------------------ NATIVE SOCIAL MEDIA APP UI
  var activeTab = 'feed';

  function fmtPost(t) {
    return U.esc(String(t || '')).replace(/(#[A-Za-z0-9_]+|@[A-Za-z0-9_.]+)/g, '<span class="soc-tag">$1</span>');
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/);
    return ((parts[0] ? parts[0][0] : '') + (parts[1] ? parts[1][0] : '')).toUpperCase() || '?';
  }

  function submitInlinePost(text) {
    var s = S(), c = st(), id = liveMain();
    var body = String(text || '').trim();
    if (!body) return;
    if (!id) return done(nope('Join an active platform first.'));
    if (c.breakY === s.year) return done(nope('I\'m on a social media break this year.'));
    if (count('sp_custom') >= 4) return done(nope('I\'ve posted enough custom posts this year.'));
    bump('sp_custom');
    var a = c.acc[id];
    var bm = buzzMult();
    var viral = U.chance(U.clamp(0.14 * bm, 0.08, 0.45));
    var likes = Math.round((a.f * engagement() * 2.4 + (s.fame || 0) * 55 + U.rand(25, 250)) * bm * (viral ? U.rand(8, 36) : 1));
    var gain = Math.max(10, Math.round(likes * U.randf(0.05, 0.13)));
    a.f += gain; a.yr++; a.posts++;
    if (viral) E.fame(2);
    var pt = celebPartner();
    addFeedPost({ y: s.year, p: id, t: body.slice(0, 180), l: likes, c: viral ? 'GOING VIRAL RN 🚀' : U.pick(COMMENTS_GOOD), v: viral ? 1 : 0 });
    if (viral || s.fame >= 30 || pt) {
      pushWorld({ icon: '📱', who: me().first + ' ' + me().last, handle: handle(), kind: 'player', text: body.slice(0, 140) });
    }
    sync();
    E.log('📱 Posted on ' + pname(id) + ': "' + body.slice(0, 60) + '" (+' + big(gain) + ' followers).');
    E.save();
    if (ui().toast) ui().toast((viral ? '🚀 VIRAL! ' : '📱 Posted! ') + big(likes) + ' likes · +' + big(gain) + ' followers', viral ? 'good' : '');
    if (ui().refreshSheet) ui().refreshSheet();
  }

  function buildStories() {
    var s = S(), c = st(), seen = c.seenStories && c.seenStories.y === s.year ? c.seenStories.ids : (c.seenStories = { y: s.year, ids: {} }).ids;
    var list = [{ id: 'me', add: true, ico: '➕', name: 'Your Story', ring: 'add' }];
    var pt = celebPartner();
    if (pt) {
      var cpl = coupleTag(pt);
      list.push({
        id: 'pt_' + pt.id, ico: pt.celeb.icon || '💞', name: pt.first, ring: seen['pt_' + pt.id] ? 'seen' : 'celeb',
        who: pt.first + ' ' + pt.last + ' ✔️', person: pt,
        text: U.pick([
          'Backstage right now — wishing ' + handle() + ' was here ❤️ #' + cpl,
          'Date night fit check with ' + handle() + ' ✨📸',
          'Can\'t believe #' + cpl + ' is still trending 😭❤️'
        ])
      });
    }
    list.push({
      id: 'popcrave', ico: '🚨', name: 'PopCrave', ring: seen.popcrave ? 'seen' : '',
      who: 'PopCrave ✔️',
      text: pt ? 'POLL: Are #' + coupleTag(pt) + ' the cutest couple of ' + s.year + '? 94% voted YES! 🔥'
        : (trend() ? 'EVERYONE is doing ' + trend() + ' right now — have you posted yours yet? 🔥' : 'Celebrity news is heating up across timelines today! 🍿')
    });
    var fr = s.people.filter(function (p) { return p.alive && p.age >= 13 && p.id !== (pt && pt.id) && /best friend|friend|sibling/.test(p.role); }).slice(0, 3);
    fr.forEach(function (p) {
      list.push({
        id: 'fr_' + p.id, ico: initials(p.first + ' ' + p.last), name: p.first, ring: seen['fr_' + p.id] ? 'seen' : '',
        who: p.first + ' ' + p.last, person: p,
        text: U.pick(['Coffee run before work ☕', 'Weekend vibes with the crew ✨', 'Throwback pic from last summer 📸', 'Who\'s free tonight?? 👀'])
      });
    });
    return list;
  }

  function watchStory(stItem) {
    var s = S(), c = st();
    if (stItem.add) {
      var id = liveMain('ig') || liveMain('snap') || liveMain();
      if (!id) return done(nope('Join an active platform first.'));
      if (count('sp_story') >= 2) return done(nope('I already posted two stories this year.'));
      bump('sp_story');
      var a = c.acc[id];
      var views = Math.round((a.f * engagement() * 2.2 + U.rand(20, 150)) * buzzMult());
      var gain = Math.max(5, Math.round(views * 0.04));
      a.f += gain; a.yr++; sync();
      if (ui().toast) ui().toast('📸 Story posted! ' + big(views) + ' views · +' + big(gain) + ' followers', 'good');
      if (ui().refreshSheet) ui().refreshSheet();
      return;
    }
    (c.seenStories = c.seenStories && c.seenStories.y === s.year ? c.seenStories : { y: s.year, ids: {} }).ids[stItem.id] = 1;
    ui().choose('⭕ ' + stItem.who + '\'s Story', '“' + stItem.text + '”', [
      { label: '❤️ React with a heart', fn: function () { if (stItem.person) E.rel(stItem.person, 2); if (ui().toast) ui().toast('Sent ❤️ to ' + stItem.who + '\'s story'); if (ui().refreshSheet) ui().refreshSheet(); } },
      { label: '🔥 Reply "fire!!"', fn: function () { if (stItem.person) E.rel(stItem.person, 3); if (ui().toast) ui().toast('Replied to ' + stItem.who + '\'s story'); if (ui().refreshSheet) ui().refreshSheet(); } },
      { label: 'Close', fn: function () { if (ui().refreshSheet) ui().refreshSheet(); } }
    ]);
  }

  function buildTimelineFeed() {
    var s = S(), c = st(), out = [];
    // 1. Player's own recent posts (newest first)
    c.feed.slice(-6).reverse().forEach(function (p) {
      out.push({
        key: 'my_' + p.id, mine: true, postObj: p,
        who: me().first + ' ' + me().last, handle: handle(),
        ver: accounts().some(function (id) { return c.acc[id].ver; }),
        av: initials(me().first + ' ' + me().last), avCls: '',
        plat: pname(p.p, p.y), y: p.y, text: p.t,
        likes: p.l || 0, reps: p.rep || 0, cmts: p.cmts || (p.replies ? p.replies.length : 1),
        preview: p.pinned ? '📌 ' + p.pinned : (p.replies && p.replies[0] ? p.replies[0].who + ': "' + p.replies[0].text + '"' : p.c),
        viral: !!p.v, bad: !!p.bad
      });
    });
    // 2. World & Buzz feed
    (s.worldFeed || []).slice(0, 12).forEach(function (w) {
      var baseL = Math.max(180, (s.fame || 10) * 920 + ((w.id || 'a').charCodeAt(0) * 193));
      out.push({
        key: 'wf_' + w.id, mine: false, person: w.pid ? E.person(w.pid) : null,
        who: w.who || 'Feed', handle: w.handle || '@feed',
        ver: /PopCrave|DeuxMoi|Tabloid|Fashion|Daily|TMZ|✔️/.test(w.who || ''),
        av: w.icon || initials(w.who), avCls: w.kind === 'player' ? 'celeb' : 'news',
        plat: w.kind === 'player' ? '🔴 Buzz' : '🌍 World', y: w.y || s.year, text: w.text,
        likes: baseL, reps: Math.round(baseL * 0.16), cmts: Math.round(baseL * 0.04),
        viral: w.kind === 'player'
      });
    });
    // 3. Friends & Family posts
    var NEWS_POSTS = { promo: 'Some personal news: I got promoted! 🥂', laidoff: 'Laid off today. If anyone hears of anything, let me know 🙏', newjob: 'First day at the new job! 💼', married: 'Just married 💍', baby: 'Welcome to the world, little one 👶', moved: 'New city, new me 🧳', health: 'Rough few weeks, but I\'m on the mend 💛', retired: 'Officially retired! 🎉' };
    s.people.filter(function (p) { return p.alive && p.age >= 13 && /friend|sibling|mother|father|partner|spouse|child/.test(p.role); }).slice(0, 4).forEach(function (p) {
      var news = p.news && s.year - p.news[0] <= 1 ? NEWS_POSTS[p.news[1]] : null;
      var txt = news || (p.celeb ? 'Shooting something huge this week 🎬✨ #' + coupleTag(p) : U.pick(['Best weekend in a long time ☀️', 'Grateful for my people ❤️', 'Busy week at work ☕', 'Throwback to good times 📸']));
      var l0 = p.celeb ? Math.round((p.celeb.fame || 50) * 4200) : U.rand(18, 240);
      out.push({
        key: 'fr_' + p.id + '_' + s.year, mine: false, person: p,
        who: p.first + ' ' + p.last, handle: '@' + (p.first + p.last).toLowerCase().replace(/[^a-z0-9]/g, ''),
        ver: !!p.celeb, av: p.celeb ? (p.celeb.icon || '⭐') : initials(p.first + ' ' + p.last),
        avCls: p.celeb ? 'celeb' : 'friend', plat: TL.actions.roleLabel ? TL.actions.roleLabel(p) : p.role,
        y: s.year, text: txt, likes: l0, reps: Math.round(l0 * 0.09), cmts: Math.max(2, Math.round(l0 * 0.05))
      });
    });
    return out;
  }

  function renderPostCardHTML(post, likedMap) {
    var stL = likedMap[post.key] || {};
    var likeCount = post.likes + (stL.liked ? 1 : 0);
    var repCount = post.reps + (stL.reposted ? 1 : 0);
    return '<div class="soc-post' + (post.viral ? ' viral' : '') + (post.bad ? ' bad' : '') + '" data-key="' + U.esc(post.key) + '">' +
      '<div class="soc-p-head">' +
        '<div class="soc-av-sm ' + (post.avCls || '') + '">' + U.esc(post.av) + '</div>' +
        '<div class="soc-p-meta">' +
          '<div class="soc-p-name">' + U.esc(post.who.replace(/\s*✔️/g, '')) + (post.ver ? '<span class="soc-ver">✓</span>' : '') + '</div>' +
          '<div class="soc-p-hdl">' + U.esc(post.handle) + ' · ' + post.y + '</div>' +
        '</div>' +
        '<span class="soc-p-plat">' + U.esc(post.plat) + '</span>' +
      '</div>' +
      '<div class="soc-p-body">' + fmtPost(post.text) + '</div>' +
      (post.preview ? '<div class="soc-p-preview">💬 ' + U.esc(post.preview) + '</div>' : '') +
      '<div class="soc-actions">' +
        '<button type="button" class="soc-act' + (stL.liked ? ' liked' : '') + '" data-act="like">' + (stL.liked ? '❤️' : '🤍') + ' ' + big(likeCount) + '</button>' +
        '<button type="button" class="soc-act" data-act="comment">💬 ' + big(post.cmts) + '</button>' +
        '<button type="button" class="soc-act' + (stL.reposted ? ' reposted' : '') + '" data-act="repost">🔁 ' + big(repCount) + '</button>' +
        (post.mine
          ? '<button type="button" class="soc-act" data-act="manage">⚡ Manage</button>'
          : '<button type="button" class="soc-act" data-act="roast">🔥 Clap Back</button>') +
      '</div>' +
    '</div>';
  }

  function buildSocialAppItem() {
    var s = S(), c = st(), ids = accounts(), f = total();
    var sent = sentiment(), algo = algoStatus(), pt = celebPartner(), unread = unreadCount();
    var verified = ids.some(function (id) { return c.acc[id].ver; });
    var likedMap = c.likedMap && c.likedMap.y === s.year ? c.likedMap.m : (c.likedMap = { y: s.year, m: {} }).m;
    var stories = buildStories();
    var feedPosts = buildTimelineFeed();
    var topTrends = topics();
    var starsList = (TL.celebs && TL.celebs.realPool) ? TL.celebs.realPool(null).slice(0, 6) : [];
    var myPosts = c.feed.slice().reverse();

    var html = '<div class="soc-wrap">';
    // Sticky 4-tab App Bar
    html += '<div class="soc-tabs">' +
      '<button type="button" class="soc-tab' + (activeTab === 'feed' ? ' active' : '') + '" data-tab="feed">🏠 Feed</button>' +
      '<button type="button" class="soc-tab' + (activeTab === 'explore' ? ' active' : '') + '" data-tab="explore">🔥 Explore</button>' +
      '<button type="button" class="soc-tab' + (activeTab === 'inbox' ? ' active' : '') + '" data-tab="inbox">📥 Inbox' + (unread ? '<span class="soc-badge">' + unread + '</span>' : '') + '</button>' +
      '<button type="button" class="soc-tab' + (activeTab === 'profile' ? ' active' : '') + '" data-tab="profile">👤 Profile</button>' +
    '</div>';

    if (activeTab === 'feed') {
      // Gemini Nano Live AI Engine bar
      if (nanoOn()) {
        html += '<div class="soc-trend" style="padding:8px 12px">' +
          '<div class="soc-trend-vol">✨ <b>Gemini Nano</b> is running your feed &amp; comments' + (nanoBusy.feed ? ' (generating…)' : '') + '</div>' +
          '<button type="button" class="soc-chip" data-quick="airefresh"' + (nanoBusy.feed ? ' disabled' : '') + '>' + (nanoBusy.feed ? '⏳…' : '✨ Refresh') + '</button>' +
        '</div>';
      }

      // Stories Bar
      html += '<div class="soc-stories">' + stories.map(function (st0, idx) {
        return '<button type="button" class="soc-story" data-story="' + idx + '">' +
          '<div class="soc-ring ' + (st0.ring || '') + '"><div class="soc-av">' + U.esc(st0.ico) + '</div></div>' +
          '<span class="soc-story-lbl">' + U.esc(st0.name) + '</span>' +
        '</button>';
      }).join('') + '</div>';

      // Celebrity Couple Buzz Hero Banner
      if (pt) {
        var cpl = coupleTag(pt);
        html += '<button type="button" class="soc-banner" data-nav="celebCouple">' +
          '<span class="soc-banner-ico">💞</span>' +
          '<span class="soc-banner-txt"><div class="soc-banner-title">#' + U.esc(cpl) + ' Trending · ' + buzzMult().toFixed(1) + 'x Buzz</div>' +
          '<div class="soc-banner-sub">Soft/Hard launch, Couple Live Q&A, Vlog & Deals with ' + U.esc(pt.first) + ' ›</div></span>' +
        '</button>';
      }

      // Inline Quick Composer
      html += '<div class="soc-composer">' +
        '<div class="soc-comp-top">' +
          '<div class="soc-av-sm">' + U.esc(initials(me().first + ' ' + me().last)) + '</div>' +
          '<textarea class="soc-input" rows="2" maxlength="180" placeholder="' + (c.breakY === s.year ? 'On a social media break this year…' : 'What\'s happening on ' + pname(liveMain() || main()) + '?') + '"' + (c.breakY === s.year ? ' disabled' : '') + '></textarea>' +
        '</div>' +
        '<div class="soc-comp-bar">' +
          '<div class="soc-comp-chips">' +
            (nanoOn() ? '<button type="button" class="soc-chip" data-quick="aidraft">✨ AI Draft</button>' : '') +
            '<button type="button" class="soc-chip" data-quick="reel">🎬 Reel</button>' +
            '<button type="button" class="soc-chip" data-quick="live">🎥 Live</button>' +
            '<button type="button" class="soc-chip" data-quick="studio">🎛️ Studio</button>' +
          '</div>' +
          '<button type="button" class="soc-post-btn" data-quick="post"' + (c.breakY === s.year ? ' disabled' : '') + '>Post</button>' +
        '</div>' +
      '</div>';

      // Scrollable Social Post Cards
      feedPosts.forEach(function (post) { html += renderPostCardHTML(post, likedMap); });
    } else if (activeTab === 'explore') {
      html += '<div class="section">🔥 Trending Worldwide</div>';
      topTrends.forEach(function (t, i) {
        var vol = big(Math.round((8 - i) * 185000 + (s.fame || 10) * 1200));
        html += '<div class="soc-trend">' +
          '<div><div class="soc-trend-rank">#' + (i + 1) + ' Trending · ' + U.esc(t.k || 'World') + '</div>' +
          '<div class="soc-trend-name">' + t.icon + ' ' + U.esc(t.t) + '</div>' +
          '<div class="soc-trend-vol">' + vol + ' posts</div></div>' +
          '<button type="button" class="soc-post-btn" data-trend="' + i + '">Post</button>' +
        '</div>';
      });
      html += '<div class="section">🌟 Connect With Celebrities</div>';
      starsList.forEach(function (st0, i) {
        html += '<div class="soc-trend">' +
          '<div><div class="soc-p-name">' + (st0.celeb.icon || '⭐') + ' ' + U.esc(st0.first + ' ' + st0.last) + '<span class="soc-ver">✓</span></div>' +
          '<div class="soc-trend-vol">' + U.esc(st0.job) + ' · Fame ' + st0.celeb.fame + '</div></div>' +
          '<button type="button" class="soc-chip" data-star="' + i + '">💌 DM / Tag</button>' +
        '</div>';
      });
      html += '<div class="soc-grid" style="margin-top:4px">' +
        '<button type="button" class="soc-tile" data-nav="beef"><div class="soc-tile-t">⚔️ Online Beefs</div><div class="soc-tile-s">Start or escalate feuds</div></button>' +
        '<button type="button" class="soc-tile" data-nav="celebConnect"><div class="soc-tile-t">🌟 Browse More Stars</div><div class="soc-tile-s">Slide into DMs & tags</div></button>' +
      '</div>';
    } else if (activeTab === 'inbox') {
      html += '<div class="section">📥 Direct Messages (' + unread + ' unread)</div>';
      if (!c.inbox.length) {
        html += '<div class="soc-post"><div class="soc-p-body muted">No DMs yet. Post content, connect with stars, or date a celebrity to fill your inbox!</div></div>';
      } else {
        c.inbox.forEach(function (m, i) {
          html += '<button type="button" class="soc-dm' + (m.read ? '' : ' unread') + '" data-dm="' + i + '">' +
            '<div class="soc-av-sm ' + (m.kind === 'celeb_partner' || m.kind === 'celeb_dm' ? 'celeb' : '') + '">' + U.esc(m.icon || '📩') + '</div>' +
            '<div class="soc-p-meta">' +
              '<div class="soc-p-name">' + U.esc(m.from) + ' <span class="soc-p-hdl">' + U.esc(m.handle) + ' · ' + m.y + '</span></div>' +
              '<div class="soc-p-hdl" style="color:var(--text)">' + U.esc(m.text.slice(0, 88)) + (m.text.length > 88 ? '…' : '') + '</div>' +
            '</div>' +
            (m.read ? '' : '<span class="soc-dm-dot"></span>') +
          '</button>';
        });
      }
    } else {
      // Profile Tab
      html += '<div class="soc-prof-card">' +
        '<div class="soc-cover"></div>' +
        '<div class="soc-prof-body">' +
          '<div class="soc-prof-top">' +
            '<div class="soc-prof-av">' + U.esc(initials(me().first + ' ' + me().last)) + '</div>' +
            '<button type="button" class="soc-prof-edit" data-nav="settings">⚙️ Edit Profile</button>' +
          '</div>' +
          '<div class="soc-prof-name">' + U.esc(me().first + ' ' + me().last) + (verified ? '<span class="soc-ver">✓</span>' : '') + '</div>' +
          '<div class="soc-p-hdl">' + U.esc(handle()) + ' · ' + tier(f) + (c.niche ? ' · ' + c.niche : '') + '</div>' +
          '<div class="soc-prof-bio">' +
            (pt ? '💞 ' + U.esc('#' + coupleTag(pt)) + ' · ' : '') +
            algo.icon + ' ' + algo.label + ' · ' + (engagement() * 100).toFixed(1) + '% engagement' +
            (c.fanbase ? ' · 📣 ' + U.esc(c.fanbase.name) + ' (' + c.fanbase.loyalty + '/100)' : '') +
          '</div>' +
          '<div class="soc-stats">' +
            '<div><div class="soc-stat-v">' + c.feed.length + '</div><div class="soc-stat-k">Posts</div></div>' +
            '<div><div class="soc-stat-v">' + big(f) + '</div><div class="soc-stat-k">Followers</div></div>' +
            '<div><div class="soc-stat-v">' + sent.icon + ' ' + sent.v + '</div><div class="soc-stat-k">' + sent.label + '</div></div>' +
          '</div>' +
          '<div class="soc-pills">' +
            ids.map(function (id) { return '<button type="button" class="soc-pill hi" data-plat="' + id + '">' + picon(id) + ' ' + pname(id) + ' · ' + big(c.acc[id].f) + '</button>'; }).join('') +
            '<button type="button" class="soc-pill" data-nav="platforms">➕ Platforms</button>' +
          '</div>' +
        '</div>' +
      '</div>';

      // Creator Empire Quick Tiles
      html += '<div class="soc-grid">' +
        (pt ? '<button type="button" class="soc-tile" data-nav="celebCouple"><div class="soc-tile-t">💞 #' + U.esc(coupleTag(pt)) + '</div><div class="soc-tile-s">Couple Buzz Studio</div></button>' : '') +
        '<button type="button" class="soc-tile" data-nav="deals"><div class="soc-tile-t">💰 Deals & Merch</div><div class="soc-tile-s">' + (offers().length ? offers().length + ' offers' : 'Creator fund & brand') + '</div></button>' +
        '<button type="button" class="soc-tile" data-nav="podcast"><div class="soc-tile-t">🎙️ ' + (c.podcast ? U.esc(c.podcast.name) : 'Podcast') + '</div><div class="soc-tile-s">' + (c.podcast ? big(c.podcast.listeners) + ' listeners' : 'Start at 25K') + '</div></button>' +
        '<button type="button" class="soc-tile" data-nav="fanbase"><div class="soc-tile-t">📣 ' + (c.fanbase ? U.esc(c.fanbase.name) : 'Fanbase') + '</div><div class="soc-tile-s">' + (c.fanbase ? 'Loyalty ' + c.fanbase.loyalty + '/100' : 'Name at 50K') + '</div></button>' +
        '<button type="button" class="soc-tile" data-nav="analytics"><div class="soc-tile-t">📊 Analytics</div><div class="soc-tile-s">Growth & top posts</div></button>' +
      '</div>';

      html += '<div class="section">📰 Your Posts (' + myPosts.length + ')</div>';
      if (!myPosts.length) {
        html += '<div class="soc-post"><div class="soc-p-body muted">No posts yet — switch to Feed to drop your first post!</div></div>';
      } else {
        myPosts.slice(0, 12).forEach(function (p) {
          html += renderPostCardHTML({
            key: 'my_' + p.id, mine: true, postObj: p,
            who: me().first + ' ' + me().last, handle: handle(), ver: verified,
            av: initials(me().first + ' ' + me().last), avCls: '',
            plat: pname(p.p, p.y), y: p.y, text: p.t,
            likes: p.l || 0, reps: p.rep || 0, cmts: p.cmts || 1,
            preview: p.pinned ? '📌 ' + p.pinned : (p.replies && p.replies[0] ? p.replies[0].who + ': "' + p.replies[0].text + '"' : p.c),
            viral: !!p.v, bad: !!p.bad
          }, likedMap);
        });
      }
    }
    html += '</div>';

    var postIndex = {};
    feedPosts.forEach(function (p) { postIndex[p.key] = p; });
    myPosts.forEach(function (p) { postIndex['my_' + p.id] = { key: 'my_' + p.id, mine: true, postObj: p, who: me().first + ' ' + me().last, text: p.t, likes: p.l || 0, reps: p.rep || 0 }; });

    return {
      info: true,
      cls: 'soc-host',
      html: html,
      mount: function (el) {
        // Tab switching
        el.querySelectorAll('[data-tab]').forEach(function (b) {
          b.onclick = function () { activeTab = b.getAttribute('data-tab'); if (ui().refreshSheet) ui().refreshSheet(); };
        });
        // Stories
        el.querySelectorAll('[data-story]').forEach(function (b) {
          b.onclick = function () { watchStory(stories[Number(b.getAttribute('data-story'))]); };
        });
        // Auto-generate fresh Gemini Nano timeline posts once per year when opening Feed
        if (activeTab === 'feed' && nanoOn() && c.nanoFeedY !== s.year && !nanoBusy.feed) {
          nanoGenerateFeed(false);
        }
        // Composer & Nano AI buttons
        var inp = el.querySelector('.soc-input');
        el.querySelectorAll('[data-quick]').forEach(function (b) {
          b.onclick = function () {
            var q = b.getAttribute('data-quick');
            if (q === 'post') {
              if (inp && inp.value.trim()) submitInlinePost(inp.value);
              else if (ui().toast) ui().toast('Type something to post first!');
            } else if (q === 'aidraft') {
              nanoDraftCaption(inp);
            } else if (q === 'airefresh') {
              nanoGenerateFeed(true);
            } else if (q === 'reel') {
              var id = liveMain('tt') || liveMain('ig') || liveMain();
              if (id) runPost(id, POST_FORMATS[0], false);
            } else if (q === 'live') {
              var id2 = liveMain('ig') || liveMain('tt') || liveMain();
              if (id2) runPost(id2, POST_FORMATS[7], false);
            } else if (q === 'studio') {
              createPostMenu();
            }
          };
        });
        // Navigation buttons
        el.querySelectorAll('[data-nav]').forEach(function (b) {
          b.onclick = function () {
            var n = b.getAttribute('data-nav');
            if (n === 'celebCouple') celebCoupleMenu();
            else if (n === 'deals') dealsMenu();
            else if (n === 'podcast') podcastMenu();
            else if (n === 'fanbase') fanbaseMenu();
            else if (n === 'analytics') analytics();
            else if (n === 'settings') profileAndSettingsMenu();
            else if (n === 'platforms') platformsMenu();
            else if (n === 'beef') trendingAndBeefMenu();
            else if (n === 'celebConnect') celebConnectMenu();
          };
        });
        // Platform pills
        el.querySelectorAll('[data-plat]').forEach(function (b) {
          b.onclick = function () { account(b.getAttribute('data-plat')); };
        });
        // Trends & Stars in Explore
        el.querySelectorAll('[data-trend]').forEach(function (b) {
          b.onclick = function () { topicPost(topTrends[Number(b.getAttribute('data-trend'))]); };
        });
        el.querySelectorAll('[data-star]').forEach(function (b) {
          b.onclick = function () {
            var st0 = starsList[Number(b.getAttribute('data-star'))];
            if (!st0) return;
            var full = st0.first + ' ' + st0.last;
            var hdl = '@' + full.toLowerCase().replace(/[^a-z0-9]/g, '');
            ui().choose((st0.celeb.icon || '⭐') + ' ' + full, 'Reach out on social media:', [
              { label: '💌 Slide into their DMs', fn: function () { interactCelebSocial(st0, 'dm', hdl); } },
              { label: '📣 Tag them in a viral post', fn: function () { interactCelebSocial(st0, 'tag', hdl); } }
            ]);
          };
        });
        // DMs in Inbox
        el.querySelectorAll('[data-dm]').forEach(function (b) {
          b.onclick = function () { openDM(c.inbox[Number(b.getAttribute('data-dm'))]); };
        });
        // Post Card Actions (Like, Comment, Repost, Clap Back, Manage)
        el.querySelectorAll('.soc-post[data-key]').forEach(function (card) {
          var key = card.getAttribute('data-key'), post = postIndex[key];
          if (!post) return;
          card.querySelectorAll('[data-act]').forEach(function (btn) {
            btn.onclick = function () {
              var act = btn.getAttribute('data-act');
              var stL = likedMap[key] || (likedMap[key] = {});
              if (act === 'like') {
                stL.liked = !stL.liked;
                if (stL.liked && post.person) E.rel(post.person, 1);
                if (ui().refreshSheet) ui().refreshSheet();
              } else if (act === 'comment' || act === 'manage') {
                if (post.mine && post.postObj) openPostThread(post.postObj);
                else {
                  var opts = [
                    { label: '💬 Leave a supportive reply', fn: function () { if (post.person) E.rel(post.person, 3); shiftSentiment(1); done(good('Replied warmly to ' + post.who + '!')); } },
                    { label: '😂 Drop a funny comment', fn: function () { var id0 = liveMain(); if (id0) { c.acc[id0].f += U.rand(15, 180); sync(); } done('Your comment got hundreds of likes! 😂'); } }
                  ];
                  if (TL.nano && TL.nano.on()) {
                    opts.push({
                      label: '✨ Write custom reply (Gemini Nano)',
                      fn: function () {
                        ui().prompt('💬 Reply to ' + post.who, '“' + post.text + '”', '', function (replyMsg) {
                          if (!replyMsg) return;
                          var s0 = S(), y0 = s0.year;
                          var prompt = (TL.nano.context ? TL.nano.context() + '\n' : '') + post.who + ' posted: "' + post.text + '"\nPlayer replied: "' + replyMsg + '"\nWrite a short realistic reply back.';
                          if (ui().toast) ui().toast('Sending reply…');
                          TL.nano.ask(prompt, 120, function (aiRes) {
                            if (S() !== s0 || s0.year !== y0 || s0.dead) return;
                            if (post.person) E.rel(post.person, 3);
                            E.save(); ui().refresh();
                            (ui().safeAlert || ui().alert || function () {})('💬 ' + post.who, aiRes || (post.who + ' liked your reply!'));
                          }, 55);
                        }, 160);
                      }
                    });
                  }
                  ui().choose('💬 Reply to ' + post.who, '“' + post.text + '”', opts);
                }
              } else if (act === 'repost') {
                if (stL.reposted) return;
                stL.reposted = true;
                var idR = liveMain();
                if (idR) {
                  var gR = Math.round(total() * U.randf(0.01, 0.025) + 35);
                  c.acc[idR].f += gR; sync();
                  addFeedPost({ y: s.year, p: idR, t: 'RT ' + post.who + ': "' + post.text.slice(0, 80) + '"', l: Math.round(gR * 10), c: 'facts!! 🔥' });
                  if (ui().toast) ui().toast('🔁 Reposted! +' + big(gR) + ' followers', 'good');
                }
                if (ui().refreshSheet) ui().refreshSheet();
              } else if (act === 'roast') {
                if (post.person) E.rel(post.person, -8);
                E.karma(-1); E.fame(2); shiftSentiment(-4);
                var idC = liveMain();
                if (idC) { c.acc[idC].f += Math.round(total() * 0.025 + 150); sync(); }
                done(bad('🔥 I clapped back at ' + post.who + ' in the quotes! Screenshots are flying everywhere.'));
              }
            };
          });
        });
      }
    };
  }

  // ------------------------------------------------------------ MAIN HUB MENU
  function menu() {
    if (TL.history && !TL.history.exists('social')) return done(nope(TL.history.notYet('social')));
    if (S().prison) return done(nope('No phones in prison. My followers will have to wait.'));
    sync();
    ui().menu('📱 Social Media', function () {
      var s = S(), c = st(), ids = accounts(), items = [], f = total();
      if (!ids.length) {
        var pt0 = celebPartner();
        items.push({
          info: true,
          html: '<div class="hb-arch">📱 Join Social Media</div><p class="small muted">' +
            (pt0 ? '🔥 <b>#' + U.esc(coupleTag(pt0)) + '</b> is trending — fans are searching for your account! Join a platform to claim your instant follower surge.' : 'Pick your first platform to start building your following.') + '</p>'
        });
        PLATS.filter(function (p) { return live(p[0]); }).forEach(function (p) {
          items.push({ icon: picon(p[0]), label: 'Join ' + pname(p[0]), sub: U.cap(p[5]), onClick: function () { join(p[0]); } });
        });
        return items;
      }

      // Real visual Social Media App UI in the browser/WebView!
      if (typeof document !== 'undefined') {
        return [buildSocialAppItem()];
      }

      // Headless fallback for automated simulation tests
      var sent = sentiment(), algo = algoStatus(), pt = celebPartner(), unread = unreadCount(), wfCount = (s.worldFeed || []).length;
      if (pt) items.push({ icon: '💞', label: '#' + coupleTag(pt) + ' Celebrity Couple Buzz', sub: 'Couple Buzz Studio', onClick: celebCoupleMenu });
      items.push({ icon: '📥', label: 'Inbox & Notifications', sub: unread + ' unread', onClick: inboxMenu });
      items.push({ icon: '🌍', label: 'Live Feed', sub: wfCount + ' posts', onClick: timeline });
      items.push({ icon: '✍️', label: 'Create Post Studio', sub: 'Post content', disabled: c.breakY === s.year || !liveMain(), onClick: createPostMenu });
      items.push({ icon: '📰', label: 'My Posts & Comments', sub: c.feed.length + ' posts', onClick: feedView });
      items.push({ icon: '🌟', label: 'Connect With Celebrities', sub: 'DM or tag stars', disabled: c.breakY === s.year || !liveMain(), onClick: celebConnectMenu });
      items.push({ icon: '📣', label: c.fanbase ? c.fanbase.name + ' (Stan Army)' : 'Fanbase & Stan Army', sub: 'Fanbase', onClick: fanbaseMenu });
      items.push({ icon: '🔥', label: 'Trending & Online Beef', sub: 'Trends & feuds', onClick: trendingAndBeefMenu });
      items.push({ icon: '🎙️', label: c.podcast ? c.podcast.name + ' (Podcast)' : 'Start a Podcast', sub: 'Podcast', onClick: podcastMenu });
      items.push({ icon: '💰', label: 'Monetization, Deals & Merch', sub: 'Deals & merch', onClick: dealsMenu });
      items.push({ icon: '📱', label: 'Platforms (' + ids.length + ')', sub: ids.join(', '), onClick: platformsMenu });
      items.push({ icon: '📊', label: 'Analytics', sub: sent.label + ' · ' + algo.label, onClick: analytics });
      items.push({ icon: '⚙️', label: 'Profile, PR & Wellbeing', sub: 'Settings', onClick: profileAndSettingsMenu });
      return items;
    });
  }

  // ------------------------------------------------------------ CAREER FANS & YEARLY TICK
  function fanTarget() {
    var s = S(), y = s.year; if (y < 2004 || E.ancient()) return null;
    var era = y < 2010 ? 0.15 : y < 2015 ? 0.45 : 1, out = { n: 0, why: '' };
    function take(n, why) { if (n > out.n) { out.n = n; out.why = why; } }
    take(500 * Math.pow(10, (s.fame || 0) / 20) * ((s.fame || 0) >= 5 ? 1 : 0), 'fame');
    var mu = s.music; if (mu && mu.fans) take(mu.fans * 0.5, 'music');
    var ac = s.acting; if (ac && ac.rep >= 20) take(1000 * Math.pow(10, ac.rep / 25), ac.series ? 'TV career' : 'movie career');
    var pr = s.pro; if (pr && pr.team) take(20000 * Math.pow(10, Math.max(0, (pr.ovr || 60) - 60) / 12), 'pro career');
    if (s.job && s.job.politics && s.job.level >= 2) take(30000 * Math.pow(4, s.job.level - 2), 'political career');
    var pt = celebPartner();
    if (pt) take(15000 * Math.pow(10, (pt.celeb.fame || 50) / 38), 'dating ' + pt.first);
    out.n = Math.round(out.n * era);
    return out.n >= 1000 ? out : null;
  }
  var WHY = { fame: 'being famous', music: 'my music', 'movie career': 'my movie career', 'TV career': 'my TV show', 'pro career': 'my pro career', 'political career': 'my political career' };

  function careerFans() {
    var s = S(), t = fanTarget(); if (!t || (s.hoops && s.hoops.stage === 'pro')) return;
    var ids = accounts().filter(function (id) { return live(id); });
    if (!ids.length) {
      if (t.n >= 20000 && me().age >= 13 && best() && !s.prison && (!st().fanAsk || s.year - st().fanAsk >= 5)) {
        st().fanAsk = s.year; s.pending.push({ id: 'soc_fans', data: { year: s.year, n: t.n, why: t.why } });
      }
      return;
    }
    var have = total(); if (have >= t.n) return;
    var gain = Math.round((t.n - have) * U.randf(0.25, 0.45)), m = liveMain();
    st().acc[m].f += gain; sync();
    var label = WHY[t.why] || t.why;
    if (gain >= Math.max(1000, have * 0.1)) E.log('📈 ' + U.cap(label) + ' brought me ' + big(gain) + ' new followers on ' + pname(m) + '.', 'good');
  }

  function populateYearlyInbox(f) {
    var s = S(), c = st();
    // 1-2 fresh DMs per year directly into the live Inbox!
    var rolls = f >= 100000 ? 2 : 1;
    for (var i = 0; i < rolls; i++) {
      if (!U.chance(Math.min(0.8, 0.3 + Math.log10(1 + f) / 10))) continue;
      var k = dmKind(f);
      if (k === 'celeb') {
        var star = randomRealStar();
        var who = star ? (star.first + ' ' + star.last) : U.pick(['a pop star', 'a famous actor', 'a late-night host']);
        var hdl = star ? '@' + (star.first + star.last).toLowerCase().replace(/[^a-z0-9]/g, '') : '@celeb';
        pushInbox({ icon: '🌟', from: who, handle: hdl, kind: 'celeb_dm', text: U.pick(['Hey! Saw your latest post, huge fan of what you\'re doing 🔥', 'We should link up at the next award show!', 'Just followed you — your content has been all over my feed 😂']) });
      } else if (k === 'collab') {
        var nm = E.randomName(U.pick(['M', 'F'])), h = '@' + (nm.first + nm.last).toLowerCase(), their = Math.round(f * U.randf(0.6, 2.8));
        pushInbox({ icon: '🤝', from: nm.first + ' ' + nm.last, handle: h, kind: 'collab', text: 'Hey! I have ' + big(their) + ' followers — want to film a collab together?', data: { their: their } });
      } else if (k === 'hater') {
        pushInbox({ icon: '😡', from: 'AnonHater' + U.rand(10, 99), handle: '@burner' + U.rand(100, 999), kind: 'hater', text: U.pick(['you fell off so hard lol', 'nobody cares about your posts 💀', 'industry plant energy fr']) });
      } else if (k === 'scam') {
        pushInbox({ icon: '🎣', from: 'BrandPromoOfficial', handle: '@promo_verify_' + U.rand(10, 99), kind: 'scam', text: 'CONGRATS! Your account was selected for a $50K brand deal — click here to verify your bank details!', data: { loss: U.pick([300, 800, 2000]) } });
      } else {
        var fnm = E.randomName(U.pick(['M', 'F']));
        pushInbox({ icon: '💬', from: fnm.first, handle: '@' + fnm.first.toLowerCase() + U.rand(10, 99), kind: 'fan', text: U.pick(['Your posts got me through such a rough year, thank you 🥹', 'Literally my favorite account on here!', 'Been following since day one!!']) });
      }
    }
    // If dating a celebrity, occasional stan / couple buzz DM each year!
    var pt = celebPartner();
    if (pt && U.chance(0.55)) {
      var cpl = coupleTag(pt);
      pushInbox({
        icon: '💞', from: '#' + cpl + ' Updates', handle: '@' + cpl.toLowerCase() + 'daily', kind: 'stan',
        text: U.pick([
          'Our fanpage just hit 100K followers posting edits of you and ' + pt.first + '!! ❤️',
          'Wait did you and ' + pt.first + ' really go to Paris last weekend?! Our sleuths found the cafe 👀'
        ])
      });
    }
  }

  function yearly() {
    var s = S(); if (!s || s.dead || !s.social) return;
    careerFans();
    var c = st(), ids = accounts(); if (!ids.length) return;
    sync();
    // Sentiment gently drifts back toward neutral-positive over time
    if (c.sentiment < 58) c.sentiment = Math.min(58, c.sentiment + 4);
    else if (c.sentiment > 75) c.sentiment = Math.max(75, c.sentiment - 2);

    ids.forEach(function (id) {
      var a = c.acc[id];
      if (!live(id)) {
        if (a.f > 0 && !a.dead) { a.dead = s.year; var lost = Math.round(a.f * 0.85); a.f -= lost; E.log('👻 ' + pname(id) + ' is a ghost town now. My followers there scattered.', ''); }
        return;
      }
      var act = a.yr || 0, brk = c.breakY === s.year;
      var algoM = algoStatus().mult;
      var g = act ? (U.randf(0.03, 0.08) * act + engagement() * 0.6) * algoM : brk ? -U.randf(0.01, 0.03) : -U.randf(0.01, 0.05);
      a.f = Math.max(0, Math.round(a.f * (1 + g) + (s.fame || 0) * U.rand(10, 80) * (id === 'tt' ? 1.8 : 1) * algoM));
      a.yr = 0;
    });

    if (s.year === 2023 && c.acc.tw && !c.renamed) {
      c.renamed = 1; E.log('𝕏 Twitter is called X now. Nobody calls it that.', '');
      if (!c.paidCheck && c.acc.tw.ver) { c.acc.tw.ver = 0; }
    }
    if (c.amb && c.amb.until >= s.year) {
      var p = E.$(c.amb.pay); E.addMoney(p);
      E.log('🤝 Brand ambassador deal with ' + c.amb.b + ': ' + E.fmt(p), 'money');
    }
    if (c.merch) {
      var fbBoost = c.fanbase ? (1 + (c.fanbase.loyalty || 50) / 160) : 1;
      var mRev = E.$(Math.round(total() * U.randf(0.015, 0.04) * (0.5 + c.sentiment / 100) * fbBoost));
      if (mRev > 0) {
        c.merch.lastRev = Math.round(mRev / E.$(1));
        E.addMoney(mRev);
        E.log('🛍️ ' + c.merch.name + ' (' + c.merch.kind + ') earned ' + E.fmt(mRev) + ' this year.', 'money');
      }
    }
    if (c.podcast) {
      var pRev = E.$(Math.round(c.podcast.listeners * U.randf(0.25, 0.65)));
      if (pRev > 0) {
        c.podcast.lastRev = Math.round(pRev / E.$(1));
        E.addMoney(pRev);
        E.log('🎙️ "' + c.podcast.name + '" podcast sponsors paid ' + E.fmt(pRev) + ' this year.', 'money');
      }
    }
    var ptY = celebPartner();
    if (ptY && U.chance(0.45)) {
      var cplY = coupleTag(ptY);
      var tagGain = Math.round((ptY.celeb.fame || 50) * U.rand(45, 160));
      var mainId = liveMain();
      if (mainId) c.acc[mainId].f += tagGain;
      pushWorld({
        icon: '💞', who: ptY.first + ' ' + ptY.last + ' ✔️',
        handle: '@' + (ptY.first + ptY.last).toLowerCase().replace(/[^a-z0-9]/g, ''),
        kind: 'player', pid: ptY.id,
        text: U.pick([
          'Appreciation post for ' + handle() + ' — best thing to happen to me ❤️ #' + cplY,
          'Date night with my favorite person ' + handle() + ' 📸✨ #' + cplY,
          'Still not over how lucky I am with ' + handle() + ' 💞'
        ])
      });
    }
    var f = total();
    populateYearlyInbox(f);

    if (c.fake && c.fake > f * 0.2 && U.chance(0.28)) s.pending.push({ id: 'soc_exposed', data: { year: s.year } });
    if ((c.sketchy && U.chance(0.25)) || (f >= 50000 && (s.karma || 50) < 35 && U.chance(0.14)) || (f >= 250000 && U.chance(0.04))) {
      s.pending.push({ id: 'soc_drama', data: { year: s.year, why: c.sketchy && U.chance(0.6) ? 'sketchy' : 'old' } });
    }
    if (c.sketchy && U.chance(0.4)) c.sketchy--;
    c.hist.push({ y: s.year, f: total() }); if (c.hist.length > 40) c.hist.shift();
    sync();
  }

  function react(kind) {
    var s = S(), my0 = { 'best friend': 'my best friend', friend: 'my friend', sibling: 'my sibling', mother: 'my mom', father: 'my dad', partner: 'my partner', spouse: 'my spouse' };
    var rn = function (p) { return p.role === 'sibling' ? (p.gender === 'M' ? 'my brother' : 'my sister') : p.role === 'spouse' ? (p.gender === 'M' ? 'my husband' : 'my wife') : my0[p.role]; };
    var ppl = s.people.filter(function (p) { return p.alive && p.age >= 13 && my0[p.role]; });
    if (!ppl.length) return;
    var has = function (p, t) { return (p.traits || []).indexOf(t) >= 0; };
    var fan = U.shuffle(ppl.filter(function (p) { return p.rel >= 55 && (has(p, 'Loyal') || has(p, 'Kind') || has(p, 'Cheerful') || /mother|father|best friend|partner|spouse/.test(p.role)); }))[0];
    var foe = U.shuffle(ppl.filter(function (p) { return p.rel < 50 && (has(p, 'Mean') || has(p, 'Jealous')); }))[0];
    var note = TL.mind ? TL.mind.note : function () {};
    if (kind === 'viral') {
      if (fan) { E.rel(fan, 2); E.log('💬 ' + U.cap(rn(fan)) + ' ' + fan.first + ' shared my viral post!', 'good'); }
      if (foe && U.chance(0.6)) { E.rel(foe, -3); note(foe, -3, 'got jealous when my post blew up', true); }
    } else {
      if (fan) { E.rel(fan, 4); note(fan, 6, 'defended me when I got canceled', true); E.log('🛡️ ' + U.cap(rn(fan)) + ' ' + fan.first + ' defended me in the comments.', 'good'); }
      if (foe) { E.rel(foe, -4); note(foe, -6, 'piled on me when I got canceled', true); E.log('🗡️ ' + U.cap(rn(foe)) + ' ' + foe.first + ' joined the pile-on.', 'bad'); }
    }
  }

  function dmKind(f) {
    var l = [['fan', 3], ['hater', f >= 1000 ? 2 : 0.5], ['scam', 1.2], ['collab', f >= 5000 ? 2.2 : 0], ['celeb', f >= 50000 ? 1.5 : 0.2]];
    var t = l.reduce(function (a, q) { return a + q[1]; }, 0), r = Math.random() * t;
    for (var i = 0; i < l.length; i++) { r -= l[i][1]; if (r <= 0) return l[i][0]; }
    return 'fan';
  }

  // ------------------------------------------------------------ EVENTS
  function ok(d) { return d && d.year === S().year && S().social && accounts().length; }
  def('soc_fans', { build: function (d) {
    var s = S(); if (!d || d.year !== s.year || accounts().length) return null;
    var b = best(); if (!b) return null;
    var start = Math.round(d.n * U.randf(0.3, 0.5));
    return { icon: '📱', title: 'Where can we follow you?', text: 'Fans keep asking where to find me online. I don\'t even have ' + E.an(pname(b)) + ' account.', choices: [
      { label: 'Join ' + pname(b), run: function () { var c = st(); c.acc[b] = { f: start, yr: 1, posts: 1, joined: s.year }; c.platform = true; s.social.platform = true; s.followers = total(); E.fame(1); return good('I joined ' + pname(b) + ' and ' + big(start) + ' people followed me in a week! 📱'); } },
      { label: 'Stay offline', run: function () { E.stat('happy', 3); return 'I like my privacy.'; } }
    ] };
  } });

  def('soc_drama', { build: function (d) {
    if (!ok(d)) return null;
    var s = S(), c = st(), sk = d.why === 'sketchy';
    var text = sk ? 'The sketchy product I promoted turned out to be a scam, and followers lost money.' : 'Someone dug up ' + U.pick(['an old tweet from years ago', 'a leaked group chat screenshot', 'an out-of-context clip']) + '. It\'s trending.';
    var lost = function (k0) { var t = 0; accounts().forEach(function (id) { var a = c.acc[id], l = Math.round(a.f * k0); a.f -= l; t += l; }); sync(); return t; };
    c.drama = s.year; shiftSentiment(-16); react('drama');
    return { icon: '🔥', title: sk ? 'Scam fallout' : 'Canceled', text: text, choices: [
      { label: 'Post a sincere video apology', run: function () { var l = lost(U.randf(0.02, 0.08)); E.karma(2); shiftSentiment(10); return 'I apologized on camera and meant it. Lost ' + big(l) + ' followers.'; } },
      { label: 'Post a Notes-app apology', run: function () { var l = lost(U.randf(0.06, 0.14)); shiftSentiment(-4); return bad('The Notes-app apology got roasted harder than the original post. Lost ' + big(l) + ' followers.'); } },
      { label: 'Double down', run: function () { if (U.chance(0.35)) { var g = Math.round(total() * 0.1); c.acc[main()].f += g; sync(); E.karma(-3); return 'I doubled down. Half the internet hates me; the other half made me their hero. +' + big(g) + ' followers.'; } var l2 = lost(U.randf(0.14, 0.32)); E.karma(-3); E.stat('happy', -10); shiftSentiment(-10); return bad('Doubling down made it way worse. Lost ' + big(l2) + ' followers.'); } },
      { label: 'Go quiet and wait it out', run: function () { var l3 = lost(U.randf(0.04, 0.09)); c.breakY = s.year; return 'I logged off until the internet moved on. Lost ' + big(l3) + ' followers.'; } }
    ] };
  } });

  def('soc_exposed', { build: function (d) {
    if (!ok(d)) return null;
    var c = st();
    return { icon: '🤖', title: 'Exposed', text: 'An audit account posted that about ' + Math.round(c.fake / Math.max(1, total()) * 100) + '% of my followers are bots.', choices: [
      { label: 'Purge the bots', run: function () { var n = c.fake; S().followers = Math.max(0, S().followers - n); c.fake = 0; shiftSentiment(5); sync(); return 'I purged ' + big(n) + ' bots. My engagement is real again.'; } },
      { label: 'Deny it', run: function () { c.drama = S().year; E.karma(-2); shiftSentiment(-10); return bad('Nobody believed me. Brands are quietly backing away.'); } }
    ] };
  } });

  return {
    menu: menu, yearly: yearly, sync: sync, total: total, handle: handle,
    platformName: pname, tier: tier, celebrityBuzz: celebrityBuzz,
    pushInbox: pushInbox, sentiment: sentiment, buzzMult: buzzMult, unreadCount: unreadCount
  };
})();
