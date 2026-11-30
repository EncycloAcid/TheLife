/* TheLife — public image, interviews and the daily life of a celebrity. */
TL.spotlight = (function () {
  var U = TL.util, E = TL.engine;
  var TYPES = ['late', 'morning', 'sitdown', 'podcast', 'gameshow', 'radio'];
  var MIN_FAME = { late: 40, morning: 30, sitdown: 60, podcast: 30, gameshow: 35, radio: 30 };
  var QUESTIONS = { late: 3, morning: 3, sitdown: 4, podcast: 4, radio: 3 };
  var BASE = {
    late: { funny: 62, honest: 42, humble: 45, spicy: 38, dodge: 20 },
    morning: { funny: 42, honest: 64, humble: 66, spicy: 38, dodge: 25 },
    sitdown: { funny: 35, honest: 72, humble: 57, spicy: 34, dodge: 12 },
    podcast: { funny: 48, honest: 53, humble: 37, spicy: 70, dodge: 24 },
    radio: { funny: 42, honest: 63, humble: 65, spicy: 36, dodge: 25 }
  };
  var STYLES = [
    { id: 'funny', name: '😂 Funny' },
    { id: 'honest', name: '💯 Honest' },
    { id: 'humble', name: '🙏 Humble' },
    { id: 'spicy', name: '🌶️ Spicy' },
    { id: 'dodge', name: '🤐 Dodge' }
  ];
  var ANSWERS = {
    work: {
      funny: 'The best work happened between coffee runs.',
      honest: 'It took more out of me than I expected.',
      humble: 'The whole team made it possible.',
      spicy: 'The critics can argue with the audience.',
      dodge: 'I will let the project speak for itself.'
    },
    love: {
      funny: 'My group chat has the real relationship updates.',
      honest: 'It is a real relationship, not a headline.',
      humble: 'I am lucky to have good people around me.',
      spicy: 'The tabloids can keep guessing.',
      dodge: 'I keep that part of my life private.'
    },
    rival: {
      funny: 'I wish them well from several award podiums away.',
      honest: 'They are talented, and the competition is real.',
      humble: 'There is room for both of us.',
      spicy: 'I will let the scoreboard answer.',
      dodge: 'No comment on their latest quote.'
    },
    headlines: {
      funny: 'The internet has never met a quiet week it liked.',
      honest: 'I understand why people were upset.',
      humble: 'I have more listening to do.',
      spicy: 'Some of the story is missing context.',
      dodge: 'My team has already addressed it.'
    },
    money: {
      funny: 'The house has more closets than I have shoes.',
      honest: 'I worked hard, and I know I have been fortunate.',
      humble: 'A home is only as good as the people in it.',
      spicy: 'Success is not an apology.',
      dodge: 'I would rather talk about the work.'
    },
    childhood: {
      funny: 'I was the kid who put on a show at dinner.',
      honest: 'My family taught me how to keep going.',
      humble: 'I am still carrying lessons from home.',
      spicy: 'I was a lot more confident than talented.',
      dodge: 'Those stories are for the family group chat.'
    },
    future: {
      funny: 'I am hoping for a vacation with no cameras.',
      honest: 'I want to keep making work that matters.',
      humble: 'I am taking it one year at a time.',
      spicy: 'There is a project coming that will surprise people.',
      dodge: 'You will have to wait and see.'
    },
    rapid: {
      funny: 'The snacks were better than the script.',
      honest: 'I choose the quiet night at home.',
      humble: 'I am grateful I get to choose.',
      spicy: 'I would cancel the group chat.',
      dodge: 'I plead the fifth on that one.'
    },
    politics: {
      funny: 'I would rather campaign for better airport coffee.',
      honest: 'I want people to listen before they shout.',
      humble: 'I am still learning, like everyone else.',
      spicy: 'That policy deserves a much tougher question.',
      dodge: 'I am here to promote the project.'
    }
  };
  var ICON = { funny: '😂', honest: '💯', humble: '🙏', spicy: '🌶️', dodge: '🤐' };

  function S() { return TL.S; }
  function ui() { return TL.ui; }
  function done(result) { return TL.actions.done(result); }
  function good(text) { return { text: text, cls: 'good' }; }
  function bad(text) { return { text: text, cls: 'bad' }; }
  function state() {
    var s = S();
    if (!s.spot) s.spot = { image: 50, clips: [], booked: null, heat: 0 };
    if (s.spot.image == null || !isFinite(s.spot.image)) s.spot.image = 50;
    if (!Array.isArray(s.spot.clips)) s.spot.clips = [];
    if (s.spot.heat == null || !isFinite(s.spot.heat)) s.spot.heat = 0;
    if (!Object.prototype.hasOwnProperty.call(s.spot, 'booked')) s.spot.booked = null;
    return s.spot;
  }
  function on() {
    var s = S();
    return !!(s && s.me && !s.dead && !s.prison && s.me.age >= 14 && s.fame >= 30 && s.year >= 1920
      && !(E.ancient && E.ancient()) && (!TL.ancient || !TL.ancient.on()) && (!TL.medieval || !TL.medieval.on()));
  }
  function image(delta) {
    var x = state(), before = U.clamp(Math.round(x.image), 0, 100);
    if (delta != null) {
      x.image = U.clamp(before + delta, 0, 100);
      if (before - x.image >= 5) x.heat = Math.max(0, x.heat || 0) + 1;
    } else x.image = before;
    return x.image;
  }
  function imageLabel() {
    var value = image();
    return value >= 75 ? 'Beloved' : value >= 55 ? 'Liked' : value >= 35 ? 'Mixed' : value >= 15 ? 'Controversial' : 'Canceled';
  }
  function imageMult() { return 0.6 + image() / 125; }
  function awardEdge() { return (image() - 50) / 1000; }
  function addClip(text) {
    var x = state();
    x.clips.push({ y: S().year, t: String(text || '') });
    if (x.clips.length > 30) x.clips.splice(0, x.clips.length - 30);
  }
  function acts() { return S().yearActs || (S().yearActs = {}); }
  function used(key) { return acts()[key] || 0; }
  function use(key) { acts()[key] = 1; }
  function shows(type) {
    var y = S().year, list = {
      morning: [['Today', 1952, 2100], ['Good Morning America', 1975, 2100]],
      sitdown: [['60 Minutes', 1968, 2100], ['a Barbara Walters special', 1976, 2004], ['The Oprah Winfrey Show', 1986, 2011], ['a prime-time network special', 1960, 2100]],
      podcast: [['The Joe Rogan Experience', 2009, 2100], ['Hot Ones', 2015, 2100], ['Call Her Daddy', 2018, 2100]],
      gameshow: [["What's My Line?", 1950, 1967], ['Hollywood Squares', 1966, 2004], ['Celebrity Family Feud', 2008, 2100]]
    };
    if (type === 'late') return (TL.acting && TL.acting.TALK ? TL.acting.TALK : []).filter(function (x) { return y >= x[1] && y <= x[2]; }).map(function (x) { return x[0]; });
    if (type === 'radio') return y < 1948 ? ['a national radio program'] : [];
    return (list[type] || []).filter(function (x) { return y >= x[1] && y <= x[2]; }).map(function (x) { return x[0]; });
  }
  function typeName(type) {
    return { late: 'Late-night', morning: 'Morning show', sitdown: 'Sit-down', podcast: 'Podcast', gameshow: 'Game show', radio: 'Radio' }[type] || type;
  }
  function eligibleTypes() {
    var s = S(), x = state();
    return TYPES.filter(function (type) {
      return shows(type).length && (type === 'sitdown' ? s.fame >= MIN_FAME.sitdown || x.heat > 0 : s.fame >= MIN_FAME[type]);
    });
  }
  function queue(id, data) {
    var s = S();
    s.pending = s.pending || [];
    var n = s.pending.filter(function (p) { return /^spot_/.test(p.id); }).length;
    if (n >= 2 || s.pending.some(function (p) { return p.id === id; })) return false;
    s.pending.push({ id: id, data: data || {} });
    return true;
  }
  function qualifiedLists() {
    var s = S(), out = [];
    if (s.fame >= 85) out.push('TIME 100');
    if (s.me.looks >= 75) out.push('Most Beautiful');
    if (E.netWorth() >= E.$(5e7)) out.push('Forbes Celebrity 100');
    return out;
  }
  function hasGiftCareer() {
    var s = S(), j = s.job || {};
    return !!(s.music || s.acting || s.sports || s.hoops || j.hoops || j.pro || s.pro || s.creator);
  }
  function yearly() {
    if (!on()) return;
    var s = S(), x = state(), canceled = imageLabel() === 'Canceled';
    if (x.booked && x.booked.y < s.year) {
      image(-3);
      E.log('📺 I missed my booked appearance on ' + x.booked.show + '. The empty chair made the news.', 'bad');
      x.booked = null;
    }
    if (x.image < 50) image(Math.min(2, 50 - x.image));
    else if (x.image > 50) image(-Math.min(2, x.image - 50));
    if (canceled) E.fame(-2);
    if (x.lowYear !== s.year && !(x.booked && x.booked.y === s.year)) {
      var formats = eligibleTypes(), chance = Math.min(0.75, 0.15 + s.fame / 150);
      if (canceled) chance *= 0.3;
      if (formats.length && U.chance(chance)) {
        var type = x.heat > 0 && formats.indexOf('sitdown') >= 0 ? 'sitdown' : U.pick(formats);
        queue('spot_booking', { type: type, show: U.pick(shows(type)) });
      }
    }
    if (U.chance(0.35)) queue('spot_fan');
    if (s.fame >= 45 && U.chance(0.2)) queue('spot_paps');
    if (s.fame >= 60 && U.chance(0.06)) queue('spot_stalker');
    if (s.fame >= 55 && hasGiftCareer() && U.chance(0.15)) queue('spot_gifting');
    var lists = qualifiedLists();
    if (s.fame >= 70 && lists.length && U.chance(0.15)) queue('spot_list', { list: U.pick(lists) });
    if (image() < 25 && U.chance(0.3)) queue('spot_backlash');
    x.heat = Math.max(0, (x.heat || 0) - 1);
  }

  var defs = TL.events.defs;
  function def(id, build) { defs[id] = { id: id, scripted: true, w: 10, build: build }; }
  def('spot_booking', function (d) {
    var x = state();
    if (!on() || !d || !d.type || !d.show || shows(d.type).indexOf(d.show) < 0 || eligibleTypes().indexOf(d.type) < 0) return null;
    return { icon: '📺', title: 'A booking request', text: 'The producers at ' + d.show + ' want me on the show. Do I want to go?', choices: [
      { label: 'Accept the booking', run: function () { x.booked = { type: d.type, show: d.show, y: S().year }; return good('I accepted a booking on ' + d.show + '. I can go on this year from Celebrity life.'); } },
      { label: 'Decline', run: function () { var loss = d.type === 'sitdown' && x.heat > 0 ? 4 : 1; image(-loss); return bad('I declined ' + d.show + '. The producers noticed.'); } }
    ] };
  });
  def('spot_fan', function () {
    if (!on()) return null;
    var crying = U.chance(0.2), text = crying ? 'A crying superfan recognized me and asked for a selfie.' : 'A fan spotted me while I was out and asked for a quick photo.';
    return { icon: '🤳', title: 'A fan says hello', text: text, choices: [
      { label: 'Smile for a selfie', run: function () { image(2); E.stat('happy', 2); return good('I took a photo with them. They were beaming when we said goodbye.'); } },
      { label: 'Politely decline', run: function () { image(-1); return 'I thanked them and kept walking. I needed a little space.'; } },
      { label: 'Sign their arm / cast', run: function () { E.fame(1); return good('I signed their cast. They promised not to wash it.'); } }
    ] };
  });
  def('spot_paps', function () {
    if (!on() || S().fame < 45) return null;
    return { icon: '📸', title: 'Paparazzi outside', text: 'Photographers are waiting outside the restaurant. Every move will be on camera.', choices: [
      { label: 'Smile for the cameras', run: function () { image(1); E.fame(1); return good('I gave them a quick smile and headed home.'); } },
      { label: 'Cover my face', run: function () { image(-1); return 'I covered my face and got into the car.'; } },
      { label: 'Confront them', run: function () { image(-6); E.fame(2); return bad('I told them to back off. The clip is already everywhere.'); } }
    ] };
  });
  def('spot_stalker', function () {
    if (!on() || S().fame < 60) return null;
    var star = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
    if (star && star.team.bodyguard) return { icon: '🛡️', title: 'A frightening fan', text: 'Someone has been following me and showing up at my home. My bodyguard took charge.', choices: [
      { label: 'Let my bodyguard handle it', run: function () { image(2); E.stat('happy', 2); return good('My bodyguard got security involved and made sure I was safe.'); } }
    ] };
    var security = E.$(U.rand(50, 150) * 1000), order = E.$(5000);
    return { icon: '🛡️', title: 'A frightening fan', text: 'Someone has been following me and showing up at my home. What should I do?', choices: [
      { label: 'Hire security (' + E.fmt(security) + ')', run: function () { if (S().money < security) return bad('I could not afford security. I changed my routine and asked friends to stay close.'); E.addMoney(-security); image(1); return good('I hired security and stopped going places alone.'); } },
      { label: 'Get a restraining order (' + E.fmt(order) + ')', run: function () { if (S().money < order) return bad('I could not afford the legal help yet. I saved the messages and asked for support.'); E.addMoney(-order); E.karma(1); return good('The court issued a restraining order. I feel safer.'); } },
      { label: 'Ignore it', run: function () { E.stat('happy', -8); if (U.chance(0.2)) E.stat('health', -10); return bad('I hoped it would stop on its own, but I stayed on edge.'); } }
    ] };
  });
  def('spot_gifting', function () {
    if (!on() || !hasGiftCareer()) return null;
    return { icon: '🎁', title: 'A box of free stuff', text: 'Brands sent a mountain of products because of my career. I can keep it, donate it or pass.', choices: [
      { label: 'Take everything', run: function () { E.stat('happy', 5); image(-2); return good('I kept the swag. My dressing room looks like a warehouse.'); } },
      { label: 'Donate the swag', run: function () { E.karma(3); image(4); return good('I sent everything to a local shelter.'); } },
      { label: 'Skip it', run: function () { return 'I asked the brands not to send anything else.'; } }
    ] };
  });
  def('spot_list', function (d) {
    if (!on() || S().fame < 70) return null;
    var lists = qualifiedLists(), list = d && lists.indexOf(d.list) >= 0 ? d.list : U.pick(lists);
    if (!list) return null;
    return { icon: '📰', title: 'A list with my name on it', text: 'I made ' + list + '. The recognition is already all over the news.', choices: [
      { label: 'Celebrate', run: function () { E.stat('happy', 6); E.fame(1); if (list === 'TIME 100') E.achieve('time100'); addClip('I was named to ' + list + '.'); return good('I celebrated the recognition and thanked everyone who helped me get here.'); } }
    ] };
  });
  def('spot_backlash', function () {
    if (!on() || image() >= 25) return null;
    return { icon: '📉', title: 'A backlash is growing', text: 'People are furious with me online. I need to decide what to do next.', choices: [
      { label: 'Post an apology video', run: function () { if (U.chance(0.4)) { image(-3); return bad('The apology felt rehearsed. The “insincere” meme made things worse.'); } image(8); return good('I took responsibility and apologized directly. Some people heard me.'); } },
      { label: 'Lay low', run: function () { E.fame(-3); image(4); return 'I stopped posting for a while and let the conversation cool.'; } },
      { label: 'Double down', run: function () { E.fame(3); image(-6); return bad('I doubled down. My supporters cheered, but the backlash grew.'); } }
    ] };
  });

  function latestWork() {
    var s = S(), albums = s.music && s.music.albums || [], credits = s.acting && s.acting.credits || [];
    var album = albums.slice().sort(function (a, b) { return (b.year || 0) - (a.year || 0); })[0];
    if (album && album.title) return '"' + album.title + '"';
    var credit = credits.slice().sort(function (a, b) { return (b.year || 0) - (a.year || 0); })[0];
    if (credit && credit.title) return '"' + credit.title + '"';
    if (s.acting && s.acting.series && s.acting.series.title) return '"' + s.acting.series.title + '"';
    return s.job && s.job.title ? s.job.title : 'the work I do';
  }
  function richestHouse() {
    return (S().assets || []).filter(function (a) { return a.kind === 'house'; }).sort(function (a, b) { return (b.value || 0) - (a.value || 0); })[0] || null;
  }
  function topicList(type) {
    var s = S(), out = ['work', 'love', 'childhood', 'future', 'rapid', 'politics'];
    var star = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
    if (star && star.rival) out.push('rival');
    if (state().heat > 0) out.push('headlines');
    if (richestHouse()) out.push('money');
    return U.shuffle(out);
  }
  function questionFor(topic, type, show) {
    var s = S(), partner = E.partner(), rival = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
    var work = latestWork(), house = richestHouse();
    var qs = {
      work: ['What did making ' + work + ' teach you?', 'People are talking about ' + work + '. What do they miss?', 'Which moment in ' + work + ' felt most like you?'],
      love: partner && partner.celeb
        ? ['Fans love the couple name ' + (partner.celeb.couple || partner.first) + '. What is life with ' + partner.first + ' really like?', 'How do you and ' + partner.first + ' keep a relationship grounded when everyone is watching?', 'When did you realize ' + partner.first + ' was more than a headline?']
        : partner
          ? ['Are you seeing anyone? How did you and ' + partner.first + ' meet?', 'How do you protect your relationship with ' + partner.first + ' from the spotlight?', 'What does ' + partner.first + ' bring out in you?']
          : ['Are you seeing anyone? How do you handle dating while famous?', 'Does being recognized make it harder to meet someone?', 'What do you look for in a person away from the cameras?'],
      rival: ['Your rival ' + (rival && rival.rival ? rival.rival.name : 'has been everywhere this year') + ' is having a big year. What do you say?', 'You and ' + (rival && rival.rival ? rival.rival.name : 'your competition') + ' are often compared. Fair?', 'What do you admire about ' + (rival && rival.rival ? rival.rival.name : 'the people you compete with') + '?'],
      headlines: ['The headlines about you have been intense. What do you want people to understand?', 'Your recent headlines have taken over the conversation. Is there context missing?', 'When the story gets louder than the facts, how do you respond?'],
      money: ['That ' + house.name + ' is quite a home. What does success mean to you now?', 'You own ' + house.name + '. Has money changed how you think about home?', 'What is the best part of having a place like ' + house.name + '?'],
      childhood: ['What were you like before anyone knew your name?', 'What would your younger self think of this life?', 'Who first told you that you could do this?'],
      future: ['What are you hoping to do next?', 'What would make the next chapter feel meaningful?', 'Where do you want to be five years from now?'],
      rapid: ['Rapid-fire: one thing you cannot travel without?', 'Quick one: early morning or late night?', 'No thinking: what song always gets you moving?'],
      politics: ['Do you feel pressure to speak out on politics?', 'The audience wants your take on the election. What do you think?', 'When should a public figure use their platform on political issues?']
    };
    return { text: U.pick(qs[topic] || qs.rapid), hostile: (topic === 'headlines' || topic === 'politics') && (type === 'sitdown' || type === 'podcast'), topic: topic, show: show };
  }
  function answerText(topic, style) {
    return (ANSWERS[topic] || ANSWERS.rapid)[style] || ANSWERS.rapid[style];
  }
  function scoreAnswer(type, style) {
    var s = S(), bonus = 0, noise = 20;
    if (style === 'funny') bonus = s.me.smarts / 4 + (TL.talents && TL.talents.has('charm') ? 10 : 0);
    else if (style === 'honest') bonus = ((s.karma == null ? 50 : s.karma) - 50) / 4;
    else if (style === 'humble') bonus = (image() - 50) / 5;
    else if (style === 'spicy') noise = 40;
    else noise = 5;
    return U.clamp(Math.round(BASE[type][style] + bonus + U.rand(-noise, noise)), 0, 100);
  }
  function reaction(score) {
    if (score >= 70) return { text: 'The audience roared; the host loved it.', points: 2 };
    if (score >= 40) return { text: 'The host smiled and the audience gave a warm response.', points: 1 };
    return { text: 'The answer landed awkwardly; the audience shifted in their seats.', points: -1 };
  }
  function mishap(type, show, next) {
    var kind = U.pick(['swear', 'wardrobe', 'name', 'fan']), y = S().year, title = 'Live on ' + show;
    var options;
    if (kind === 'swear') {
      if (y < 2000) {
        var fine = E.$(U.rand(10, 50) * 1000); E.addMoney(-fine);
        options = [
          { label: 'Apologize on air', fn: function () { image(2); E.karma(1); next('I apologized before the FCC fine made tomorrow’s papers.'); } },
          { label: 'Laugh it off', fn: function () { image(-2); E.fame(1); next('I laughed, but the FCC still sent a fine.'); } },
          { label: 'Blame the delay', fn: function () { image(-3); next('I blamed the broadcast delay. Nobody bought it.'); } }
        ];
        ui().choose(title, 'I swore on live television. The FCC issued a ' + E.fmt(fine) + ' fine.', options);
      } else {
        E.fame(1); addClip('A bleeped moment on ' + show + ' became a meme.');
        options = [
          { label: 'Own it', fn: function () { image(1); next('The bleeped word became a meme, and I owned the slip.'); } },
          { label: 'Lean into the meme', fn: function () { E.fame(1); image(-1); next('I leaned into the meme. The clip took off.'); } }
        ];
        ui().choose(title, 'A word slipped out; the broadcast bleeped me, and the clip is already a meme.', options);
      }
    } else if (kind === 'wardrobe') {
      options = [
        { label: 'Make a joke and keep going', fn: function () { image(2); E.fame(1); next('I joked about the wardrobe malfunction and kept the interview moving.'); } },
        { label: 'Take a quick break', fn: function () { image(1); next('The crew helped me reset, then we carried on.'); } },
        { label: 'Pretend nothing happened', fn: function () { image(-1); next('I tried to ignore it, but the audience noticed.'); } }
      ];
      ui().choose(title, 'A wardrobe malfunction happened under the studio lights.', options);
    } else if (kind === 'name') {
      options = [
        { label: 'Correct them kindly', fn: function () { image(1); next('I corrected the host, and they got it right the second time.'); } },
        { label: 'Turn it into a joke', fn: function () { E.fame(1); next('I made a joke about the new name and the audience laughed.'); } },
        { label: 'Let it slide', fn: function () { next('I let the mispronunciation go and moved on.'); } }
      ];
      ui().choose(title, 'The host mispronounced my name in the introduction.', options);
    } else {
      options = [
        { label: 'Greet the fan', fn: function () { E.stat('happy', 2); image(1); next('I greeted the fan, then security escorted them safely away.'); } },
        { label: 'Let security take over', fn: function () { image(1); next('Security stepped in before anyone got hurt.'); } },
        { label: 'Step offstage', fn: function () { image(-1); E.stat('happy', -1); next('I left the stage while the crew handled it.'); } }
      ];
      ui().choose(title, 'A fan rushed toward the stage before security reached them.', options);
    }
  }
  function interview(type, show, cb) {
    if (!on()) return done(bad('I am not in the spotlight right now.'));
    if (!QUESTIONS[type] || shows(type).indexOf(show) < 0 || eligibleTypes().indexOf(type) < 0) return done(bad('That show is not available to me in this era.'));
    if (used('spot_interview')) return done(bad('I already did a show this year.'));
    use('spot_interview');
    var x = state(), topics = topicList(type).slice(0, QUESTIONS[type]), records = [], points = 0, highest = 0, i = 0;
    function finish(walkedOff, lastReaction) {
      var fameGain = U.clamp(Math.round((points + 4) * 5 / 12), 0, 5);
      var imageGain = U.clamp(points - 2, -6, 6);
      E.fame(fameGain); image(imageGain);
      var star = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
      if (star) star.loyal = U.clamp((star.loyal || 0) + points, 0, 100);
      if (S().music && !S().music.retired) S().music.buzz = U.clamp((S().music.buzz || 0) + 5 + 2 * points, 0, 100);
      if (S().acting && !S().acting.retired) { S().acting.press = S().year; S().acting.rep = U.clamp((S().acting.rep || 0) + 1, 0, 100); }
      if (highest >= 85) {
        if (S().year >= 2008 && S().social && S().social.platform) S().followers = (S().followers || 0) + Math.round(S().fame * U.rand(200, 1000));
        E.fame(2); addClip('My answer on ' + show + ' went viral.');
      }
      if (x.booked && x.booked.y === S().year && x.booked.show === show) x.booked = null;
      if (points >= 8) E.achieve('talkshow');
      var high = records.filter(function (r) { return r.score >= 70; }).slice(0, 3);
      var summary = 'I went on ' + show + (walkedOff ? ' and walked off before the end.' : '.') + (high.length ? ' Highlights: ' + high.map(function (r) { return r.answer; }).join(' · ') : ' It was a mixed interview.') + (lastReaction ? ' ' + lastReaction : '');
      E.log('📺 ' + summary, points >= 3 ? 'good' : '');
      addClip(summary);
      var result = summary + ' Fame +' + fameGain + ', image ' + (imageGain >= 0 ? '+' : '') + imageGain + '.';
      done(good(result));
      if (typeof cb === 'function') cb({ points: points, fame: S().fame, image: x.image, records: records, walkedOff: !!walkedOff, result: result });
    }
    function ask(prefix) {
      if (i >= topics.length) return finish(false, prefix);
      var topic = topics[i++], question = questionFor(topic, type, show), styles = U.shuffle(STYLES.slice()).slice(0, 4);
      var text = (prefix ? prefix + '\n\n' : '') + question.text;
      var options = styles.map(function (style) {
        return { label: style.name + ' — ' + answerText(topic, style.id), fn: function () {
          var score = scoreAnswer(type, style.id), r = reaction(score);
          points += r.points; highest = Math.max(highest, score);
          records.push({ topic: topic, style: style.id, answer: answerText(topic, style.id), score: score, reaction: r.text });
          if (style.id === 'spicy' && score < 25) {
            image(-8);
            addClip('My comment on ' + show + ' started a firestorm.');
            r.text += ' The comment started a firestorm.';
          }
          ask(r.text);
        } };
      });
      if (question.hostile) options.push({ label: '🚪 Walk off the set', fn: function () {
        image(-5); E.fame(3);
        var text = 'I walked off the set at ' + show + ' rather than answer a hostile question.';
        addClip(text); records.push({ topic: topic, style: 'walkoff', answer: text, score: 0, reaction: 'The interview ended early.' });
        finish(true, 'The interview ended early.');
      } });
      ui().choose('📺 ' + show, text, options);
    }
    function start() {
      if (U.chance(0.12)) mishap(type, show, ask);
      else ask('');
    }
    start();
  }
  function gameShow(show, cb) {
    if (!on() || shows('gameshow').indexOf(show) < 0 || eligibleTypes().indexOf('gameshow') < 0) return done(bad('That game show is not available to me in this era.'));
    if (used('spot_interview')) return done(bad('I already did a show this year.'));
    use('spot_interview');
    var round = 0, wins = 0, played = [];
    function finish() {
      var boost = U.clamp(2 + wins + U.rand(0, 1), 2, 6);
      image(boost); E.karma(2);
      if (state().booked && state().booked.y === S().year && state().booked.show === show) state().booked = null;
      var text = 'I played three rounds on ' + show + ' and donated the prize money to charity. Public image +' + boost + '; karma +2.';
      E.log('🎲 ' + text, 'good'); addClip(text);
      done(good(text));
      if (typeof cb === 'function') cb({ wins: wins, image: state().image, result: text });
    }
    function next() {
      if (round >= 3) return finish();
      round++;
      ui().choose('🎲 ' + show + ' · Round ' + round, 'How do I play this one?', [
        { label: 'Play it smart', fn: function () { score('smart'); } },
        { label: 'Play for laughs', fn: function () { score('laughs'); } },
        { label: 'Go big', fn: function () { score('big'); } }
      ]);
    }
    function score(style) {
      var m = S().me, stat = style === 'smart' ? m.smarts : style === 'laughs' ? m.looks : (m.smarts + m.looks) / 2;
      var result = stat + U.rand(-35, 35) + (style === 'big' ? 8 : 0), won = result >= 60;
      if (won) wins++;
      played.push(style + (won ? ' (won)' : ' (missed)'));
      next();
    }
    if (U.chance(0.12)) mishap('gameshow', show, next);
    else next();
  }
  function runShow(type, show, cb) { return type === 'gameshow' ? gameShow(show, cb) : interview(type, show, cb); }

  function pressClippings() {
    var clips = state().clips.slice(-10).reverse();
    ui().menu('Press clippings', function () {
      return clips.length ? clips.map(function (c) { return { icon: '📰', label: c.t, sub: String(c.y) }; }) : [{ info: true, html: '<p class="muted">No clippings yet.</p>' }];
    });
  }
  function interviewPicker() {
    var options = [];
    eligibleTypes().filter(function (type) { return type !== 'gameshow'; }).forEach(function (type) {
      shows(type).forEach(function (show) {
        options.push({ label: typeName(type) + ' — ' + show, fn: function () { runShow(type, show); } });
      });
    });
    if (!options.length) return done(bad('There are no shows for me in this era.'));
    ui().choose('🎤 Do an interview', 'Pick a format and a show.', options);
  }
  function gameShowPicker() {
    if (eligibleTypes().indexOf('gameshow') < 0) return done(bad('There are no game shows for me in this era.'));
    var options = shows('gameshow').map(function (show) {
      return { label: show, fn: function () { gameShow(show); } };
    });
    if (!options.length) return done(bad('There are no game shows for me in this era.'));
    ui().choose('🎲 Play a game show', 'Pick a show and play three rounds.', options);
  }
  function layLow() {
    var x = state();
    if (used('spot_low')) return done(bad('I already decided to lay low this year.'));
    use('spot_low'); x.lowYear = S().year;
    S().pending = (S().pending || []).filter(function (p) { return p.id !== 'spot_booking'; });
    if (x.booked && x.booked.y === S().year) x.booked = null;
    E.fame(-2); image(5); E.stat('happy', 3);
    return done(good('I stayed out of the headlines this year and took a breath.'));
  }
  function menu() {
    if (!on()) return done(bad('I am not in the spotlight right now.'));
    ui().menu('Celebrity life', function () {
      var s = S(), x = state(), book = x.booked && x.booked.y === s.year ? x.booked.show : 'No booking';
      var items = [{ info: true, html: '<p><strong>Fame ' + s.fame + '</strong> · Public image ' + x.image + ' (' + imageLabel() + ')<br>' + book + '</p>' }];
      if (x.booked && x.booked.y === s.year) items.push({ icon: '📺', label: 'Go on ' + x.booked.show + ' (booked)', onClick: function () { runShow(x.booked.type, x.booked.show); } });
      items.push({ icon: '🎤', label: 'Do an interview', sub: used('spot_interview') ? 'Done this year' : 'Late-night, morning, sit-down, podcast or radio', disabled: !!used('spot_interview'), onClick: interviewPicker });
      if (eligibleTypes().indexOf('gameshow') >= 0) items.push({ icon: '🎲', label: 'Play a game show', sub: used('spot_interview') ? 'Done this year' : 'Three rounds for charity', disabled: !!used('spot_interview'), onClick: gameShowPicker });
      items.push({ icon: '🤳', label: 'Meet fans', sub: used('spot_meet') ? 'Done this year' : 'A quick hello can mean a lot', disabled: !!used('spot_meet'), onClick: function () {
        if (used('spot_meet')) return done(bad('I already met fans this year.'));
        use('spot_meet'); image(3); E.stat('happy', 3);
        var star = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
        if (star) star.loyal = U.clamp((star.loyal || 0) + 3, 0, 100);
        done(good('I took time for photos and a few real conversations. The fans made my day.'));
      } });
      if (image() < 50) items.push({ icon: '📝', label: 'Post a statement', sub: used('spot_statement') ? 'Done this year' : 'Try to repair my public image', disabled: !!used('spot_statement'), onClick: function () {
        if (used('spot_statement')) return done(bad('I already posted a statement this year.'));
        use('spot_statement');
        if (U.chance(0.25)) { image(-2); return done(bad('Nobody bought the statement. The comments made things worse.')); }
        var gain = U.rand(2, 8); image(gain); done(good('I posted a sincere statement. My image improved by ' + gain + '.'));
      } });
      items.push({ icon: '🕶️', label: 'Lay low this year', sub: used('spot_low') ? 'Already laying low' : 'Fame −2 · Image +5 · Happy +3', disabled: !!used('spot_low'), onClick: layLow });
      if (x.clips.length) items.push({ icon: '📰', label: 'Press clippings', sub: 'The last ' + Math.min(10, x.clips.length), onClick: pressClippings });
      return items;
    });
  }

  return {
    on: on, state: state, image: image, imageLabel: imageLabel, imageMult: imageMult, awardEdge: awardEdge,
    addClip: addClip, shows: shows, yearly: yearly, interview: interview, gameShow: gameShow, runShow: runShow, menu: menu
  };
})();
