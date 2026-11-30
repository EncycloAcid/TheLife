/* TheLife — v1.94: dating celebrities. Once I'm famous (or rich, or in a
 * famous line of work), the exclusive side of dating opens up: real and
 * invented movie stars, musicians, athletes, models and other celebrities.
 * Dating one puts me in the tabloids: more fame, paparazzi, red carpets,
 * rumors, breakups and all the messy relationship drama.
 * State: a celebrity person carries p.celeb = { kind, icon, fame }. */
TL.celebs = (function () {
  var U = TL.util, E = TL.engine;
  function S() { return TL.S; }
  function me() { return S().me; }
  function ui() { return TL.ui; }
  function done(r) { return TL.actions.done(r); }
  function good(t) { return { text: t, cls: 'good' }; }
  function bad(t) { return { text: t, cls: 'bad' }; }

  // kind, icon, job title (by gender), first year, who (M/F/any), industry
  var KINDS = [
    { k: 'movie', icon: '🎬', job: function (g, y) { return y < 1960 ? 'Film Star' : 'Movie Star'; }, from: 1915, ind: 'acting' },
    { k: 'tv', icon: '📺', job: function () { return 'TV Star'; }, from: 1955, ind: 'acting' },
    { k: 'pop', icon: '🎤', job: function (g, y) { return y < 1955 ? 'Jazz Singer' : y < 1975 ? 'Rock Star' : 'Pop Star'; }, from: 1925, ind: 'music' },
    { k: 'rap', icon: '🎧', job: function () { return 'Rapper'; }, from: 1985, ind: 'music' },
    { k: 'nba', icon: '🏀', job: function (g) { return g === 'F' ? 'WNBA Star' : 'NBA Star'; }, from: 1950, ind: 'hoops', ok: function (g, y) { return g === 'M' || y >= 1997; } },
    { k: 'nfl', icon: '🏈', job: function () { return 'NFL Star'; }, from: 1950, ind: 'sports', ok: function (g) { return g === 'M'; } },
    { k: 'soccer', icon: '⚽', job: function () { return 'Soccer Star'; }, from: 1930, ind: 'sports', ok: function (g, y) { return g === 'M' || y >= 1995; } },
    { k: 'tennis', icon: '🎾', job: function () { return 'Tennis Champion'; }, from: 1925, ind: 'sports' },
    { k: 'model', icon: '📸', job: function () { return 'Supermodel'; }, from: 1965, ind: 'model' },
    { k: 'reality', icon: '🌴', job: function () { return 'Reality TV Star'; }, from: 2002, ind: 'creator' },
    { k: 'influencer', icon: '📱', job: function () { return 'Influencer'; }, from: 2012, ind: 'creator' },
    { k: 'tech', icon: '💻', job: function () { return 'Tech Billionaire'; }, from: 1985, ind: 'business' },
    { k: 'comedian', icon: '🎙️', job: function () { return 'Comedian'; }, from: 1950, ind: 'acting' },
    { k: 'f1', icon: '🏎️', job: function () { return 'F1 Driver'; }, from: 1950, ind: 'sports', ok: function (g, y) { return g === 'M' || y >= 1958; } },
    { k: 'kpop', icon: '💜', job: function () { return 'K-pop Idol'; }, from: 1996, ind: 'music' },
    { k: 'chef', icon: '🍳', job: function () { return 'Celebrity Chef'; }, from: 1990, ind: 'creator' },
    { k: 'boxer', icon: '🥊', job: function () { return 'Boxer'; }, from: 1920, ind: 'sports' },
    { k: 'designer', icon: '👗', job: function () { return 'Fashion Designer'; }, from: 1960, ind: 'model' },
    { k: 'sport', icon: '🏅', job: function () { return 'Athlete'; }, from: 1920, ind: 'sports' }
  ];
  // [name, gender, birth year, death year (0 if living), celebrity kind]
  var REAL_DATES = [
    ['Charlie Chaplin', 'M', 1889, 1977, 'movie'], ['Buster Keaton', 'M', 1895, 1966, 'movie'], ['Greta Garbo', 'F', 1905, 1990, 'movie'],
    ['Clark Gable', 'M', 1901, 1960, 'movie'], ['Humphrey Bogart', 'M', 1899, 1957, 'movie'], ['Katharine Hepburn', 'F', 1907, 2003, 'movie'],
    ['Cary Grant', 'M', 1904, 1986, 'movie'], ['James Stewart', 'M', 1908, 1997, 'movie'], ['John Wayne', 'M', 1907, 1979, 'movie'],
    ['Ingrid Bergman', 'F', 1915, 1982, 'movie'], ['Orson Welles', 'M', 1915, 1985, 'movie'], ['Gregory Peck', 'M', 1916, 2003, 'movie'],
    ['Kirk Douglas', 'M', 1916, 2020, 'movie'], ['Robert Mitchum', 'M', 1917, 1997, 'movie'], ['Rita Hayworth', 'F', 1918, 1987, 'movie'],
    ['Vivien Leigh', 'F', 1913, 1967, 'movie'], ['Ava Gardner', 'F', 1922, 1990, 'movie'], ['Judy Garland', 'F', 1922, 1969, 'movie'],
    ['Lauren Bacall', 'F', 1924, 2014, 'movie'], ['Marlon Brando', 'M', 1924, 2004, 'movie'], ['Yul Brynner', 'M', 1920, 1985, 'movie'],
    ['Fred Astaire', 'M', 1899, 1987, 'movie'], ['James Cagney', 'M', 1899, 1986, 'movie'], ['Paul Newman', 'M', 1925, 2008, 'movie'],
    ['Tony Curtis', 'M', 1925, 2010, 'movie'], ['Peter Sellers', 'M', 1925, 1980, 'movie'], ['Rod Steiger', 'M', 1925, 2002, 'movie'],
    ['Sidney Poitier', 'M', 1927, 2022, 'movie'], ['Audrey Hepburn', 'F', 1929, 1993, 'movie'], ['Grace Kelly', 'F', 1929, 1982, 'movie'],
    ['Marilyn Monroe', 'F', 1926, 1962, 'movie'], ['Elizabeth Taylor', 'F', 1932, 2011, 'movie'], ['James Dean', 'M', 1931, 1955, 'movie'],
    ['Sean Connery', 'M', 1930, 2020, 'movie'], ['Sophia Loren', 'F', 1934, 0, 'movie'], ['Julie Andrews', 'F', 1935, 0, 'movie'],
    ['Angela Lansbury', 'F', 1925, 2022, 'tv'], ['James Garner', 'M', 1928, 2014, 'tv'], ['James Earl Jones', 'M', 1931, 2024, 'movie'],
    ['Peter O’Toole', 'M', 1932, 2013, 'movie'], ['Christopher Lee', 'M', 1922, 2015, 'movie'], ['Max von Sydow', 'M', 1929, 2020, 'movie'],
    ['Gene Kelly', 'M', 1912, 1996, 'movie'], ['Jack Lemmon', 'M', 1925, 2001, 'movie'], ['David Niven', 'M', 1910, 1983, 'movie'],
    ['Clint Eastwood', 'M', 1930, 0, 'movie'], ['Maggie Smith', 'F', 1934, 2024, 'tv'], ['Judi Dench', 'F', 1934, 0, 'movie'],
    ['Ian McKellen', 'M', 1939, 0, 'movie'], ['Patrick Stewart', 'M', 1940, 0, 'tv'], ['Al Pacino', 'M', 1940, 0, 'movie'],
    ['Robert De Niro', 'M', 1943, 0, 'movie'], ['Dustin Hoffman', 'M', 1937, 0, 'movie'], ['Anthony Hopkins', 'M', 1937, 0, 'movie'],
    ['Helen Mirren', 'F', 1945, 0, 'movie'], ['Meryl Streep', 'F', 1949, 0, 'movie'], ['Morgan Freeman', 'M', 1937, 0, 'movie'],
    ['Robert Redford', 'M', 1936, 2025, 'movie'], ['Robin Williams', 'M', 1951, 2014, 'movie'], ['James Caan', 'M', 1940, 2022, 'movie'],
    ['Denzel Washington', 'M', 1954, 0, 'movie'], ['Tom Hanks', 'M', 1956, 0, 'movie'], ['Julia Roberts', 'F', 1967, 0, 'movie'],
    ['Leonardo DiCaprio', 'M', 1974, 0, 'movie'], ['Brad Pitt', 'M', 1963, 0, 'movie'], ['Sandra Bullock', 'F', 1964, 0, 'movie'],
    ['Nicole Kidman', 'F', 1967, 0, 'movie'], ['Cate Blanchett', 'F', 1969, 0, 'movie'], ['Keanu Reeves', 'M', 1964, 0, 'movie'],
    ['Will Smith', 'M', 1968, 0, 'movie'], ['Jennifer Aniston', 'F', 1969, 0, 'tv'], ['George Clooney', 'M', 1961, 0, 'movie'],
    ['Angelina Jolie', 'F', 1975, 0, 'movie'], ['Hugh Jackman', 'M', 1968, 0, 'movie'], ['Tom Cruise', 'M', 1962, 0, 'movie'],
    ['Johnny Depp', 'M', 1963, 0, 'movie'], ['Matt Damon', 'M', 1970, 0, 'movie'], ['Ben Affleck', 'M', 1972, 0, 'movie'],
    ['Robert Downey Jr.', 'M', 1965, 0, 'movie'], ['Philip Seymour Hoffman', 'M', 1967, 2014, 'movie'], ['Heath Ledger', 'M', 1979, 2008, 'movie'],
    ['Chadwick Boseman', 'M', 1976, 2020, 'movie'], ['Alan Rickman', 'M', 1946, 2016, 'movie'], ['Daniel Day-Lewis', 'M', 1957, 0, 'movie'],
    ['Emma Watson', 'F', 1990, 0, 'movie'], ['Natalie Portman', 'F', 1981, 0, 'movie'], ['Anne Hathaway', 'F', 1982, 0, 'movie'],
    ['Keira Knightley', 'F', 1985, 0, 'movie'], ['Charlize Theron', 'F', 1975, 0, 'movie'], ['Salma Hayek', 'F', 1966, 0, 'movie'],
    ['Penélope Cruz', 'F', 1974, 0, 'movie'], ['Michelle Yeoh', 'F', 1962, 0, 'movie'], ['Jackie Chan', 'M', 1954, 0, 'movie'],
    ['Donnie Yen', 'M', 1963, 0, 'movie'], ['Gong Li', 'F', 1965, 0, 'movie'], ['Song Kang-ho', 'M', 1967, 0, 'movie'],
    ['Shah Rukh Khan', 'M', 1965, 0, 'movie'], ['Amitabh Bachchan', 'M', 1942, 0, 'movie'], ['Priyanka Chopra', 'F', 1982, 0, 'movie'],
    ['Deepika Padukone', 'F', 1986, 0, 'movie'], ['Dev Patel', 'M', 1990, 0, 'movie'], ['Riz Ahmed', 'M', 1982, 0, 'movie'],
    ['Scarlett Johansson', 'F', 1984, 0, 'movie'], ['Ryan Gosling', 'M', 1980, 0, 'movie'], ['Jennifer Lawrence', 'F', 1990, 0, 'movie'],
    ['Emma Stone', 'F', 1988, 0, 'movie'], ['Tom Holland', 'M', 1996, 0, 'movie'], ['Zendaya', 'F', 1996, 0, 'tv'],
    ['Timothée Chalamet', 'M', 1995, 0, 'movie'], ['Florence Pugh', 'F', 1996, 0, 'movie'], ['Saoirse Ronan', 'F', 1994, 0, 'movie'],
    ['Daniel Kaluuya', 'M', 1989, 0, 'movie'], ['Michael B. Jordan', 'M', 1987, 0, 'movie'], ['Lupita Nyong’o', 'F', 1983, 0, 'movie'],
    ['Pedro Pascal', 'M', 1975, 0, 'tv'], ['Jodie Comer', 'F', 1993, 0, 'tv'], ['Millie Bobby Brown', 'F', 2004, 0, 'tv'],
    ['Paul Mescal', 'M', 1996, 0, 'tv'], ['Jenna Ortega', 'F', 2002, 0, 'tv'], ['Jacob Elordi', 'M', 1997, 0, 'movie'],
    ['Tessa Thompson', 'F', 1983, 0, 'movie'], ['Daniel Radcliffe', 'M', 1989, 0, 'movie'], ['Emma Thompson', 'F', 1959, 0, 'movie'],
    ['Viola Davis', 'F', 1965, 0, 'movie'], ['Mark Ruffalo', 'M', 1967, 0, 'movie'], ['Ryan Reynolds', 'M', 1976, 0, 'movie'],
    ['Chris Evans', 'M', 1981, 0, 'movie'], ['Chris Hemsworth', 'M', 1983, 0, 'movie'], ['Rami Malek', 'M', 1981, 0, 'tv'],
    ['Anya Taylor-Joy', 'F', 1996, 0, 'movie'], ['Maya Hawke', 'F', 1998, 0, 'tv'], ['Bryan Cranston', 'M', 1956, 0, 'tv'],
    ['Sarah Jessica Parker', 'F', 1965, 0, 'tv'], ['James Gandolfini', 'M', 1961, 2013, 'tv'], ['Steve Carell', 'M', 1962, 0, 'tv'],
    ['Tina Fey', 'F', 1970, 0, 'comedian'], ['Eddie Murphy', 'M', 1961, 0, 'comedian'], ['Whoopi Goldberg', 'F', 1955, 0, 'comedian'],
    ['Steve Martin', 'M', 1945, 0, 'comedian'], ['Mindy Kaling', 'F', 1979, 0, 'comedian'],
    ['Frank Sinatra', 'M', 1915, 1998, 'pop'], ['Johnny Cash', 'M', 1932, 2003, 'pop'], ['Elvis Presley', 'M', 1935, 1977, 'pop'],
    ['Aretha Franklin', 'F', 1942, 2018, 'pop'], ['Paul McCartney', 'M', 1942, 0, 'pop'], ['Mick Jagger', 'M', 1943, 0, 'pop'],
    ['David Bowie', 'M', 1947, 2016, 'pop'], ['Tina Turner', 'F', 1939, 2023, 'pop'], ['Freddie Mercury', 'M', 1946, 1991, 'pop'],
    ['Bob Dylan', 'M', 1941, 0, 'pop'], ['Elton John', 'M', 1947, 0, 'pop'], ['Prince', 'M', 1958, 2016, 'pop'],
    ['Madonna', 'F', 1958, 0, 'pop'], ['Whitney Houston', 'F', 1963, 2012, 'pop'], ['Beyoncé', 'F', 1981, 0, 'pop'],
    ['Taylor Swift', 'F', 1989, 0, 'pop'], ['Rihanna', 'F', 1988, 0, 'pop'], ['Bad Bunny', 'M', 1994, 0, 'rap'],
    ['Billie Eilish', 'F', 2001, 0, 'pop'], ['Lady Gaga', 'F', 1986, 0, 'pop'], ['Amy Winehouse', 'F', 1983, 2011, 'pop'],
    ['Selena Quintanilla', 'F', 1971, 1995, 'pop'], ['PSY', 'M', 1977, 0, 'kpop'], ['G-Dragon', 'M', 1988, 0, 'kpop'],
    ['IU', 'F', 1993, 0, 'kpop'], ['Jeon Jung-kook', 'M', 1997, 0, 'kpop'], ['Lalisa Manobal', 'F', 1997, 0, 'kpop'],
    ['Muhammad Ali', 'M', 1942, 2016, 'boxer'], ['Babe Ruth', 'M', 1895, 1948, 'sport'], ['Jackie Robinson', 'M', 1919, 1972, 'sport'],
    ['Michael Jordan', 'M', 1963, 0, 'nba'], ['LeBron James', 'M', 1984, 0, 'nba'], ['Serena Williams', 'F', 1981, 0, 'tennis'],
    ['Venus Williams', 'F', 1980, 0, 'tennis'], ['Tiger Woods', 'M', 1975, 0, 'sport'], ['Tom Brady', 'M', 1977, 0, 'nfl'],
    ['Lionel Messi', 'M', 1987, 0, 'soccer'], ['Cristiano Ronaldo', 'M', 1985, 0, 'soccer'], ['Naomi Osaka', 'F', 1997, 0, 'tennis'],
    ['Simone Biles', 'F', 1997, 0, 'sport'], ['David Beckham', 'M', 1975, 0, 'soccer'], ['Megan Rapinoe', 'F', 1985, 0, 'soccer'],
    ['Usain Bolt', 'M', 1986, 0, 'sport'], ['Lewis Hamilton', 'M', 1985, 0, 'f1'], ['Niki Lauda', 'M', 1949, 2019, 'f1'],
    ['Cindy Crawford', 'F', 1966, 0, 'model'], ['Naomi Campbell', 'F', 1970, 0, 'model'], ['Kate Moss', 'F', 1974, 0, 'model'],
    ['Gisele Bündchen', 'F', 1980, 0, 'model'], ['Tyra Banks', 'F', 1973, 0, 'model'], ['Heidi Klum', 'F', 1973, 0, 'model'],
    ['Kendall Jenner', 'F', 1995, 0, 'model'], ['Bella Hadid', 'F', 1996, 0, 'model'], ['Cara Delevingne', 'F', 1992, 0, 'model'],
    ['Iman', 'F', 1955, 0, 'model'], ['Gordon Ramsay', 'M', 1966, 0, 'chef'], ['Martha Stewart', 'F', 1941, 0, 'chef'],
    ['Vera Wang', 'F', 1949, 0, 'designer'], ['Ralph Lauren', 'M', 1939, 0, 'designer'], ['Donatella Versace', 'F', 1955, 0, 'designer']
  ];
  function kind(k) { return KINDS.filter(function (x) { return x.k === k; })[0]; }
  function realEligible(q, g, y, age, forceKind, avoidNames) {
    var kd = kind(q[4]), actualAge = y - q[2], full = q[0].toLowerCase();
    if (q[1] !== g || !kd || forceKind && q[4] !== forceKind) return false;
    if (actualAge < 19 || actualAge > 80 || Math.abs(actualAge - age) > 12 || q[3] && y > q[3]) return false;
    if (y < kd.from || kd.ok && !kd.ok(g, y)) return false;
    var meName = (String(me().first || '') + ' ' + String(me().last || '')).toLowerCase();
    if (full === meName || avoidNames && avoidNames.indexOf(full) >= 0) return false;
    return !(S().people || []).some(function (p) { return (String(p.first || '') + ' ' + String(p.last || '')).toLowerCase() === full; });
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
    if (s.creator && s.creator.subs > 100000 || s.channel && s.channel.subs > 100000) return 'creator';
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
    var g = m.interest === 'A' || !m.interest ? (U.chance(0.5) ? 'M' : 'F') : m.interest;
    var pool = KINDS.filter(function (x) { return y >= x.from && (!x.ok || x.ok(g, y)); });
    if (!pool.length) return null; // before the age of celebrity
    var fits = REAL_DATES.filter(function (q) { return realEligible(q, g, y, m.age, forceKind, avoidNames); });
    var real = fits.length && U.chance(0.5) ? U.pick(fits) : null;
    var kd = real ? kind(real[4]) : forceKind ? kind(forceKind) || U.pick(pool) : U.pick(pool);
    var age = real ? y - real[2] : U.clamp(m.age + U.rand(-6, 6), 19, 75);
    if (!real && (kd.k === 'nba' || kd.k === 'nfl' || kd.k === 'soccer' || kd.k === 'tennis')) age = U.clamp(age, 20, 37);
    if (!real && (kd.k === 'model' || kd.k === 'influencer')) age = U.clamp(age, 19, 45);
    var c = E.makePerson({ gender: g, age: age, role: 'partner', job: kd.job(g, y), money: E.$(U.rand(3, 120) * 1e6) });
    if (real) {
      var parts = real[0].trim().split(/\s+/);
      c.first = parts.shift(); c.last = parts.join(' '); c.real = true;
    }
    c.looks = real ? U.rand(75, 97) : U.clamp(Math.round(U.gauss(kd.k === 'model' ? 92 : 80, 7)), 60, 100);
    c.celeb = { kind: kd.k, icon: kd.icon, fame: real ? U.rand(75, 99) : U.rand(55, 97) };
    // Fame does things to people.
    if (U.chance(0.45)) { var t = U.pick(['Ambitious', 'Jealous', 'Moody', 'Outgoing', 'Greedy'].filter(function (x) { return c.traits.indexOf(x) < 0; })); if (t) c.traits[0] = t; }
    var fullName = (String(c.first || '') + ' ' + String(c.last || '')).toLowerCase();
    if (avoidNames && avoidNames.indexOf(fullName) >= 0 && (attempts || 0) < 8) return make(forceKind, avoidNames, (attempts || 0) + 1);
    return c;
  }

  // My odds with a star: fame and looks against theirs, plus a few edges.
  function odds(c, party) {
    var m = me(), s = S(), kd = kind(c.celeb.kind);
    var p = 0.08 + s.fame / 250 + (m.looks - 60) / 300 - (c.celeb.fame - 55) / 250 + (TL.talents && TL.talents.has('charm') ? 0.08 : 0)
      + (myIndustry() && myIndustry() === kd.ind ? 0.1 : 0) + (s.money >= E.$(1e7) ? 0.05 : 0) + (party ? 0.12 : 0);
    return U.clamp(p, 0.03, 0.8);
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
    return done(good(how + ' ' + c.first + ' ' + c.last + ' and I are officially dating! ' + c.celeb.icon + '💕'));
  }

  function menu() {
    if (!unlocked()) return done(TL.actions.nope ? TL.actions.nope(lockReason() + '.') : lockReason() + '.');
    var ya = S().yearActs, list = ya.celebs;
    if (!list) {
      list = ya.celebs = [];
      var names = [];
      for (var i = 0; i < 5; i++) {
        var mk = make(null, names);
        if (mk) { list.push(mk); names.push((String(mk.first || '') + ' ' + String(mk.last || '')).toLowerCase()); }
      }
    }
    ui().menu('Celebrity dating ⭐', function () {
      var items = [{ info: true, html: '<p class="muted">An invite-only dating app for famous people. My fame and looks against theirs decide it; working in the same industry helps. New faces every year.</p>' }];
      if (E.partner()) items.push({ info: true, html: '<p class="small muted">I\'m in a relationship, so anything here stays friendly.</p>' });
      ya.celebs.forEach(function (c) {
        var p = odds(c);
        items.push({ icon: c.celeb.icon, label: c.first + ' ' + c.last + ', ' + c.age, sub: c.job + ' · Fame ' + c.celeb.fame + ' · Looks ' + c.looks + '% · ' + c.traits.join(', ') + (c.tried ? '' : ' · ' + oddsWord(p)),
          right: c.tried ? (c.won ? '💕' : '✖') : '👉', disabled: !!c.tried, onClick: function () { approach(c); } });
      });
      return items;
    });
  }
  function approach(c) {
    var party = E.$(20000);
    ui().choose(c.celeb.icon + ' ' + c.first + ' ' + c.last, c.first + ' is ' + E.an(c.job.toLowerCase()) + ' with ' + c.traits.join(' and ').toLowerCase() + ' energy. How do I make my move?', [
      { label: '💬 Slide into their DMs (' + oddsWord(odds(c)).toLowerCase() + ')', fn: function () { tryIt(c, false); } },
      { label: '🥂 Get introduced at an exclusive party (' + E.fmt(party) + ')', fn: function () { if (S().money < party) return done(bad('I can\'t afford the party circuit right now.')); E.addMoney(-party); tryIt(c, true); } }
    ]);
  }
  function tryIt(c, party) {
    c.tried = true;
    if (U.chance(odds(c, party))) { c.won = true; return startDating(c, party ? 'We talked all night at the party.' : c.first + ' slid back into my DMs.'); }
    E.stat('happy', -3);
    return done(U.pick(party ? [c.first + ' was polite, then disappeared with their entourage.', c.first + '\'s publicist steered them away from me all night.'] : ['Left on read by ' + c.first + '. 💀', c.first + ' never answered. Their team probably filters DMs.', c.first + ' replied with a single 👍. That\'s a no.']));
  }

  // ---- meeting real stars. Encounters can be brief moments; some can also
  // become real relationships with the full celebrity fallout.
  // [name, first year, last year active] (a star who has died stops appearing).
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
  function yearly() {
    if (!available()) return;
    var s = S(), p = famous();
    if (p) {
      var fame = U.clamp(Math.round(p.celeb.fame || 20), 20, 100);
      var lowFame = s.fame < 50;
      ensureCouple(p);
      E.fame(Math.round(fame / 30));
      if (s.year >= 2008) s.followers = (s.followers || 0) + fame * U.rand(50, 200);
      p.celeb.fame = U.clamp(fame + U.rand(-4, 3), 20, 100);
      if (s.money < (p.money || 0) / 40 && lowFame) {
        E.rel(p, -3);
        if (U.chance(0.3)) E.log('💸 I can\'t keep up with ' + p.first + '\'s celebrity lifestyle.', 'bad');
      }
      if (U.chance(0.5)) s.pending.push({ id: U.pick(['celeb_paps', 'celeb_carpet', 'celeb_rumor']), data: { pid: p.id } });
      if (!s.prison && U.chance(0.25)) s.pending.push({ id: 'celeb_collab', data: { pid: p.id } });
      if (!s.prison && U.chance(0.12)) s.pending.push({ id: 'celeb_scandal', data: { pid: p.id } });
    }
    // Famous and single: a star may make the first move.
    else if (!E.partner() && me().age >= 18 && s.fame >= 50 && U.chance(0.12)) s.pending.push({ id: 'celeb_dm', data: {} });
    var exes = s.people.filter(function (q) {
      if (!q.celeb || q.role !== 'ex') return false;
      if (q.celeb.exSince == null) q.celeb.exSince = s.year;
      return s.year - q.celeb.exSince <= 10;
    });
    if (exes.length && U.chance(0.1)) {
      var ex = U.pick(exes);
      s.pending.push({ id: 'celeb_ex', data: { pid: ex.id } });
    }
    // Real stars cross my path: often if I'm famous or in the business, now and then for anyone.
    var a = me().age, ch = a < 10 ? 0 : s.fame >= 50 || myIndustry() ? 0.3 : s.fame >= 20 ? 0.12 : 0.03;
    if (!s.prison && U.chance(ch)) s.pending.push({ id: 'celeb_meet', data: {} });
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
    var k = p.celeb.kind, ev = { movie: 'the premiere of their new movie', tv: 'the Emmys', pop: 'the Grammys', rap: 'the Grammys', nba: 'the All-Star Game', nfl: 'the Super Bowl', soccer: 'the championship final', tennis: 'the Wimbledon final', model: 'the Met Gala', reality: 'the reunion taping', influencer: 'a brand launch in Paris', tech: 'a product launch' }[k] || 'a gala';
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
      { label: 'Ask them out', run: function () { c.id = U.uid(); c.rel = U.rand(60, 78); c.role = 'partner'; c.since = me().age; S().people.push(c); S().counts.dates++; var couple = ensureCouple(c); E.stat('happy', 12); E.fame(4); E.log(c.celeb.icon + ' ' + couple + ' is the internet\'s new power couple: ' + c.first + ' and I are dating!', 'good'); return good('First date: a private dinner on a rooftop. ' + c.first + ' and I are dating! ' + c.celeb.icon + '💕'); } },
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

  return { realMusician: realMusician, starsMenu: starsMenu, realStar: realStar, available: available, unlocked: unlocked, lockReason: lockReason, menu: menu, yearly: yearly, make: make, odds: odds, ensureCouple: ensureCouple };
})();
