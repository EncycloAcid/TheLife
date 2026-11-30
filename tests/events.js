/* Event sweep: builds every event and runs every choice in many random lives
 * (modern, Rome, medieval England, the Viking Age, royal or not), both as-is
 * and right after quitting the current job, to catch events that outlive
 * the career or person they were about. Run: node tests/events.js [lives] */
var fs=require('fs'),vm=require('vm'),path=require('path');var ctx={console,Math,Date,JSON};ctx.globalThis=ctx;vm.createContext(ctx);
['util','data','realdata','logofiles','logos','engine','nano','events','actions','features','talents', 'celebs','extras','world','hoops','nba','nbarosters','league','hoopsocial','phone','mind','social','military','sports','creator','acting', 'specials', 'wrestling', 'racing', 'gamedev','music','stardom','prosports','politics','work','business','health','market','history','ancient','medieval','viking','eras','mapdata','maps','recap'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'../game/js/'+f+'.js'),'utf8'),ctx,{filename:f+'.js'}));
var TL=ctx.TL,E=TL.engine,dialogs=[];TL.ui={menu(){},back(){},closeAll(){},refresh(){},toast(){},alert(t,x,c,cb){},choose(){},confirm(){},prompt(){},runPending(){},timeMachine(){}};
var ids=Object.keys(TL.events.defs),randomIds=ids.filter(id=>!TL.events.defs[id].scripted),scriptedIds=ids.filter(id=>TL.events.defs[id].scripted),fails={},built={},runs=0;
var countries=['United States','United Kingdom','Japan','Roman Empire','Kingdom of England','Viking Norway'];
// Events the game always queues with their subject (a person, a crime): skipped without one.
var NEEDS_DATA=['funeral','spouse_leaves','pregnancy','crime_caught'];
var LIVES=+process.argv[2]||120;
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
for(var life=0;life<LIVES;life++){
  var c=countries[life%countries.length];E.newLife({country:c,royal:Math.random()<0.3,year:c==='Roman Empire'?60:c==='Kingdom of England'?1300:c==='Viking Norway'?950:undefined});
  var target=10+Math.floor(Math.random()*60),s=TL.S;
  // play forward with random menu taps via the normal engine so careers/relationships exist
  while(s.me.age<target&&!s.dead){s.pending=[];E.ageUp();s=TL.S;}
  if(s.dead)continue;
  var snap=JSON.stringify(s);
  ids.forEach(function(id){
    if(NEEDS_DATA.indexOf(id)>=0)return;
    for(var mode=0;mode<2;mode++){
      var ch=-1;
      do{ ch++;
        TL.S=JSON.parse(snap);
        if(mode===1&&TL.S.job){try{E.quitJob(true);}catch(e){}}
        setupStardom(id,mode);
        var data=id==='st_buyout'?{name:'Test Brand',year:2020}:{};
        var ev;try{ev=TL.events.build({id:id,data:data});}catch(e){fails[id+' build']=e.message;break;}
        if(!ev)break;built[id]=1;
        if(ch>=ev.choices.length)break;
        TL.S.pending=[{id:id,data:{}}];
        try{TL.events.resolve(ch);runs++;}catch(e){fails[id+' choice '+ch+(mode?' (after quitting)':'')]=e.message+' @ '+(e.stack.split('\n')[1]||'').trim();}
      }while(ch<6);
    }
  });
}
var randomBuilt=randomIds.filter(id=>built[id]).length,scriptedBuilt=scriptedIds.filter(id=>built[id]).length,stardomIds=scriptedIds.filter(id=>/^st_/.test(id)),stardomBuilt=stardomIds.filter(id=>built[id]).length;
if(stardomBuilt!==stardomIds.length)fails.stardom_fixture=stardomBuilt+'/'+stardomIds.length+' Stardom events built';
console.log('events',ids.length+' (random '+randomIds.length+', scripted '+scriptedIds.length+') · built: random '+randomBuilt+'/'+randomIds.length+', scripted '+scriptedBuilt+'/'+scriptedIds.length+', Stardom '+stardomBuilt+'/'+stardomIds.length,'· choices run:',runs);
var n=Object.keys(fails).length;console.log(n?'FAILURES '+n:'OK every event and choice ran cleanly');Object.keys(fails).slice(0,40).forEach(k=>console.log(' ',k,'→',fails[k]));process.exit(n?1:0);
