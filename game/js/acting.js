/* TheLife — v1.14: acting career. Audition for real casting calls (from
 * commercials and student films to TV series, studio films, blockbusters and
 * Broadway), train your craft, sign with a real agency, build star power,
 * and watch each project release with reviews and box office. Great work
 * earns Golden Globe, Emmy, Tony and Academy Award nominations.
 * State: S().acting. A professional actor's job has job.acting = true and
 * the year's pay in job.salary. */
TL.acting = (function () {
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
  function big(n) { return n < 1e6 ? '$' + Math.max(1, Math.round(n / 1e3)) + 'K' : n >= 1e9 ? '$' + (n / 1e9).toFixed(2).replace(/0$/, '') + 'B' : '$' + Math.round(n / 1e6) + 'M'; }
  function noun() { return me().gender === 'F' ? 'Actress' : 'Actor'; }

  // ------------------------------------------------------------ projects
  // pay: [min, max] base dollars per part; diff: how hard the part is to land;
  // rep: how much a hit moves my reputation; gross: film box office range.
  var KINDS = {
    student: { name: 'Student film', icon: '🎥', parts: { Lead: [0, 300, 8, 1] }, film: true },
    commercial: { name: 'Commercial', icon: '📺', parts: { Featured: [2000, 15000, 18, 1] } },
    theater: { name: 'Local theater', icon: '🎭', parts: { Supporting: [300, 1500, 12, 1], Lead: [800, 3000, 22, 2] } },
    guest: { name: 'TV guest spot', icon: '📺', parts: { 'Guest star': [8000, 25000, 38, 3] } },
    indie: { name: 'Indie film', icon: '🎞️', film: true, gross: [1, 40], parts: { Supporting: [20000, 80000, 46, 4], Lead: [60000, 300000, 58, 7] } },
    series: { name: 'TV series', icon: '📺', series: true, parts: { 'Series regular': [150000, 600000, 56, 6], 'Series lead': [400000, 2000000, 70, 9] } },
    broadway: { name: 'Broadway show', icon: '🎭', stage: true, parts: { Supporting: [80000, 200000, 60, 5], Lead: [150000, 500000, 72, 8] } },
    studio: { name: 'Studio film', icon: '🎬', film: true, gross: [30, 300], parts: { Supporting: [250000, 1500000, 68, 6], Lead: [1000000, 8000000, 82, 10] } },
    voice: { name: 'Animated film', icon: '🎙️', film: true, gross: [120, 900], parts: { 'Voice role': [150000, 3000000, 58, 3] } },
    blockbuster: { name: 'Blockbuster', icon: '💥', film: true, gross: [180, 1200], parts: { Supporting: [800000, 3000000, 78, 7], Lead: [5000000, 20000000, 92, 12] } }
  };
  // Which projects come my way at each level of reputation.
  var LADDER = [
    [0, ['student', 'commercial', 'theater']],
    [12, ['commercial', 'theater', 'guest', 'indie']],
    [28, ['guest', 'indie', 'series', 'commercial']],
    [45, ['indie', 'series', 'studio', 'broadway', 'voice']],
    [62, ['series', 'studio', 'broadway', 'blockbuster', 'voice']],
    [78, ['studio', 'blockbuster', 'series', 'indie', 'voice']]
  ];
  var KID_KINDS = ['commercial', 'student', 'theater', 'guest', 'series'];
  var STUDIOS0 = { voice: ['Walt Disney Pictures', 'Pixar', 'DreamWorks Animation', 'Illumination', 'Sony Pictures Animation'] };
  var STUDIOS = { indie: ['A24', 'Neon', 'Searchlight Pictures', 'Focus Features', 'IFC Films', 'Magnolia Pictures'], studio: ['Warner Bros.', 'Universal', 'Paramount', 'Sony Pictures', 'Lionsgate', '20th Century Studios'], blockbuster: ['Marvel Studios', 'Lucasfilm', 'Warner Bros.', 'Universal', 'Legendary', 'DreamWorks'], series: ['Netflix', 'HBO', 'Apple TV+', 'Hulu', 'Prime Video', 'FX', 'NBC', 'ABC'], kids: ['Disney Channel', 'Nickelodeon'], guest: ['NBC', 'CBS', 'ABC', 'Fox', 'Netflix'], broadway: ['Broadway'], theater: ['a community theater'], student: ['a film school'], commercial: ['a national brand'] };
  // Studios, networks and agencies only turn up in the years they existed:
  // [first year, last year, older name, older name's first year].
  var ERA = { 'Marvel Studios': [2008], 'RKO Pictures': [1928, 1959], 'Lucasfilm': [1971], 'Fox': [1986], 'American International Pictures': [1954, 1980], 'A24': [2013], 'Neon': [2017], 'Searchlight Pictures': [2020, 0, 'Fox Searchlight', 1994], '20th Century Studios': [2020, 0, '20th Century Fox', 1935], 'Sony Pictures': [1989, 0, 'Columbia Pictures', 1924], 'Legendary': [2000], 'DreamWorks': [1994], 'Lionsgate': [1997], 'Focus Features': [2002], 'IFC Films': [2000], 'Magnolia Pictures': [2001], 'Netflix': [2013], 'Apple TV+': [2019], 'Hulu': [2011], 'Prime Video': [2015], 'FX': [2002], 'HBO': [1983], 'Showtime': [1976], 'Disney Channel': [1983], 'Nickelodeon': [1979], 'Miramax': [1979, 2010], 'Orion Pictures': [1978, 1998], 'New Line Cinema': [1967, 2008], 'Carolco Pictures': [1976, 1995], 'UTA': [1991], 'WME': [2009, 0, 'William Morris', 1898], 'CAA': [1975], 'ICM': [1975, 2022] };
  ERA['Pixar'] = [1995]; ERA['DreamWorks Animation'] = [1998]; ERA['Illumination'] = [2010]; ERA['Sony Pictures Animation'] = [2006]; ERA['Walt Disney Pictures'] = [1937];
  STUDIOS.voice = STUDIOS0.voice;
  var OLD = { indie: ['Miramax', 'Orion Pictures', 'New Line Cinema', 'United Artists', 'American International Pictures'], studio: ['MGM', 'Columbia Pictures', 'United Artists'], blockbuster: ['Carolco Pictures', 'Paramount', 'Columbia Pictures', '20th Century Studios'], series: ['CBS', 'Showtime'] };
  function eraName(n, y) {
    var e = ERA[n]; y = y || S().year;
    if (!e || (y >= e[0] && (!e[1] || y <= e[1]))) return n;
    return e[2] && y >= e[3] && y < e[0] ? e[2] : null;
  }
  function pickStudio(kind) {
    var all = (STUDIOS[kind] || ['a studio']).concat(OLD[kind] || []), l = all.map(function (n) { return eraName(n); }).filter(function (n, i, a) { return n && a.indexOf(n) === i; });
    return U.pick(l.length ? l : /series|kids|guest/.test(kind) ? ['NBC', 'CBS', 'ABC'] : all);
  }
  function agencyName(n) { return eraName(n) || (S().year >= 1975 ? 'ICM' : 'William Morris'); }
  // Rotten Tomatoes only launched in 1998.
  function rt(v, y) { return (y || S().year) >= 1999 ? v + '% on Rotten Tomatoes' : v + '% positive reviews'; }
  var GENRES = ['drama', 'comedy', 'thriller', 'romance', 'horror', 'sci-fi', 'action', 'period drama', 'crime drama', 'musical'];
  var W1 = ['Midnight', 'Silent', 'Golden', 'Broken', 'Last', 'Paper', 'Crimson', 'Hidden', 'Glass', 'Wild', 'Northern', 'Electric', 'Quiet', 'Burning', 'Lost'];
  var W2 = ['Summer', 'Kingdom', 'Hearts', 'Harbor', 'Hours', 'River', 'Signal', 'Season', 'Road', 'Witness', 'Empire', 'Promise', 'Orbit', 'Garden', 'Frontier'];
  var AGENCIES = [['a boutique talent agency', 1, 0, 25], ['Gersh', 2, 20, 35], ['UTA', 3, 40, 50], ['WME', 4, 58, 60], ['CAA', 4, 62, 60]];
  var TIERS = [[0, 'Aspiring'], [10, 'Working'], [25, 'Character'], [42, 'Rising Star'], [58, 'Star'], [74, 'A-List'], [90, 'Hollywood Legend']];
  // Directors I can work with again (and again).
  var DIRECTORS = ['Mara Lindqvist', 'Dev Okafor', 'Julian Reyes', 'Sofia Marchetti', 'Theo Nakamura', 'Hannah Brooks', 'Omar Haddad', 'Claire Dumont', 'Rafael Ortiz', 'Ingrid Holm', 'Marcus Bell', 'Yuki Tanaka', 'Priya Raman', 'Elliot Shaw'];
  // Real directors and stars, by the years they were working (they keep
  // going a while past our data; invented names fill in the future).
  var REAL_DIRECTORS = [['Alfred Hitchcock', 1925, 1976], ['John Ford', 1920, 1966], ['Frank Capra', 1927, 1961], ['Billy Wilder', 1942, 1981], ['Orson Welles', 1941, 1973], ['Elia Kazan', 1945, 1976], ['Stanley Kubrick', 1953, 1999], ['Sidney Lumet', 1957, 2007], ['Mike Nichols', 1966, 2007], ['Francis Ford Coppola', 1963, 2024], ['Martin Scorsese', 1967, 2040], ['Steven Spielberg', 1971, 2035], ['George Lucas', 1971, 2005], ['Ridley Scott', 1977, 2035], ['Robert Zemeckis', 1980, 2030], ['Ron Howard', 1982, 2040], ['James Cameron', 1984, 2040], ['John Hughes', 1984, 1991], ['Penny Marshall', 1986, 1996], ['Spike Lee', 1986, 2040], ['Kathryn Bigelow', 1987, 2035], ['Nora Ephron', 1992, 2009], ['Quentin Tarantino', 1992, 2026], ['David Fincher', 1992, 2040], ['Ang Lee', 1992, 2030], ['Guillermo del Toro', 1993, 2045], ['Wes Anderson', 1996, 2045], ['Sofia Coppola', 1999, 2045], ['Christopher Nolan', 2000, 2050], ['Bong Joon-ho', 2003, 2045], ['Denis Villeneuve', 2010, 2050], ['Ava DuVernay', 2010, 2050], ['Ryan Coogler', 2013, 2055], ['Damien Chazelle', 2014, 2055], ['Chloé Zhao', 2015, 2055], ['Barry Jenkins', 2016, 2055], ['Greta Gerwig', 2017, 2055], ['Jordan Peele', 2017, 2055], ['Emerald Fennell', 2020, 2055]];
  var COSTARS = [['Clark Gable', 'M', 1931, 1960], ['Bette Davis', 'F', 1931, 1970], ['Cary Grant', 'M', 1932, 1966], ['Katharine Hepburn', 'F', 1932, 1981], ['James Stewart', 'M', 1935, 1975], ['Humphrey Bogart', 'M', 1936, 1956], ['Ingrid Bergman', 'F', 1939, 1978], ['Elizabeth Taylor', 'F', 1944, 1980], ['Marlon Brando', 'M', 1950, 1980], ['Marilyn Monroe', 'F', 1950, 1962], ['Audrey Hepburn', 'F', 1953, 1976], ['Sidney Poitier', 'M', 1955, 1990], ['Paul Newman', 'M', 1956, 2005], ['Jack Nicholson', 'M', 1969, 2010], ['Al Pacino', 'M', 1971, 2030], ['Diane Keaton', 'F', 1972, 2020], ['Robert De Niro', 'M', 1973, 2030], ['Meryl Streep', 'F', 1977, 2035], ['Harrison Ford', 'M', 1977, 2023], ['Tom Cruise', 'M', 1983, 2035], ['Tom Hanks', 'M', 1984, 2035], ['Whoopi Goldberg', 'F', 1985, 2005], ['Denzel Washington', 'M', 1987, 2035], ['Julia Roberts', 'F', 1988, 2035], ['Brad Pitt', 'M', 1991, 2040], ['Leonardo DiCaprio', 'M', 1993, 2045], ['Sandra Bullock', 'F', 1994, 2035], ['Halle Berry', 'F', 1995, 2030], ['Will Smith', 'M', 1995, 2030], ['Angelina Jolie', 'F', 1999, 2040], ['Scarlett Johansson', 'F', 2003, 2050], ['Ryan Gosling', 'M', 2006, 2050], ['Viola Davis', 'F', 2008, 2045], ['Emma Stone', 'F', 2010, 2055], ['Michael B. Jordan', 'M', 2013, 2055], ['Lupita Nyong\'o', 'F', 2013, 2055], ['Margot Robbie', 'F', 2013, 2055], ['Zendaya', 'F', 2017, 2065], ['Timothée Chalamet', 'M', 2017, 2065], ['Daniel Kaluuya', 'M', 2017, 2060], ['Florence Pugh', 'F', 2019, 2065], ['Pedro Pascal', 'M', 2019, 2045], ['Anya Taylor-Joy', 'F', 2020, 2065], ['Austin Butler', 'M', 2022, 2065], ['Sydney Sweeney', 'F', 2022, 2065]];
  // Late-night TV by era (radio before television).
  var TALK = [['The Ed Sullivan Show', 1948, 1971], ['The Tonight Show with Johnny Carson', 1962, 1992], ['Late Night with David Letterman', 1982, 1993], ['The Oprah Winfrey Show', 1986, 2011], ['The Tonight Show with Jay Leno', 1992, 2014], ['the Late Show with David Letterman', 1993, 2015], ['Jimmy Kimmel Live!', 2003, 2040], ['The Graham Norton Show', 2007, 2045], ['The Tonight Show Starring Jimmy Fallon', 2014, 2045], ['The Late Show with Stephen Colbert', 2015, 2026]];
  function active(list, y, a, b) { return list.filter(function (q) { return y >= q[a] && y <= q[b]; }); }
  function pickDirector() { var y = S().year, real = active(REAL_DIRECTORS, y, 1, 2); return real.length && U.chance(0.65) ? U.pick(real)[0] : U.pick(DIRECTORS); }
  function pickCostar() { var y = S().year, me0 = me().first + ' ' + me().last, real = active(COSTARS, y, 2, 3).filter(function (q) { return q[0] !== me0; }); return real.length && U.chance(0.75) ? U.pick(real)[0] : null; }
  function talkShow() { var l = active(TALK, S().year, 1, 2); return l.length ? U.pick(l)[0] : null; }
  // What exists in a given year: no TV before 1949, no movies before 1910.
  function eraKind(kind) { var y = S().year; if (kind === 'voice' && y < 1937) return 'theater'; if (y < 1949 && /series|guest/.test(kind)) return y < 1910 ? 'theater' : U.chance(0.5) ? 'theater' : 'indie'; if (y < 1910 && /indie|studio|blockbuster|student/.test(kind)) return 'theater'; return kind; }
  // Critics of the day.
  function critic(v, y) {
    if (y < 1967) return ' The New York Times called it ' + (v >= 80 ? '"a triumph."' : v >= 50 ? '"pleasant enough."' : '"a dreary mess."');
    if (y >= 1975 && y <= 1999) return ' Siskel & Ebert gave it ' + (v >= 70 ? 'two thumbs up.' : v >= 45 ? 'a split decision.' : 'two thumbs down.');
    if (y <= 2012) return ' Roger Ebert gave it ' + (v >= 85 ? 'four stars.' : v >= 65 ? 'three stars.' : v >= 40 ? 'two stars.' : 'one star.');
    return '';
  }

  // ------------------------------------------------------------ range
  // Four skills kept as offsets from my overall craft (they average zero):
  // what I train and the parts I play shape the kind of actor I become.
  var CRAFT = [['dra', 'Drama'], ['com', 'Comedy'], ['act', 'Action'], ['pre', 'Presence']];
  var GENRE_CRAFT = { 'animation': 'com', 'drama': 'dra', 'crime drama': 'dra', 'period drama': 'dra', 'thriller': 'dra', 'horror': 'dra', 'comedy': 'com', 'musical': 'com', 'action': 'act', 'sci-fi': 'act', 'romance': 'pre' };
  var TYPE = { dra: ['Dramatic actor', 'Dramatic actress'], com: ['Comedic actor', 'Comedic actress'], act: ['Action star', 'Action star'], pre: ['Leading man', 'Leading lady'] };
  function craft(x) {
    if (!x.craft) {
      var m = me(); x.craft = { dra: U.rand(-4, 4), com: U.rand(-4, 4) + ((S().skills || {}).comedy || 0) / 10, act: U.rand(-4, 4) + (m.athl - 55) / 8, pre: U.rand(-4, 4) + (m.looks - 55) / 6 };
      cnorm(x);
    }
    return x.craft;
  }
  function cnorm(x) { var o = x.craft, m = (o.dra + o.com + o.act + o.pre) / 4; CRAFT.forEach(function (c) { o[c[0]] = U.clamp(Math.round((o[c[0]] - m) * 10) / 10, -12, 12); }); }
  function shiftCraft(x, k, n) { if (!k) return; craft(x)[k] += n; cnorm(x); }
  function ca(x, k) { return U.clamp(Math.round(x.skill + craft(x)[k]), 1, 100); }
  function strongest(x) { var o = craft(x); return ['dra', 'com', 'act', 'pre'].sort(function (a, b) { return o[b] - o[a]; })[0]; }
  function typeName(k) { return TYPE[k][me().gender === 'F' ? 1 : 0]; }
  // Play the same kind of part too often and that's all anyone sees.
  function typecast(x) {
    var recent = x.credits.filter(function (r) { return r.genre && GENRE_CRAFT[r.genre]; }).slice(-8), n = {};
    recent.forEach(function (r) { var k = GENRE_CRAFT[r.genre]; n[k] = (n[k] || 0) + 1; });
    var top = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; })[0];
    return top && n[top] >= 5 ? top : null;
  }
  function collabs(x, d) { return d ? x.credits.filter(function (r) { return r.director === d; }).length : 0; }

  function st() {
    var s = S(), x = s.acting;
    if (!x) {
      x = s.acting = { talent: U.clamp(Math.round(U.gauss(58, 16) + me().looks / 12 + (TL.talents ? TL.talents.ceiling('acting') : 0)), 25, 99), skill: U.clamp(15 + (s.flags.acting || 0) * 3 + Math.round(me().looks / 10), 5, 45), rep: 0, agent: null, credits: [], slate: [], series: null, earn: 0, headshots: 0, noms: 0, wins: 0, best: 0 };
    }
    var j = s.job;
    // Saves from before v1.14: an old "actor" job becomes an acting career.
    if (j && j.career === 'actor' && !j.acting) {
      j.acting = true; j.salary = 0;
      x.rep = Math.max(x.rep, [6, 14, 34, 52, 70, 86][j.level] || 6);
      x.skill = Math.max(x.skill, 30 + (j.level || 0) * 9);
      j.title = title();
      // Carry the career on with a project that fits the old level.
      var lv = j.level || 0, kind = lv >= 4 ? 'studio' : lv >= 3 ? 'studio' : lv >= 2 ? 'series' : null;
      if (kind) {
        var part = kind === 'series' ? 'Series regular' : lv >= 4 ? 'Lead' : 'Supporting', p = KINDS[kind].parts[part];
        var c = { kind: kind, part: part, title: U.pick(W1) + ' ' + U.pick(W2), studio: pickStudio(kind), genre: U.pick(GENRES), pay: Math.round((p[0] + p[1]) / 2), diff: p[2], rep: p[3] };
        if (kind === 'series') x.series = { title: c.title, network: c.studio, part: part, pay: c.pay, seasons: 0, genre: c.genre, quality: 0 };
        else { x.slate.push(c); x.earn += E.$(c.pay); }
      }
    }
    return x;
  }
  // Growth slows near my natural talent; past it, only grinding helps a little.
  function grow(x, g) {
    if (x.talent == null) x.talent = U.clamp(Math.round(U.gauss(58, 16) + me().looks / 12), 25, 99);
    var room = x.talent - x.skill;
    x.skill = U.clamp(Math.round((x.skill + g * (room > 0 ? Math.min(1, room / 20) : 0.08)) * 10) / 10, 0, 100);
  }
  // Early credits matter most: going from nobody to working actor takes a few good parts, not a decade.
  function rise(x) { return 1 + 2 / (1 + x.rep / 12); }
  function tier() { var r = st().rep, t = TIERS[0][1]; TIERS.forEach(function (q) { if (r >= q[0]) t = q[1]; }); return t; }
  function title() { var t = tier(); if (t === 'Star') return S().acting && S().acting.series ? 'TV Star' : 'Movie Star'; return /Star|Legend|A-List/.test(t) ? (t === 'A-List' ? 'A-List ' + noun() : t) : t + ' ' + noun(); }
  function hasJob() { var j = S().job; return !!(j && j.acting); }
  // How well a part's genre suits me: comedy chops, athleticism for action,
  // a singing voice for musicals, looks for romance.
  function fit(c) {
    var m = me(), sk = S().skills || {}, g = c && c.genre, x = S().acting, k = GENRE_CRAFT[g];
    if (!x || !k) return 0;
    var f = craft(x)[k] / 2.5 + (g === 'action' ? (m.athl - 55) / 10 : g === 'musical' ? (sk.singing || 0) / 8 - 2 : g === 'romance' ? (m.looks - 55) / 10 : g === 'comedy' ? (sk.comedy || 0) / 20 : 0);
    // Typecast actors struggle to sell anything else.
    var tc = typecast(x); if (tc && tc !== k) f -= 2;
    return U.clamp(Math.round(f), -5, 8);
  }
  function fitWord(c) { var f = fit(c); return f >= 4 ? ' · Perfect fit' : f <= -3 ? ' · Not my type' : ''; }
  function power(x, c) {
    var m = me();
    return fit(c) + x.skill * 0.45 + x.rep * 0.45 + m.looks * 0.1 + (x.headshots && S().year - x.headshots < 10 ? 2 : 0) + (x.agent ? x.agent.tier * 2.5 : -3) + (c && c.kind === 'commercial' ? m.looks / 10 : 0);
  }
  function odds(x, c) { return U.clamp(0.38 + (power(x, c) - c.diff) / 36, 0.03, 0.85); }
  function oddsWord(p) { return p >= 0.7 ? 'Strong chance' : p >= 0.45 ? 'Good chance' : p >= 0.25 ? 'Long shot' : 'Very long shot'; }

  // Three casting calls, fixed for the year once seen.
  function calls() {
    var x = st(), s = S();
    if (x.strikeYear === s.year) return [];
    if (x.calls && x.calls.year === s.year) return x.calls.list;
    var kid = me().age < 18, reach = x.rep + (x.agent ? x.agent.tier * 5 : 0), pool = KID_KINDS;
    if (!kid) LADDER.forEach(function (l) { if (reach >= l[0]) pool = l[1]; });
    var n = x.agent ? 4 : 3, list = [];
    for (var i = 0; i < n; i++) {
      var kind = eraKind(U.pick(pool)), k = KINDS[kind], parts = Object.keys(k.parts);
      // A bigger name gets offered the bigger part more often.
      var part = parts.length > 1 && U.chance(0.3 + x.rep / 150) ? parts[1] : parts[0];
      var p = k.parts[part], studio = pickStudio(kid && kind === 'series' ? 'kids' : kind);
      var pay = Math.round(U.randf(p[0], p[1]) * (0.7 + x.rep / 120) / 100) * 100;
      if (kid) pay = Math.round(pay * 0.4);
      var tc = typecast(x), genre = kind === 'voice' ? 'animation' : kind === 'commercial' ? 'ad' : tc && U.chance(0.5) ? U.pick(GENRES.filter(function (g) { return GENRE_CRAFT[g] === tc; })) : U.pick(GENRES);
      var dir = kind === 'commercial' || kind === 'student' || kind === 'theater' ? null : x.muse && i === 0 && U.chance(0.6) ? x.muse : kind === 'broadway' ? U.pick(DIRECTORS) : pickDirector(); // film directors don't stage Broadway
      var call = { kind: kind, part: part, title: U.pick(W1) + ' ' + U.pick(W2), studio: studio, genre: genre, director: dir, pay: pay, diff: p[2] + (kid ? -6 : 0) - (dir && dir === x.muse ? 6 : 0), rep: p[3] };
      if (k.film && kind !== 'student' || k.series) call.costar = pickCostar();
      // Streaming movies: a big upfront fee, no box office.
      if (kind === 'studio' && s.year >= 2015 && U.chance(0.3)) { var sv = ['Netflix', 'Prime Video', 'Apple TV+'].map(function (n) { return eraName(n); }).filter(Boolean); if (sv.length) { call.studio = U.pick(sv); call.streaming = true; call.pay = Math.round(call.pay * 1.3 / 100) * 100; } }
      list.push(call);
    }
    x.calls = { year: s.year, list: list };
    return list;
  }
  function busy(x) { return x.slate.filter(function (r) { return r.kind !== 'commercial' && r.kind !== 'student'; }).length + (x.series ? 1 : 0); }
  function audition(c) {
    var x = st();
    if (count('ac_aud') >= (x.agent ? 6 : 4)) return done(nope('I\'ve been to every audition I could this year.'));
    if (busy(x) >= 2 && c.kind !== 'commercial') return done(nope('My schedule is full. I can\'t shoot another big project this year.'));
    if (KINDS[c.kind].series && x.series) return done(nope('I\'m already a regular on ' + x.series.title + '.'));
    ui().choose('🎬 ' + c.title, KINDS[c.kind].name + ' · ' + c.part + ' · ' + c.studio.replace(/\.$/, '') + '. How do I prepare for the audition?', [
      { label: 'Prepare for weeks', fn: function () { E.stat('happy', -2); go(c, 0.08, 'I prepared for weeks'); } },
      { label: 'Take a bold risk in the room', fn: function () { go(c, U.chance(0.5) ? 0.2 : -0.15, 'I took a bold risk'); } },
      { label: 'Wing it', fn: function () { go(c, -0.1, 'I winged it'); } }
    ]);
  }
  function go(c, mod, how) {
    var x = st();
    bump('ac_aud');
    x.calls.list = x.calls.list.filter(function (q) { return q !== c; });
    if (!U.chance(U.clamp(odds(x, c) + mod, 0.02, 0.95))) {
      E.stat('happy', -4);
      return done(bad(how + ', but I didn\'t get the part in "' + c.title + '". ' + U.pick(['They went another direction.', 'The casting director said I was too ' + U.pick(['young', 'old', 'tall', 'intense', 'nice']) + '.', 'They gave it to someone famous.', 'I never heard back.'])));
    }
    var msg = how + ' and booked it! ' + phrase(c) + ' ' + KINDS[c.kind].icon;
    // Leads in big studio pictures negotiate: the full fee, or less up front
    // and a share of the box office (Jimmy Stewart's 1950 deal made that a thing).
    if (/Lead/.test(c.part) && (c.kind === 'studio' || c.kind === 'blockbuster') && !c.streaming && S().year >= 1950 && c.pay > 0) {
      var pts = Math.round(3 + x.rep / 15 + (x.agent ? x.agent.tier : 0));
      // The part is mine either way; walking away from the table means the standard fee.
      c.defer = true; book(c);
      return ui().choose('🤝 The deal', msg + ' My agent says they\'ll pay ' + E.fmt(E.$(c.pay)) + ' up front, or half that plus ' + pts + '% of the box office.', [
        { label: 'Take the full fee', fn: function () { c.defer = false; pay(c.pay); prep(c, msg); } },
        { label: 'Half up front + ' + pts + '% of the gross', fn: function () { c.defer = false; c.pay = Math.round(c.pay / 2); c.points = pts; pay(c.pay); prep(c, msg + ' I bet on myself: ' + pts + ' points on the back end.'); } }
      ]);
    }
    book(c);
    return prep(c, msg);
  }
  // How I get ready for the part, by genre. Each choice nudges the reviews.
  function prep(c, msg) {
    var films = KINDS[c.kind].film || KINDS[c.kind].series || KINDS[c.kind].stage;
    if (!films || c.kind === 'student' || c.kind === 'theater') return done(good(msg));
    if (U.chance(0.35)) S().pending.push({ id: 'ac_set', data: { title: c.title, year: S().year } });
    var g = c.genre, x = st(), opts = null, q = '';
    if (/Lead/.test(c.part) && GENRE_CRAFT[g] === 'dra' && !KINDS[c.kind].series) { q = 'How far do I go to become this character?'; opts = [
      { label: 'Go method: live as the character for months', fn: function () { c.method = true; E.stat('health', -8); E.stat('happy', -5); shiftCraft(st(), 'dra', 1.5); done(good(msg + ' I went full method. My family barely recognized me.')); } },
      { label: 'Prepare like a professional', fn: function () { done(good(msg)); } }]; }
    else if (/action|sci-fi/.test(g)) { q = 'The stunt coordinator wants to know: do I do my own stunts?'; opts = [
      { label: 'Do my own stunts', fn: function () { c.prep = 3; shiftCraft(x, 'act', 1); if (U.chance(0.15)) { E.stat('health', -15); E.log('🤕 I got hurt doing my own stunt. The clip of it went viral.', 'bad'); E.fame(1); } done(good(msg + ' I\'m doing my own stunts. My insurance company is not thrilled.')); } },
      { label: 'Use a stunt double', fn: function () { done(good(msg)); } }]; }
    else if (g === 'musical') { q = 'It\'s a musical. How do I handle the singing?'; opts = [
      { label: 'Train with a vocal coach (' + E.fmt(E.$(5000)) + ')', fn: function () { E.addMoney(-E.$(5000)); c.prep = 2 + Math.round(((S().skills || {}).singing || 30) / 35); done(good(msg + ' I trained with a vocal coach for months.')); } },
      { label: 'Let them dub my voice', fn: function () { c.prep = -2; done(msg + ' A professional singer will dub my songs. Nobody has to know.'); } }]; }
    else if (g === 'period drama' || g === 'crime drama') { q = 'The role needs an accent.'; opts = [
      { label: 'Work with a dialect coach (' + E.fmt(E.$(3000)) + ')', fn: function () { E.addMoney(-E.$(3000)); c.prep = 2; done(good(msg + ' My dialect coach drilled me every day.')); } },
      { label: 'Wing the accent', fn: function () { c.prep = U.chance(0.4) ? -6 : 1; done(msg + ' How hard can an accent be?'); } }]; }
    else if (g === 'comedy' || g === 'animation') { q = 'The director says I can improvise.'; opts = [
      { label: 'Improvise like crazy', fn: function () { c.prep = U.rand(-4, 6); shiftCraft(x, 'com', 1); done(good(msg + ' I improvised half my lines.')); } },
      { label: 'Stick to the script', fn: function () { c.prep = 1; done(good(msg)); } }]; }
    else if (g === 'horror' || g === 'thriller') { q = 'It\'s a dark role. Do I stay in character between takes?'; opts = [
      { label: 'Stay in character', fn: function () { c.prep = 2; E.stat('happy', -4); done(good(msg + ' I stayed in character. The crew started avoiding me.')); } },
      { label: 'Leave it at work', fn: function () { done(good(msg)); } }]; }
    else if (g === 'romance' && c.costar) { q = 'Chemistry is everything in a romance.'; opts = [
      { label: 'Do chemistry reads with ' + c.costar, fn: function () { c.prep = 2; done(good(msg + ' ' + c.costar + ' and I clicked right away.')); } },
      { label: 'Trust it\'ll happen on camera', fn: function () { c.prep = U.chance(0.5) ? 2 : -3; done(good(msg)); } }]; }
    if (!opts) return done(good(msg));
    return ui().choose('🎭 Preparing for the role', msg + ' ' + q, opts);
  }
  // Who was advertising, by era.
  function brand() { var y = S().year; return U.pick(y < 1950 ? ['a soap company', 'a soda brand', 'a car company', 'a cereal', 'a department store', 'a radio maker'] : y < 1985 ? ['a soda brand', 'a car company', 'a cereal', 'a burger chain', 'a laundry detergent', 'an airline'] : ['a soda brand', 'a car company', 'a phone carrier', 'a burger chain', 'a cereal', 'an insurance company', 'a streaming app']); }
  function phrase(c) {
    if (c.kind === 'commercial') return 'I\'m in a national ' + (S().year < 1949 ? 'radio ad' : 'commercial') + ' for ' + (c.brand = c.brand || brand()) + '.';
    if (c.kind === 'guest') return 'I\'m guest starring on the ' + c.studio + ' show "' + c.title + '".';
    if (c.kind === 'student') return 'I\'m the lead in a student film, "' + c.title + '".';
    if (c.kind === 'series') return 'I\'m a ' + (c.part === 'Series lead' ? 'series lead' : 'series regular') + ' on the ' + c.studio + ' show "' + c.title + '"' + (c.costar ? ', alongside ' + c.costar : '') + '.';
    var where = c.kind === 'theater' ? 'a community theater production of "' + c.title + '"' : c.kind === 'broadway' ? 'the Broadway show "' + c.title + '"' : 'the ' + c.studio + ' ' + (c.streaming ? 'movie' : S().year < 1928 ? 'silent picture' : KINDS[c.kind].name.toLowerCase()) + ' "' + c.title + '"';
    return (c.part === 'Voice role' ? 'I\'m voicing a character' : 'I\'m playing ' + (c.part === 'Lead' ? 'the lead' : 'a supporting role')) + ' in ' + where + (c.costar ? ', opposite ' + c.costar : '') + (c.director && !/^(a |the )/.test(c.director) && REAL_DIRECTORS.some(function (d) { return d[0] === c.director; }) ? ', directed by ' + c.director : '') + '.';
  }
  // Pay goes through my acting job (taxed with my salary) when acting is my job.
  function pay(base) {
    var x = st(), s = S(), amt = E.$(base);
    amt = TL.stardom ? TL.stardom.payMult('acting', amt) : amt;
    if (x.agent) amt = Math.round(amt * 0.9);
    if (!s.job && me().age >= 18 && !s.edu && !s.prison && !s.retired) s.job = { career: 'actor', acting: true, fame: true, level: 0, perf: 60, years: 0, levelYears: 0, mult: 1, company: x.agent ? x.agent.name : 'Freelance', salary: 0, title: title() };
    if (hasJob()) { x.earn += amt; return; }
    E.addMoney(Math.round(amt * (me().age < 18 ? 1 : 0.75)));
  }
  function book(c) {
    var x = st(), k = KINDS[c.kind];
    if (k.series) {
      x.series = { title: c.title, network: c.studio, part: c.part, pay: c.pay, seasons: 0, genre: c.genre, quality: 0 };
      x.credits.push({ year: S().year, title: c.title, kind: c.kind, part: c.part, studio: c.studio });
      E.fame(2); return;
    }
    x.slate.push(c);
    if (!c.defer) pay(c.pay);
    grow(x, U.randf(0.5, 2));
    E.stat('happy', 10);
    if (c.part === 'Lead' && (c.kind === 'studio' || c.kind === 'blockbuster')) E.achieve('big_break');
  }

  // ------------------------------------------------------------ training
  var CLASSES = [
    ['community', '🎭', 'Community acting class', 300, 8, [2, 4], 'pre'],
    ['groundlings', '😂', 'Improv at The Groundlings', 1200, 14, [2, 4], 'com'],
    ['stunt', '🤸', 'Stunt and fight training', 2000, 16, [1, 3], 'act'],
    ['coach', '🧑‍🏫', 'Private acting coach', 3000, 14, [3, 6], 'dra'],
    ['strasberg', '🎓', 'Lee Strasberg Institute', 8000, 18, [5, 8], null]
  ];
  function train(cl) {
    var x = st(), cost = E.$(cl[3]);
    if (count('ac_' + cl[0])) return done(nope('I already did that this year.'));
    if (S().money < cost) return done(nope('That costs ' + E.fmt(cost) + '.'));
    bump('ac_' + cl[0]); E.addMoney(-cost);
    // Stacking classes in one year has diminishing returns.
    grow(x, U.rand(cl[5][0], cl[5][1]) / (1 + count('ac_trained')));
    bump('ac_trained');
    shiftCraft(x, cl[6], 2);
    if (cl[0] === 'groundlings') { S().skills = S().skills || {}; S().skills.comedy = Math.min(100, (S().skills.comedy || 0) + 3); }
    S().flags.acting = (S().flags.acting || 0) + 1;
    return done(cl[2] + ': I worked on my craft. 🎭 (' + (cl[6] ? CRAFT.filter(function (c) { return c[0] === cl[6]; })[0][1].toLowerCase() + ' ' + ca(x, cl[6]) + ', ' : '') + 'craft ' + Math.round(x.skill) + ')');
  }
  function headshots() {
    var x = st(), cost = E.$(600);
    if (S().money < cost) return done(nope('Professional headshots cost ' + E.fmt(cost) + '.'));
    E.addMoney(-cost); x.headshots = S().year;
    return done('I got professional headshots taken. I look like a movie poster. 📸');
  }
  function findAgent() {
    var x = st();
    if (count('ac_agent')) return done(nope('I already met with agents this year.'));
    bump('ac_agent');
    var best = null;
    AGENCIES.forEach(function (a) { if (x.rep >= a[2] && x.skill >= a[3] && (!x.agent || a[1] > x.agent.tier)) best = a; });
    if (!best) return done(bad(x.agent ? 'No bigger agency was interested in me yet.' : 'Agents passed on me. I need more credits or better training.'));
    if (!U.chance(0.55 + (x.rep - best[2]) / 50)) return done(bad(best[0] === AGENCIES[0][0] ? 'The agency passed. Maybe next year.' : agencyName(best[0]) + ' took a meeting but passed for now.'));
    var an = agencyName(best[0]);
    x.agent = { name: an, tier: best[1] };
    if (hasJob()) S().job.company = an;
    return done(good('I signed with ' + an + '! My agent will send me better auditions. 🤝'));
  }
  function party() {
    var x = st();
    if (count('ac_party')) return done(nope('One industry party a year is plenty.'));
    bump('ac_party');
    var r = U.rand(1, 100);
    if (r <= 12) { x.rep = Math.max(0, x.rep - 2); E.stat('happy', -5); return done(bad('I had one too many and told a producer exactly what I thought of their last movie.')); }
    if (r >= 85) { x.rep = Math.min(100, x.rep + 3); x.calls = null; return done(good('I hit it off with a famous director at a Hollywood party. New auditions are coming my way! 🥂')); }
    x.rep = Math.min(100, x.rep + 1); E.stat('happy', 4);
    return done('I mingled at an industry party and made a few useful connections. 🥂');
  }
  function talk() {
    var x = st(), sh = S().year < 1948 ? 'the radio' : talkShow() || 'a late-night show';
    if (count('ac_talk')) return done(nope('I already did the talk-show circuit this year.'));
    bump('ac_talk');
    var charm = (me().looks + me().smarts) / 2 + ca(x, 'com') / 3 + U.rand(-25, 25);
    if (x.slate.length) x.press = S().year;
    if (charm >= 70) { E.fame(3); x.rep = Math.min(100, x.rep + 2); return done(good('I was a hit on ' + sh + '. ' + U.pick(['My story about my first audition had the audience crying with laughter.', 'The host and I played a game and I won.', 'The clip of me doing impressions went viral.']))); }
    if (charm < 35) { if (U.chance(0.4)) { E.fame(2); return done('My awkward interview on ' + sh + ' became a meme. Somehow it helped.'); } x.rep = Math.max(0, x.rep - 1); E.stat('happy', -4); return done(bad('I froze on ' + sh + '. The silence was unbearable.')); }
    E.fame(1); return done('I went on ' + sh + ' and plugged my work. Solid, if forgettable.');
  }
  function pressTour() {
    var x = st();
    if (!x.slate.length) return done(nope('I have nothing coming out to promote.'));
    if (count('ac_press')) return done(nope('I already did a press tour this year.'));
    bump('ac_press'); x.press = S().year; E.fame(2); E.stat('happy', -2);
    return done('I did a whirlwind press tour: late-night shows, podcasts and a dozen junkets. 🎤');
  }
  // Ask the network for more money: a hit show and a big name help, but push
  // too hard and the writers might kill off my character.
  function askRaise() {
    var x = st(), sr = x.series;
    if (!sr || !sr.seasons) return done(nope('I need a season under my belt before I ask for more.'));
    if (count('ac_raise')) return done(nope('I already negotiated this year.'));
    bump('ac_raise');
    var p = U.clamp(0.3 + ((sr.quality || 50) - 55) / 80 + x.rep / 200 + (x.agent ? x.agent.tier * 0.04 : 0), 0.08, 0.85);
    if (U.chance(p)) { var up = U.randf(1.2, 1.6); sr.pay = Math.round(sr.pay * up / 1000) * 1000; E.stat('happy', 6); return done(good(sr.network + ' gave me a raise on "' + sr.title + '"! I now make ' + E.fmt(E.$(sr.pay)) + ' a season. 💰')); }
    if (U.chance(0.25)) { var t = sr.title; x.series = null; E.stat('happy', -10); return done(bad('The negotiations got ugly. The writers killed off my character on "' + t + '".')); }
    E.stat('happy', -3); return done(sr.network + ' said no to a raise. I\'m staying on "' + sr.title + '" at the same rate.');
  }
  // Big names can bankroll their own film: risky, but a hit pays far more than a fee.
  function produce() {
    var x = st();
    if (count('ac_produce')) return done(nope('I\'m already developing a project this year.'));
    if (busy(x) >= 2) return done(nope('My schedule is too full to produce a film this year.'));
    var opts = [['indie', 'A small indie', 2000000], ['studio', 'A studio-size film', 20000000]];
    ui().choose('🎬 Produce my own film', 'I put up the budget and star in it. As the producer I keep 20% of an indie\'s box office, or 25% of a studio-size film\'s. What kind of film?', opts.map(function (o) {
      return { label: o[1] + ' (' + E.fmt(E.$(o[2])) + ')', fn: function () {
        if (S().money < E.$(o[2])) return done(nope('I don\'t have ' + E.fmt(E.$(o[2])) + ' to put up.'));
        bump('ac_produce'); E.addMoney(-E.$(o[2]));
        var g = U.pick(GENRES.filter(function (q) { return q !== 'musical' || ((S().skills || {}).singing || 0) > 30; }));
        var c = { kind: o[0], part: 'Lead', title: U.pick(W1) + ' ' + U.pick(W2), studio: o[0] === 'indie' ? 'a self-financed production' : pickStudio('studio'), genre: g, pay: 0, diff: 0, rep: KINDS[o[0]].parts.Lead[3], produced: true, budget: o[2], bud: o[2] / 1e6 };
        x.slate.push(c); grow(x, 1); E.stat('happy', 8);
        done(good('I\'m producing and starring in "' + c.title + '", a ' + g + '. It comes out at the end of the year. 🎬'));
      } };
    }).concat([{ label: 'Not now', fn: function () { done(null); } }]));
  }
  // Directing: the studio finances it, my name goes on it. Directing skill grows
  // with every film; starring in my own film too stretches me thin.
  function direct() {
    var x = st();
    if (count('ac_direct')) return done(nope('I\'m already directing something this year.'));
    if (busy(x) >= 2) return done(nope('My schedule is too full to direct a film this year.'));
    var dirs = (x.credits || []).filter(function (c) { return c.directed; }), lastGood = dirs.some(function (c) { return c.review >= 70; });
    var kinds = [['indie', '🎞️ An indie the studio finances', 150000]];
    if (x.rep >= 75 || lastGood) kinds.push(['studio', '🎬 A studio film', 2000000]);
    ui().choose('🎬 Direct a film', 'Directing skill: ' + Math.round(x.dirSkill || dirStart(x)) + (dirs.length ? ' · ' + U.plural(dirs.length, 'film') + ' directed' : ' · my debut') + '. What do I make?', kinds.map(function (kd) {
      return { label: kd[1] + ' (' + E.fmt(E.$(kd[2])) + ' fee)', fn: function () {
        var g = U.pick(GENRES.filter(function (q) { return q !== 'musical'; })), t = U.pick(W1) + ' ' + U.pick(W2);
        ui().choose('🎬 "' + t + '"', E.an(g).replace(/^a/, 'A') + '. Do I star in it too?', [
          { label: '🎭 Direct and star (more box office, harder to pull off)', fn: function () { startDirect(x, kd, g, true, t); } },
          { label: '🎥 Stay behind the camera', fn: function () { startDirect(x, kd, g, false, t); } }
        ]);
      } };
    }).concat([{ label: 'Not now', fn: function () { done(null); } }]));
  }
  function dirStart(x) { return U.clamp(25 + (x.skill || 0) / 4 + (me().smarts - 50) / 4 + Math.min(10, (x.credits || []).length / 2), 10, 60); }
  function startDirect(x, kd, g, star, title) {
    bump('ac_direct'); x.dirSkill = x.dirSkill || dirStart(x);
    var mine = me().first + ' ' + me().last;
    var c = { kind: kd[0], part: star ? 'Lead' : 'Director', title: title, studio: pickStudio(kd[0]), genre: g, pay: kd[2], diff: 0, rep: KINDS[kd[0]].parts.Lead[3], directed: true, director: mine, costar: star ? null : pickCostar() };
    pay(c.pay); x.slate.push(c); E.stat('happy', 8);
    done(good('I\'m directing ' + (star ? 'and starring in ' : '') + '"' + c.title + '", a ' + g + (c.costar ? ' starring ' + c.costar : '') + '. It comes out at the end of the year. 🎬'));
  }
  function leaveShow() {
    var x = st();
    ui().confirm('Leave the show?', 'Leave "' + x.series.title + '"?', function () {
      E.log('I left "' + x.series.title + '" after ' + U.plural(x.series.seasons, 'season') + '.');
      x.series = null; ui().back(); done(null);
    });
  }
  function retire() {
    ui().confirm('Retire from acting?', 'Hang it up for good?', function () {
      var x = st();
      ICONIC.forEach(function (r) { dropIconic(x, r.id, 'recast'); });
      x.retired = S().year; x.series = null;
      if (hasJob()) E.quitJob(true);
      ui().back(); done('I retired from acting after ' + U.plural(x.credits.length, 'credit') + '. 🎬');
    });
  }

  // ------------------------------------------------------------ menus
  function card(x) {
    var aw = (S().awards || []).filter(function (a) { return /Academy|Emmy|Golden Globe|Tony/.test(a.award); });
    var roles = Array.isArray(x.iconicRoles) ? x.iconicRoles : [];
    return '<div class="ac-card"><div class="ac-top"><span class="ac-ico">' + (x.agent && x.agent.tier >= 2 && TL.logos ? TL.logos.badge(x.agent.name) : '🎬') + '</span><div><div class="ac-name">' + U.esc(title()) + '</div><div class="ac-sub">' + (x.agent ? 'Repped by ' + U.esc(x.agent.name) : 'No agent') + ' · ' + U.plural(x.credits.length, 'credit') + (aw.length ? ' · 🏆 ' + aw.length : '') + '</div></div></div>' +
      '<div class="hb-arch">' + typeName(strongest(x)) + (typecast(x) ? (typecast(x) === strongest(x) ? ' · typecast' : ' · typecast as ' + typeName(typecast(x)).toLowerCase()) : '') + (x.muse ? ' · ' + U.esc(x.muse) + '\'s muse' : '') + '</div>' +
      '<div class="minibar wide"><span>Craft ' + Math.round(x.skill) + '</span><span class="track"><span class="fill ' + (x.skill >= 66 ? 'hi' : x.skill >= 33 ? 'mid' : 'lo') + '" style="width:' + Math.round(x.skill) + '%"></span></span></div>' +
      CRAFT.map(function (c) { var v = ca(x, c[0]); return '<div class="minibar wide"><span>' + c[1] + ' ' + v + '</span><span class="track"><span class="fill ' + (v >= 66 ? 'hi' : v >= 33 ? 'mid' : 'lo') + '" style="width:' + v + '%"></span></span></div>'; }).join('') +
      '<div class="minibar wide"><span>Star power ' + Math.round(x.rep) + '</span><span class="track"><span class="fill ' + (x.rep >= 60 ? 'hi' : x.rep >= 25 ? 'mid' : 'lo') + '" style="width:' + Math.min(100, Math.round(x.rep)) + '%"></span></span></div>' +
      (x.series ? '<div class="ac-line">📺 Series regular on "' + U.esc(x.series.title) + '" (' + U.esc(x.series.network) + ')' + (x.series.seasons ? ', ' + U.plural(x.series.seasons, 'season') : '') + '</div>' : '') +
      (x.slate.length ? '<div class="ac-line">🎞️ Coming out this year: ' + x.slate.map(function (r) { return '"' + U.esc(r.title) + '"'; }).join(', ') + '</div>' : '') +
      (roles.length ? '<div class="ac-line">🦸 Iconic roles: ' + roles.map(function (r) { return U.esc(r.name); }).join(', ') + '</div>' : '') + '</div>';
  }
  function menu() {
    var x = st();
    if (me().age < 8) return done(nope('I\'m too young to act professionally.'));
    ui().menu('Acting 🎬', function () {
      x = st();
      var items = [{ info: true, html: card(x) }], left = (x.agent ? 6 : 4) - count('ac_aud');
      if (x.retired) {
        items.push({ icon: '🎬', label: 'Come out of retirement', onClick: function () { x.retired = null; if (TL.stardom) x.rep = U.clamp(x.rep + TL.stardom.loyalty() / 20, 0, 100); done('I\'m back. Hollywood loves a comeback story. 🎬'); } });
        if (TL.stardom && TL.stardom.open()) items.push({ icon: '⭐', label: 'Fame & business', sub: 'Burnout ' + Math.round(TL.stardom.st().burn) + ' · ' + TL.stardom.st().brands.length + ' brands', onClick: TL.stardom.menu });
        items.push({ icon: '🎞️', label: 'Filmography', sub: U.plural(x.credits.length, 'credit'), onClick: filmography });
        items.push({ icon: '🏆', label: 'Career highlights', onClick: highlights });
        return items;
      }
      items.push({ section: 'Casting calls · ' + Math.max(0, left) + ' auditions left' });
      calls().forEach(function (c) {
        var k = KINDS[c.kind], p = odds(x, c);
        items.push({ icon: TL.logos && !/^(a |the )/.test(c.studio) ? TL.logos.badge(c.studio) : k.icon, label: '"' + c.title + '"', sub: k.name + ' · ' + c.part + (c.genre && c.genre !== 'ad' ? ' · ' + c.genre : '') + (c.director ? ' · dir. ' + c.director.split(' ').pop() + (collabs(x, c.director) ? ' (' + collabs(x, c.director) + '× before)' : '') : '') + (c.costar ? ' · with ' + c.costar : '') + (c.streaming ? ' · streaming' : '') + ' · ' + oddsWord(p) + fitWord(c), right: c.pay ? E.fmt(E.$(c.pay)) + (k.series ? '/season' : '') : 'Unpaid', disabled: left <= 0, onClick: function () { audition(c); } });
      });
      if (!x.calls.list.length) items.push({ info: true, html: '<p class="muted">No more casting calls this year.</p>' });
      if (me().age >= 18) {
        var openCount = openIconicRoles(x).length;
        items.push({
          icon: '🎭',
          label: 'Iconic roles',
          sub: openCount ? U.plural(openCount, 'open iconic role') + ' you can audition for right now' : (x.rep < 40 ? 'Build reputation to 40+ to audition for legendary roles' : 'Check recasting status & lobby studios'),
          right: openCount ? String(openCount) : '›',
          onClick: iconicMenu
        });
      }
      items.push({ section: 'Career' });
      CLASSES.forEach(function (cl) { if (me().age >= cl[4]) items.push({ icon: cl[1], label: cl[2], sub: cl[6] ? CRAFT.filter(function (c) { return c[0] === cl[6]; })[0][1] + ' ' + ca(x, cl[6]) : 'Everything, a little', right: E.fmt(E.$(cl[3])), disabled: count('ac_' + cl[0]) > 0, onClick: function () { train(cl); } }); });
      if (!x.headshots || S().year - x.headshots >= 10) items.push({ icon: '📸', label: 'Get headshots', right: E.fmt(E.$(600)), onClick: headshots });
      if (me().age >= 16) items.push({ icon: '🤝', label: x.agent ? 'Look for a bigger agency' : 'Find an agent', sub: x.agent ? 'Now: ' + x.agent.name : 'Better auditions, 10% fee', disabled: count('ac_agent') > 0, onClick: findAgent });
      if (me().age >= 18) items.push({ icon: '🥂', label: 'Go to an industry party', disabled: count('ac_party') > 0, onClick: party });
      if (x.contract) items.push({ info: true, html: '<p class="small muted">📜 Under contract with ' + U.esc(x.contract.studio) + ' through ' + x.contract.until + ': they pick a picture for me every year.</p>' });
      if (x.rep >= 25 && me().age >= 16) items.push({ icon: S().year < 1948 ? '📻' : '🛋️', label: S().year < 1948 ? 'Do a radio interview' : 'Go on ' + (talkShow() || 'a talk show'), sub: 'Charm the audience (or go viral for the wrong reasons)', disabled: count('ac_talk') > 0, onClick: talk });
      x.slate.filter(datable).forEach(function (r) { items.push({ icon: '📅', label: 'Release date: "' + r.title + '"', sub: r.window ? WINDOWS[r.window][1] : 'Studio\'s call unless I push for a date', onClick: function () { pickWindow(r); } }); });
      if (x.slate.length) items.push({ icon: '🎤', label: 'Do a press tour', sub: 'Better buzz for this year\'s releases', disabled: count('ac_press') > 0, onClick: pressTour });
      if (x.series && x.series.seasons) items.push({ icon: '💰', label: 'Ask for a raise', sub: 'Now ' + E.fmt(E.$(x.series.pay)) + '/season · could backfire', disabled: count('ac_raise') > 0, onClick: askRaise });
      if (x.rep >= 60 && me().age >= 25 && x.credits.length >= 5) items.push({ icon: '🎬', label: 'Direct a film', sub: 'Directing skill ' + Math.round(x.dirSkill || dirStart(x)) + ((x.credits || []).some(function (c) { return c.directed; }) ? ' · ' + U.plural(x.credits.filter(function (c) { return c.directed; }).length, 'film') + ' directed' : ' · make my debut'), disabled: count('ac_direct') > 0, onClick: direct });
      if (x.rep >= 50 && me().age >= 21) items.push({ icon: '🎥', label: 'Produce my own film', sub: 'Put up the budget, keep a share of the box office' + (x.produced ? ' · ' + U.plural(x.produced, 'film') + ' so far' : ''), disabled: count('ac_produce') > 0, onClick: produce });
      if (x.series) items.push({ icon: '🚪', label: 'Leave "' + x.series.title + '"', onClick: leaveShow });
      if ((x.sagas || []).length) {
        items.push({ section: 'Franchises' });
        x.sagas.forEach(function (g) { items.push({ icon: '🍿', label: '"' + g.name + '"', sub: U.plural(g.films.length, 'film') + ' · ' + sagaStatus(g), onClick: function () { sagaMenu(g); } }); });
        items.push({ section: 'History' });
      }
      if (TL.stardom && TL.stardom.open()) items.push({ icon: '⭐', label: 'Fame & business', sub: 'Burnout ' + Math.round(TL.stardom.st().burn) + ' · ' + TL.stardom.st().brands.length + ' brands', onClick: TL.stardom.menu });
      items.push({ icon: '🎞️', label: 'Filmography', sub: U.plural(x.credits.length, 'credit'), onClick: filmography });
      items.push({ icon: '🏆', label: 'Career highlights', sub: 'Awards, box office and milestones', onClick: highlights });
      if (x.credits.length) items.push({ icon: '🌅', label: 'Retire from acting', danger: true, onClick: retire });
      return items;
    });
  }
  function highlights() {
    ui().menu('Career highlights', function () {
      var x = st(), rows = [], roles = Array.isArray(x.iconicRoles) ? x.iconicRoles : [], aws = (S().awards || []).filter(function (a) { return /Academy|Emmy|Golden Globe|Tony/.test(a.award); });
      var films = x.credits.filter(function (r) { return r.gross; }), total = films.reduce(function (t, r) { return t + r.gross; }, 0);
      var top = films.slice().sort(function (a, b) { return b.gross - a.gross; })[0], best = x.credits.filter(function (r) { return r.review != null && r.kind !== 'commercial'; }).sort(function (a, b) { return b.review - a.review; })[0];
      var dirs = {}; x.credits.forEach(function (r) { if (r.director) dirs[r.director] = (dirs[r.director] || 0) + 1; });
      var fav = Object.keys(dirs).sort(function (a, b) { return dirs[b] - dirs[a]; })[0];
      aws.forEach(function (a) { rows.push({ icon: '🏆', label: a.award + ' (' + a.year + ')', sub: a.cat }); });
      if (x.noms) rows.push({ icon: '🎗️', label: U.plural(x.noms, 'major nomination') });
      var bil = films.filter(function (r) { return r.gross >= 1000; }).length;
      if (bil) rows.push({ icon: '🍿', label: U.plural(bil, 'billion-dollar film') });
      if (total) rows.push({ icon: '🎟️', label: big(total * 1e6) + ' career box office', sub: U.plural(films.length, 'film') });
      if (top) rows.push({ icon: '🎬', label: 'Biggest hit: "' + top.title + '"', sub: big(top.gross * 1e6) + ' worldwide (' + top.year + ')' });
      if (best) rows.push({ icon: '⭐', label: 'Best reviewed: "' + best.title + '"', sub: rt(best.review, best.year) + ' (' + best.year + ')' });
      if (fav && dirs[fav] >= 2) rows.push({ icon: '🎥', label: 'Favorite director: ' + fav, sub: U.plural(dirs[fav], 'project') + ' together' + (x.muse === fav ? ' · their muse' : '') });
      if (x.produced) rows.push({ icon: '🎥', label: 'Produced ' + U.plural(x.produced, 'film') });
      roles.forEach(function (r) { rows.push({ icon: '🦸', label: 'Played ' + r.name, sub: 'Cast in ' + r.year }); });
      var dd = x.credits.filter(function (c) { return c.directed; });
      if (dd.length) rows.push({ icon: '🎬', label: 'Directed ' + U.plural(dd.length, 'film'), sub: 'Best reviewed: "' + dd.slice().sort(function (a, b) { return b.review - a.review; })[0].title + '"' + (x.dirNoms ? ' · ' + U.plural(x.dirNoms, 'Best Director nomination') : '') });
      if (x.walk) rows.push({ icon: '⭐', label: 'Star on the Hollywood Walk of Fame', sub: 'Unveiled in ' + x.walk });
      if (x.honorary) rows.push({ icon: '🏆', label: 'Honorary Academy Award', sub: 'For lifetime achievement, ' + x.honorary });
      if (TL.stardom) rows = rows.concat(TL.stardom.rows('acting'));
      rows.push({ icon: '🎞️', label: U.plural(x.credits.length, 'credit'), sub: 'Range: ' + CRAFT.map(function (c) { return c[1] + ' ' + ca(x, c[0]); }).join(' · ') });
      return rows;
    });
  }
  function filmography() {
    var x = st();
    ui().menu('Filmography', function () {
      if (!x.credits.length) return [{ info: true, html: '<p class="muted">No credits yet.</p>' }];
      return x.credits.slice().reverse().map(function (r) {
        var k = KINDS[r.kind];
        return { icon: TL.logos && r.studio && !/^(a |the )/.test(r.studio) ? TL.logos.badge(r.studio) : k.icon, label: '"' + r.title + '" (' + r.year + ')', sub: k.name + ' · ' + r.part + (r.studio ? ' · ' + r.studio : '') + (r.director ? ' · dir. ' + r.director : '') + (r.costar ? ' · with ' + r.costar : '') + (r.review != null ? ' · ' + r.review + '% reviews' : '') + (r.gross ? ' · ' + big(r.gross * 1e6) + (r.budget ? ' on ' + big(r.budget * 1e6) : '') : ''), right: r.award ? '🏆' : r.nom ? '🎗️' : r.verdict === 'smash' ? '🍿' : r.verdict === 'bomb' ? '💣' : '' };
      });
    });
  }

  // ------------------------------------------------------------ franchises
  // A hit can turn into a franchise: sequels every few years, contracts,
  // holdouts and recasts, fatigue, spin-offs and a legacy sequel decades later.
  var VERDICT = { bomb: 'A box-office bomb. 💣', flop: 'It lost money.', even: 'It about broke even.', hit: 'A hit!', smash: 'A smash hit! 🍿' };
  var SEQUEL_ODDS = { action: 1.4, 'sci-fi': 1.4, horror: 1.6, comedy: 1, thriller: 0.9, musical: 0.5, romance: 0.4, 'crime drama': 0.6, drama: 0.25, 'period drama': 0.2 };
  var HEROES = ['Captain Nova', 'Agent Cross', 'Nightshade', 'the Ranger', 'Commander Vale', 'Ghost', 'Talon', 'Ember', 'the Warden', 'Specter'];
  // Production budget in millions (today's money); a studio wants about
  // 2.5 times that back before a film counts as a hit.
  function budget(r, prev) {
    if (!r.bud) r.bud = prev && prev.bud ? Math.round(prev.bud * U.randf(1.1, 1.4)) : r.kind === 'indie' ? U.rand(4, 20) : r.kind === 'studio' ? U.rand(30, 120) : U.rand(150, 300);
    return r.bud;
  }
  function saga(x, id) { return (x.sagas || []).filter(function (g) { return g.id === id; })[0] || null; }
  function role(genre) { return /action|sci-fi/.test(genre) ? U.pick(HEROES) : U.pick(['Jack', 'Maggie', 'Danny', 'Rosa', 'Eli', 'Nora', 'Frankie', 'Lucy', 'Sam', 'Tess']) + ' ' + U.pick(['Cole', 'Rivera', 'Hart', 'Monroe', 'Quinn', 'Bishop', 'Lane', 'Brooks']); }
  function newSaga(x, o) { x.sagas = x.sagas || []; o.id = x.sagas.length + 1; o.films = []; o.status = 'active'; o.contract = o.contract || 0; x.sagas.push(o); return o; }
  function maybeSequel(x, r, c) {
    var p = (c.verdict === 'smash' ? 0.42 : c.verdict === 'hit' ? 0.18 : 0) * (SEQUEL_ODDS[r.genre] || 1) * (r.kind === 'indie' ? 0.5 : 1);
    if (!U.chance(p)) return;
    var g = newSaga(x, { name: r.title, studio: r.produced || r.kind === 'indie' ? pickStudio('studio') : r.studio, genre: r.genre, kind: r.kind === 'blockbuster' ? 'blockbuster' : 'studio', part: r.part, role: role(r.genre), fee: Math.max(r.pay || 0, KINDS.studio.parts[r.part === 'Lead' ? 'Lead' : 'Supporting'][0]), director: r.director });
    sagaFilm(x, g, r, c);
    E.log('🍿 ' + g.studio + ' greenlit a sequel to "' + r.title + '". They want me back as ' + g.role + '.', 'good');
  }
  // Record a franchise film and decide what happens next.
  function sagaFilm(x, g, r, c) {
    var y = S().year, n;
    g.films.push({ title: c.title, year: y, gross: c.gross, base: c.base, review: c.review, verdict: c.verdict, part: r.part, bud: budget(r) });
    c.saga = g.id; g.bud = budget(r); n = g.films.length;
    if (r.legacy) { g.status = 'ended'; g.legacy = true; return; }
    if (n >= 3 && g.films.filter(function (f) { return /Lead/.test(f.part); }).length >= 3) E.achieve('franchise_star');
    if (g.contract > 0 || n === 1) { g.due = y + U.rand(2, 3); return; }
    if (c.verdict === 'bomb' || c.verdict === 'flop' || (n >= 3 && U.chance(0.2 + (n - 3) * 0.2))) {
      g.status = 'ended'; g.ended = y;
      E.log('🎬 ' + g.studio + ' closed the book on the "' + g.name + '" franchise after ' + U.plural(n, 'film') + '.', '');
      if (g.iconicId) dropIconic(x, g.iconicId, 'ended');
      return;
    }
    g.due = y + U.rand(2, 3);
    // A scene-stealing supporting part can earn its own movie.
    if (!/Lead/.test(r.part) && c.verdict === 'smash' && n >= 2 && U.chance(0.3)) S().pending.push({ id: 'ac_spinoff', data: { id: g.id, year: y } });
  }
  function sequelTitle(g, legacy) {
    var n = g.films.length + 1, b = g.name, used = g.films.map(function (f) { return f.title; }), t;
    for (var i = 0; i < 6; i++) {
      t = legacy ? b + ': ' + U.pick(['Legacy', 'Resurrection', 'Homecoming', 'Reckoning'])
        : n === 2 ? b + U.pick([' 2', ' II', ': Reloaded', ' Returns', ': The Next Chapter'])
        : n === 3 ? b + U.pick([' 3', ': Endgame', ': Rise of the Fallen', ' III'])
        : b + U.pick([' ' + n, ': Origins', ': Dead Reckoning', ': The Final Chapter', ': Revelations', ': Reborn']);
      if (used.indexOf(t) < 0) break;
    }
    return t;
  }
  function sequelFee(x, g) {
    var last = g.films[g.films.length - 1], up = { bomb: 0.8, flop: 0.9, even: 1.05, hit: 1.35, smash: 1.8 }[last ? last.verdict : 'even'] || 1;
    var floor = KINDS[g.kind].parts[/Lead/.test(g.part) ? 'Lead' : 'Supporting'][0];
    return Math.round(Math.max(floor, Math.min(g.fee * up * (1 + x.rep / 300), 30000000)) / 1000) * 1000;
  }
  // Called every year: offers for sequels that are due, and the franchises I left.
  function sagaTick(x) {
    var s = S(), y = s.year;
    (x.sagas || []).forEach(function (g) {
      if (g.status === 'active' && g.due && y >= g.due && g.asked !== y) {
        if (x.retired || s.prison) { g.status = 'recast'; g.due = y + 1; if (g.iconicId) dropIconic(x, g.iconicId, 'recast'); return; }
        g.asked = y; s.pending.push({ id: 'ac_sequel', data: { id: g.id, year: y } });
      } else if (g.status === 'recast' && y >= g.due) {
        g.status = 'ended'; g.ended = y;
        var gr = Math.round(((g.films[g.films.length - 1] || {}).gross || 50) * U.randf(0.4, 0.9)) || 1;
        E.log('🍿 "' + sequelTitle(g) + '" came out with a new actor as ' + g.role + '. It grossed ' + big(gr * 1e6) + '. ' + U.pick(['Fans said it wasn\'t the same without me.', 'Critics said the new lead was fine.', 'Nobody seemed to miss me.']), '');
      } else if ((g.status === 'ended' || g.status === 'left') && !g.legacy && !x.retired && me().age >= 45 && g.films.length) {
        var last = g.films[g.films.length - 1], wasHit = g.films.some(function (f) { return f.verdict === 'hit' || f.verdict === 'smash'; });
        if (wasHit && y - last.year >= 15 && U.chance(0.08)) { g.legacy = true; s.pending.push({ id: 'ac_sequel', data: { id: g.id, year: y, legacy: true } }); }
      }
    });
  }
  function sagaStatus(g) {
    return g.status === 'active' ? (g.contract ? U.plural(g.contract, 'film') + ' left on my contract · ' : '') + 'next film ' + (g.due || S().year + 1)
      : g.status === 'recast' ? 'recast without me' : g.status === 'left' ? 'I walked away' : 'ended' + (g.ended ? ' in ' + g.ended : '');
  }
  function sagaMenu(g) {
    ui().menu('"' + g.name + '"', function () {
      var total = g.films.reduce(function (t, f) { return t + (f.gross || 0); }, 0);
      var rows = [{ info: true, html: '<div class="hb-arch">🍿 ' + U.esc(g.studio) + ' · ' + U.esc(g.genre) + ' · I play ' + U.esc(g.role) + '</div><p class="small muted">' + U.plural(g.films.length, 'film') + ' · ' + big(total * 1e6) + ' worldwide · ' + sagaStatus(g) + '</p>' }];
      g.films.forEach(function (f) { rows.push({ icon: f.verdict === 'smash' ? '🍿' : f.verdict === 'bomb' ? '💣' : '🎬', label: '"' + f.title + '" (' + f.year + ')', sub: f.part + ' · ' + f.review + '% reviews · ' + big((f.gross || 0) * 1e6) + ' on a ' + big((f.bud || 1) * 1e6 * Math.min(1, TL.history ? TL.history.priceLevel(f.year) : 1)) + ' budget', right: { bomb: 'Bomb', flop: 'Flop', even: 'Even', hit: 'Hit', smash: 'Smash' }[f.verdict] || '' }); });
      return rows;
    });
  }
  function shootSequel(x, g, fee, legacy, title) {
    var lead = /Lead/.test(g.part) || legacy;
    var c = { kind: g.kind, part: lead ? 'Lead' : g.part, title: title || sequelTitle(g, legacy), studio: eraName(g.studio) || g.studio, genre: g.genre, director: g.director && U.chance(0.6) ? g.director : pickDirector(), pay: fee, rep: KINDS[g.kind].parts[lead ? 'Lead' : 'Supporting'][3], saga: g.id, legacy: !!legacy };
    g.fee = fee; if (g.contract > 0) g.contract--;
    x.slate.push(c); pay(fee); E.stat('happy', 8);
    return c;
  }

  // ------------------------------------------------------------ iconic roles
  var ICONIC = [
    { id: 'batman', name: 'Batman', gender: 'M', ages: [23, 50], craft: 'act', medium: 'film', from: 1943, studio: function (y) { return y < 1966 ? 'Columbia Pictures' : 'Warner Bros.'; }, icon: '🦇', titles: ['The Batman', 'Batman Begins', 'Batman'], holders: [['Lewis Wilson', 1943], ['Robert Lowery', 1949], ['Adam West', 1966], ['Michael Keaton', 1989], ['Val Kilmer', 1995], ['George Clooney', 1997], ['Christian Bale', 2005], ['Ben Affleck', 2016], ['Robert Pattinson', 2022]] },
    { id: 'superman', name: 'Superman', gender: 'M', ages: [23, 45], craft: 'act', medium: 'film', from: 1948, studio: function (y) { return y < 1978 ? 'Columbia Pictures' : 'Warner Bros.'; }, icon: '🦸', titles: ['Superman', 'Man of Steel', 'Superman: Legacy'], holders: [['Kirk Alyn', 1948], ['George Reeves', 1951], ['Christopher Reeve', 1978], ['Dean Cain', 1993], ['Brandon Routh', 2006], ['Henry Cavill', 2013], ['David Corenswet', 2025]] },
    { id: 'bond', name: 'James Bond', gender: 'M', ages: [27, 48], craft: 'pre', medium: 'film', from: 1962, studio: 'Eon Productions', icon: '🕴️', titles: ['Dr. No', 'Goldfinger', 'Casino Royale'], holders: [['Sean Connery', 1962], ['George Lazenby', 1969], ['Roger Moore', 1973], ['Timothy Dalton', 1987], ['Pierce Brosnan', 1995], ['Daniel Craig', 2006]] },
    { id: 'spiderman', name: 'Spider-Man', gender: 'M', ages: [18, 34], craft: 'act', medium: 'film', from: 1977, studio: 'Sony Pictures', icon: '🕷️', titles: ['Spider-Man', 'The Amazing Spider-Man', 'Spider-Man: Homecoming'], holders: [['Nicholas Hammond', 1977], ['Tobey Maguire', 2002], ['Andrew Garfield', 2012], ['Tom Holland', 2016]] },
    { id: 'wonderwoman', name: 'Wonder Woman', gender: 'F', ages: [20, 42], craft: 'act', medium: 'film', from: 1975, studio: 'Warner Bros.', icon: '🛡️', titles: ['Wonder Woman', 'Wonder Woman: Themyscira'], holders: [['Lynda Carter', 1975], ['Gal Gadot', 2016]] },
    { id: 'catwoman', name: 'Catwoman', gender: 'F', ages: [20, 45], craft: 'pre', medium: 'film', from: 1966, studio: 'Warner Bros.', icon: '🐈‍⬛', titles: ['Catwoman', 'The Catwoman'], holders: [['Julie Newmar', 1966], ['Michelle Pfeiffer', 1992], ['Halle Berry', 2004], ['Anne Hathaway', 2012], ['Zoë Kravitz', 2022]] },
    { id: 'supergirl', name: 'Supergirl', gender: 'F', ages: [18, 34], craft: 'act', medium: 'film', from: 1984, studio: 'Warner Bros.', icon: '💫', titles: ['Supergirl', 'Supergirl: Woman of Tomorrow'], holders: [['Helen Slater', 1984], ['Melissa Benoist', 2015]] },
    { id: 'harley', name: 'Harley Quinn', gender: 'F', ages: [20, 42], craft: 'com', medium: 'film', from: 2016, studio: 'Warner Bros.', icon: '♦️', titles: ['Birds of Prey', 'Gotham City Sirens', 'Harley Quinn'], holders: [['Margot Robbie', 2016]] },
    { id: 'blackwidow', name: 'Black Widow', gender: 'F', ages: [22, 42], craft: 'act', medium: 'film', from: 2010, studio: 'Marvel Studios', icon: '🕷️', titles: ['Black Widow', 'Red Room'], holders: [['Scarlett Johansson', 2010]] },
    { id: 'katniss', name: 'Katniss Everdeen', gender: 'F', ages: [18, 32], craft: 'dra', medium: 'film', from: 2012, studio: 'Lionsgate', icon: '🏹', titles: ['The Hunger Games', 'Mockingjay'], holders: [['Jennifer Lawrence', 2012]] },
    { id: 'ripley', name: 'Ellen Ripley', gender: 'F', ages: [24, 50], craft: 'act', medium: 'film', from: 1979, studio: '20th Century Studios', icon: '👽', titles: ['Alien', 'Aliens', 'Alien: Resurrection'], holders: [['Sigourney Weaver', 1979]] },
    { id: 'cleopatra', name: 'Cleopatra', gender: 'F', ages: [22, 46], craft: 'pre', medium: 'film', from: 1934, studio: 'Paramount', icon: '👑', titles: ['Cleopatra', 'Queen of the Nile'], holders: [['Claudette Colbert', 1934], ['Elizabeth Taylor', 1963]] },
    { id: 'joker', name: 'the Joker', gender: 'M', ages: [24, 60], craft: 'dra', medium: 'film', from: 1966, studio: 'Warner Bros.', icon: '🃏', titles: ['Joker', 'The Joker'], holders: [['Cesar Romero', 1966], ['Jack Nicholson', 1989], ['Heath Ledger', 2008], ['Jared Leto', 2016], ['Joaquin Phoenix', 2019], ['Barry Keoghan', 2022]] },
    { id: 'wolverine', name: 'Wolverine', gender: 'M', ages: [26, 52], craft: 'act', medium: 'film', from: 2000, studio: '20th Century Studios', icon: '🐺', titles: ['X-Men', 'The Wolverine', 'Logan'], holders: [['Hugh Jackman', 2000]] },
    { id: 'ironman', name: 'Iron Man', gender: 'M', ages: [28, 55], craft: 'pre', medium: 'film', from: 2008, studio: 'Marvel Studios', icon: '🦾', titles: ['Iron Man', 'Iron Man: Armor Wars'], holders: [['Robert Downey Jr.', 2008]] },
    { id: 'cap', name: 'Captain America', gender: 'M', ages: [23, 44], craft: 'act', medium: 'film', from: 2011, studio: 'Marvel Studios', icon: '🇺🇸', titles: ['Captain America: The First Avenger', 'Captain America'], holders: [['Chris Evans', 2011]] },
    { id: 'indy', name: 'Indiana Jones', gender: 'M', ages: [28, 55], craft: 'act', medium: 'film', from: 1981, studio: 'Paramount', icon: '🤠', titles: ['Raiders of the Lost Ark', 'Indiana Jones'], holders: [['Harrison Ford', 1981]] },
    { id: 'hannibal', name: 'Hannibal Lecter', gender: 'M', ages: [34, 68], craft: 'dra', medium: 'film', from: 1986, studio: 'MGM', icon: '🍷', titles: ['The Silence of the Lambs', 'Hannibal'], holders: [['Brian Cox', 1986], ['Anthony Hopkins', 1991], ['Mads Mikkelsen', 2013]] },
    { id: 'sherlock', name: 'Sherlock Holmes', gender: 'M', ages: [26, 60], craft: 'dra', medium: 'film', from: 1922, studio: 'Warner Bros.', icon: '🔎', titles: ['Sherlock Holmes', 'The Hound of the Baskervilles'], holders: [['John Barrymore', 1922], ['Basil Rathbone', 1939], ['Jeremy Brett', 1984], ['Robert Downey Jr.', 2009], ['Benedict Cumberbatch', 2010]] },
    { id: 'doctorwho', name: 'the Doctor', gender: function (y) { return y < 2017 ? 'M' : 'A'; }, ages: [24, 65], craft: 'com', medium: 'tv', from: 1963, studio: 'BBC', icon: '🌀', titles: ['Doctor Who'], holders: [['William Hartnell', 1963], ['Patrick Troughton', 1966], ['Jon Pertwee', 1970], ['Tom Baker', 1974], ['Peter Davison', 1981], ['Colin Baker', 1984], ['Sylvester McCoy', 1987], ['Christopher Eccleston', 2005], ['David Tennant', 2005], ['Matt Smith', 2010], ['Peter Capaldi', 2014], ['Jodie Whittaker', 2018], ['Ncuti Gatwa', 2023]] },
    { id: 'tarzan', name: 'Tarzan', gender: 'M', ages: [20, 40], craft: 'act', medium: 'film', from: 1918, studio: 'MGM', icon: '🌿', titles: ['Tarzan', 'Tarzan of the Apes'], holders: [['Elmo Lincoln', 1918], ['Johnny Weissmuller', 1932], ['Lex Barker', 1949], ['Gordon Scott', 1955], ['Alexander Skarsgård', 2016]] },
    { id: 'dracula', name: 'Count Dracula', gender: 'M', ages: [28, 65], craft: 'pre', medium: 'film', from: 1931, studio: 'Universal', icon: '🧛', titles: ['Dracula', 'Count Dracula'], holders: [['Bela Lugosi', 1931], ['Christopher Lee', 1958], ['Frank Langella', 1979], ['Gary Oldman', 1992]] },
    { id: 'zorro', name: 'Zorro', gender: 'M', ages: [22, 45], craft: 'act', medium: 'film', from: 1920, studio: '20th Century Studios', icon: '🤺', titles: ['The Mark of Zorro', 'The Mask of Zorro'], holders: [['Douglas Fairbanks', 1920], ['Tyrone Power', 1940], ['Guy Williams', 1957], ['Antonio Banderas', 1998]] },
    { id: 'laracroft', name: 'Lara Croft', gender: 'F', ages: [20, 40], craft: 'act', medium: 'film', from: 2001, studio: 'Paramount', icon: '🧭', titles: ['Lara Croft: Tomb Raider', 'Tomb Raider'], holders: [['Angelina Jolie', 2001], ['Alicia Vikander', 2018]] },
    { id: 'jackryan', name: 'Jack Ryan', gender: 'M', ages: [26, 50], craft: 'dra', medium: 'film', from: 1990, studio: 'Paramount', icon: '🕵️', titles: ['The Hunt for Red October', 'Clear and Present Danger', 'Jack Ryan'], holders: [['Alec Baldwin', 1990], ['Harrison Ford', 1992], ['Ben Affleck', 2002], ['Chris Pine', 2014], ['John Krasinski', 2018]] },
    { id: 'poppins', name: 'Mary Poppins', gender: 'F', ages: [24, 46], craft: 'com', medium: 'film', from: 1964, studio: 'Walt Disney Pictures', icon: '☂️', titles: ['Mary Poppins', 'Mary Poppins Returns'], holders: [['Julie Andrews', 1964], ['Emily Blunt', 2018]] },
    { id: 'wonka', name: 'Willy Wonka', gender: 'M', ages: [26, 60], craft: 'com', medium: 'film', from: 1971, studio: function (y) { return y < 2005 ? 'Paramount' : 'Warner Bros.'; }, icon: '🍫', titles: ['Willy Wonka & the Chocolate Factory', 'Charlie and the Chocolate Factory', 'Wonka'], holders: [['Gene Wilder', 1971], ['Johnny Depp', 2005], ['Timothée Chalamet', 2023]] },
    { id: 'hamlet', name: 'Hamlet', gender: 'A', ages: [20, 48], craft: 'dra', medium: 'stage', from: 1920, studio: 'Broadway', icon: '🎭', titles: ['Hamlet'], holders: [] },
    { id: 'juliet', name: 'Juliet', gender: 'F', ages: [18, 32], craft: 'dra', medium: 'stage', from: 1920, studio: 'Broadway', icon: '🌹', titles: ['Romeo and Juliet'], holders: [] },
    { id: 'elphaba', name: 'Elphaba', gender: 'F', ages: [20, 42], craft: 'pre', medium: 'stage', from: 2003, studio: 'Broadway', icon: '🧙‍♀️', titles: ['Wicked'], holders: [['Idina Menzel', 2003]] },
    { id: 'phantom', name: 'the Phantom', gender: 'M', ages: [25, 55], craft: 'pre', medium: 'stage', from: 1988, to: 2023, studio: 'Broadway', icon: '🎭', titles: ['The Phantom of the Opera'], holders: [['Michael Crawford', 1988]] }
  ];
  function iconicRole(id) { return ICONIC.filter(function (r) { return r.id === id; })[0] || null; }
  function iconicGender(r, y) { return typeof r.gender === 'function' ? r.gender(y) : r.gender; }
  function iconicWindow(r, y) {
    if (r.id === 'doctorwho') return y >= 1963 && (y <= 1989 || y >= 2005);
    if (r.id === 'phantom') return y === 1988 || y >= 2028;
    return y >= r.from && (r.to == null || y <= r.to);
  }
  function iconicState(x, r, y) {
    if (!x.iconic || typeof x.iconic !== 'object' || Array.isArray(x.iconic)) x.iconic = {};
    var state = x.iconic[r.id];
    if (!state || typeof state !== 'object' || Array.isArray(state)) {
      var prev = r.holders.filter(function (h) { return h[1] < y; }).pop();
      state = x.iconic[r.id] = { holder: prev ? prev[0] : null, since: prev ? prev[1] : y, sagaId: null };
      if (r.id === 'phantom' && y > r.to) state = x.iconic[r.id] = { holder: null, since: r.to, sagaId: null };
    }
    if (state.holder !== null && typeof state.holder !== 'string') state.holder = null;
    if (typeof state.since !== 'number' || !isFinite(state.since)) state.since = y;
    if (state.sagaId !== null && typeof state.sagaId !== 'string' && typeof state.sagaId !== 'number') state.sagaId = null;
    return state;
  }
  function iconicStudio(r, y) { var n = typeof r.studio === 'function' ? r.studio(y) : r.studio; return eraName(n, y) || n; }
  function iconicGenre(r) { return r.craft === 'dra' ? 'thriller' : r.craft === 'com' ? 'comedy' : 'action'; }
  function inventedActor(r, y) {
    var g = iconicGender(r, y);
    if (g === 'A') g = U.pick(['M', 'F']);
    var n = E.randomName(g);
    return n.first + ' ' + n.last;
  }
  function iconicEligible(x, r, y) {
    var g = iconicGender(r, y);
    if (me().age < 18 || x.rep < 40 || x.retired || S().prison || (me().gender !== g && g !== 'A')) return false;
    if (me().age < r.ages[0] || me().age > r.ages[1] || busy(x) > 2) return false;
    if (r.medium === 'tv' && x.series) return false;
    return true;
  }
  function iconicIsOpen(x, r, y) {
    if (!iconicWindow(r, y)) return false;
    var state = iconicState(x, r, y);
    if (state.holder === 'me') return false;
    var cooldown = r.medium === 'film' ? 5 : 4;
    if (state.holder == null) return true;
    return (y - state.since) >= cooldown;
  }
  function openIconicRoles(x) {
    var y = S().year;
    return ICONIC.filter(function (r) { return iconicIsOpen(x, r, y) && iconicEligible(x, r, y); });
  }
  function iconicMenu() {
    var x = st();
    ui().menu('🎭 Iconic roles', function () {
      x = st();
      var y = S().year, left = 2 - count('ac_icon_aud');
      var active = ICONIC.filter(function (r) { return iconicWindow(r, y); });
      var mine = [], open = [], locked = [];
      active.forEach(function (r) {
        var state = iconicState(x, r, y);
        if (state.holder === 'me') mine.push({ r: r, state: state });
        else if (iconicIsOpen(x, r, y) && iconicEligible(x, r, y)) open.push({ r: r, state: state });
        else locked.push({ r: r, state: state });
      });
      var items = [{ info: true, html: '<p class="muted">Legendary recastable roles in ' + y + '. Audition for open roles directly (' + Math.max(0, left) + ' iconic auditions left this year) or wait for studios to call.</p>' }];
      if (mine.length) {
        items.push({ section: '👑 Roles I Hold' });
        mine.forEach(function (o) {
          items.push({ icon: o.r.icon, label: o.r.name, sub: iconicStudio(o.r, y) + ' · Holding since ' + o.state.since + ' · Yearly merch royalties' });
        });
      }
      if (open.length) {
        items.push({ section: '🌟 Open for Audition' });
        open.forEach(function (o) {
          var r = o.r, st0 = o.state;
          var prev = st0.holder ? 'Last played by ' + st0.holder + ' (' + st0.since + ')' : 'Open casting';
          items.push({
            icon: r.icon,
            label: r.name,
            sub: iconicStudio(r, y) + ' · ' + prev + ' · Tap to audition',
            right: left > 0 ? '🎬' : '✖',
            disabled: left <= 0 || count('ac_icon_try_' + r.id) > 0,
            onClick: function () {
              bump('ac_icon_aud');
              bump('ac_icon_try_' + r.id);
              var rival = inventedActor(r, y);
              var modern = y >= 2010;
              ui().choose(r.icon + ' Audition for ' + r.name, 'I\'m up against ' + rival + ' for ' + r.name + ' at ' + iconicStudio(r, y) + '. How do I play the ' + (modern ? 'self-tape' : 'screen test') + '?', [
                { label: 'Play it classic', fn: function () { iconicAudition(x, r, { id: r.id, y: y }, rival, 0.04); } },
                { label: 'Bring a darker take', fn: function () { iconicAudition(x, r, { id: r.id, y: y }, rival, r.craft === 'dra' ? 0.08 : 0.01); } },
                { label: 'Nail the look & presence', fn: function () { iconicAudition(x, r, { id: r.id, y: y }, rival, U.clamp((me().looks - 55) / 450, -0.04, 0.07)); } }
              ]);
            }
          });
        });
      } else {
        items.push({ info: true, html: '<p class="small muted">No open iconic roles match your profile right now (need age in range, matching role, and reputation 40+).</p>' });
      }
      if (locked.length) {
        items.push({ section: '🔒 Currently Cast or Unavailable' });
        locked.slice(0, 14).forEach(function (o) {
          var r = o.r, st0 = o.state, g = iconicGender(r, y);
          var why = (me().gender !== g && g !== 'A') ? (g === 'F' ? 'Female role' : 'Male role')
            : me().age < r.ages[0] ? 'Ages ' + r.ages[0] + '–' + r.ages[1]
            : me().age > r.ages[1] ? 'Ages ' + r.ages[0] + '–' + r.ages[1]
            : x.rep < 40 ? 'Needs reputation 40+ (you have ' + Math.round(x.rep) + ')'
            : st0.holder ? 'Held by ' + st0.holder + ' since ' + st0.since : 'Recasting soon';
          items.push({ icon: r.icon, label: r.name, sub: iconicStudio(r, y) + ' · ' + why, disabled: true });
        });
      }
      return items;
    });
  }
  function iconicHeadline(x, r, who, y) {
    if (x.iconicHeadlineYear !== y) { x.iconicHeadlineYear = y; x.iconicHeadlineCount = 0; }
    if (x.iconicHeadlineCount >= 2) return;
    x.iconicHeadlineCount++;
    E.log(r.icon + ' ' + who + ' was cast as ' + r.name + '.', 'good');
  }
  function iconicTick(x) {
    var s = S(), y = s.year;
    if (!x) return;
    ICONIC.forEach(function (r) {
      if (!iconicWindow(r, y)) return;
      var state = iconicState(x, r, y);
      if (state.holder === 'me') return;
      var real = r.holders.filter(function (h) { return h[1] === y; }).pop(), open = !!real;
      if (!open && r.medium === 'stage') {
        var since = r.id === 'phantom' ? Math.max(2023, state.since || 2023) : (state.since || y);
        open = (state.holder == null || y - since >= 4) && U.chance(0.35);
      } else if (!open) {
        var last = r.holders.filter(function (h) { return h[1] <= y; }).pop();
        var lastYear = last ? last[1] : r.from;
        open = y > lastYear + 5 && (r.id !== 'bond' || y >= 2022) && (state.holder == null || y - state.since >= 5) && U.chance(0.5);
      }
      if (!open) return;
      var rival = real ? real[0] : inventedActor(r, y);
      if (!iconicEligible(x, r, y)) {
        state.holder = rival; state.since = y; state.sagaId = null;
        iconicHeadline(x, r, rival, y);
      } else if (!s.pending.some(function (q) { return q.id === 'ac_iconic' && q.data && q.data.id === r.id && q.data.y === y; })) {
        E.queue('ac_iconic', { id: r.id, y: y, rival: rival, real: !!real });
      }
    });
  }
  function dropIconic(x, id, reason) {
    var r = iconicRole(id), state = x && x.iconic && x.iconic[id];
    if (!r || !state || state.holder !== 'me') return;
    state.holder = null; state.since = S().year; state.sagaId = null;
    E.log(reason === 'ended' ? '🎬 I hung up ' + r.name + '\'s costume when the saga wrapped.' : '🎬 I\'m no longer ' + r.name + '; the studio recast me.', '');
  }
  function iconicResult(x, r, y, rival, won) {
    var state = iconicState(x, r, y);
    if (!won) {
      state.holder = rival; state.since = y; state.sagaId = null;
      E.log('🎬 The part went to ' + rival + '. I didn\'t get the call.', 'bad');
      done(bad('The studio went with ' + rival + ' for ' + r.name + '. Better luck on the next recasting.'));
      return;
    }
    state.holder = 'me'; state.since = y; state.sagaId = null;
    if (!Array.isArray(x.iconicRoles)) x.iconicRoles = [];
    if (!x.iconicRoles.some(function (q) { return q.id === r.id; })) x.iconicRoles.push({ id: r.id, name: r.name, year: y });
    E.achieve('iconic_role');
    if (r.id === 'bond') E.achieve('bond');
    if (r.id === 'batman' || r.id === 'superman') E.achieve('caped');
    if (U.chance(0.6)) {
      E.fame(3);
      if (TL.spotlight) TL.spotlight.image(4);
      E.log('🌟 Fans loved the casting. The costume looks right on me.', 'good');
    } else {
      if (TL.spotlight) TL.spotlight.image(-6);
      E.fame(2);
      E.log('🗞️ #NotMy' + r.name.replace(/^the /i, '').replace(/[^A-Za-z]/g, '') + ' is trending. The backlash is loud.', 'bad');
    }
    if (TL.world && TL.world.pushWorldFeed) {
      TL.world.pushWorldFeed({
        icon: r.icon, who: 'HollywoodWire', handle: '@hollywoodwire',
        text: 'BREAKING: ' + me().first + ' ' + me().last + ' has officially been cast as the new ' + r.name + '! 🎬🔥',
        kind: 'player'
      });
    }
    ui().choose('🎭 Prepare for ' + r.name, 'The studio wants me camera-ready. How do I train?', [
      { label: 'Train hard for months', fn: function () { E.stat('health', 5); E.stat('happy', -4); iconicProduction(x, r, y, 3); } },
      { label: 'Crash diet', fn: function () { E.stat('health', -8); iconicProduction(x, r, y, 4); } },
      { label: 'Let the suit do the work', fn: function () { iconicProduction(x, r, y, -2); } }
    ]);
  }
  function iconicProduction(x, r, y, prep) {
    var studio = iconicStudio(r, y), fee, title = U.pick(r.titles), genre = iconicGenre(r);
    if (r.medium === 'film') {
      fee = Math.min(25000000, Math.round(U.randf(KINDS.blockbuster.parts.Lead[0], KINDS.blockbuster.parts.Lead[1]) * (1 + x.rep / 200)));
      var g = newSaga(x, { name: r.name, studio: studio, genre: genre, kind: 'blockbuster', part: 'Lead', role: r.name, contract: 3, fee: fee, iconicId: r.id, director: pickDirector() });
      var c = shootSequel(x, g, fee, false, title);
      c.prep = prep; c.costar = pickCostar(); g.iconicId = r.id;
      x.iconic[r.id].sagaId = g.id;
      E.achieve('big_break');
    } else if (r.medium === 'tv') {
      fee = Math.round(U.randf(KINDS.series.parts['Series lead'][0], KINDS.series.parts['Series lead'][1]) * (1 + x.rep / 200));
      var series = { kind: 'series', part: 'Series lead', title: title, studio: studio, genre: genre, pay: fee, iconic: r.id };
      book(series);
      x.series.iconic = r.id; x.series.quality = prep;
      var cr = x.credits[x.credits.length - 1]; if (cr) cr.iconic = r.id;
      x.iconic[r.id].sagaId = null;
    } else {
      fee = Math.round(U.randf(KINDS.broadway.parts.Lead[0], KINDS.broadway.parts.Lead[1]) * (1 + x.rep / 200));
      var stage = { kind: 'broadway', part: 'Lead', title: title, studio: studio, genre: genre, pay: fee, rep: 8, diff: KINDS.broadway.parts.Lead[2], iconic: r.id, prep: prep };
      book(stage); x.iconic[r.id].sagaId = null;
    }
    if (r.medium !== 'film') E.log('🎭 I\'m playing ' + r.name + ' in ' + (r.medium === 'tv' ? 'a new series' : 'a Broadway production') + '. The role is mine.', 'good');
  }
  function iconicInterview(d) {
    var x = st(), s = S(), r = iconicRole(d && d.id);
    if (!r || !d || d.y !== s.year) return null;
    var state = iconicState(x, r, d.y), rival = d.rival || inventedActor(r, d.y);
    if (state.holder === 'me') return null;
    if (x.retired || s.prison || !iconicEligible(x, r, d.y)) {
      state.holder = rival; state.since = d.y; state.sagaId = null;
      iconicHeadline(x, r, rival, d.y);
      return null;
    }
    var modern = d.y >= 2010, form = modern ? 'a self-tape' : 'a screen test';
    return { icon: r.icon, title: 'Casting call: ' + r.name, text: 'The studio is casting ' + r.name + '. ' + rival + ' is in the running, and I\'ve got ' + form + ' to make my case.', choices: [
      { label: 'Go for it', run: function () {
        ui().choose('🎥 The audition', modern ? 'The casting director wants a self-tape. I\'ve got one shot to make it count.' : 'It\'s a screen test. The camera is rolling, and the room is quiet.', [
          { label: modern ? 'Record the self-tape' : 'Step onto the soundstage', fn: function () {
            ui().choose(r.icon + ' Make the role mine', 'How do I play ' + r.name + '?', [
              { label: 'Play it classic', fn: function () { iconicAudition(x, r, d, rival, 0.04); } },
              { label: 'Bring a darker take', fn: function () { iconicAudition(x, r, d, rival, r.craft === 'dra' ? 0.08 : 0.01); } },
              { label: 'Nail the look', fn: function () { iconicAudition(x, r, d, rival, U.clamp((me().looks - 55) / 450, -0.04, 0.07)); } }
            ]);
          } }
        ]);
        return 'I went in for ' + r.name + '. Now I wait.';
      } },
      { label: 'Pass', run: function () { iconicResult(x, r, d.y, rival, false); return 'I passed. ' + rival + ' can have the part.'; } }
    ] };
  }
  function iconicAudition(x, r, d, rival, style) {
    var c = { kind: 'blockbuster', part: 'Lead', genre: iconicGenre(r), diff: KINDS.blockbuster.parts.Lead[2] + 4 };
    var p = U.clamp(odds(x, c) + (ca(x, r.craft) - x.skill) / 100 + style, 0.12, 0.78);
    iconicResult(x, r, d.y, rival, U.chance(p));
  }
  function iconicYear(x) {
    var s = S(), y = s.year;
    if (!x || x.retired || s.prison || x.iconicIncomeYear === y) return;
    x.iconicIncomeYear = y;
    ICONIC.forEach(function (r) {
      var state = x.iconic && x.iconic[r.id];
      if (!state || state.holder !== 'me') return;
      var royalty = Math.min(E.$(1500000), Math.round(E.$(U.rand(100, 1000) * 1000) * Math.max(0, s.fame) / 100));
      if (royalty > 0) { E.addMoney(royalty); E.log('💰 Merch from ' + r.name + ' brought in ' + E.fmt(royalty) + '.', 'money'); }
      if (y >= 1970 && U.chance(0.15)) E.queue('ac_comiccon', { id: r.id, year: y });
      if (y >= 1970 && U.chance(0.1)) E.queue('ac_cameo', { id: r.id, year: y, fee: U.rand(200, 800) * 1000 });
    });
  }

  // ------------------------------------------------------------ the year
  // Everything I shot this year comes out; returns this year's acting pay.
  // When a film opens matters: summer is huge but crowded, awards season is
  // for prestige, a quiet spring can turn a good small film into a sleeper hit.
  var WINDOWS = {
    summer: ['☀️', 'Summer tentpole', 'Biggest audience, but up against the summer\'s giants'],
    awards: ['🍂', 'Awards season', 'A late-year prestige slot: better shot at nominations'],
    holiday: ['🎄', 'Holiday weekend', 'Families and long legs over the holidays'],
    spring: ['🌸', 'Quiet spring', 'Little competition; great reviews can make a sleeper hit']
  };
  function datable(r) { var k = KINDS[r.kind]; return k && k.film && k.gross && !r.streaming && r.kind !== 'student' && /Lead/.test(r.part) && S().year >= 1930; }
  function pickWindow(r) {
    var opts = ['summer', 'awards', 'holiday', 'spring'].filter(function (w) { return w !== 'holiday' || r.kind !== 'indie'; });
    ui().choose('📅 Release date', 'When should "' + r.title + '" open? I\'m the lead, so the studio will listen.', opts.map(function (w) {
      var W = WINDOWS[w]; return { label: W[0] + ' ' + W[1] + ': ' + W[2].charAt(0).toLowerCase() + W[2].slice(1), fn: function () { r.window = w; done('"' + r.title + '" is dated ' + { summer: 'as a summer tentpole', awards: 'for awards season', holiday: 'for a holiday weekend', spring: 'for a quiet spring' }[w] + '. ' + W[0]); } };
    }));
  }
  // The real biggest movie of the year (js/phone.js) is the summer competition.
  function giant() { var y = S().year; return TL.phone && TL.phone.HITS && TL.phone.HITS[y] || null; }
  function release(r, x) {
    var k = KINDS[r.kind], s = S();
    if (r.defer) { r.defer = false; pay(r.pay); } // never settled the deal: the standard fee
    var tc = typecast(x), again = collabs(x, r.director);
    var sg = r.saga ? saga(x, r.saga) : null, prev = sg && sg.films.length ? sg.films[sg.films.length - 1] : null;
    // Sequels tend to review a little worse than the film that earned them.
    var q = x.skill * 0.35 + U.rand(5, 60) + fit(r) + (r.passion ? 12 : 0) + (r.franchise ? -8 : 0) + (prev ? -3 * sg.films.length + (r.legacy ? 6 : 0) : 0) + (x.press === s.year ? 4 : 0) + Math.min(4, again * 1.5) + (r.method ? 5 : 0) + (r.prep || 0) + (r.quality || 0) + (r.set || 0);
    if (r.directed) q += ((x.dirSkill || 40) - 50) / 3 + (r.part === 'Lead' ? -4 : 2) - (r.part === 'Director' ? fit(r) : 0);
    var review = U.clamp(Math.round(q), 4, 99);
    var credit = { year: s.year, title: r.title, kind: r.kind, part: r.part, studio: r.studio, review: review, genre: r.genre, director: r.director };
    if (sg) credit.saga = sg.id;
    if (r.costar) credit.costar = r.costar;
    if (r.streaming) credit.streaming = 1;
    if (r.iconic) credit.iconic = r.iconic;
    if (r.directed) { credit.directed = 1; x.dirSkill = U.clamp((x.dirSkill || 40) + U.rand(3, 7) + (review >= 75 ? 2 : 0), 0, 99); }
    if (r.kind !== 'commercial') shiftCraft(x, GENRE_CRAFT[r.genre], 0.4);
    if (tc && GENRE_CRAFT[r.genre] && GENRE_CRAFT[r.genre] !== tc && review >= 80 && /Lead/.test(r.part)) E.log('🎭 "' + r.title + '" proved I\'m more than ' + E.an(typeName(tc).toLowerCase()) + '. Critics are calling it a revelation.', 'good');
    if (r.director && again >= 2 && review >= 85 && x.muse !== r.director) { x.muse = r.director; E.log('🎬 ' + r.director + ' calls me their muse. Expect more of their scripts.', 'good'); }
    var lead = /Lead/.test(r.part) || r.part === 'Voice role', msg, cls = '', after = null, after0 = null;
    // Every credit builds my name; good reviews and leading parts build it faster, flops can cost me.
    var dr = r.rep * U.clamp(0.5 + (review - 50) / 40, 0.15, 1.8) * (lead ? 1.2 : 1);
    if (r.streaming) {
      // Streaming movies report households, not box office.
      var views = Math.max(1, Math.round((x.rep / 100 * 50 + review / 3) * U.randf(0.6, 1.4)));
      credit.views = views;
      dr += views >= 60 ? 1.5 : views < 20 ? -1 : 0;
      msg = '📺 "' + r.title + '" (' + r.genre + ')' + (r.costar ? ', co-starring ' + r.costar + ',' : '') + ' premiered on ' + r.studio + ' and was watched by ' + views + ' million households in its first month, with ' + rt(review) + '.' + (views >= 60 ? ' It was the #1 movie on ' + r.studio + '. 🍿' : '');
      cls = views >= 60 || review >= 85 ? 'good' : '';
    } else if (k.film && k.gross) {
      var bud = budget(r, prev && sg), base = U.randf(k.gross[0], k.gross[1]) * (0.4 + review / 100) * (1 + x.rep / 200) * (r.franchise ? 1.6 : 1);
      // A sequel opens to the fans the last film made, minus franchise fatigue;
      // a legacy sequel decades later rides on nostalgia.
      if (prev) base = Math.max(base * 0.6, (prev.base || prev.gross) * U.randf(0.75, 1.3) * (0.55 + review / 110)) * (r.legacy ? 1.3 : Math.pow(0.9, Math.max(0, sg.films.length - 2)));
      // The pandemic emptied theaters in 2020; 2021 was half a recovery.
      var covid = s.year === 2020 ? 0.2 : s.year === 2021 ? 0.65 : 1; base *= covid;
      if (r.directed && r.part === 'Lead') base *= 1.15; // my name above the title, twice
      var winNote = '';
      if (r.window === 'summer') {
        var g0 = giant();
        if (review < 55 || r.kind === 'indie') { base *= 0.7; winNote = ' It got buried ' + (g0 ? 'under "' + g0 + '"' : 'by the summer\'s giants') + '.'; }
        else { base *= 1.45; winNote = g0 ? ' It held its own against "' + g0 + '" all summer.' : ' Summer crowds showed up.'; }
      } else if (r.window === 'awards') { base *= r.kind === 'indie' ? 1.1 : 0.9; credit.awards = 1; }
      else if (r.window === 'holiday') { base *= /comedy|musical|romance/.test(r.genre || '') ? 1.25 : 1.1; winNote = ' Holiday crowds gave it long legs.'; }
      else if (r.window === 'spring') { if (review >= 75) { base *= 1.45; winNote = ' Word of mouth turned it into the sleeper hit of the spring.'; } else base *= 0.9; }
      // Dollars in the money of the day: a 1985 smash didn't make a billion.
      var pl = Math.min(1, TL.history ? TL.history.priceLevel(s.year) : 1), gross = Math.max(1, Math.round(base * pl)), ratio = base / bud;
      var verdict = ratio < 1.2 ? 'bomb' : ratio < 2.2 ? 'flop' : ratio < 3 ? 'even' : ratio < 5 ? 'hit' : 'smash';
      credit.gross = gross; credit.budget = Math.max(1, Math.round(bud * pl)); credit.verdict = verdict; credit.base = Math.round(base);
      if (gross >= 1000) { E.achieve('box_office'); dr += 4; }
      // Back-end points: my share of the gross (after the studio's creative accounting).
      if (r.points) { var cut0 = Math.round(base * 1e6 * r.points / 100 * 0.45); if (cut0 > 0) { pay(cut0); after0 = '💰 My ' + r.points + ' back-end points on "' + r.title + '" paid ' + E.fmt(E.$(cut0)) + (cut0 > r.pay ? '. Betting on myself paid off.' : '. I should have taken the fee.'); } }
      if (r.produced) {
        var cut = Math.round(base * 1e6 * (r.kind === 'indie' ? 0.2 : 0.25)), net = cut - r.budget;
        E.addMoney(E.$(cut));
        E.log('🎬 As producer, my share of "' + r.title + '" came to ' + E.fmt(E.$(cut)) + (net >= 0 ? ', a ' + E.fmt(E.$(net)) + ' profit on my ' + E.fmt(E.$(r.budget)) + ' investment.' : '. I lost ' + E.fmt(E.$(-net)) + ' of my ' + E.fmt(E.$(r.budget)) + ' investment.'), net >= 0 ? 'good' : 'bad');
        x.produced = (x.produced || 0) + 1;
      }
      // Leads carry a film's box office; a bomb sticks to them.
      dr += { bomb: -3, flop: -1, even: 0, hit: 0.7, smash: 1.5 }[verdict] * (lead ? 1 : 0.5) * (covid < 1 && /bomb|flop/.test(verdict) ? 0 : 1); // nobody blames you for an empty theater in 2020
      msg = k.icon + ' "' + r.title + '" (' + r.genre + (prev ? (r.legacy ? ', legacy sequel' : ', film ' + (sg.films.length + 1) + ' of the franchise') : '') + ') opened to ' + big(gross * 1e6 * U.randf(0.14, 0.3)) + ' and grossed ' + big(gross * 1e6) + ' worldwide on a ' + big(credit.budget * 1e6) + ' budget, with ' + rt(review) + '. ' + (verdict === 'smash' && gross >= 1000 ? 'A billion-dollar smash! 🍿' : VERDICT[verdict]);
      cls = verdict === 'smash' || verdict === 'hit' ? 'good' : (verdict === 'bomb' || verdict === 'flop') && lead ? 'bad' : '';
      if (r.costar) msg = msg.replace('" (' + r.genre + ')', '" (' + r.genre + ', with ' + r.costar + ')');
      if (r.directed) msg = msg.replace('" (' + r.genre, '" (' + E.an(r.genre) + (r.part === 'Lead' ? ' I directed and starred in' : ' I directed'));
      if (s.year < 1928) msg = msg.replace('" (' + r.genre, '" (a silent ' + r.genre);
      if (covid < 1) msg += s.year === 2020 ? ' Theaters were mostly closed by the pandemic.' : ' Audiences were only starting to come back to theaters.';
      msg += (covid < 1 ? '' : winNote) + critic(review, s.year);
      if (r.directed && review >= 84 && U.chance(0.25 + (review - 84) / 30)) { var dw = 0.15 + (review - 84) / 50; E.queue('award', { award: S().year >= 1929 ? 'Academy Award' : 'Directors Guild Award', cat: 'Best Director for "' + r.title + '"', win: dw }); x.dirNoms = (x.dirNoms || 0) + 1; }
      if (r.kind !== 'student' && r.part !== 'Director') after = function () { if (sg) sagaFilm(x, sg, r, credit); else maybeSequel(x, r, credit); };
    } else if (r.kind === 'commercial') {
      msg = (s.year < 1949 ? '📻 My radio ad for ' : '📺 My commercial for ') + (r.brand || 'a soda brand') + ' aired nationwide.'; dr = 0.6;
    } else {
      msg = k.icon + ' ' + (k.stage ? 'My show "' + r.title + '" opened' : '"' + r.title + '" premiered') + ' to ' + (review >= 85 ? 'rave reviews' : review >= 60 ? 'good reviews' : review >= 40 ? 'mixed reviews' : 'terrible reviews') + ' (' + rt(review) + ').';
    }
    x.rep = U.clamp(x.rep + (dr + 0.5 > 0 ? (dr + 0.5) * rise(x) : dr + 0.5), 0, 100);
    if (review >= 85 && cls !== 'bad') cls = 'good';
    E.log(msg, cls);
    if (review >= 75 && (r.kind === 'indie' || r.kind === 'studio') && U.chance(0.35)) {
      var festivals = [];
      if (s.year >= 1932) festivals.push('Venice');
      if (s.year >= 1946) festivals.push('Cannes');
      if (s.year >= 1976) festivals.push('Toronto');
      if (r.kind === 'indie' && s.year >= 1985) festivals.push('Sundance');
      if (festivals.length) { var festival = U.pick(festivals), ovation = U.rand(2, 12); E.fame(1); E.log('🎥 "' + r.title + '" premiered at ' + festival + '. The audience gave it a ' + ovation + '-minute standing ovation.', 'good'); }
    }
    if (after0) E.log(after0, 'money');
    if (after) after();
    E.fame(Math.max(0, r.rep * review / 120 * (lead ? 1.4 : 1) - 1));
    x.credits.push(credit);
    if (r.iconic && r.kind === 'broadway') dropIconic(x, r.iconic, 'ended');
    if (TL.stardom) TL.stardom.bump('loyal', credit.review >= 80 ? 5 : 2);
    if (credit.review > x.best) x.best = credit.review;
    return { credit: credit, review: review, lead: lead };
  }
  function nominate(best, x) {
    if (!best || best.review < (best.credit && (best.credit.awards || best.credit.campaign) ? 80 : 85) || x.nomYear === S().year) return;
    var c = best.credit, k = KINDS[c.kind], f = me().gender === 'F', lead = /Lead/.test(c.part);
    if (!(k.film && c.kind !== 'student') && !k.series && !k.stage) return;
    if (c.kind === 'commercial' || c.part === 'Guest star' && U.chance(0.7)) return;
    var edge = TL.spotlight ? TL.spotlight.awardEdge() : 0;
    var p = (best.review - 82) / 40 + x.rep / 500 + (lead ? 0.04 : 0) + (c.awards ? 0.12 : 0) + (c.campaign || 0) + edge;
    if (!U.chance(U.clamp(p, 0, 0.75))) return;
    var aw = k.film ? 'Academy Award' : k.series ? 'Emmy Award' : 'Tony Award';
    if (k.film && U.chance(0.35)) aw = 'Golden Globe';
    var cat = k.film ? 'Best ' + (lead ? '' : 'Supporting ') + (f ? 'Actress' : 'Actor') + ' in "' + c.title + '"'
      : k.series ? 'Outstanding ' + (lead ? 'Lead' : 'Supporting') + ' ' + (f ? 'Actress' : 'Actor') + ' for "' + c.title + '"'
      : 'Best ' + (f ? 'Actress' : 'Actor') + ' in a Play for "' + c.title + '"';
    c.nom = aw; x.noms++; x.nomYear = S().year;
    var win = 0.18 + (best.review - 84) / 45 + x.rep / 600 - x.wins * 0.05 + edge;
    if (aw === 'Academy Award') precursorResults(win, cat);
    E.queue('award', { award: aw, cat: cat, win: win });
  }
  function precursorResults(win, cat) {
    var y = S().year, awards = [
      ['Golden Globe', 'Golden Globes', 1944],
      ['BAFTA', 'BAFTA', 1949],
      ['SAG Award', 'SAG Awards', 1995],
      ['Critics Choice Award', 'Critics Choice', 1996]
    ];
    awards.forEach(function (a) {
      if (y < a[2]) return;
      if (U.chance(U.clamp(win, 0, 0.85))) {
        (S().awards = S().awards || []).push({ award: a[0], cat: cat, year: y, precursor: true });
        E.log('🏆 I won ' + a[1] + ' before the Oscars. The campaign is working.', 'good');
      } else E.log('🎗️ I missed ' + a[1] + ' this time, but I\'m still in the Oscar race.', '');
    });
  }
  function honors(x) {
    var s = S();
    if (!x.walk && s.year >= 1960 && x.rep >= 74 && x.credits.length >= 10) { x.walk = s.year; E.log('⭐ I got a star on the Hollywood Walk of Fame!', 'good'); E.fame(5); E.achieve('walk_of_fame'); }
    if (!x.handprints && s.year >= 1927 && x.rep >= 85) { x.handprints = s.year; E.log('✋ I left my handprints at ' + (s.year < 2013 ? 'Grauman\'s' : 'TCL') + ' Chinese Theatre.', 'good'); E.achieve('handprints'); }
  }
  function year() {
    var s = S(), x = st(), j = s.job;
    iconicTick(x); iconicYear(x);
    var results = [], deferred = [], screened = false;
    x.slate.slice().forEach(function (r) {
      if (!screened && (r.kind === 'studio' || r.kind === 'blockbuster') && !r.screened && !r.screeningYear && U.chance(0.2)) {
        screened = true; r.screeningYear = s.year; deferred.push(r);
        E.queue('ac_testscreen', { title: r.title, year: s.year, score: U.rand(25, 59) });
      } else if (r.kind !== 'student' || U.chance(0.5)) results.push(release(r, x));
      else x.credits.push({ year: s.year, title: r.title, kind: r.kind, part: r.part, studio: r.studio });
    });
    x.slate = deferred;
    // A season of my TV show airs; the network decides whether to renew it.
    if (x.series) {
      var sr = x.series; sr.seasons++;
      var showCredit = x.credits.filter(function (c) { return c.kind === 'series' && c.title === sr.title; }).pop();
      if (showCredit) showCredit.seasons = sr.seasons;
      var q = U.clamp(Math.round(x.skill * 0.35 + U.rand(5, 55) + (sr.quality || 0) * 0.15), 5, 99);
      sr.quality = q;
      var seriesPay = E.$(sr.pay * (1 + (sr.seasons - 1) * 0.15));
      seriesPay = TL.stardom ? TL.stardom.payMult('acting', seriesPay) : seriesPay;
      x.earn += Math.round(seriesPay * (x.agent ? 0.9 : 1));
      var sdr = KINDS.series.parts[sr.part][3] * (q - 55) / 50 + 0.3;
      x.rep = U.clamp(x.rep + (sdr > 0 ? sdr * rise(x) : sdr), 0, 100);
      E.fame(Math.max(0, q / 25 - 1));
      E.log('📺 Season ' + sr.seasons + ' of "' + sr.title + '" aired on ' + sr.network + ' (' + rt(q) + ').', q >= 85 ? 'good' : '');
      results.push({ credit: { year: s.year, title: sr.title, kind: 'series', part: sr.part, review: q }, review: q, lead: /lead/.test(sr.part) });
      if (U.chance(q >= 75 ? 0.08 : q >= 55 ? 0.25 : 0.6) || sr.seasons >= 9) {
        E.log('📺 ' + sr.network + (sr.seasons >= 9 ? ' wrapped "' + sr.title + '" after ' + sr.seasons + ' seasons. What a run.' : ' canceled "' + sr.title + '" after ' + U.plural(sr.seasons, 'season') + '.'), sr.seasons >= 5 ? '' : 'bad');
        if (sr.iconic) dropIconic(x, sr.iconic, 'ended');
        x.series = null;
      }
    }
    // Out of sight, out of mind.
    // Stars fade unless they keep landing hits; out of sight, out of mind.
    // Working actors only fade slowly; a year with nothing on screen hurts.
    var decay = TL.stardom ? TL.stardom.repDecayFactor() : 1;
    x.rep = Math.max(0, x.rep - (results.length || x.series ? x.rep / 45 : (0.3 + x.rep / 32) * decay));
    if (!results.length && !x.series && !x.retired) x.rep = Math.max(0, x.rep - U.rand(1, 3) * decay);
    if (me().age >= 60) x.rep = Math.max(0, x.rep - 1);
    var best = results.filter(function (r) { return r.credit.kind !== 'commercial'; }).sort(function (a, b) { return b.review - a.review; })[0];
    var campaignFilm = results.filter(function (r) { return r.review >= 80 && KINDS[r.credit.kind] && KINDS[r.credit.kind].film; }).sort(function (a, b) { return b.review - a.review; })[0];
    if (campaignFilm && s.year >= 1940 && x.nomYear !== s.year) {
      x.pendingNomination = { year: s.year, title: campaignFilm.credit.title, review: campaignFilm.review };
      E.queue('ac_campaign', { title: campaignFilm.credit.title, year: s.year });
    } else nominate(best, x);
    // Awards I've won this life.
    var aw = (s.awards || []).map(function (a) { return a.award; });
    if (aw.indexOf('Academy Award') >= 0) E.achieve('oscar');
    if (['Emmy Award', 'Grammy Award', 'Academy Award', 'Tony Award'].every(function (n) { return aw.indexOf(n) >= 0; })) E.achieve('egot');
    // Fame follows star power.
    if (s.fame < x.rep) E.fame((x.rep - s.fame) / 5);
    // Big names get big offers.
    if (!s.prison && !x.retired) {
      if (x.rep >= 55 && !x.franchise && U.chance(0.12)) s.pending.push({ id: 'ac_franchise', data: {} });
      else if (x.rep >= 35 && U.chance(0.1)) s.pending.push({ id: 'ac_passion', data: {} });
      else if (x.rep >= 50 && U.chance(0.06)) s.pending.push({ id: 'ac_scandal', data: {} });
    }
    sagaTick(x);
    if ([1960, 1980, 2023].indexOf(s.year) >= 0 && !x.retired && (j && j.acting || results.length || x.series) && !s.pending.some(function (q) { return q.id === 'ac_strike' && q.data && q.data.year === s.year; })) E.queue('ac_strike', { year: s.year });
    // Hollywood's studio system: a seven-year contract means a steady check and the studio picks my roles.
    if (x.contract) {
      if (s.year > x.contract.until || x.retired) { E.log('📜 My contract with ' + x.contract.studio + ' ended. I\'m a free agent now.', ''); x.contract = null; }
      else {
        x.earn += Math.round(E.$(x.contract.pay) * (x.agent ? 0.9 : 1));
        if (busy(x) < 2) { var part = x.rep >= 45 ? 'Lead' : 'Supporting', kp = KINDS.studio.parts[part]; x.slate.push({ kind: 'studio', part: part, title: U.pick(W1) + ' ' + U.pick(W2), studio: x.contract.studio, genre: U.pick(GENRES), director: pickDirector(), costar: pickCostar(), pay: 0, diff: kp[2], rep: kp[3], assigned: true }); E.log('🎬 ' + x.contract.studio + ' cast me in "' + x.slate[x.slate.length - 1].title + '". I didn\'t get a say.', ''); }
      }
    } else if (!x.retired && !s.prison && s.year >= 1930 && s.year <= 1959 && x.rep >= 15 && me().age >= 16 && U.chance(0.25)) s.pending.push({ id: 'ac_contract', data: { year: s.year } });
    var earned = x.earn; x.earn = 0;
    if (j && j.acting) { j.salary = earned; j.title = title(); j.perf = U.clamp(Math.round(x.rep), 0, 100); }
    if (x.rep >= 74) E.achieve('famous');
    // Lifetime honors.
    honors(x);
    if (!x.honorary && me().age >= 60 && x.credits.length >= 30 && x.best >= 85 && (x.wins >= 1 || x.noms >= 3) && U.chance(0.15)) {
      x.honorary = s.year; (s.awards = s.awards || []).push({ award: 'Honorary Academy Award', cat: 'lifetime achievement', year: s.year }); E.log('🏆 The Academy gave me an Honorary Oscar for my lifetime of work.', 'good'); E.fame(8);
    }
    return earned;
  }
  // Child actors and actors with day jobs still release their projects.
  function yearly() {
    var s = S();
    if (!s || s.dead || !s.acting || hasJob()) return;
    if (TL.stardom && TL.stardom.onHiatus()) return;
    var x = st();
    if (!x.slate.length && !x.series) { iconicTick(x); iconicYear(x); sagaTick(x); honors(x); if (x.rep > 0 && U.chance(0.5)) x.rep = Math.max(0, x.rep - 1); return; }
    var earned = year();
    if (earned) { E.addMoney(Math.round(earned * 0.75)); E.log('🎬 Acting income: ' + E.fmt(Math.round(earned * 0.75)), 'money'); }
  }

  def('ac_franchise', { build: function () {
    var x = st(), fee = Math.round(U.rand(4, 12) * (1 + x.rep / 100)) * 1e6, hero = U.pick(['a superhero', 'a space captain', 'a vampire hunter', 'a secret agent', me().gender === 'F' ? 'a fantasy queen' : 'a fantasy king', 'a dragon rider']), studio = pickStudio('blockbuster');
    return { icon: '🦸', title: 'Franchise offer', text: studio + ' wants me to play ' + hero + ' in a three-picture franchise. ' + E.fmt(E.$(fee)) + ' for the first film.', choices: [
      { label: 'Sign the deal', run: function () { x.franchise = true; var t = U.pick(W1) + ' ' + U.pick(W2), g = newSaga(x, { name: t, studio: studio, genre: U.pick(['action', 'sci-fi']), kind: 'blockbuster', part: 'Lead', role: hero.replace(/^an? /, 'the '), fee: fee, contract: 2, director: pickDirector() }); x.slate.push({ kind: 'blockbuster', part: 'Lead', title: t, studio: studio, genre: g.genre, director: g.director, pay: fee, rep: 12, franchise: true, saga: g.id }); pay(fee); E.achieve('big_break'); E.stat('happy', 12); return good('I\'m the new face of the "' + t + '" franchise, signed for three films! 🦸'); } },
      { label: 'Pass. I want serious roles.', run: function () { x.skill = Math.min(100, x.skill + 1); return 'I turned down the franchise. My agent cried a little.'; } }
    ] };
  } });
  def('ac_contract', { build: function (d) {
    var x = S().acting; if (!x || !d || d.year !== S().year || x.contract) return null;
    var studio = U.pick(['MGM', 'Paramount', 'Warner Bros.', '20th Century Studios', 'Columbia Pictures', 'Universal', 'RKO Pictures'].map(function (n) { return eraName(n); }).filter(Boolean)), pay = Math.round((20000 + x.rep * 1500) / 1000) * 1000;
    return { icon: '📜', title: 'A studio contract', text: studio + ' offered me a seven-year contract: ' + E.fmt(E.$(pay)) + ' a year, a picture every year, and the studio decides what I play. That\'s how Hollywood works.', choices: [
      { label: 'Sign with ' + studio, run: function () { x.contract = { studio: studio, until: S().year + 7, pay: pay }; E.stat('happy', 8); E.fame(2); return good('I\'m a contract player at ' + studio + ' now. 🎬'); } },
      { label: 'Stay independent', run: function () { x.skill = Math.min(100, x.skill + 0.5); return 'I turned the studio down. Nobody tells me what to play.'; } }
    ] };
  } });
  def('ac_set', { build: function (d) {
    var x = S().acting, r = x && d && d.year === S().year && x.slate.filter(function (q) { return q.title === d.title; })[0];
    if (!r) return null;
    var dir = r.director || 'the director', kinds = ['clash', 'reshoot', 'costar', 'accident'];
    var k = U.pick(r.costar ? kinds : kinds.filter(function (q) { return q !== 'costar'; }).concat(['feud']));
    if (k === 'clash') return { icon: '🎬', title: 'Trouble on set', text: dir + ' and I disagree about my character on "' + r.title + '". It\'s getting tense.', choices: [
      { label: 'Trust ' + dir.split(' ').pop(), run: function () { r.set = 1; return 'I did it ' + dir.split(' ').pop() + '\'s way. The dailies look great.'; } },
      { label: 'Fight for my version', run: function () { if (U.chance(0.5)) { r.set = 3; return good('I fought for my take and it\'s the best scene in the movie.'); } r.set = -4; x.rep = Math.max(0, x.rep - 1); return bad('Word got out that I\'m "difficult." The final cut uses the other take anyway.'); } },
      { label: 'Walk off set for a day', run: function () { r.set = -3; E.fame(1); return bad('The tabloids loved it. The studio did not.'); } }] };
    if (k === 'reshoot') return { icon: '🎞️', title: 'Reshoots', text: 'Test audiences hated the ending of "' + r.title + '". The studio wants six weeks of reshoots.', choices: [
      { label: 'Do the reshoots', run: function () { r.set = 2; E.stat('happy', -3); return 'Six more weeks. The new ending is better.'; } },
      { label: 'Refuse, I\'ve got other plans', run: function () { r.set = -4; return 'They reshot around me with a body double. It shows.'; } }] };
    if (k === 'costar') return { icon: '🤝', title: 'Chemistry', text: 'Working with ' + r.costar + ' on "' + r.title + '" is a dream. We keep cracking each other up between takes.', choices: [
      { label: 'Learn everything I can from ' + r.costar.split(' ')[0], run: function () { r.set = 1; grow(x, 1); return good(r.costar + ' taught me more in a month than any acting class.'); } },
      { label: 'Keep it professional', run: function () { r.set = 1; return 'We kept it professional. The chemistry still shows.'; } }] };
    if (k === 'feud') { var nm = E.randomName(U.pick(['M', 'F'])); return { icon: '😤', title: 'On-set feud', text: 'My co-star ' + nm.first + ' ' + nm.last + ' and I can\'t stand each other. We barely speak between takes on "' + r.title + '".', choices: [
      { label: 'Make peace', run: function () { r.set = 1; E.karma(1); return 'We talked it out over dinner. Not friends, but colleagues.'; } },
      { label: 'Let it play out in the press', run: function () { r.set = -2; E.fame(3); return 'Our feud is all over the gossip sites. Somehow it\'s selling tickets.'; } }] }; }
    return { icon: '🚑', title: 'Accident on set', text: 'A piece of the set collapsed during filming of "' + r.title + '". I\'m bruised but okay.', choices: [
      { label: 'Get back to work', run: function () { E.stat('health', -6); r.set = 1; return 'I finished the scene with a bandage under my costume.'; } },
      { label: 'Take a week off', run: function () { E.stat('health', 2); return 'I took a week to recover. Production waited.'; } }] };
  } });
  def('ac_iconic', { build: iconicInterview });
  def('ac_comiccon', { build: function (d) {
    var x = S().acting, r = x && d && iconicRole(d.id), state = x && x.iconic && x.iconic[d.id];
    if (!r || !state || state.holder !== 'me' || d.year !== S().year || S().year < 1970) return null;
    return { icon: '🎟️', title: 'San Diego Comic-Con', text: 'The hall is packed, and fans want a glimpse of ' + r.name + '. What do I do?', choices: [
      { label: 'Tease the next film', run: function () { E.fame(2); return good('I dropped one careful hint. The crowd went wild.'); } },
      { label: 'Cosplay as myself on the floor', run: function () { if (TL.spotlight) TL.spotlight.image(3); E.stat('happy', 4); return good('I showed up in costume and took photos with fans all afternoon.'); } },
      { label: 'Leak a spoiler', run: function () { E.fame(3); if (TL.spotlight) TL.spotlight.image(-5); return bad('I let a major spoiler slip. The clip spread before I could stop it.'); } }
    ] };
  } });
  def('ac_cameo', { build: function (d) {
    var x = S().acting, r = x && d && iconicRole(d.id), state = x && x.iconic && x.iconic[d.id];
    if (!r || !state || state.holder !== 'me' || d.year !== S().year) return null;
    var fee = E.$(d.fee || U.rand(200, 800) * 1000);
    return { icon: '🎬', title: 'Superhero cameo', text: 'Another hero\'s film wants me in a quick cameo as ' + r.name + '. The fee is ' + E.fmt(fee) + '.', choices: [
      { label: 'Take the cameo', run: function () { pay(d.fee || 200000); E.fame(2); return good('I made a quick cameo as ' + r.name + ' and took home ' + E.fmt(fee) + '.'); } },
      { label: 'Pass this time', run: function () { return 'I passed. ' + r.name + '\'s got enough on the calendar.'; } }
    ] };
  } });
  def('ac_testscreen', { build: function (d) {
    var x = S().acting, r = x && d && x.slate.filter(function (q) { return q.title === d.title && q.screeningYear === d.year; })[0];
    if (!r || d.year !== S().year) return null;
    return { icon: '🎞️', title: 'Test screening', text: 'The audience didn\'t like the first cut of "' + r.title + '". The studio wants to reshoot it before release.', choices: [
      { label: 'Agree to reshoots', run: function () { r.prep = (r.prep || 0) + U.rand(2, 6); r.screened = true; r.screeningYear = null; E.stat('happy', -3); return 'We reshot the rough scenes. It cost me three weeks, but the new cut plays better.'; } },
      { label: 'Refuse', run: function () { r.prep = (r.prep || 0) + (U.chance(0.5) ? -3 : 3); r.screened = true; r.screeningYear = null; return 'I refused to go back. The studio will release the cut we have.'; } }
    ] };
  } });
  def('ac_strike', { build: function (d) {
    var x = S().acting;
    if (!x || !d || d.year !== S().year || [1960, 1980, 2023].indexOf(d.year) < 0 || x.retired) return null;
    return { icon: '🪧', title: 'Actors on strike', text: 'Actors are walking out over pay and working conditions. Where do I stand?', choices: [
      { label: 'Join the picket line', run: function () { x.strikeYear = d.year; x.calls = { year: d.year, list: [] }; E.karma(3); if (TL.spotlight) TL.spotlight.image(3); return good('I joined the picket line. No auditions for me this year.'); } },
      { label: 'Work anyway', run: function () { E.karma(-5); if (TL.spotlight) TL.spotlight.image(-10); return bad('I crossed the picket line. The union and the public noticed.'); } }
    ] };
  } });
  def('ac_campaign', { build: function (d) {
    var x = S().acting, pending = x && x.pendingNomination;
    if (!d || !pending || d.year !== S().year || pending.year !== d.year || pending.title !== d.title) return null;
    var c = x.credits.filter(function (q) { return q.title === d.title && q.year === d.year; }).pop();
    if (!c) return null;
    var cost = E.$(U.rand(100, 300) * 1000);
    function finish(campaign) {
      if (campaign) c.campaign = 0.08;
      x.pendingNomination = null;
      nominate({ credit: c, review: pending.review, lead: /Lead/.test(c.part) }, x);
    }
    return { icon: '🗳️', title: 'For Your Consideration', text: '"' + c.title + '" has a review of ' + pending.review + '%. I could campaign for awards voters before nominations.', choices: [
      { label: 'Run a campaign (' + E.fmt(cost) + ')', run: function () { E.addMoney(-cost); E.stat('happy', -2); finish(true); return 'I paid for screenings and For Your Consideration ads. The film is in the conversation.'; } },
      { label: 'Let the work speak', run: function () { finish(false); return 'I let the performance speak for itself.'; } }
    ] };
  } });
  def('ac_passion', { build: function () {
    var x = st(), dir = U.pick(['an acclaimed auteur', 'a festival-darling director', 'a legendary filmmaker']);
    return { icon: '🎞️', title: 'A passion project', text: dir.charAt(0).toUpperCase() + dir.slice(1) + ' offered me the lead in a small, daring film. The pay is tiny, but the script is incredible.', choices: [
      { label: 'Do it for the art', run: function () { if (st().slate.length >= 2) return 'My schedule was too full. I had to say no.'; x.slate.push({ kind: 'indie', part: 'Lead', title: U.pick(W1) + ' ' + U.pick(W2), studio: pickStudio('indie'), genre: U.pick(['drama', 'period drama', 'thriller']), pay: 30000, rep: 8, passion: true }); pay(30000); return good('I signed on to the passion project. This one could be special. 🎞️'); } },
      { label: 'Hold out for a paycheck', run: function () { return 'I passed on the indie. Bills don\'t pay themselves.'; } }
    ] };
  } });
  def('ac_scandal', { build: function () {
    var x = st(), what = U.pick(['an old tweet of mine resurfaced', 'I was photographed screaming at a waiter', 'a co-star said I was a nightmare on set', 'my messy breakup is all over the tabloids']), shield = TL.stardom ? TL.stardom.shield() : 1;
    return { icon: '📰', title: 'Tabloid scandal', text: 'The internet is furious: ' + what + '.', choices: [
      { label: 'Post a sincere apology', run: function () { x.rep = Math.max(0, x.rep - 2 * shield); if (TL.stardom) TL.stardom.bump('loyal', -2 * shield); E.karma(2); return 'I apologized. Most people moved on.'; } },
      { label: 'Deny everything', run: function () { if (U.chance(0.5)) return 'I denied it and the story died.'; x.rep = Math.max(0, x.rep - 8 * shield); if (TL.stardom) TL.stardom.bump('loyal', -6 * shield); E.stat('happy', -8 * shield); return bad('Receipts came out. My denial made it so much worse.'); } },
      { label: 'Lean into it', run: function () { E.fame(4); x.rep = Math.max(0, x.rep - 4 * shield); if (TL.stardom) TL.stardom.bump('loyal', -4 * shield); return 'I leaned into the villain era. Everyone\'s talking about me, for better or worse.'; } }
    ] };
  } });

  def('ac_sequel', { build: function (d) {
    var x = S().acting, g = x && d && saga(x, d.id);
    if (!g || d.year !== S().year || x.retired) return null;
    var fee = sequelFee(x, g), last = g.films[g.films.length - 1], t = sequelTitle(g, d.legacy), bound = g.contract > 0 && !d.legacy;
    if (d.legacy) fee = Math.round(fee * 1.3 / 1000) * 1000;
    // Too busy: the studio waits a year (a legacy sequel moves on without me).
    if (busy(x) >= 2 && !bound) { if (d.legacy) g.legacy = false; else g.due = S().year + 1; return null; }
    var text = d.legacy ? 'It\'s been ' + (S().year - last.year) + ' years since "' + last.title + '". ' + g.studio + ' wants me back as ' + g.role + ', older and grayer, in "' + t + '", passing the torch to a new cast.'
      : g.studio + ' is making "' + t + '", film ' + (g.films.length + 1) + ' of the "' + g.name + '" franchise, and wants me back as ' + g.role + '. ' + (last ? 'The last one ' + (last.verdict === 'smash' ? 'was a smash' : last.verdict === 'hit' ? 'was a hit' : last.verdict === 'even' ? 'broke even' : 'lost money') + '.' : '') + (bound ? ' I\'m under contract for ' + U.plural(g.contract, 'more film') + '.' : '');
    return { icon: '🍿', title: d.legacy ? 'Legacy sequel' : 'Sequel offer', text: text + ' The offer: ' + E.fmt(E.$(fee)) + '.', choices: [
      { label: 'Sign on', run: function () { shootSequel(x, g, fee, d.legacy, t); return good('I\'m back as ' + g.role + ' in "' + t + '". 🍿'); } },
      { label: 'Hold out for more money', run: function () {
        var p = U.clamp(0.35 + ({ smash: 0.3, hit: 0.15, even: 0, flop: -0.15, bomb: -0.3 }[last ? last.verdict : 'even'] || 0) + x.rep / 250 - (bound ? 0.25 : 0), 0.05, 0.9);
        if (U.chance(p)) { var more = Math.round(fee * U.randf(1.4, 2) / 1000) * 1000; shootSequel(x, g, more, d.legacy, t); E.stat('happy', 4); return good('The studio blinked. I\'m getting ' + E.fmt(E.$(more)) + ' to play ' + g.role + ' again. 💰'); }
        if (bound) { shootSequel(x, g, fee, d.legacy, t); x.rep = Math.max(0, x.rep - 1); return bad('My contract says I\'m doing it anyway. The studio leaked that I was "difficult".'); }
        if (d.legacy) { g.status = 'ended'; return bad('The studio said no and wrote my character out of the script.'); }
        g.status = 'recast'; g.due = S().year + 1;
        if (g.iconicId) dropIconic(x, g.iconicId, 'recast');
        return bad('The studio said no and recast ' + g.role + '. Someone else is wearing my costume now.');
      } },
      { label: bound ? 'Break my contract' : d.legacy ? 'Pass' : 'Walk away from the franchise', run: function () {
        if (d.legacy) return 'I passed. Some characters should stay retired.';
        g.status = 'recast'; g.due = S().year + 1;
        if (g.iconicId) dropIconic(x, g.iconicId, 'recast');
        if (bound) { var hit = E.$(Math.round(fee * 0.5)); E.addMoney(-hit); x.rep = Math.max(0, x.rep - 3); g.contract = 0; return bad('I walked out on my contract. The studio sued, and I settled for ' + E.fmt(hit) + '.'); }
        x.skill = Math.min(100, x.skill + 0.5);
        return 'I hung up ' + g.role + '\'s costume for good. Time for something new.';
      } }
    ] };
  } });
  def('ac_spinoff', { build: function (d) {
    var x = S().acting, g = x && d && saga(x, d.id);
    if (!g || d.year !== S().year || x.retired) return null;
    var fee = Math.round(KINDS.studio.parts.Lead[0] * U.randf(1, 2) * (1 + x.rep / 150) / 1000) * 1000, t = g.role.replace(/^the /, '').replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
    return { icon: '🌟', title: 'Spin-off', text: 'Fans can\'t get enough of ' + g.role + '. ' + g.studio + ' wants to give my character their own movie, "' + t + '", with me as the lead. ' + E.fmt(E.$(fee)) + ' to start.', choices: [
      { label: 'Lead the spin-off', run: function () { var n = newSaga(x, { name: t, studio: g.studio, genre: g.genre, kind: 'studio', part: 'Lead', role: g.role, fee: fee }); x.slate.push({ kind: 'studio', part: 'Lead', title: t, studio: g.studio, genre: g.genre, director: pickDirector(), pay: fee, rep: 10, saga: n.id }); pay(fee); E.stat('happy', 10); return good('"' + t + '" is happening, and I\'m the star. 🌟'); } },
      { label: 'Stay a scene-stealer', run: function () { return 'I passed. Some characters work best in small doses.'; } }
    ] };
  } });

  // ------------------------------------------------------------ hooks
  function summary() { var x = S().acting; return x ? title() + ' · ' + U.plural(x.credits.length, 'credit') : 'Audition for your first role'; }
  function aboutRow() {
    var x = S().acting;
    if (!x || !x.credits.length) return null;
    return ['🎬 Acting', title() + ' · ' + U.plural(x.credits.length, 'credit') + (x.wins ? ' · ' + U.plural(x.wins, 'award') : '')];
  }
  // A won acting award counts toward my record (called from the award event).
  function onAward(name) { var x = S().acting; if (x && /Academy|Emmy|Golden Globe|Tony/.test(name)) { x.wins++; x.rep = Math.min(100, x.rep + 6); var c = x.credits.filter(function (r) { return r.nom; }).pop(); if (c) c.award = name; } }
  return {
    menu: menu, year: year, yearly: yearly, summary: summary, aboutRow: aboutRow, title: title,
    onAward: onAward, st: st, KINDS: KINDS, COSTARS: COSTARS, TALK: TALK, ICONIC: ICONIC, payTo: pay,
    comedy: function () { var x = st(); return x ? ca(x, 'com') : 50; },
    addProject: function (c) { var x = st(); if (!x || !c) return false; x.slate.push(c); if (c.pay) pay(c.pay); return true; }
  };
})();
