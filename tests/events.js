/* Event sweep: builds every event and runs every choice in many random lives
 * (modern, Rome, medieval England, the Viking Age, royal or not), both as-is
 * and right after quitting the current job, to catch events that outlive
 * the career or person they were about. Run: node tests/events.js [lives] */
var fs=require('fs'),vm=require('vm'),path=require('path');var ctx={console,Math,Date,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
['util','data','realdata','logofiles','logos','engine','nano','events','actions','features','talents','celebdata','celebs','extras','world','hoops','nba','nbarosters','league','hoopsocial','phone','mind','social','military','sports','creator','acting', 'specials', 'wrestling', 'racing', 'gamedev','music','stardom','spotlight','prosports','politics','work','business','health','market','history','ancient','medieval','viking','eras','mapdata','maps','recap'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'../game/js/'+f+'.js'),'utf8'),ctx,{filename:f+'.js'}));
var TL=ctx.TL,E=TL.engine,dialogs=[];TL.ui={menu(){},back(){},closeAll(){},refresh(){},toast(){},alert(t,x,c,cb){},choose(){},confirm(){},prompt(){},runPending(){},timeMachine(){}};
var ids=Object.keys(TL.events.defs),randomIds=ids.filter(id=>!TL.events.defs[id].scripted),scriptedIds=ids.filter(id=>TL.events.defs[id].scripted),fails={},built={},runs=0;
var countries=['United States','United Kingdom','Japan','Roman Empire','Kingdom of England','Viking Norway'];
// Events the game always queues with their subject (a person, a crime): skipped without one.
var NEEDS_DATA=['funeral','spouse_leaves','pregnancy','crime_caught'];
var LIVES=+process.argv[2]||120;
var celebFixtureBuilt={};
var spotlightFixtureBuilt={};
var actingFixtureBuilt={};
function setupStardom(id,mode){
  if(!/^st_/.test(id))return;
  var s=TL.S;
  s.country='United States';s.year=2024;s.dead=false;s.prison=false;s.me.age=35;
  s.music={name:'Test Star',fans:3e7,genre:'Pop',retired:null,albums:[],songs:[],streams:0,released:1,skill:90,vault:[],earn:0,label:null,lastActive:2023};
  s.acting={rep:90,retired:null,credits:[],series:null,slate:[],skill:80,craft:{com:80},earn:0,awards:[],wins:0,noms:0,best:90,agent:null};
  s.star={burn:id==='st_breakdown'?95:20,loyal:50,fandom:'Test Fans',team:{},brands:[],rival:null,stages:{},hiatus:null};
  s.job={career:'actor',acting:true,fame:true,level:0,perf:60,years:0,levelYears:0,mult:1,company:'Freelance',salary:0,title:'Actor'};
  if(id==='st_buyout')s.star.brands=[{name:'Test Brand',year:2020,q:80,rev:1000000,total:5000000,sold:null}];
  if(id==='st_rival')s.star.rival={name:'Jordan Vale',fame:75,kind:'both'};
  if(id==='st_stalker'&&mode===1)s.star.team.bodyguard=true;
  if(id==='st_reboot')s.acting.credits=[{kind:'series',title:'Old Show',year:2010,part:'Series regular',seasons:4}];
}
function setupCelebs(id,mode){
  if(['celeb_collab','celeb_scandal','celeb_ex'].indexOf(id)<0)return null;
  var s=TL.S, kind=id==='celeb_collab'?['pop','movie','tech','pop'][mode]:'pop';
  s.country='United States';s.year=2024;s.dead=false;s.prison=false;s.me.age=35;s.fame=60;s.money=E.$(100000000);s.people=[];
  if(kind==='pop'){
    s.music={name:'Test Band',fans:10000,genre:'Pop',retired:null,albums:[],songs:[],streams:0,released:1,skill:50,vault:[],earn:0,label:null,lastActive:s.year};
    s.acting=null;s.job={career:'musician',music:true,fame:true,level:0,perf:60,years:1,levelYears:1,mult:1,company:'Independent',salary:0,title:'Musician'};
  }else if(kind==='movie'){
    s.music=null;s.acting=null;s.job={career:'actor',acting:true,fame:true,level:0,perf:60,years:1,levelYears:1,mult:1,company:'Freelance',salary:0,title:'Actor'};
    TL.acting.st();
  }else{s.music=null;s.acting=null;s.job=null;s.creator=null;}
  var info={pop:['🎤','Pop Star'],movie:['🎬','Movie Star'],tech:['💻','Tech Billionaire']}[kind], role=id==='celeb_ex'?'ex':'partner';
  if((id==='celeb_collab'&&mode===3)||(id==='celeb_scandal'&&mode===1))role='fiance';
  var p=E.addPerson({role:role,age:32,job:info[1],money:E.$(50000000),rel:70});
  p.celeb={kind:kind,icon:info[0],fame:75,couple:'Test Pair'};
  if(id==='celeb_ex')p.celeb.exSince=s.year-1;
  return p;
}
function setupSpotlight(id,mode){
  if(!/^spot_/.test(id))return null;
  var s=TL.S, canceled=id==='spot_backlash'&&mode===1;
  s.country='United States';s.year=2024;s.dead=false;s.prison=false;s.me.age=35;s.me.looks=90;s.fame=85;s.money=E.$(100000000);s.people=[];
  s.spot={image:canceled?10:50,clips:[],booked:null,heat:canceled?2:0};
  s.music={name:'Test Band',fans:100000,genre:'Pop',retired:null,albums:[],songs:[],streams:0,released:1,skill:70,buzz:20,vault:[],earn:0,label:null,lastActive:s.year};
  s.acting=null;
  s.job={career:'musician',music:true,fame:true,level:0,perf:60,years:1,levelYears:1,mult:1,company:'Independent',salary:0,title:'Musician'};
  s.star={burn:0,loyal:50,fandom:'Test Fans',team:{bodyguard:id==='spot_stalker'&&mode===1},brands:[],rival:null,stages:{},hiatus:null};
  var data={};
  if(id==='spot_booking')data={type:'late',show:'The Tonight Show Starring Jimmy Fallon'};
  if(id==='spot_list')data={list:'TIME 100'};
  return {data:data};
}
function setupActing(id,mode){
  var eventIds=['ac_iconic','ac_comiccon','ac_cameo','ac_campaign','ac_testscreen','ac_strike'];
  if(eventIds.indexOf(id)<0)return null;
  var s=TL.S,y=id==='ac_strike'?2023:2024;
  s.country='United States';s.year=y;s.dead=false;s.prison=false;s.me.age=35;s.me.gender='M';s.me.looks=80;s.fame=85;s.money=E.$(100000000);s.people=[];
  s.acting={rep:90,retired:null,credits:[],series:null,slate:[],skill:80,craft:{dra:80,act:80,com:80},earn:0,awards:[],wins:0,noms:0,best:90,agent:null,iconic:{}};
  s.job={career:'actor',acting:true,fame:true,level:0,perf:60,years:1,levelYears:1,mult:1,company:'Freelance',salary:0,title:'Actor'};
  var data={};
  if(id==='ac_iconic')data={id:'batman',y:y,rival:'Rival Actor'};
  if(id==='ac_comiccon'||id==='ac_cameo')s.acting.iconic.batman={holder:'me',since:2020,sagaId:'saga'};
  if(id==='ac_comiccon')data={id:'batman',year:y};
  if(id==='ac_cameo')data={id:'batman',year:y,fee:400000};
  if(id==='ac_campaign'){
    data={title:'Test Picture',year:y};
    s.acting.credits=[{year:y,title:data.title,kind:'studio',part:'Lead',review:90,studio:'Test Studio'}];
    s.acting.pendingNomination={year:y,title:data.title,review:90};
  }
  if(id==='ac_testscreen'){
    data={title:'Test Blockbuster',year:y};
    s.acting.slate=[{kind:'blockbuster',title:data.title,screeningYear:y,prep:0}];
  }
  if(id==='ac_strike')data={year:y};
  return {data:data};
}
for(var life=0;life<LIVES;life++){
  var c=countries[life%countries.length];E.newLife({country:c,royal:Math.random()<0.3,year:c==='Roman Empire'?60:c==='Kingdom of England'?1300:c==='Viking Norway'?950:undefined});
  var target=10+Math.floor(Math.random()*60),s=TL.S;
  // play forward with random menu taps via the normal engine so careers/relationships exist
  while(s.me.age<target&&!s.dead){s.pending=[];E.ageUp();s=TL.S;}
  if(s.dead)continue;
  var snap=JSON.stringify(s);
  ids.forEach(function(id){
    if(NEEDS_DATA.indexOf(id)>=0)return;
    for(var mode=0;mode<(id==='celeb_collab'?4:2);mode++){
      var ch=-1;
      do{ ch++;
        TL.S=JSON.parse(snap);
        if(mode===1&&TL.S.job){try{E.quitJob(true);}catch(e){}}
        setupStardom(id,mode);
        var celeb=setupCelebs(id,mode);
        var spot=setupSpotlight(id,mode);
        var acting=setupActing(id,mode);
        var data=id==='st_buyout'?{name:'Test Brand',year:2020}:celeb?{pid:celeb.id}:spot?spot.data:acting?acting.data:{};
        var ev;try{ev=TL.events.build({id:id,data:data});}catch(e){fails[id+' build']=e.message;break;}
        if(!ev){if(/^spot_/.test(id))continue;break;}built[id]=1;
        if(celeb)celebFixtureBuilt[id+':'+mode]=1;
        if(spot)spotlightFixtureBuilt[id+':'+mode]=1;
        if(acting)actingFixtureBuilt[id+':'+mode]=1;
        if(ch>=ev.choices.length)break;
        TL.S.pending=[{id:id,data:data||{}}];
        try{TL.events.resolve(ch);runs++;}catch(e){fails[id+' choice '+ch+(mode?' (after quitting)':'')]=e.message+' @ '+(e.stack.split('\n')[1]||'').trim();}
      }while(ch<6);
    }
  });
}
var randomBuilt=randomIds.filter(id=>built[id]).length,scriptedBuilt=scriptedIds.filter(id=>built[id]).length,stardomIds=scriptedIds.filter(id=>/^st_/.test(id)),stardomBuilt=stardomIds.filter(id=>built[id]).length;
if(stardomBuilt!==stardomIds.length)fails.stardom_fixture=stardomBuilt+'/'+stardomIds.length+' Stardom events built';
var celebIds=['celeb_collab','celeb_scandal','celeb_ex'],celebBuilt=celebIds.filter(id=>built[id]).length;
if(celebBuilt!==celebIds.length)fails.celeb_fixture=celebBuilt+'/'+celebIds.length+' celebrity events built';
['celeb_collab:0','celeb_collab:1','celeb_collab:2','celeb_collab:3','celeb_scandal:0','celeb_scandal:1','celeb_ex:0'].forEach(function(k){if(!celebFixtureBuilt[k])fails['celeb_fixture_'+k]='event fixture not built';});
var spotIds=scriptedIds.filter(function(id){return /^spot_/.test(id);}),spotBuilt=spotIds.filter(function(id){return built[id];}).length;
if(spotBuilt!==spotIds.length)fails.spotlight_fixture=spotBuilt+'/'+spotIds.length+' spotlight events built';
['spot_booking:0','spot_fan:0','spot_paps:0','spot_stalker:0','spot_stalker:1','spot_gifting:0','spot_list:0','spot_backlash:1'].forEach(function(k){if(!spotlightFixtureBuilt[k])fails['spotlight_fixture_'+k]='event fixture not built';});
var actingIds=['ac_iconic','ac_comiccon','ac_cameo','ac_campaign','ac_testscreen','ac_strike'],actingBuilt=actingIds.filter(function(id){return built[id];}).length;
if(actingBuilt!==actingIds.length)fails.acting_fixture=actingBuilt+'/'+actingIds.length+' Acting events built';
actingIds.forEach(function(id){[0,1].forEach(function(mode){if(!actingFixtureBuilt[id+':'+mode])fails['acting_fixture_'+id+':'+mode]='event fixture not built';});});
console.log('events',ids.length+' (random '+randomIds.length+', scripted '+scriptedIds.length+') · built: random '+randomBuilt+'/'+randomIds.length+', scripted '+scriptedBuilt+'/'+scriptedIds.length+', Stardom '+stardomBuilt+'/'+stardomIds.length+', Celeb '+celebBuilt+'/'+celebIds.length+', Spotlight '+spotBuilt+'/'+spotIds.length+', Acting '+actingBuilt+'/'+actingIds.length,'· choices run:',runs);
var n=Object.keys(fails).length;console.log(n?'FAILURES '+n:'OK every event and choice ran cleanly');Object.keys(fails).slice(0,40).forEach(k=>console.log(' ',k,'→',fails[k]));process.exit(n?1:0);
