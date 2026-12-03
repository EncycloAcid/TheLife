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
      funny: ['I made it between coffee runs.', 'I ran on coffee and deadlines.'],
      honest: ['I wanted it to feel honest.', 'It took longer than I thought.'],
      humble: ['The crew’s the reason it sings.', 'I had a brilliant team.'],
      spicy: ['The reviews can catch up.', 'The numbers speak loud enough.'],
      dodge: ['I’ll let the project talk.', 'No spoilers today.']
    },
    love: {
      funny: ['Ask our group chat.', 'Our dog knows more than I do.'],
      honest: ['It’s real, not a headline.', 'We’re figuring it out together.'],
      humble: ['I’m lucky to have them.', 'They’re the best part of a loud day.'],
      spicy: ['The tabloids can keep guessing.', 'They can print what they want.'],
      dodge: ['I’ll keep that one private.', 'That’s ours, not the show’s.']
    },
    rival: {
      funny: ['I wish them luck from the podium.', 'We’re both great at keeping score.'],
      honest: ['They’re talented. I respect that.', 'The competition’s real, and I like it.'],
      humble: ['There’s room for both of us.', 'I’ve learned a lot from them.'],
      spicy: ['The scoreboard can answer.', 'Let’s see who’s still here next year.'],
      dodge: ['I didn’t catch the quote.', 'I’m not taking that bait.']
    },
    headlines: {
      funny: ['The internet’s never met a quiet week.', 'I’d like one headline about my lunch.'],
      honest: ['I get why people were upset.', 'I should’ve handled it better.'],
      humble: ['I’ve got more listening to do.', 'I’m trying to learn from it.'],
      spicy: ['There’s more to the story.', 'Some of that coverage missed the point.'],
      dodge: ['My team’s said enough.', 'I’m not relitigating it today.']
    },
    money: {
      funny: ['That closet’s bigger than my first apartment.', 'I still lose my keys in there.'],
      honest: ['I’ve worked hard and been lucky.', 'Money changed things. I’m not pretending otherwise.'],
      humble: ['Home’s about who’s there.', 'I’m grateful I can share it.'],
      spicy: ['Success isn’t an apology.', 'I don’t owe anyone a smaller life.'],
      dodge: ['Let’s talk about the work.', 'The house isn’t the interesting part.']
    },
    childhood: {
      funny: ['I put on shows at dinner. Bad ones.', 'I charged my cousins admission.'],
      honest: ['My family taught me to keep going.', 'I was quieter than people think.'],
      humble: ['I’m still carrying those lessons.', 'I wouldn’t be here without them.'],
      spicy: ['I had more nerve than talent.', 'I was a handful. Ask my teachers.'],
      dodge: ['Those stories stay in the family chat.', 'I’m saving that one for home.']
    },
    future: {
      funny: ['A vacation with no cameras, please.', 'I’d like a nap with no press release.'],
      honest: ['I want to make work that matters.', 'I’m still figuring out the next step.'],
      humble: ['I’m taking it one year at a time.', 'I’m lucky to get another chapter.'],
      spicy: ['There’s a project coming. Watch this space.', 'I’m not done surprising people.'],
      dodge: ['You’ll have to wait and see.', 'I’m keeping the next move quiet.']
    },
    rapid: {
      funny: ['The snacks beat the script.', 'I’d bring my own coffee.'],
      honest: ['A quiet night at home, every time.', 'I’m an early-morning person.'],
      humble: ['I’m grateful I get to choose.', 'I’ll take whatever the crew’s having.'],
      spicy: ['I’d cancel the group chat.', 'Pineapple belongs on pizza. Fight me.'],
      dodge: ['I plead the fifth.', 'Next question, please.']
    },
    politics: {
      funny: ['I’m campaigning for better airport coffee.', 'My platform’s one extra day off.'],
      honest: ['People should listen before they shout.', 'I care, but I’m still learning.'],
      humble: ['I’m no expert. I’m paying attention.', 'I’ve got more to learn.'],
      spicy: ['That policy needs a tougher question.', 'We can do better than that.'],
      dodge: ['I’m here to talk about the project.', 'I’ll leave that one to the candidates.']
    }
  };
  var REACTIONS = {
    late: {
      high: ['The band hit a rimshot and the crowd roared.', 'The host slapped the desk laughing.', 'The room came alive on $show.'],
      mid: ['The band gave me a soft sting; the crowd stayed with me.', 'The host grinned. I’ll take it.', 'A few laughs, a few nods on $show.'],
      low: ['Crickets.', 'The host quickly changed the subject.', 'Someone in the crowd coughed. Rough beat on $show.']
    },
    morning: {
      high: ['The co-hosts were visibly moved.', 'The whole desk lit up.', 'That landed beautifully on $show.'],
      mid: ['A warm nod from the other side of the desk.', 'The co-hosts smiled. Not bad.', 'It got a polite laugh and a second question.'],
      low: ['Crickets before the next segment.', 'The host quickly changed the subject.', 'Someone in the audience coughed. Oof.']
    },
    sitdown: {
      high: ['The interviewer nodded slowly. That’s the answer they’ll lead with.', 'The room went quiet; I’d said enough.', 'That’s the clip the producers wanted.'],
      mid: ['The interviewer took a note. I’ll take that.', 'A thoughtful pause, then the next question.', 'It landed, but $show kept moving.'],
      low: ['The interviewer glanced at the next card.', 'The room stayed quiet for the wrong reason.', 'Someone coughed. The next question came fast.']
    },
    podcast: {
      high: ['The host said, “That’s the clip.” It was.', 'The mics caught a real one on $show.', 'The host leaned in. “Exactly.”'],
      mid: ['The host nodded and reached for the next card.', 'That earned a laugh from behind the mic.', 'A good answer, but not the clip of the week.'],
      low: ['Crickets in the headphones.', 'The host quickly changed the subject.', 'Someone coughed off-mic. Not ideal.']
    },
    radio: {
      high: ['The phone lines lit up; listeners loved it.', 'The host let the silence ring. It worked.', 'Callers were already talking about $show.'],
      mid: ['The host chuckled; the phones stayed quiet.', 'A couple of callers agreed with me.', 'The answer made decent radio.'],
      low: ['Dead air.', 'The host quickly changed the subject.', 'A caller hung up on $show.']
    }
  };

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
  function queue(id, data, urgent) {
    var s = S();
    s.pending = s.pending || [];
    var spotN = s.pending.filter(function (p) { return /^spot_/.test(p.id); }).length;
    var totalCeleb = s.pending.filter(function (p) { return /^(celeb_|spot_|st_)/.test(p.id); }).length;
    if (spotN >= 1 || (!urgent && totalCeleb >= 1) || s.pending.some(function (p) { return p.id === id; })) return false;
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
    return !!(s.music || s.acting || s.sports || s.hoops || j.hoops || j.pro || s.pro || s.channel || s.creator);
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
    if (image() < 25 && U.chance(0.25)) queue('spot_backlash', {}, true);
    if (x.lowYear !== s.year && !(x.booked && x.booked.y === s.year)) {
      var formats = eligibleTypes(), chance = Math.min(0.32, 0.08 + s.fame / 300);
      if (canceled) chance *= 0.3;
      if (formats.length && U.chance(chance)) {
        var type = x.heat > 0 && formats.indexOf('sitdown') >= 0 ? 'sitdown' : U.pick(formats);
        queue('spot_booking', { type: type, show: U.pick(shows(type)), heat: type === 'sitdown' && x.heat > 0 });
      }
    }
    // At most one ambient celebrity moment pops up; otherwise keep it in the log/feed.
    if (U.chance(0.14)) {
      var roll = U.rand(1, 100);
      if (roll <= 30) queue('spot_fan');
      else if (roll <= 50 && s.fame >= 45) queue('spot_paps');
      else if (roll <= 62 && s.fame >= 60) queue('spot_stalker');
      else if (roll <= 80 && s.fame >= 55 && hasGiftCareer()) queue('spot_gifting');
      else if (s.fame >= 70) {
        var lists = qualifiedLists();
        if (lists.length) queue('spot_list', { list: U.pick(lists) });
      }
    } else if (s.fame >= 45 && U.chance(0.3)) {
      // Quiet ambient fame flavor in the life log (no pop-up!).
      E.log(U.pick([
        '📸 Paparazzi snapped a few photos of me grabbing coffee.',
        '🤳 A group of fans recognized me on the street and asked for quick selfies.',
        '📰 Entertainment blogs mentioned me in a round-up of stars to watch.'
      ]), '');
    }
    x.heat = Math.max(0, (x.heat || 0) - 1);
  }

  var defs = TL.events.defs;
  function def(id, build) { defs[id] = { id: id, scripted: true, w: 10, build: build }; }
  def('spot_booking', function (d) {
    var x = state();
    var allowed = d && (eligibleTypes().indexOf(d.type) >= 0 || (d.type === 'sitdown' && d.heat));
    if (!on() || !d || !d.type || !d.show || shows(d.type).indexOf(d.show) < 0 || !allowed) return null;
    return { icon: '📺', title: 'A booking request', text: 'They\'d like me on ' + d.show + '. Do I say yes?', choices: [
      { label: 'Accept the booking', run: function () { x.booked = { type: d.type, show: d.show, y: S().year }; return good('I said yes to ' + d.show + '. It\'s on this year\'s calendar.'); } },
      { label: 'Decline', run: function () { var loss = d.type === 'sitdown' && x.heat > 0 ? 4 : 1; image(-loss); return bad('I passed on ' + d.show + '. I could use a quiet night.'); } }
    ] };
  });
  def('spot_fan', function () {
    if (!on()) return null;
    var crying = U.chance(0.2), text = crying ? 'A superfan\'s crying and asking for a selfie.' : 'A fan\'s spotted me and wants a quick photo.';
    return { icon: '🤳', title: 'A fan says hello', text: text, choices: [
      { label: 'Smile for a selfie', run: function () { image(2); E.stat('happy', 2); return good('We took a selfie. They couldn\'t stop smiling.'); } },
      { label: 'Politely decline', run: function () { image(-1); return 'I thanked them, but I needed a little space.'; } },
      { label: 'Sign their arm / cast', run: function () { E.fame(1); return good('I signed their cast. They\'ll remember that.'); } }
    ] };
  });
  def('spot_paps', function () {
    if (!on() || S().fame < 45) return null;
    return { icon: '📸', title: 'Paparazzi outside', text: 'The photographers are waiting outside the restaurant. They\'re ready for anything.', choices: [
      { label: 'Smile for the cameras', run: function () { image(1); E.fame(1); return good('I gave them a quick grin and got out of there.'); } },
      { label: 'Cover my face', run: function () { image(-1); return 'I covered up and got in the car. Not my finest look.'; } },
      { label: 'Confront them', run: function () { image(-6); E.fame(2); return bad('I told them to back off. The clip\'s already everywhere.'); } }
    ] };
  });
  def('spot_stalker', function () {
    if (!on() || S().fame < 60) return null;
    var star = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
    if (star && star.team.bodyguard) return { icon: '🛡️', title: 'A frightening fan', text: 'Someone\'s been following me and showing up at home. My bodyguard\'s got it.', choices: [
      { label: 'Let my bodyguard handle it', run: function () { image(2); E.stat('happy', 2); return good('My bodyguard got security involved. I\'m safe.'); } }
    ] };
    var security = E.$(U.rand(50, 150) * 1000), order = E.$(5000);
    return { icon: '🛡️', title: 'A frightening fan', text: 'Someone\'s been following me and turning up at home. What now?', choices: [
      { label: 'Hire security (' + E.fmt(security) + ')', run: function () { if (S().money < security) return bad('I couldn\'t afford security, so I changed my routine and called friends.'); E.addMoney(-security); image(1); return good('I hired security. I won\'t go places alone for a while.'); } },
      { label: 'Get a restraining order (' + E.fmt(order) + ')', run: function () { if (S().money < order) return bad('I couldn\'t afford legal help yet. I saved the messages.'); E.addMoney(-order); E.karma(1); return good('The court issued a restraining order. I feel safer.'); } },
      { label: 'Ignore it', run: function () { E.stat('happy', -8); if (U.chance(0.2)) E.stat('health', -10); return bad('I hoped they\'d stop, but I stayed on edge.'); } }
    ] };
  });
  def('spot_gifting', function () {
    if (!on() || !hasGiftCareer()) return null;
    return { icon: '🎁', title: 'A box of free stuff', text: 'Brands sent a mountain of gear. Keep it, donate it, or pass?', choices: [
      { label: 'Take everything', run: function () { E.stat('happy', 5); image(-2); return good('I kept the swag. My dressing room\'s a warehouse now.'); } },
      { label: 'Donate the swag', run: function () { E.karma(3); image(4); return good('I sent it all to a local shelter.'); } },
      { label: 'Skip it', run: function () { return 'I asked the brands not to send more. That\'s plenty.'; } }
    ] };
  });
  def('spot_list', function (d) {
    if (!on() || S().fame < 70) return null;
    var lists = qualifiedLists(), list = d && lists.indexOf(d.list) >= 0 ? d.list : U.pick(lists);
    if (!list) return null;
    return { icon: '📰', title: 'A list with my name on it', text: 'I made ' + list + '. It\'s all over the news.', choices: [
      { label: 'Celebrate', run: function () { E.stat('happy', 6); E.fame(1); if (list === 'TIME 100') E.achieve('time100'); addClip('I made ' + list + '.'); return good('I celebrated and thanked everyone who got me here.'); } }
    ] };
  });
  def('spot_backlash', function () {
    if (!on() || image() >= 25) return null;
    return { icon: '📉', title: 'A backlash is growing', text: 'People are furious with me online. I\'ve got to pick my next move.', choices: [
      { label: 'Post an apology video', run: function () { if (U.chance(0.4)) { image(-3); return bad('The apology felt rehearsed. The “insincere” meme made it worse.'); } image(8); return good('I owned it and apologized. Some people heard me.'); } },
      { label: 'Lay low', run: function () { E.fame(-3); image(4); return 'I stopped posting. Maybe it\'ll cool off.'; } },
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
    var partner = E.partner(), rival = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
    var work = latestWork(), house = richestHouse(), home = house && house.name ? house.name : 'my place';
    var qs = {
      work: ['You just made ' + work + '. What did it teach you?', 'Everyone\'s talking about ' + work + '. What did they miss?', 'Which bit of ' + work + ' feels most like you?'],
      love: partner && partner.celeb
        ? ['Fans love the couple name ' + (partner.celeb.couple || partner.first) + '. What\'s life with ' + partner.first + ' really like?', 'How do you and ' + partner.first + ' keep it real when everyone\'s watching?', 'Was there a moment you knew ' + partner.first + ' was more than a headline?']
        : partner
          ? ['Are you seeing anyone? How did you and ' + partner.first + ' meet?', 'How do you keep things with ' + partner.first + ' yours?', 'What does ' + partner.first + ' bring out in you?']
          : ['Are you seeing anyone? How\'s dating with cameras around?', 'Does getting recognized make it harder to meet someone?', 'What do you look for when the cameras are off?'],
      rival: ['Your rival ' + (rival && rival.rival ? rival.rival.name : 'has been everywhere') + ' had a big year. What\'s your read?', 'You and ' + (rival && rival.rival ? rival.rival.name : 'your competition') + ' keep getting compared. Fair?', 'What do you admire about ' + (rival && rival.rival ? rival.rival.name : 'the people you compete with') + '?'],
      headlines: ['The headlines have been rough. What do you wish people knew?', 'Everyone\'s talking about this. Is there context missing?', 'When a story outruns the facts, how do you handle it?'],
      childhood: ['What were you like before everyone knew your name?', 'What would younger you say about all this?', 'Who first told you you could do it?'],
      future: ['What\'s next for you?', 'What would make the next chapter feel worth it?', 'Where do you hope to be five years from now?'],
      rapid: ['Rapid-fire: what\'s one thing you never travel without?', 'Quick one: early bird or night owl?', 'No thinking: what song gets you moving?'],
      politics: ['Do you feel pressure to speak up about politics?', 'The audience wants your take on the election. What\'s your read?', 'When should a public figure use their platform?']
    };
    if (house) qs.money = ['That ' + home + ' is quite a place. Has success changed how you see home?', 'You own ' + home + '. What still feels normal about it?', 'What\'s the best part of having a place like ' + home + '?'];
    if (!house && topic === 'money') topic = 'future';
    return { text: U.pick(qs[topic] || qs.rapid), hostile: (topic === 'headlines' || topic === 'politics') && (type === 'sitdown' || type === 'podcast'), topic: topic, show: show };
  }
  function answerText(topic, style) {
    return U.pick((ANSWERS[topic] || ANSWERS.rapid)[style] || ANSWERS.rapid[style]);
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
  function reaction(type, score, show) {
    var band = score >= 70 ? 'high' : score >= 40 ? 'mid' : 'low';
    return { text: U.pick(REACTIONS[type][band]).replace(/\$show/g, show), points: band === 'high' ? 2 : band === 'mid' ? 1 : -1 };
  }
  function mishap(type, show, next, onPick) {
    var kind = U.pick(['swear', 'wardrobe', 'name', 'fan']), y = S().year, title = 'Live on ' + show;
    var options;
    function choose(text, before) {
      ui().choose(title, text, options.map(function (option) {
        return { label: option.label, fn: function () {
          if (typeof onPick === 'function') onPick();
          if (before) before();
          option.fn();
        } };
      }));
    }
    if (kind === 'swear') {
      if (y < 2000) {
        var fine = E.$(U.rand(10, 50) * 1000);
        options = [
          { label: 'Apologize on air', fn: function () { image(2); E.karma(1); next('I apologized before the FCC fine hit tomorrow’s papers.'); } },
          { label: 'Laugh it off', fn: function () { image(-2); E.fame(1); next('I laughed. The FCC still sent the bill.'); } },
          { label: 'Blame the delay', fn: function () { image(-3); next('I blamed the broadcast delay. Nobody bought it.'); } }
        ];
        choose('I swore on live TV. The FCC hit me with a ' + E.fmt(fine) + ' fine.', function () { E.addMoney(-fine); });
      } else {
        options = [
          { label: 'Own it', fn: function () { image(1); next('The bleeped word became a meme. I owned the slip.'); } },
          { label: 'Lean into the meme', fn: function () { E.fame(1); image(-1); next('I leaned into the meme. The clip took off.'); } }
        ];
        choose('A word slipped out. They bleeped it, and the clip’s already a meme.', function () { E.fame(1); addClip('A bleeped moment on ' + show + ' became a meme.'); });
      }
    } else if (kind === 'wardrobe') {
      options = [
        { label: 'Make a joke and keep going', fn: function () { image(2); E.fame(1); next('I cracked a joke and kept going.'); } },
        { label: 'Take a quick break', fn: function () { image(1); next('The crew reset me, and we carried on.'); } },
        { label: 'Pretend nothing happened', fn: function () { image(-1); next('I tried to ignore it, but the audience noticed.'); } }
      ];
      choose('My outfit didn’t survive the studio lights.');
    } else if (kind === 'name') {
      options = [
        { label: 'Correct them kindly', fn: function () { image(1); next('I corrected the host. They nailed it the second time.'); } },
        { label: 'Turn it into a joke', fn: function () { E.fame(1); next('I joked about my new name. The audience laughed.'); } },
        { label: 'Let it slide', fn: function () { next('I let the mispronunciation go. No big deal.'); } }
      ];
      choose('The host botched my name on the intro.');
    } else {
      options = [
        { label: 'Greet the fan', fn: function () { E.stat('happy', 2); image(1); next('I said hello. Security got them somewhere safe.'); } },
        { label: 'Let security take over', fn: function () { image(1); next('Security stepped in before anyone got hurt.'); } },
        { label: 'Step offstage', fn: function () { image(-1); E.stat('happy', -1); next('I left the stage. The crew handled it.'); } }
      ];
      choose('A fan rushed the stage. Security’s on the way.');
    }
  }
  function interview(type, show, cb, booked) {
    if (!on()) return done(bad('I’m not in the spotlight right now.'));
    if (!QUESTIONS[type] || shows(type).indexOf(show) < 0 || eligibleTypes().indexOf(type) < 0) return done(bad('That show isn’t on in my era.'));
    var action = booked ? 'spot_booked' : 'spot_interview';
    if (used(action)) return done(bad(booked ? 'I’ve already done my booked show this year.' : 'I’ve already done a show this year.'));
    var x = state(), topics = topicList(type).slice(0, QUESTIONS[type]), records = [], points = 0, highest = 0, i = 0, committed = false;
    function commit() {
      if (committed) return;
      committed = true;
      use(action);
      if (booked && x.booked && x.booked.y === S().year && x.booked.show === show) x.booked = null;
    }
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
      if (points >= 8) E.achieve('talkshow');
      var best = records.filter(function (r) { return r.score >= 70; }).sort(function (a, b) { return b.score - a.score; })[0];
      var summary = points >= 6 ? 'I killed it on ' + show + '.' : points >= 2 ? 'Solid appearance on ' + show + '.' : 'My appearance on ' + show + ' didn\'t go well.';
      if (walkedOff) summary += ' I walked off before the end.';
      if (best) summary += ' Best answer: “' + best.answer + '”';
      if (lastReaction) summary += ' ' + lastReaction;
      E.log('📺 ' + summary, points >= 3 ? 'good' : '');
      addClip(summary);
      var result = summary + ' Fame +' + fameGain + ', image ' + (imageGain >= 0 ? '+' : '') + imageGain + '.';
      done(good(result));
      if (typeof cb === 'function') cb({ points: points, fame: S().fame, image: x.image, records: records, walkedOff: !!walkedOff, result: result });
    }
    function ask(prefix) {
      if (i >= topics.length) return finish(false, prefix);
      var topic = topics[i++], question = questionFor(topic, type, show), styles = U.shuffle(STYLES.slice()).slice(0, 4);
      var text = (prefix ? prefix + '\n' : '') + question.text;
      var options = styles.map(function (style) {
        var answer = answerText(topic, style.id);
        return { label: style.name + ' — ' + answer, fn: function () {
          commit();
          var score = scoreAnswer(type, style.id), r = reaction(type, score, show);
          points += r.points; highest = Math.max(highest, score);
          records.push({ topic: topic, style: style.id, answer: answer, score: score, reaction: r.text });
          if (style.id === 'spicy' && score < 25) {
            image(-8);
            addClip('My comment on ' + show + ' started a firestorm.');
            r.text += ' The comment started a firestorm.';
          }
          ask(r.text);
        } };
      });
      if (TL.nano && TL.nano.on()) {
        options.push({
          label: '✨ Give your own answer (Gemini Nano)',
          fn: function () {
            ui().prompt('🎤 Live on ' + show, question.text, '', function (customAnswer) {
              var ans = String(customAnswer || '').trim();
              if (!ans) { ask(prefix); return; }
              commit();
              var s0 = S(), y0 = s0.year;
              var score = U.clamp(Math.round(scoreAnswer(type, 'honest') + 8), 0, 100);
              var r = reaction(type, score, show);
              points += r.points; highest = Math.max(highest, score);
              var prompt = (TL.nano.context ? TL.nano.context() + '\n' : '') +
                'The player is a guest on ' + show + ' (' + typeName(type) + ').\n' +
                'Host asked: "' + question.text + '"\n' +
                'Guest answered: "' + ans + '"\n' +
                'Write a lively 1-2 sentence reaction from the host and studio audience.';
              ui().toast('Live on air…');
              TL.nano.ask(prompt, 110, function (aiReaction) {
                if (S() !== s0 || s0.year !== y0 || s0.dead) return;
                var reactText = aiReaction || r.text;
                records.push({ topic: topic, style: 'custom', answer: ans, score: score, reaction: reactText });
                ask(reactText);
              }, 40);
            }, 180);
          }
        });
      }
      if (question.hostile) options.push({ label: '🚪 Walk off the set', fn: function () {
        commit();
        image(-5); E.fame(3);
        var text = 'I walked off the set at ' + show + ' rather than answer a hostile question.';
        addClip(text); records.push({ topic: topic, style: 'walkoff', answer: text, score: 0, reaction: 'The interview ended early.' });
        finish(true, 'The interview ended early.');
      } });
      ui().choose('📺 ' + show, text, options);
    }
    function start() {
      if (U.chance(0.12)) mishap(type, show, ask, commit);
      else ask('');
    }
    start();
  }
  function gameShow(show, cb, booked) {
    if (!on() || shows('gameshow').indexOf(show) < 0 || eligibleTypes().indexOf('gameshow') < 0) return done(bad('That game show isn’t on in my era.'));
    var action = booked ? 'spot_booked' : 'spot_interview';
    if (used(action)) return done(bad(booked ? 'I’ve already done my booked show this year.' : 'I’ve already done a show this year.'));
    var round = 0, wins = 0, played = [], committed = false;
    function commit() {
      if (committed) return;
      committed = true;
      use(action);
      if (booked && state().booked && state().booked.y === S().year && state().booked.show === show) state().booked = null;
    }
    function finish() {
      var boost = U.clamp(2 + wins + U.rand(0, 1), 2, 6);
      image(boost); E.karma(2);
      var text = played.join(' ') + ' I finished ' + show + ' with ' + wins + '/3 rounds won. I donated the prize money to charity; image +' + boost + ', karma +2.';
      E.log('🎲 ' + text, 'good'); addClip(text);
      done(good(text));
      if (typeof cb === 'function') cb({ wins: wins, image: state().image, result: text });
    }
    function next(previous) {
      if (round >= 3) return finish();
      round++;
      var prompt = previous ? previous + '\nRound ' + round + ': Pick your move.' : 'Round 1: Pick your move.';
      ui().choose('🎲 ' + show + ' · Round ' + round, prompt, [
        { label: 'Play it smart', fn: function () { score('smart'); } },
        { label: 'Play for laughs', fn: function () { score('laughs'); } },
        { label: 'Go big', fn: function () { score('big'); } }
      ]);
    }
    function score(style) {
      commit();
      var m = S().me, charm = TL.talents && TL.talents.has('charm') ? 10 : 0;
      var stat = style === 'smart' ? m.smarts : style === 'laughs' ? (m.looks + m.smarts) / 2 + charm : (m.smarts + m.looks) / 2;
      var result = stat + U.rand(-35, 35) + (style === 'big' ? 8 : 0), won = result >= 60;
      if (won) wins++;
      var roundResult = 'Round ' + round + ': ' + (won ? 'I nailed it. 🎉' : 'Total miss.');
      played.push(roundResult);
      next(roundResult);
    }
    if (U.chance(0.12)) mishap('gameshow', show, next, commit);
    else next();
  }
  function runShow(type, show, cb, booked) { return type === 'gameshow' ? gameShow(show, cb, booked) : interview(type, show, cb, booked); }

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
    if (!options.length) return done(bad('There aren’t any shows in my era.'));
    ui().choose('🎤 Do an interview', 'Pick a format and a show.', options);
  }
  function gameShowPicker() {
    if (eligibleTypes().indexOf('gameshow') < 0) return done(bad('There aren’t any game shows in my era.'));
    var options = shows('gameshow').map(function (show) {
      return { label: show, fn: function () { gameShow(show); } };
    });
    if (!options.length) return done(bad('There aren’t any game shows in my era.'));
    ui().choose('🎲 Play a game show', 'Pick a show and play three rounds.', options);
  }
  function layLow() {
    var x = state();
    if (used('spot_low')) return done(bad('I’ve already decided to lay low this year.'));
    use('spot_low'); x.lowYear = S().year;
    S().pending = (S().pending || []).filter(function (p) { return p.id !== 'spot_booking'; });
    if (x.booked && x.booked.y === S().year) x.booked = null;
    E.fame(-2); image(5); E.stat('happy', 3);
    return done(good('I stayed out of the headlines this year and finally took a breath.'));
  }
  function menu() {
    if (!on()) return done(bad('I’m not in the spotlight right now.'));
    ui().menu('Celebrity life', function () {
      var s = S(), x = state(), book = x.booked && x.booked.y === s.year ? U.esc(x.booked.show || 'Unknown show') : 'No booking';
      var items = [{ info: true, html: '<p><strong>Fame ' + U.esc(String(s.fame)) + '</strong> · Public image ' + U.esc(String(x.image)) + ' (' + imageLabel() + ')<br>' + book + '</p>' }];
      if (x.booked && x.booked.y === s.year) items.push({ icon: '📺', label: 'Go on ' + x.booked.show + ' (booked)', onClick: function () { runShow(x.booked.type, x.booked.show, null, true); } });
      items.push({ icon: '🎤', label: 'Do an interview', sub: used('spot_interview') ? 'Done this year' : 'Late-night, morning, sit-down, podcast or radio', disabled: !!used('spot_interview'), onClick: interviewPicker });
      if (eligibleTypes().indexOf('gameshow') >= 0) items.push({ icon: '🎲', label: 'Play a game show', sub: used('spot_interview') ? 'Done this year' : 'Three rounds for charity', disabled: !!used('spot_interview'), onClick: gameShowPicker });
      items.push({ icon: '🤳', label: 'Meet fans', sub: used('spot_meet') ? 'Done this year' : 'A quick hello can mean a lot', disabled: !!used('spot_meet'), onClick: function () {
        if (used('spot_meet')) return done(bad('I’ve already met fans this year.'));
        use('spot_meet'); image(3); E.stat('happy', 3);
        var star = TL.stardom && TL.stardom.st ? TL.stardom.st() : null;
        if (star) star.loyal = U.clamp((star.loyal || 0) + 3, 0, 100);
        done(good('I took time for photos and a few real conversations. The fans made my day.'));
      } });
      if (image() < 50) items.push({ icon: '📝', label: 'Post a statement', sub: used('spot_statement') ? 'Done this year' : 'Try to repair my public image', disabled: !!used('spot_statement'), onClick: function () {
        if (used('spot_statement')) return done(bad('I’ve already posted a statement this year.'));
        use('spot_statement');
        if (U.chance(0.25)) { image(-2); return done(bad('Nobody bought my statement. The comments weren’t kind.')); }
        var gain = U.rand(2, 8); image(gain); done(good('I posted a sincere statement. I’m up ' + gain + ' image points.'));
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
