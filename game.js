/* Rainbow Run game logic. This file is plain JavaScript; Three.js loads once from a CDN. */
(async function startRainbowRun(){
  const loading=document.querySelector('#loading'), loadingMessage=document.querySelector('#loadingMessage'), errorBox=document.querySelector('#error');
  const splashDuration=5*1000,splashStart=performance.now(),confettiBurst=document.querySelector('#confettiBurst');
  let splashSkipped=false,gameFrameReady=false,splashHidden=false,splashTicker=null;
  function hideSplash(){if(splashHidden)return;splashHidden=true;clearInterval(splashTicker);loading.classList.add('loading-exit');setTimeout(()=>{loading.style.display='none';},560);}
  function tryHideSplash(){if(gameFrameReady&&(splashSkipped||performance.now()-splashStart>=splashDuration))hideSplash();}
  function updateSplashClock(){const remaining=Math.max(0,splashDuration-(performance.now()-splashStart)),seconds=Math.ceil(remaining/1000);document.querySelector('#loadingCountdown').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;if(remaining===0)loadingMessage.textContent='The rainbow is ready when you are!';tryHideSplash();}
  const confettiColors=['#ff6488','#ffc34e','#82dba2','#69cafa','#a287fa','#ff9be0','#ffffff'];
  for(let i=0;i<76;i++){const piece=document.createElement('span'),angle=(i/76)*Math.PI*2+(Math.random()-.5)*.12,distance=95+Math.random()*180;piece.className=`confetti-piece${i%5===0?' round':(i%3===0?' ribbon':'')}`;piece.style.setProperty('--piece-color',confettiColors[i%confettiColors.length]);piece.style.setProperty('--piece-x',`${Math.cos(angle)*distance}px`);piece.style.setProperty('--piece-y',`${Math.sin(angle)*distance}px`);piece.style.setProperty('--piece-spin',`${(Math.random()-.5)*850}deg`);piece.style.setProperty('--piece-delay',`${Math.random()*.15}s`);confettiBurst.appendChild(piece);}
  document.querySelector('#skipLoading').addEventListener('click',()=>{splashSkipped=true;document.querySelector('#loadingMessage').textContent='Skipping to the rainbow...';tryHideSplash();});
  splashTicker=setInterval(updateSplashClock,250);updateSplashClock();
  let THREE;
  try{
    loadingMessage.textContent='Loading the 3D engine...';
    THREE=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js');
  }catch(error){clearInterval(splashTicker);document.querySelector('#skipLoading').disabled=true;errorBox.style.display='block';errorBox.textContent='The 3D engine could not load. Check your internet connection and reopen this page.';throw error;}
  loadingMessage.textContent='Building your first course...';

  const LEVELS=[
    ['Cloudtop Dash','Hop across the soft skies','☁️','#bfeaff',['#ff849e','#ffad9c','#ffc76e','#84ddc1','#72c7f7','#aa94ff'],'cloud','Cloud Puff'],
    ['Candy Cascade','Sweet jumps, no sticky feet','🍬','#f8d7f0',['#fb82b6','#ffb3cf','#f892b4','#ffc0a5','#ff8ebc','#dc94ef'],'candy','Gummy Star'],
    ['Neon Nightfall','Light up the midnight route','🌙','#30376e',['#806bff','#5f9dff','#42cde0','#7eebcb','#5bb6ff','#d080fc'],'neon','Glow Comet'],
    ['Lava Lagoon','Bounce over the bubbly glow','🌋','#ffcead',['#ff8059','#ffae48','#ffcf4f','#ff8d4a','#f76965','#ffb34e'],'lava','Lava Gem'],
    ['Crystal Caverns','Find your footing in the shine','💎','#b5e5e9',['#67d9db','#79b8f7','#9b9af5','#73e4c4','#a8e675','#9a8bf1'],'crystal','Prism Shard'],
    ['Starlight Summit','Reach for the stars','🌟','#c6caff',['#ff8bcb','#d195ff','#9ba5ff','#7fd9ff','#80e6ce','#ffe07a'],'stars','Star Crown'],
    ['Sky Garden','Thread through floating blooms','🌷','#d7f4e3',['#ff9bbd','#ffd06f','#a6df88','#76d9bd','#86c8f5','#c6a0fa'],'garden','Petal Pin'],
    ['Frostbite Falls','Cross the icy ledges','🧊','#d9f1ff',['#b5f3ff','#71d7f5','#90bafa','#b9a9ff','#dcf5ff','#7ce2d2'],'frozen','Frostflake'],
    ['Dune Dash','Leap the sun baked gaps','🏜️','#ffd8ad',['#ffd36b','#f4a65c','#e9825e','#f6c37c','#e6a14c','#ffdf88'],'desert','Golden Scarab'],
    ['Bubble Bay','Skip over the sparkling tide','🫧','#abe8f2',['#56d8e8','#5bb5f7','#79e5d0','#a0eff2','#668be8','#77d3fb'],'ocean','Pearl Bubble'],
    ['Jungle Jumble','Swing through the emerald maze','🌴','#a9e3b4',['#62d47b','#a5d85f','#39bda0','#d3de69','#65c9a1','#9ee27e'],'jungle','Jungle Jewel'],
    ['Beat Drop','Follow the rhythm, nail the jumps','🎵','#d4c8ff',['#ff6fb2','#a776f4','#58c5f1','#ffe06f','#73dfbd','#fb8b83'],'music','Music Note'],
    ['Thunder Track','Dodge the storm and keep moving','⚡','#6f7ba9',['#f5edff','#b3a5ff','#76b9ff','#7fe5e0','#c3bcff','#ffffff'],'storm','Storm Bolt'],
    ['Lunar Loop','Hop around the moon rocks','🌕','#777ba6',['#e4e6f4','#aab5d9','#c9a7ff','#8eb7e8','#f1d8a4','#b5d7e9'],'moon','Moonstone'],
    ['Gearbox Gauntlet','Master the turning machine path','⚙️','#e1d4bb',['#ffd166','#f29e4c','#d97855','#7fc7c9','#f3d87a','#b19add'],'clockwork','Clockwork Cog'],
    ['Ember Escape','Race across the fiery ridge','🔥','#d77b6c',['#ff6c47','#ff9f3c','#ffd15b','#e95458','#ffb04e','#ef6f83'],'fire','Ember Fox'],
    ['Aurora Spiral','Climb the dancing northern lights','🌌','#4b6395',['#66e6d0','#6c9cff','#a481ed','#f29be5','#a2ec91','#61c5ed'],'aurora','Aurora Ribbon'],
    ['Prism Pinnacle','Conquer the final rainbow climb','🔮','#abb5f2',['#ff789e','#ffbf63','#f1ed75','#75ddb1','#64c7f4','#8d8df6'],'prism','Prism Crown'],
    ['Coral Reef Rally','Bounce through the bright reef','🪸','#9be9ef',['#ff8b89','#ffbd75','#fb7ea8','#74dce0','#72b8f5','#ffd08b'],'ocean','Reef Pearl'],
    ['Blossom Bridge','Cross a garden in full bloom','🌺','#f5d7ee',['#ff85b4','#ffc36e','#a6df88','#bf9cff','#78d7cf','#ffabbc'],'garden','Bloom Badge'],
    ['Clockwork Clouds','Race around the sky gears','🕰️','#d9dedb',['#e8b75b','#e28b52','#a9d8c8','#8ca8dc','#f5dc8a','#c890b2'],'clockwork','Time Crystal'],
    ['Moonlit Manor','Find the way through midnight','🏰','#606385',['#8e83dc','#aeb6e8','#5bb9cc','#cf91bd','#f2d89b','#7986c9'],'haunted','Ghost Lantern'],
    ['Tidal Twist','Leap over the rolling blue','🌊','#a2e3f0',['#57d6dc','#518bed','#68e7bd','#96cdf6','#f3d16f','#9978e3'],'ocean','Tide Token'],
    ['Cloud Castle','Climb the floating turrets','🏯','#d6e8ff',['#fff0ad','#ff9fc4','#83d9cd','#8dbbff','#b39aff','#ffc27e'],'cloud','Cloud Key'],
    ['Solar Speedway','Sprint through the sun rays','☀️','#ffe0a6',['#ffcf58','#ff9d4f','#e97456','#f3df7b','#f4ac73','#ffebac'],'desert','Sunstone'],
    ['Toybox Tumble','Bounce through a giant toybox','🧸','#ffd7e6',['#ff7189','#ffd05f','#71d2e7','#8bdd8d','#ae8cf5','#f6a0d4'],'candy','Toy Rocket'],
    ['Emerald Express','Dash along the jungle canopy','🚂','#a4ddb0',['#39b77f','#a8d968','#f0d95e','#5ec8aa','#8db9f5','#60c783'],'jungle','Emerald Whistle'],
    ['Iceberg Alley','Take the narrow frozen route','🐧','#d4f2ff',['#a6efff','#6dc9ed','#9eb7ff','#d8f8ff','#75ddd4','#9a91e8'],'frozen','Glacier Bell'],
    ['Meteor Mine','Hop across the asteroid belt','☄️','#34395f',['#ff976b','#ffd36b','#ec7e91','#9d8df2','#75cfe2','#f8e9be'],'moon','Meteor Chip'],
    ['Confetti Carnival','Dance across the party platforms','🎪','#f5d2f3',['#ff6fad','#ffcc57','#70d4ee','#a58bf2','#79df9e','#ff937e'],'music','Party Popper'],
    ['Volcano Vault','Scale the glowing crater walls','🌋','#e99577',['#ff784d','#ffc14e','#f45e59','#ffde75','#ed8a56','#f9b37e'],'lava','Magma Marble'],
    ['Sapphire Storm','Thread the lightning clouds','🌩️','#6677ab',['#80d6f1','#a49df4','#e4efff','#65c6ca','#ffd878','#9eb6ff'],'storm','Storm Feather'],
    ['Prism Palace','Run the radiant royal route','👑','#d4c9f5',['#ff7598','#ffc45c','#8edb8e','#71d5e0','#8b9cf2','#e391d7'],'prism','Royal Prism'],
    ['Fairy Forest','Find the secret forest path','🧚','#c5ebd2',['#e7a4ec','#81dcaa','#ffd77a','#7fcaef','#ffa3b2','#a894f3'],'fairy','Fairy Acorn'],
    ['Nebula Nights','Cross the glowing galaxy','🪐','#41487b',['#68e5d1','#8e8dff','#e89be7','#75a9ff','#a7ed8e','#ffca78'],'aurora','Nebula Orb'],
    ['Crown of Colors','Celebrate the first rainbow summit','💠','#b3c5f8',['#ff7196','#ffb956','#f5e56e','#65d7a8','#64c7f4','#a17bf2'],'stars','Champion Crown']
  ].map(([name,desc,emoji,sky,colors,theme,reward])=>({name,desc,emoji,sky,colors,theme,reward}));
  const ORIGINAL_LEVEL_COUNT=LEVELS.length;
  const routeDescriptions=['Follow the sweeping rainbow bends','Zigzag between alternating ledges','Climb the rising switchbacks','Balance across wide and narrow steps','Time the jumps across changing gaps','Trace the winding side to side path','Line up the tight turns','Master a mix of tricky jumps'];
  const extraChapters=[
    ['fire','🌅','#ffe0b8',['#ff785e','#ffac52','#ffda71','#ff8d91','#e95e72','#ffc08a'],[
      ['Peach Pier','Peach Compass'],['Copper Crosswind','Copper Kite'],['Sunset Switchbacks','Sunset Ribbon'],['Tangerine Towers','Tangerine Charm'],['Ember Ribbon Run','Ember Lantern'],['Amber Alley','Amber Coin'],['Golden Hour Run','Golden Feather'],['Solstice Spiral','Solstice Sun']]],
    ['ocean','🌊','#afe9f2',['#50cce2','#579cf1','#74e4c6','#a9eefa','#858cf0','#ffb6d9'],[
      ['Seaglass Steps','Seaglass Shell'],['Tidepool Twist','Tidepool Pearl'],['Sailfin Switches','Sailfin Pin'],['Lagoon Ledges','Lagoon Gem'],['Coral Current','Coral Compass'],['Deepwater Drift','Deepwater Orb'],['Wavecrest Way','Wavecrest Crown'],['Oceanlight Odyssey','Oceanlight Star']]],
    ['crystal','💎','#c9d9fb',['#90a6ff','#79dce7','#c79df4','#a7edce','#e7b5ff','#9acaff'],[
      ['Quartz Quarry','Quartz Shard'],['Amethyst Alley','Amethyst Ring'],['Opal Overpass','Opal Token'],['Crystal Crosswind','Crystal Prism'],['Sapphire Switchback','Sapphire Key'],['Jade Junction','Jade Charm'],['Diamond Drift','Diamond Halo'],['Gemspire Summit','Gemspire Crown']]],
    ['jungle','🌿','#c4ebbe',['#56c878','#a6df64','#49bca1','#e0da70','#73d5b3','#ffb979'],[
      ['Fernway Dash','Fernleaf Badge'],['Vinebound Zigzag','Vine Bracelet'],['Canopy Crossing','Canopy Feather'],['Mossy Switches','Mossy Stone'],['Bamboo Bounce','Bamboo Bell'],['Rainforest Rally','Raindrop Charm'],['Orchid Overlook','Orchid Pin'],['Emerald Canopy','Canopy Crown']]],
    ['frozen','❄️','#d7f2ff',['#9beeff','#72c7f5','#a6baff','#d8f8ff','#80e2d0','#c3a9ff'],[
      ['Snowcap Sprint','Snowcap Bell'],['Icicle Intervals','Icicle Wand'],['Glacier Zigzags','Glacier Gem'],['Frostline Steps','Frostline Pin'],['Polar Peril','Polar Star'],['Icewind Alley','Icewind Ribbon'],['Aurora Iceway','Iceway Orb'],['Frozen Crownline','Frozen Crown']]],
    ['clockwork','⚙️','#d6d9e9',['#f7c862','#e79055','#84cbd8','#8f9fed','#f3dca0','#cc8cce'],[
      ['Copper Gearway','Gearway Cog'],['Neon Meter','Meter Chip'],['Circuit Switchyard','Circuit Key'],['Tick Tock Track','Clock Bell'],['Electric Escalator','Spark Coil'],['Pulse Engine','Pulse Battery'],['Gearstorm Grid','Gearstorm Core'],['Chrono Circuit','Chrono Crown']]],
    ['fairy','🧚','#d6f0d9',['#f5a4d5','#b4e492','#c4a1fa','#8ad9e6','#ffda87','#ef9cba'],[
      ['Petal Pathway','Petal Charm'],['Firefly Fields','Firefly Lantern'],['Dewdrop Drift','Dewdrop Pearl'],['Moonflower Maze','Moonflower Pin'],['Pixie Steps','Pixie Ribbon'],['Butterfly Bend','Butterfly Wing'],['Enchanted Switches','Enchanted Seed'],['Dreambloom Garden','Dreambloom Crown']]],
    ['prism','🌈','#c5caff',['#ff769c','#ffbe65','#f0e579','#72d9ab','#69c4f3','#aa91fa'],[
      ['Spectrum Steps','Spectrum Token'],['Rainbow Rift','Rift Compass'],['Prism Crossroads','Crossroads Key'],['Colorstorm Climb','Colorstorm Gem'],['Radiant Switchback','Radiant Halo'],['Starlit Spectrum','Starlit Ribbon'],['Citadel Ascent','Citadel Crest'],['Rainbow Infinity','Infinity Crown']]]
  ];
  let extraIndex=0;
  for(const [theme,emoji,sky,colors,entries] of extraChapters)for(const [name,reward] of entries){const route=extraIndex%8;LEVELS.push({name,reward,emoji,sky,colors,theme,route,desc:routeDescriptions[route]});extraIndex++;}
  const QUESTS=[
    {id:'first_jump',title:'First Flight',desc:'Jump 10 times.',metric:'jumps',goal:10,reward:20},
    {id:'first_finish',title:'Finish Line',desc:'Finish a level.',metric:'wins',goal:1,reward:30},
    {id:'treasure_trail',title:'Treasure Trail',desc:'Collect 3 level treasures.',metric:'treasures',goal:3,reward:45},
    {id:'jump_pro',title:'Jump Pro',desc:'Jump 75 times.',metric:'jumps',goal:75,reward:60},
    {id:'obby_veteran',title:'Obby Veteran',desc:'Finish 10 levels.',metric:'wins',goal:10,reward:100},
    {id:'rainbow_explorer',title:'Rainbow Explorer',desc:'Finish 50 levels.',metric:'wins',goal:50,reward:250},
    {id:'century_runner',title:'Century Runner',desc:'Finish 100 levels.',metric:'wins',goal:100,reward:500}
  ];
  const AWARDS=[
    {id:'first_hop',title:'First Hop',emoji:'🐣',desc:'Jump for the first time.',test:s=>s.stats.jumps>=1},
    {id:'first_finish',title:'Finish Line',emoji:'🏁',desc:'Complete your first level.',test:s=>s.stats.wins>=1},
    {id:'bag_builder',title:'Bag Builder',emoji:'🎒',desc:'Collect 3 treasures in one run.',test:s=>s.earned.length>=3},
    {id:'quest_scout',title:'Quest Scout',emoji:'🧭',desc:'Complete 3 quests.',test:s=>s.questsClaimed.length>=3},
    {id:'high_jumper',title:'High Jumper',emoji:'🦘',desc:'Jump 100 times.',test:s=>s.stats.jumps>=100},
    {id:'rainbow_master',title:'Rainbow Master',emoji:'🌈',desc:'Collect every level treasure.',test:s=>s.earned.length>=LEVELS.length},
    {id:'reborn',title:'Born Again',emoji:'✨',desc:'Complete a rebirth.',test:s=>s.rebirths>=1},
    {id:'halfway',title:'Halfway Hero',emoji:'🏅',desc:'Collect 50 level treasures.',test:s=>s.earned.length>=50},
    {id:'century',title:'Century Champion',emoji:'👑',desc:'Collect all 100 level treasures.',test:s=>s.earned.length>=100},
    {id:'plaza_champion',title:'Plaza Champion',emoji:'🏆',desc:'Collect every reward in the Rainbow Reward Plaza.',test:s=>s.bonusClaims?.length===4}
  ];
  const STORE='rainbow-run-save-v1';
  const MAX_UPGRADE=5;
  const PLAZA_REWARDS=[
    {id:'coins',title:'Coin Vault',x:-6,z:0,color:'#ffc957',coins:1200},
    {id:'speed',title:'Speed Vault',x:6,z:0,color:'#69c9ff',coins:1600,upgrade:'speed'},
    {id:'jump',title:'Jump Vault',x:0,z:-7,color:'#b590ff',coins:1600,upgrade:'jump'},
    {id:'crown',title:'Grand Crown Vault',x:0,z:-14,color:'#ff82aa',coins:5000}
  ];
  let save={unlocked:1,earned:[],secretAccess:false,bonusUnlocked:false,bonusClaims:[],equipped:-1,character:'boy',rebirths:0,stars:0,coins:0,upgrades:{speed:0,jump:0},stats:{jumps:0,wins:0,treasures:0},awards:[],questsClaimed:[],musicVolume:28};
  try{
    const old=JSON.parse(localStorage.getItem(STORE)||'null');
    if(old&&typeof old==='object'){
      save.unlocked=Math.max(1,Math.min(LEVELS.length,Number(old.unlocked)||1));
      save.earned=Array.isArray(old.earned)?[...new Set(old.earned.filter(i=>Number.isInteger(i)&&i>=0&&i<LEVELS.length))]:[];
      save.secretAccess=old.secretAccess===true;
      save.bonusUnlocked=old.bonusUnlocked===true||save.earned.includes(LEVELS.length-1);
      save.bonusClaims=Array.isArray(old.bonusClaims)?[...new Set(old.bonusClaims.filter(id=>PLAZA_REWARDS.some(r=>r.id===id)))]:[];
      while(save.unlocked<LEVELS.length&&save.earned.includes(save.unlocked-1))save.unlocked++;
      save.equipped=Number.isInteger(old.equipped)&&save.earned.includes(old.equipped)?old.equipped:-1;
      save.character=old.character==='girl'?'girl':'boy';save.rebirths=Math.max(0,Number(old.rebirths)||0);save.stars=Math.max(0,Number(old.stars)||0);save.coins=Math.max(0,Number(old.coins)||0);
      save.upgrades={speed:Math.max(0,Math.min(MAX_UPGRADE,Math.floor(Number(old.upgrades?.speed)||0))),jump:Math.max(0,Math.min(MAX_UPGRADE,Math.floor(Number(old.upgrades?.jump)||0)))};
      save.stats={jumps:Math.max(0,Number(old.stats?.jumps)||0),wins:Math.max(0,Number(old.stats?.wins)||0),treasures:Math.max(0,Number(old.stats?.treasures)||0)};
      save.awards=Array.isArray(old.awards)?old.awards.filter(id=>AWARDS.some(a=>a.id===id)):[];
      save.questsClaimed=Array.isArray(old.questsClaimed)?old.questsClaimed.filter(id=>QUESTS.some(q=>q.id===id)):[];
      save.musicVolume=Math.max(0,Math.min(100,Number(old.musicVolume??28)));
    }
  }catch{}
  const saveNow=()=>{try{localStorage.setItem(STORE,JSON.stringify(save));}catch{}};

  let audioContext=null,masterGain=null,musicTimer=null,musicStep=0,musicOn=false,toastTimer=null;
  function showToast(message){const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2300);}
  function showBotChat(name,line,duration=3600){const card=document.querySelector('#botChat');document.querySelector('#botChatName').textContent=name;document.querySelector('#botChatLine').textContent=line;card.classList.add('show');clearTimeout(chatTimer);chatTimer=setTimeout(()=>card.classList.remove('show'),duration);}
  function setupAudio(){if(audioContext)return;const Ctor=window.AudioContext||window.webkitAudioContext;if(!Ctor)return;audioContext=new Ctor();masterGain=audioContext.createGain();masterGain.gain.value=(save.musicVolume/100)*.42;masterGain.connect(audioContext.destination);}
  function playNote(freq,when,len=.28,volume=.11){const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,when);gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.035);gain.gain.exponentialRampToValueAtTime(.0001,when+len);osc.connect(gain);gain.connect(masterGain);osc.start(when);osc.stop(when+len+.02);}
  function musicBeat(){if(!musicOn||!audioContext)return;const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33],when=audioContext.currentTime+.02;playNote(notes[musicStep%notes.length],when);if(musicStep%4===0)playNote([261.63,196,220,174.61][Math.floor(musicStep/4)%4],when,.55,.04);musicStep++;}
  function refreshMusic(){const button=document.querySelector('#musicToggle');button.textContent=musicOn?'♫':'♪';button.setAttribute('aria-label',musicOn?'Pause background music':'Play background music');document.querySelector('#volumeSlider').value=String(save.musicVolume);}
  async function toggleMusic(){setupAudio();if(!audioContext){showToast('Background audio is not supported in this browser.');return;}if(audioContext.state==='suspended')await audioContext.resume();musicOn=!musicOn;if(musicOn){musicBeat();musicTimer=setInterval(musicBeat,390);}else{clearInterval(musicTimer);musicTimer=null;}refreshMusic();}
  document.querySelector('#musicToggle').addEventListener('click',toggleMusic);
  document.querySelector('#volumeSlider').addEventListener('input',e=>{save.musicVolume=Number(e.target.value);if(masterGain)masterGain.gain.setTargetAtTime(save.musicVolume/100*.42,audioContext.currentTime,.04);saveNow();});

  const scene=new THREE.Scene();scene.background=new THREE.Color(LEVELS[0].sky);scene.fog=new THREE.Fog(LEVELS[0].sky,24,76);
  const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,140);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.querySelector('#game').appendChild(renderer.domElement);
  const hemisphere=new THREE.HemisphereLight(0xffffff,0x8977a7,2.1);scene.add(hemisphere);const sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(-7,15,8);sun.castShadow=true;sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-18;sun.shadow.camera.right=18;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-24;scene.add(sun);
  const moonLight=new THREE.DirectionalLight('#b7caff',0);moonLight.position.set(6,13,-9);scene.add(moonLight);
  const dayDisc=new THREE.Mesh(new THREE.SphereGeometry(1.15,12,10),new THREE.MeshBasicMaterial({color:'#fff1ad'}));dayDisc.position.set(10,17,-27);scene.add(dayDisc);
  const moonDisc=new THREE.Mesh(new THREE.SphereGeometry(1.08,12,10),new THREE.MeshBasicMaterial({color:'#eef3ff'}));moonDisc.position.set(-11,15,-32);scene.add(moonDisc);
  const starPositions=[];for(let i=0;i<72;i++)starPositions.push((Math.random()-.5)*58,9+Math.random()*14,-Math.random()*105+8);
  const starGeometry=new THREE.BufferGeometry();starGeometry.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
  const nightStars=new THREE.Points(starGeometry,new THREE.PointsMaterial({color:'#ffffff',size:.18,sizeAttenuation:true}));scene.add(nightStars);
  const world=new THREE.Group();scene.add(world);const clock=new THREE.Clock();const mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});const unitBox=new THREE.BoxGeometry(1,1,1);
  function box(parent,pos,size,material,cast=true,receive=true){const m=new THREE.Mesh(unitBox,material);m.position.set(...pos);m.scale.set(...size);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m;}
  function sphere(parent,pos,r,material){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),material);m.position.set(...pos);m.castShadow=true;parent.add(m);return m;}
  function makeBuddy(name,shirtColor,hairColor,accentColor){
    const group=new THREE.Group(),shirt=mat(shirtColor,.48),hair=mat(hairColor,.6),skin=mat('#ffd5b8',.62),shoe=mat('#514d85',.48),white=mat('#fffdf7',.3),dark=mat('#342b50',.35);
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.23,.36,3,7),shirt);torso.position.y=.82;torso.castShadow=true;group.add(torso);
    const head=sphere(group,[0,1.31,0],.29,skin);head.scale.set(1,.98,.92);sphere(group,[0,1.53,-.035],.285,hair).scale.set(1,.47,.95);sphere(group,[-.235,1.34,-.025],.12,hair);sphere(group,[.235,1.34,-.025],.12,hair);
    for(const side of [-1,1]){sphere(group,[side*.1,1.34,.247],.055,white);sphere(group,[side*.1,1.34,.291],.028,dark);sphere(group,[side*.11,1.365,.316],.01,sparkle);}
    sphere(group,[0,1.215,.264],.027,mat('#c66d80',.55));const badge=new THREE.Mesh(new THREE.OctahedronGeometry(.09),mat(accentColor,.36,.1));badge.position.set(0,.84,.231);badge.rotation.z=.25;group.add(badge);
    sphere(group,[0,.86,-.265],.19,mat('#7ac9e5',.48)).scale.set(.9,1,.65);
    const armGeo=new THREE.CapsuleGeometry(.07,.34,3,6),legGeo=new THREE.CapsuleGeometry(.085,.28,3,6),arms=[],legs=[];
    for(const side of [-1,1]){const arm=new THREE.Mesh(armGeo,shirt);arm.position.set(side*.285,.84,0);arm.rotation.z=side*-.22;group.add(arm);arms.push(arm);const leg=new THREE.Mesh(legGeo,shoe);leg.position.set(side*.115,.34,0);group.add(leg);legs.push(leg);box(group,[side*.115,.105,.055],[.23,.15,.3],shoe);}
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,6,16),mat(accentColor,.38,.14));halo.rotation.x=Math.PI/2;halo.position.y=1.77;group.add(halo);
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=72;const ctx=canvas.getContext('2d');ctx.fillStyle='rgba(255,255,255,.92)';ctx.strokeStyle='rgba(128,88,233,.28)';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(4,4,248,64,22);ctx.fill();ctx.stroke();ctx.fillStyle='#51476d';ctx.font='900 30px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,128,37);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));label.position.y=2.16;label.scale.set(1.48,.42,1);group.add(label);
    return{group,arms,legs,name};
  }
  const runnerGlow=new THREE.PointLight('#ff9ac5',1.45,8,2);scene.add(runnerGlow);
  const player=new THREE.Group();scene.add(player);
  const bodyMat=mat('#36bddd',.42),shoeMat=mat('#4c55a9',.4),hairMat=mat('#34478f',.55),skinMat=mat('#ffd3b4',.52);
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.31,.58,4,8),bodyMat);body.position.y=.9;body.castShadow=true;player.add(body);
  sphere(player,[-.365,1.55,0],.115,skinMat);sphere(player,[.365,1.55,0],.115,skinMat);sphere(player,[-.39,1.55,.05],.05,mat('#f298a6'));sphere(player,[.39,1.55,.05],.05,mat('#f298a6'));
  sphere(player,[0,1.58,0],.4,skinMat).scale.set(1,.96,.91);
  const eyeWhite=mat('#fffdf8',.3),iris=mat('#7054c8',.3),pupil=mat('#292442',.3),sparkle=new THREE.MeshBasicMaterial({color:'#fff'});
  for(const side of [-1,1]){sphere(player,[side*.135,1.63,.337],.078,eyeWhite);sphere(player,[side*.135,1.625,.4],.045,iris);sphere(player,[side*.135,1.625,.434],.026,pupil);sphere(player,[side*.12,1.65,.455],.012,sparkle);}
  const blush=new THREE.MeshStandardMaterial({color:'#ff91a9',transparent:true,opacity:.48});sphere(player,[-.25,1.49,.301],.07,blush);sphere(player,[.25,1.49,.301],.07,blush);
  const smileCurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.07,1.49,.366),new THREE.Vector3(0,1.45,.405),new THREE.Vector3(.07,1.49,.366));player.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve,8,.012,5,false),mat('#9f5265')));
  const boyHair=new THREE.Group();player.add(boyHair);sphere(boyHair,[0,1.86,-.035],.375,hairMat).scale.set(1,.48,.93);for(const [x,y,c] of [[-.23,1.78,'#ff778e'],[-.115,1.82,'#ffc857'],[0,1.84,'#69dcae'],[.115,1.82,'#63c7ff'],[.23,1.78,'#a78aff']])sphere(boyHair,[x,y,.3],.105,mat(c,.48));sphere(boyHair,[-.33,1.56,.12],.16,hairMat);sphere(boyHair,[.33,1.56,.12],.16,hairMat);
  const girlHair=new THREE.Group(),girlHairMat=mat('#7950bd',.53);player.add(girlHair);sphere(girlHair,[0,1.87,-.04],.385,girlHairMat).scale.set(1.02,.52,.94);for(const side of [-1,1]){sphere(girlHair,[side*.335,1.43,-.015],.16,girlHairMat).scale.set(.9,2.15,.84);sphere(girlHair,[side*.32,1.83,-.25],.19,girlHairMat).scale.set(.9,1.15,.85);sphere(girlHair,[side*.25,1.78,.292],.11,mat(side<0?'#ff9fc6':'#c6a1ff'));}for(const [x,y,c] of [[-.22,1.79,'#ff8fb7'],[-.1,1.83,'#ffd56d'],[.02,1.84,'#80e1bd'],[.14,1.81,'#78cbff']])sphere(girlHair,[x,y,.3],.11,mat(c));
  const pin=new THREE.Mesh(new THREE.OctahedronGeometry(.1),mat('#ffe17a',.35,.15));pin.position.set(.29,1.92,.1);boyHair.add(pin);const flower=new THREE.Mesh(new THREE.OctahedronGeometry(.12),mat('#ffec87',.4));flower.position.set(-.31,1.94,.1);girlHair.add(flower);
  const bodyBadge=box(player,[0,.99,.303],[.34,.38,.045],mat('#fff2f7',.38),false);for(let i=0;i<5;i++)box(player,[-.12+i*.06,.99,.333],[.035,.25,.012],mat(['#ff7189','#ffc16a','#84d9a8','#6bc6ff','#9d83ff'][i]),false,false);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.285,.075,7,18),mat('#ffe071',.42));collar.rotation.x=Math.PI/2;collar.position.y=1.34;player.add(collar);
  const scarf=new THREE.Mesh(new THREE.ConeGeometry(.12,.52,5),mat('#ffb347',.38));scarf.position.set(-.19,1.17,-.37);scarf.rotation.set(-.35,0,-.55);player.add(scarf);
  const pack=sphere(player,[0,.93,-.33],.28,mat('#4fcad1',.42));pack.scale.set(.9,.92,.62);box(player,[0,1.04,-.495],[.28,.22,.055],mat('#fff1aa',.45));
  const girlSkirt=new THREE.Group();player.add(girlSkirt);const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.34,.47,.23,10),mat('#d870df',.44));skirt.position.y=.57;girlSkirt.add(skirt);
  const armGeo=new THREE.CapsuleGeometry(.095,.39,3,6),legGeo=new THREE.CapsuleGeometry(.105,.32,3,6),arms=[],legs=[];
  for(const side of [-1,1]){const arm=new THREE.Mesh(armGeo,mat('#ff8ca8',.45));arm.position.set(side*.37,.91,0);arm.rotation.z=side*-.25;player.add(arm);arms.push(arm);sphere(player,[side*.42,.65,.015],.105,mat('#ffe0bd'));const leg=new THREE.Mesh(legGeo,mat('#3d4590',.46));leg.position.set(side*.145,.37,0);player.add(leg);legs.push(leg);box(player,[side*.15,.12,.055],[.28,.18,.4],shoeMat);}
  const trail=new THREE.Group();scene.add(trail);const trailBits=[];for(const c of ['#ff829a','#ffc857','#75ddb4','#64c7f4','#a88aff']){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.07),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.6}));trail.add(m);trailBits.push(m);}

  const keys={};let jumpQueued=false,grounded=false,velocityY=0,checkpoint={x:0,y:.06,z:0},platforms=[],hazards=[],guides=[],bots=[],nearestGuide=null,chatTimer=null,botGreetingShown=false,currentIndex=0,currentLevel=LEVELS[0],levelGroup=null,won=false,inBonusPlaza=false,plazaObjects=[],plazaGrandInside=false,cameraMode='third',firstYaw=Math.PI,firstPitch=0,lookDragging=false,lookPointerId=null,lastLookX=0,lastLookY=0;
  let heldItemGroup=null,heldIndex=-1,abilityCooldownUntil=0,floatUntil=0,speedUntil=0,shieldUntil=0,jumpBoostUntil=0,jumpBoost=false,nextAbilityUiTime=0;
  let plazaVisuals=null,plazaBursts=[],plazaSolids=[],plazaGuideId=null,nextPlazaUiTime=0,plazaCelebrationTimer=null;
  const dayNightDuration=180000;let dayNightStarted=performance.now(),timeOfDay='day',nextClockLabel=0;
  function applyLighting(){
    const night=timeOfDay==='night',sky=new THREE.Color(currentLevel.sky);if(night)sky.lerp(new THREE.Color('#171c46'),.78);else if(sky.r+sky.g+sky.b<1.35)sky.lerp(new THREE.Color('#bfeaff'),.58);
    scene.background.set(sky);scene.fog.color.copy(sky);scene.fog.near=night?18:24;scene.fog.far=night?65:76;
    hemisphere.color.set(night?'#7384c8':'#ffffff');hemisphere.groundColor.set(night?'#252d62':'#8977a7');hemisphere.intensity=night ? .82 : 2.1;
    sun.intensity=night ? .3 : 3;sun.color.set(night?'#8998d8':'#fff7e6');sun.castShadow=!night;
    moonLight.intensity=night?1.35:0;dayDisc.visible=!night;moonDisc.visible=night;nightStars.visible=night;renderer.toneMappingExposure=night ? .98 : 1.12;
  }
  function updateDayNight(){
    const elapsed=performance.now()-dayNightStarted,mode=Math.floor(elapsed/dayNightDuration)%2===0?'day':'night';
    if(mode!==timeOfDay){timeOfDay=mode;applyLighting();showToast(mode==='night'?'Night mode · the stars are out 🌙':'Day mode · sunshine is back ☀️');}
    if(elapsed>=nextClockLabel){const remaining=Math.max(0,dayNightDuration-(elapsed%dayNightDuration)),seconds=Math.ceil(remaining/1000);document.querySelector('#timeEmoji').textContent=timeOfDay==='day'?'☀️':'🌙';document.querySelector('#timeLabel').textContent=timeOfDay==='day'?'Day':'Night';document.querySelector('#timeCountdown').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;nextClockLabel=elapsed+250;}
  }
  function clearWorld(){if(levelGroup){world.remove(levelGroup);levelGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const dispose=m=>{if(m.map)m.map.dispose();m.dispose();};if(Array.isArray(o.material))o.material.forEach(dispose);else dispose(o.material);}});}levelGroup=new THREE.Group();world.add(levelGroup);platforms=[];hazards=[];guides=[];bots=[];nearestGuide=null;botGreetingShown=false;clearTimeout(chatTimer);document.querySelector('#botChat').classList.remove('show');document.querySelector('#talkButton').classList.remove('active');}
  function tipForGuide(index){if(index===0)return'Hello, runner! Use WASD to move, Space to jump, and F to ask me for tips.';if(index===platforms.length-1)return'The finish gate is close. Land on the last platform to clear this level!';if(index%8===0)return'If a jump feels too short, the shop has jump upgrades. Your equipped treasure can help too.';if(index%4===0)return'Checkpoint ahead! Land on the glowing ring to save your place before the next jumps.';return'Take a moment to line up each jump. The platforms get narrower as the rainbow gets tougher.';}
  function spawnCharacters(){
    const guideNames=['Skye','Miko','Sunny','Kiki','Rory','Lumi'],guideSpots=new Set([0]);for(let i=4;i<platforms.length-1;i+=4)guideSpots.add(i);guideSpots.add(platforms.length-1);
    [...guideSpots].forEach((platformIndex,n)=>{const p=platforms[platformIndex],buddy=makeBuddy(guideNames[n%guideNames.length],['#ff7b99','#56c5d8','#ffb04e','#8b79e8','#65c987','#ec82c7'][n%6],['#67428d','#34598c','#854f39','#3c518a','#4c7b59','#7d4771'][n%6],currentLevel.colors[(n+1)%currentLevel.colors.length]);const side=platformIndex===0?-1:(n%2?1:-1);buddy.group.position.set(p.x+side*Math.min(platformIndex===0 ? .85 : .38,p.w*.34),p.y+.06,p.z+(platformIndex===0?0:.28));buddy.group.rotation.y=platformIndex===0?Math.PI/2:0;levelGroup.add(buddy.group);guides.push({...buddy,x:buddy.group.position.x,z:buddy.group.position.z,baseY:buddy.group.position.y,tip:tipForGuide(platformIndex)});});
    const first=platforms[0];for(let i=0;i<2;i++){const buddy=makeBuddy(i===0?'Dash':'Pip',i===0?'#5e83eb':'#ff9b67',i===0?'#385094':'#754778',i===0?'#ffe071':'#8de6ca');const lane=i===0?-.24:.24;buddy.group.position.set(first.x+lane,first.y+.06,first.z+.4);buddy.group.rotation.y=Math.PI;levelGroup.add(buddy.group);bots.push({...buddy,progress:0,speed:i===0 ? .48 : .57,lane,finished:false,announced:new Set()});}
  }
  const powerOf=i=>['float','jump','speed','shield'][i%4];
  function buildItem(index){
    if(heldItemGroup){heldItemGroup.parent?.remove(heldItemGroup);heldItemGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});}
    heldItemGroup=new THREE.Group();heldIndex=index;if(index>=0&&index<LEVELS.length){const color=LEVELS[index].colors[0],glow=mat(color,.35,.1);glow.emissive=new THREE.Color(color);glow.emissiveIntensity=.65;const p=powerOf(index);
      if(p==='float'){const white=mat('#fffaff',.8);sphere(heldItemGroup,[0,0,0],.17,white);sphere(heldItemGroup,[-.14,-.04,0],.12,white);sphere(heldItemGroup,[.14,-.04,0],.12,white);}
      else if(p==='jump'){const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.2),glow);gem.rotation.set(.3,.4,.2);heldItemGroup.add(gem);}
      else if(p==='speed'){sphere(heldItemGroup,[.04,0,0],.15,glow);const tail=new THREE.Mesh(new THREE.ConeGeometry(.12,.42,5),glow);tail.rotation.z=-Math.PI/2;tail.position.x=-.24;heldItemGroup.add(tail);}
      else{heldItemGroup.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.14,1),glow));const ring=new THREE.Mesh(new THREE.TorusGeometry(.26,.025,6,16),mat('#fff3a6',.4));ring.rotation.x=Math.PI/2;heldItemGroup.add(ring);}
    }
    updateHeldView();
  }
  function updateHeldView(){if(!heldItemGroup)return;const parent=cameraMode==='first'?camera:player;if(heldItemGroup.parent!==parent){heldItemGroup.parent?.remove(heldItemGroup);parent.add(heldItemGroup);}heldItemGroup.position.set(cameraMode==='first' ? .55 : .53,cameraMode==='first' ? -.55 : .68,cameraMode==='first' ? -1.25 : .2);heldItemGroup.scale.setScalar(cameraMode==='first'?1.25:1);heldItemGroup.visible=heldIndex>=0;}
  function updateUseButton(){const valid=Number.isInteger(save.equipped)&&save.equipped>=0&&save.earned.includes(save.equipped),b=document.querySelector('#useItemButton');b.classList.toggle('active',valid);if(valid){document.querySelector('#useItemIcon').textContent=LEVELS[save.equipped].emoji;document.querySelector('#useItemText').textContent=`Use ${LEVELS[save.equipped].reward}`;}else{document.querySelector('#useItemIcon').textContent='✨';document.querySelector('#useItemText').textContent='Use item';}b.disabled=clock.elapsedTime<abilityCooldownUntil;if(valid&&b.disabled)document.querySelector('#useItemText').textContent=`Ready in ${Math.ceil(abilityCooldownUntil-clock.elapsedTime)}s`;}
  function equip(index){if(!save.earned.includes(index))return;save.equipped=index;saveNow();buildItem(index);updateUseButton();drawBag();showToast(`${LEVELS[index].reward} equipped`);}
  function useItem(index=save.equipped){if(index<0||!save.earned.includes(index)){showToast('Collect a treasure first, then equip it from your bag.');return;}if(won){showToast('Use your item during an active run.');return;}const now=clock.elapsedTime;if(now<abilityCooldownUntil){showToast(`Item ready in ${Math.ceil(abilityCooldownUntil-now)}s`);return;}const p=powerOf(index),name=LEVELS[index].reward;abilityCooldownUntil=now+6;if(p==='float'){floatUntil=now+4;showToast(`${name}: float softly for 4 seconds!`);}else if(p==='jump'){jumpBoost=true;jumpBoostUntil=now+9;showToast(`${name}: your next jump will soar!`);}else if(p==='speed'){speedUntil=now+4.5;showToast(`${name}: comet speed for 4 seconds!`);}else{shieldUntil=now+5;showToast(`${name}: obstacle shield for 5 seconds!`);}closeModals();updateUseButton();}

  function addDecor(level,index){
    const palette=level.colors,courseEnd=platforms.at(-1)?.z??-40,decorSpacing=Math.max(4.4,(-courseEnd-8)/8);
    for(let i=0;i<9;i++){
      const x=(i%2?-1:1)*(7+(i%4)*1.6),z=-4-i*decorSpacing,y=2+(i%3)*1.7;
      if(level.theme==='cloud'||level.theme==='candy'){
        const cloud=new THREE.Group();cloud.position.set(x,y,z);levelGroup.add(cloud);const cm=mat(level.theme==='cloud'?'#ffffff':'#fff1fb',.9);sphere(cloud,[0,0,0],.44,cm);sphere(cloud,[-.35,-.06,0],.3,cm);sphere(cloud,[.35,-.04,0],.32,cm);
      }else if(level.theme==='music'||level.theme==='clockwork'){
        const ring=new THREE.Mesh(new THREE.TorusGeometry(.38+(i%2)*.12,.07,6,14),mat(palette[i%palette.length],.5,.1));ring.position.set(x,y,z);ring.rotation.x=1.2;levelGroup.add(ring);
      }else if(level.theme==='ocean'){
        const bubble=sphere(levelGroup,[x,y,z],.34+(i%3)*.1,new THREE.MeshPhysicalMaterial({color:'#e4ffff',roughness:.08,transparent:true,opacity:.42}));bubble.scale.y=1.25;
      }else if(level.theme==='desert'||level.theme==='moon'){
        const peak=new THREE.Mesh(new THREE.ConeGeometry(.45+(i%3)*.12,.9+(i%2)*.5,5),mat(palette[i%palette.length],.9));peak.position.set(x,y,z);peak.rotation.y=i*.4;levelGroup.add(peak);
      }else if(level.theme==='garden'||level.theme==='jungle'||level.theme==='fairy'){
        const canopy=sphere(levelGroup,[x,y,z],.55,mat(palette[i%palette.length],.82));canopy.scale.set(1.1,.85,1);
      }else if(level.theme==='haunted'){
        const spirit=sphere(levelGroup,[x,y,z],.38,mat('#e9e9ff',.85));spirit.scale.set(.75,1.3,.75);
      }else if(level.theme==='storm'||level.theme==='aurora'||level.theme==='prism'||level.theme==='stars'){
        const halo=new THREE.Mesh(new THREE.TorusGeometry(.42+(i%2)*.1,.045,5,14),new THREE.MeshBasicMaterial({color:palette[i%palette.length],transparent:true,opacity:.72}));halo.position.set(x,y,z);halo.rotation.set(i*.3,i*.5,i*.2);levelGroup.add(halo);
      }else{
        const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.27+(i%3)*.07),mat(palette[i%palette.length],.48,.08));gem.position.set(x,y,z);gem.rotation.set(i*.3,i*.7,i*.2);levelGroup.add(gem);
      }
    }
    const sea=box(levelGroup,[0,-5,courseEnd/2],[100,.5,Math.max(90,-courseEnd+24)],mat(palette[1],1),false,false);sea.material.transparent=true;sea.material.opacity=.24;
  }
  // Course devices share a local collision shape with their visible moving parts.
  function makeCourseDevice(p,kind,rate,phase){
    const base=new THREE.Group(),root=new THREE.Group();
    base.position.set(p.x,p.y,p.z);levelGroup.add(base);base.add(root);
    const danger=mat('#ff537e',.3,.14),light=mat('#fff1aa',.28,.08),housing=mat('#534574',.42,.25);
    danger.emissive=new THREE.Color('#ff315f');danger.emissiveIntensity=1.05;
    light.emissive=new THREE.Color('#ffc65c');light.emissiveIntensity=.9;
    const floorLight=mat('#ffba57',.4,.1);
    floorLight.emissive=new THREE.Color('#ff8c35');floorLight.emissiveIntensity=.65;
    const r=Math.min(p.w,p.d)*.34;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.025,5,20),floorLight);
    ring.rotation.x=Math.PI/2;ring.position.y=.075;base.add(ring);
    for(const side of [-1,1]){
      box(base,[side*r,.072,0],[.12,.025,.13],light,false,false);
    }
    const half=Math.min(.72,p.w/2-.13,p.d/2-.13);
    if(kind==='sweeper'||kind==='roller'){
      const alongZ=kind==='sweeper',length=alongZ?Math.min(p.d-.28,1.35):Math.min(p.w-.28,1.35);
      for(const side of [-1,1]){
        const pos=alongZ?[side*(p.w/2-.14),.078,0]:[0,.078,side*(p.d/2-.14)];
        box(base,pos,alongZ?[.035,.025,length]:[length,.025,.035],floorLight,false,false);
      }
    }
    const colliders=[];
    const shape=(x,y,z,hx,hy,hz)=>colliders.push({x,y,z,hx,hy,hz});
    let rotor=null;
    function beam(parent,length,alongZ=false){
      const size=alongZ?[.17,.18,length*2]:[length*2,.18,.17];
      box(parent,[0,0,0],size,danger);
      for(const sign of [-1,1]){
        const end=alongZ?[0,0,sign*length]:[sign*length,0,0];
        box(parent,end,alongZ?[.23,.23,.14]:[.14,.23,.23],housing);
        const stripe=alongZ?[0,.095,sign*length*.55]:[sign*length*.55,.095,0];
        box(parent,stripe,alongZ?[.085,.025,.28]:[.28,.025,.085],light,false,false);
      }
    }
    if(kind==='spinner'||kind==='cross'||kind==='sweeper'){
      beam(root,half);shape(0,0,0,half+.04,.115,.115);
      if(kind==='cross'){beam(root,half,true);shape(0,0,0,.115,.115,half+.04);}
      sphere(root,[0,0,0],.15,light);
      root.position.y=.42;
      if(kind!=='sweeper'){
        const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.24,.14,10),housing);
        hub.position.y=.1;base.add(hub);
      }
    }else if(kind==='roller'){
      rotor=new THREE.Group();root.add(rotor);
      const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,1),danger);
      rotor.add(orb);
      const band=new THREE.Mesh(new THREE.TorusGeometry(.3,.045,5,16),light);
      band.rotation.x=Math.PI/2;rotor.add(band);
      shape(0,0,0,.25,.27,.25);root.position.y=.36;
    }else if(kind==='pulse'){
      const column=new THREE.Mesh(new THREE.CylinderGeometry(.19,.28,.7,8),danger);
      column.position.y=.35;root.add(column);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.08,8),light);
      cap.position.y=.7;root.add(cap);
      const socket=new THREE.Mesh(new THREE.CylinderGeometry(.33,.35,.08,10),housing);
      socket.position.y=.055;base.add(socket);
      shape(0,.35,0,.2,.38,.2);
    }else if(kind==='laser'){
      danger.transparent=true;
      box(root,[0,0,0],[half*2,.14,.15],danger,false,false);
      shape(0,0,0,half,.075,.08);root.position.y=.44;
      for(const side of [-1,1]){
        box(base,[side*half,.24,0],[.18,.4,.22],housing);
        box(base,[side*half,.45,0],[.16,.08,.19],light,false,false);
      }
    }
    hazards.push({plat:p,kind,rate,phase,root,rotor,colliders,danger,floorLight,active:true,half});
  }
  const courseCue=document.querySelector('#courseCue'),courseCueName=document.querySelector('#courseCueName'),courseCueTip=document.querySelector('#courseCueTip');
  const deviceTips={
    spinner:['Spinner','Jump over the moving arm'],
    sweeper:['Sweeper','Watch the slide, then jump'],
    roller:['Rainbow roller','Jump over the rolling orb'],
    pulse:['Rising pillar','Wait for it to sink or jump'],
    laser:['Timed beam','Jump over it or wait for it to dim'],
    cross:['Cross spinner','Time your jump over both arms']
  };
  function updateCourseCue(){
    if(inBonusPlaza||won||document.querySelector('.modal-wrap.open')){courseCue.hidden=true;return;}
    let nearest=null,distance=4.4;
    for(const h of hazards){
      const d=Math.hypot(player.position.x-h.plat.x,player.position.z-h.plat.z);
      if(d<distance&&Math.abs(player.position.y-h.plat.y)<2.1){nearest=h;distance=d;}
    }
    if(!nearest){courseCue.hidden=true;return;}
    const tip=deviceTips[nearest.kind];
    if(courseCueName.textContent!==tip[0]){
      courseCueName.textContent=tip[0];courseCueTip.textContent=tip[1];
    }
    courseCue.hidden=false;
  }
  function updateCourseDevices(time){
    for(const h of hazards){
      const t=time*h.rate+h.phase;
      const root=h.root;
      root.position.x=0;root.position.z=0;root.rotation.y=0;h.active=true;
      if(h.kind==='spinner'||h.kind==='cross'){
        root.position.y=.42;root.rotation.y=t;
      }else if(h.kind==='sweeper'){
        root.position.y=.42;root.position.z=Math.sin(t)*Math.max(.15,h.plat.d/2-h.half*.2-.2);
        root.position.z=THREE.MathUtils.clamp(root.position.z,-.5,.5);
      }else if(h.kind==='roller'){
        const travel=Math.max(.12,h.plat.w/2-.39);
        root.position.x=Math.sin(t)*travel;root.position.y=.36;
        h.rotor.rotation.z=-Math.sin(t)*travel/.32;
      }else if(h.kind==='pulse'){
        const rise=(1+Math.sin(t))*.5;
        root.position.y=-.58+rise*.78;
        h.active=root.position.y+.74>.14;
        h.floorLight.emissiveIntensity=.4+rise*.85;
      }else if(h.kind==='laser'){
        const cycle=((t/(Math.PI*2))%1+1)%1;
        h.active=cycle>=.48&&cycle<.88;
        const warning=cycle>=.24&&cycle<.48;
        h.danger.opacity=h.active?1:warning ? .42 : .12;
        h.danger.emissiveIntensity=h.active?1.4:warning ? .85 : .22;
        h.floorLight.emissiveIntensity=h.active?1.25:warning ? .85 : .35;
        const signal=h.active?'on':warning?'warn':'off';
        if(h.signal!==signal){
          const color=h.active?'#ff547d':warning?'#ffba57':'#66e4ef';
          h.floorLight.color.set(color);h.floorLight.emissive.set(color);h.signal=signal;
        }
      }
    }
  }
  function populateCourseDevices(index,late){
    if(index===0)return;
    const tiers=index<5?['spinner']:index<12?['spinner','sweeper']:index<24?['spinner','sweeper','roller']:index<40?['spinner','sweeper','roller','pulse']:index<65?['spinner','sweeper','roller','pulse','laser']:['spinner','sweeper','roller','pulse','laser','cross'];
    const difficulty=index/(LEVELS.length-1);
    for(let i=2;i<platforms.length-1;i++){
      if(i%3===0)continue;
      const selected=index<5?i===2:index<15?(i+index)%4===0:index<35?(i+index)%2===0:((i+index)%2===0||(late>.65&&(i+index)%4===1));
      if(!selected)continue;
      const kind=tiers[(index*3+i*5+Math.floor(i/3))%tiers.length];
      const rate=(kind==='laser'?1.75:kind==='pulse'?1.8:1.05)+difficulty*(kind==='laser' ? .8 : 1.25)+(i%3)*.035;
      makeCourseDevice(platforms[i],kind,rate,i*.83+index*.47);
    }
  }
  function routeX(route,i,seed){
    const phase=seed*.37;
    switch(route){
      case 0:return 1.55*Math.sin(i*.88+phase);
      case 1:return (i%2?1:-1)*(1.05+.24*Math.sin(i*.7+phase));
      case 2:return 1.65*(2/Math.PI)*Math.asin(Math.sin(i*.64+phase));
      case 3:return 1.35*Math.sin(i*.7+phase)+.3*Math.sin(i*1.6);
      case 4:return (i%3===0?-1:1)*1.3*Math.cos(i*.27+phase);
      case 5:return 1.65*Math.sin(i*.48+phase);
      case 6:return 1.3*Math.sin(i*1.12+phase)+.25*Math.cos(i*.4);
      default:return 1.05*Math.sin(i*.76+phase)+.55*Math.sin(i*1.35);
    }
  }
  function plazaSlab(parent,x,z,w,d,top,thickness,material,cut=1.2){
    const a=w/2,b=d/2,c=Math.min(cut,a*.45,b*.45),points=[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
    const shape=new THREE.Shape();shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
    const slab=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false}),material);
    slab.rotation.x=-Math.PI/2;slab.position.set(x,top-thickness,z);slab.receiveShadow=true;slab.castShadow=true;parent.add(slab);return slab;
  }
  function plazaFloorContains(x,z){
    const ax=Math.abs(x),az=Math.abs(z+3.5),cut=1.45;
    return ax<=12.12&&az<=14.62&&Math.max(0,ax-(12-cut))+Math.max(0,az-(14.5-cut))<=cut+.12;
  }
  function plazaLine(parent,x1,z1,x2,z2,y,width,material){
    const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);if(len<.01)return;
    const line=box(parent,[(x1+x2)/2,y,(z1+z2)/2],[width,.018,len],material,false,true);line.rotation.y=Math.atan2(dx,dz);return line;
  }
  function plazaSign(parent,title,x,y,z,width){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;const ctx=canvas.getContext('2d');
    ctx.fillStyle='#322052';ctx.strokeStyle='#ffdc8c';ctx.lineWidth=7;ctx.beginPath();ctx.roundRect(5,5,758,134,25);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffe5a7';ctx.font='900 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,384,74);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(width,width*144/768),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide}));
    sign.position.set(x,y,z);parent.add(sign);return sign;
  }
  function plazaRewardDisplay(parent,reward,gold){
    const display=new THREE.Group(),accent=mat(reward.color,.26,.18),shine=mat('#fff1bd',.25,.25);parent.add(display);
    if(reward.id==='coins'){
      for(let i=0;i<4;i++){const coin=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.12,24),gold);coin.position.y=-.34+i*.15;coin.rotation.y=i*.4;display.add(coin);}
      const coin=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.12,24),gold);coin.rotation.x=Math.PI/2;coin.position.set(.13,.25,.03);display.add(coin);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.33,.035,6,24),shine);rim.position.set(.13,.25,.105);display.add(rim);
      const star=new THREE.Mesh(new THREE.OctahedronGeometry(.2),shine);star.scale.y=1.25;star.position.set(.13,.25,.15);display.add(star);
    }else if(reward.id==='speed'){
      const sole=box(display,[0,-.24,0],[1,.15,.45],shine);sole.rotation.z=.12;
      const shoe=sphere(display,[.05,-.04,0],.42,accent);shoe.scale.set(1.2,.53,.52);
      const heel=box(display,[-.3,.13,0],[.32,.42,.4],accent);heel.rotation.z=.15;
      for(let i=0;i<3;i++){const wing=new THREE.Mesh(new THREE.OctahedronGeometry(.24-i*.025),shine);wing.position.set(-.45-i*.13,.12+i*.11,.18);wing.scale.set(1.5,.42,.45);wing.rotation.z=-.35;display.add(wing);}
    }else if(reward.id==='jump'){
      const pts=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*8;pts.push(new THREE.Vector3(Math.cos(a)*.32,-.4+i/48*.72,Math.sin(a)*.32));}
      const spring=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,.055,6,false),gold);display.add(spring);
      const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.3),accent);gem.position.y=.48;gem.scale.y=1.45;display.add(gem);
    }else{
      const band=new THREE.Mesh(new THREE.CylinderGeometry(.48,.43,.22,12,1,true),gold);band.position.y=-.22;display.add(band);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.45,.065,7,24),shine);rim.rotation.x=Math.PI/2;rim.position.y=-.34;display.add(rim);
      for(let i=0;i<7;i++){const a=i*Math.PI*2/7,x=Math.cos(a)*.4,z=Math.sin(a)*.4,spike=new THREE.Mesh(new THREE.ConeGeometry(.12,.38,5),gold);spike.position.set(x,.04,z);display.add(spike);
        const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.09),accent);gem.position.set(x,.25,z);display.add(gem);}
    }
    return display;
  }
  function drawPlazaLabel(sprite,reward,claimed,locked){
    const canvas=sprite.material.map.image,ctx=canvas.getContext('2d'),maxed=reward.upgrade&&save.upgrades[reward.upgrade]>=MAX_UPGRADE;
    ctx.clearRect(0,0,640,200);ctx.fillStyle=claimed?'#1e5949':locked?'#3e365b':'#30204f';ctx.strokeStyle=claimed?'#8aefbd':locked?'#aaa0c7':reward.color;ctx.lineWidth=5;
    ctx.beginPath();ctx.roundRect(6,6,628,188,28);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=claimed?'#aaf4ce':locked?'#c3b9df':'#ffe19a';ctx.font='800 23px Arial';ctx.fillText(claimed?'REWARD COLLECTED':locked?'CROWN VAULT LOCKED':'CHAMPION REWARD',320,34);
    ctx.fillStyle='#fff9ed';ctx.font='900 44px Arial';ctx.fillText(reward.title,320,91);
    const coins=reward.coins+(maxed?500:0),upgrade=reward.upgrade&&!maxed?' + '+reward.upgrade+' upgrade':'';
    ctx.fillStyle='#e7dafa';ctx.font='700 28px Arial';ctx.fillText(claimed?'✓  Claimed':locked?'Collect the other three first':coins.toLocaleString()+' coins'+upgrade,320,151);
    sprite.material.map.needsUpdate=true;
  }
  function plazaGuideAvailable(reward){return !save.bonusClaims.includes(reward.id)&&(reward.id!=='crown'||save.bonusClaims.length>=3);}
  function updatePlazaHud(){
    const count=save.bonusClaims.length;document.querySelector('#progressFill').style.width=(count/PLAZA_REWARDS.length*100)+'%';document.querySelector('#progressText').textContent=count+' / '+PLAZA_REWARDS.length;
    document.querySelector('#plazaCount').textContent=count+' / '+PLAZA_REWARDS.length;
    const list=document.querySelector('#plazaVaultList');list.innerHTML='';
    for(const reward of PLAZA_REWARDS){
      const claimed=save.bonusClaims.includes(reward.id),available=plazaGuideAvailable(reward),button=document.createElement('button');button.type='button';button.className='plaza-vault-row';button.style.setProperty('--vault-color',reward.color);
      button.disabled=!available;button.dataset.vault=reward.id;button.setAttribute('aria-pressed',String(plazaGuideId===reward.id));
      const coins=reward.coins+(reward.upgrade&&save.upgrades[reward.upgrade]>=MAX_UPGRADE?500:0);
      const upgrade=reward.upgrade&&save.upgrades[reward.upgrade]<MAX_UPGRADE?' + '+reward.upgrade:'';
      button.innerHTML='<span class="plaza-vault-dot"></span><span class="plaza-vault-name">'+reward.title+'<small>'+coins.toLocaleString()+' coins'+upgrade+'</small></span><span class="plaza-vault-state">'+(claimed?'Claimed':!available?'Locked':plazaGuideId===reward.id?'Marked':'Mark')+'</span>';
      if(available)button.addEventListener('click',()=>{plazaGuideId=reward.id;updatePlazaHud();list.querySelector('[data-vault="'+reward.id+'"]').focus({preventScroll:true});});list.appendChild(button);
    }
    document.querySelector('#plazaNavigation').hidden=!plazaGuideId;
    if(!plazaGuideId){document.querySelector('#plazaDirection').textContent='All vaults collected';document.querySelector('#plazaNavigation').hidden=false;document.querySelector('#plazaArrow').style.display='none';}
    else document.querySelector('#plazaArrow').style.display='';
  }
  function refreshPlazaObjects(){
    if(!plazaGuideId||!PLAZA_REWARDS.some(r=>r.id===plazaGuideId&&plazaGuideAvailable(r)))plazaGuideId=PLAZA_REWARDS.find(plazaGuideAvailable)?.id??null;
    for(const obj of plazaObjects){
      const claimed=save.bonusClaims.includes(obj.reward.id),locked=obj.reward.id==='crown'&&save.bonusClaims.length<3&&!claimed;
      obj.display.visible=!claimed;obj.marker.visible=claimed;obj.lock.visible=locked;obj.beacon.visible=!claimed;obj.guide.visible=plazaGuideId===obj.reward.id;
      obj.ring.material.color.set(claimed?'#70dba3':locked?'#938bb0':obj.reward.color);obj.ring.material.emissive.set(claimed?'#45ad7a':locked?'#51466d':obj.reward.color);
      drawPlazaLabel(obj.label,obj.reward,claimed,locked);
    }
    updatePlazaHud();
  }
  function buildPlazaFountain(x,z,gold,water){
    const group=new THREE.Group();group.position.set(x,.2,z);levelGroup.add(group);plazaSolids.push({x,z,r:1.55});
    const basin=new THREE.Mesh(new THREE.CylinderGeometry(1.48,1.58,.22,24),gold);basin.position.y=.11;group.add(basin);
    const pool=new THREE.Mesh(new THREE.CylinderGeometry(1.29,1.29,.04,24),water);pool.position.y=.235;group.add(pool);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(1.38,.085,7,32),gold);rim.rotation.x=Math.PI/2;rim.position.y=.25;group.add(rim);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.18,.36,1.35,10),gold);stem.position.y=.9;group.add(stem);
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.64,.36,.19,16),gold);bowl.position.y=1.49;group.add(bowl);
    const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.25),mat('#a9f3ff',.2,.18));crystal.scale.y=1.5;crystal.position.y=1.82;group.add(crystal);
    const drops=[];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(dx*.42,1.58,dz*.42),new THREE.Vector3(dx*1.03,2.4,dz*1.03),new THREE.Vector3(dx*1.13,.28,dz*1.13));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,18,.022,5,false),water));
      const drop=new THREE.Mesh(new THREE.SphereGeometry(.055,6,5),water);group.add(drop);drops.push({mesh:drop,curve,phase:i/8});
    }
    const ripple=new THREE.Mesh(new THREE.TorusGeometry(.65,.022,5,24),water);ripple.rotation.x=Math.PI/2;ripple.position.y=.27;group.add(ripple);
    plazaVisuals.fountains.push({drops,ripple});
  }
  function buildPlazaPalace(gold,dark){
    const wall=mat('#64479a',.52,.08),roof=mat('#c279d9',.32,.16),windowMat=new THREE.MeshStandardMaterial({color:'#ffe2a1',emissive:'#ffbc66',emissiveIntensity:1.1,roughness:.4});
    plazaSlab(levelGroup,0,-23,23,9,-.85,.85,dark,1.6);plazaSlab(levelGroup,0,-23,22.5,8.5,-.7,.16,gold,1.5);
    box(levelGroup,[0,1.05,-24],[13,3.5,3.8],wall);box(levelGroup,[0,2.88,-24],[13.5,.22,4],gold);
    box(levelGroup,[0,3.3,-24],[10,.65,3.5],wall);
    for(const x of [-9,-6.3,6.3,9]){
      const tall=Math.abs(x)>8?4.7:3.8;
      const tower=new THREE.Mesh(new THREE.CylinderGeometry(.85,1.05,tall,8),wall);tower.position.set(x,-.55+tall/2,-22.3);tower.castShadow=true;levelGroup.add(tower);
      const collar=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.02,.16,8),gold);collar.position.set(x,tall-.48,-22.3);levelGroup.add(collar);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(1.15,1.7,8),roof);cap.position.set(x,tall+.34,-22.3);levelGroup.add(cap);
      const finial=new THREE.Mesh(new THREE.OctahedronGeometry(.19),gold);finial.position.set(x,tall+1.23,-22.3);levelGroup.add(finial);
      box(levelGroup,[x,1.3,-21.42],[.4,1.05,.08],windowMat,false);
    }
    for(const side of [-1,1]){
      const column=new THREE.Mesh(new THREE.CylinderGeometry(.26,.32,4.7,10),gold);column.position.set(side*2.35,1.75,-21.65);levelGroup.add(column);
      box(levelGroup,[side*2.35,-.45,-21.65],[.85,.4,.85],wall);box(levelGroup,[side*2.35,4.03,-21.65],[.8,.24,.8],gold);
    }
    const arch=new THREE.Mesh(new THREE.TorusGeometry(2.35,.27,9,40,Math.PI),gold);arch.position.set(0,4.05,-21.65);levelGroup.add(arch);
    const inner=new THREE.Mesh(new THREE.TorusGeometry(2.05,.065,6,40,Math.PI),windowMat);inner.position.set(0,4.05,-21.36);levelGroup.add(inner);
    const crest=new THREE.Mesh(new THREE.OctahedronGeometry(.48),roof);crest.position.set(0,6.45,-21.55);crest.scale.y=1.4;levelGroup.add(crest);
    plazaSign(levelGroup,'HALL OF CHAMPIONS',0,3.23,-21.38,4.1);
    const rainbow=['#ff719a','#ff9e65','#ffd76c','#79dba7','#67c9f8','#8995f9','#be83f3'];
    rainbow.forEach((color,i)=>{const material=mat(color,.35,.08);material.emissive=new THREE.Color(color);material.emissiveIntensity=.32;
      const arc=new THREE.Mesh(new THREE.TorusGeometry(13.5+i*.38,.17,7,80,Math.PI),material);arc.position.set(0,1.2,-28.5-i*.05);levelGroup.add(arc);});
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const island=new THREE.Group();island.position.set(side*(19+i*2.5),-1.6+i*.8,-9-i*9);levelGroup.add(island);
      const rock=new THREE.Mesh(new THREE.ConeGeometry(2.8,3.2,7),dark);rock.rotation.z=Math.PI;rock.position.y=-1.7;island.add(rock);
      plazaSlab(island,0,0,5.1,4.5,0,.4,wall,.9);
      const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.7),roof);gem.position.y=.8;gem.scale.y=1.5;island.add(gem);
    }
  }
  function createPlazaBurst(x,z,color){
    const group=new THREE.Group(),geometry=new THREE.BoxGeometry(.09,.16,.035),colors=[color,'#ffde82','#ff85b4','#7fe5e2','#b59aff'],materials=colors.map(c=>new THREE.MeshBasicMaterial({color:c}));
    const wave=new THREE.Mesh(new THREE.TorusGeometry(1,.045,6,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false}));wave.rotation.x=Math.PI/2;wave.position.set(x,.43,z);group.add(wave);
    const particles=[];for(let i=0;i<52;i++){const mesh=new THREE.Mesh(geometry,materials[i%materials.length]),a=i*2.39996,speed=1.4+(i%7)*.29;
      mesh.position.set(x,.6,z);group.add(mesh);particles.push({mesh,vx:Math.cos(a)*speed,vy:2.4+(i%9)*.39,vz:Math.sin(a)*speed,spin:(i%5+1)*2});}
    levelGroup.add(group);plazaBursts.push({group,geometry,materials,particles,wave,age:0});
  }
  function showPlazaCelebration(title,reward){
    const banner=document.querySelector('#plazaCelebration');document.querySelector('#plazaCelebrationTitle').textContent=title+' collected';document.querySelector('#plazaCelebrationReward').textContent=reward;
    banner.classList.add('show');clearTimeout(plazaCelebrationTimer);plazaCelebrationTimer=setTimeout(()=>banner.classList.remove('show'),3800);
  }
  function buildBonusPlaza(){
    if(!save.bonusUnlocked)return;resetPowerups();inBonusPlaza=true;document.body.classList.add('in-plaza');
    currentIndex=LEVELS.length-1;currentLevel={name:'Rainbow Reward Plaza',sky:'#cdbdff',colors:['#ff82aa','#ffc957','#69c9ff','#b590ff','#70dba3'],desc:'Collect your championship rewards.'};
    won=false;for(const k in keys)keys[k]=false;jumpQueued=false;clearWorld();plazaObjects=[];plazaBursts=[];plazaSolids=[];plazaGrandInside=false;plazaGuideId=null;
    plazaVisuals={fountains:[],motes:[]};applyLighting();
    const dark=mat('#392760',.56,.1),floor=mat('#55418b',.48,.08),gold=mat('#ffd681',.3,.22),inlay=mat('#9e83e9',.42,.12);
    gold.emissive=new THREE.Color('#a15e21');gold.emissiveIntensity=.18;
    const water=new THREE.MeshStandardMaterial({color:'#77dff3',emissive:'#278da6',emissiveIntensity:.3,transparent:true,opacity:.76,roughness:.18});
    plazaSlab(levelGroup,0,-3.5,24.7,29.7,-.38,.75,dark,1.7);
    plazaSlab(levelGroup,0,-3.5,24.5,29.5,-.26,.14,gold,1.65);
    plazaSlab(levelGroup,0,-3.5,24,29,.2,.46,floor,1.45);
    const foundation=new THREE.Mesh(new THREE.CylinderGeometry(1,.62,2.5,8),dark);foundation.scale.set(12.4,1,14.8);foundation.position.set(0,-2.15,-3.5);levelGroup.add(foundation);
    for(let i=0;i<16;i++){const a=i*Math.PI/8,shard=new THREE.Mesh(new THREE.OctahedronGeometry(.35+(i%3)*.1),inlay);shard.scale.y=2.2;shard.position.set(Math.cos(a)*10.8,-1.7-(i%3)*.32,-3.5+Math.sin(a)*13);levelGroup.add(shard);}
    const cloudMat=mat('#f3e6ff',.92);for(const side of [-1,1])for(let i=0;i<3;i++){
      const cloud=new THREE.Group();cloud.position.set(side*(17+i*2.7),-2.8+i*1.35,-3-i*10);levelGroup.add(cloud);
      for(let j=0;j<4;j++){const puff=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),cloudMat);puff.position.set((j-1.5)*.8,Math.sin(j*1.8)*.22,0);puff.scale.set(1.05,.48+(j%2)*.23,.8);cloud.add(puff);}
    }
    platforms.push({x:0,y:.2,z:-3.5,w:24,d:29,index:0,finish:false});
    // A gold lined path connects the entrance to each vault.
    const routes=[[0,6.5,-6,0],[0,6.5,6,0],[0,6.5,0,-7],[0,-7,0,-14]];
    for(const [x1,z1,x2,z2] of routes){
      const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len;
      for(const side of [-1,1])plazaLine(levelGroup,x1+nx*side*.68,z1+nz*side*.68,x2+nx*side*.68,z2+nz*side*.68,.219,.045,gold);
      for(let d=1;d<len;d+=1.35){const t=d/len,gem=box(levelGroup,[x1+dx*t,.223,z1+dz*t],[.14,.022,.14],inlay,false);gem.rotation.y=Math.PI/4;}
    }
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6,star=box(levelGroup,[Math.sin(a)*1.1,.225,6.5+Math.cos(a)*1.1],[.12,.025,.42],gold,false);star.rotation.y=a;
    }
    for(const side of [-1,1]){
      box(levelGroup,[side*11.58,.83,-3.5],[.12,.12,25.8],gold);
      for(let z=-16;z<=9;z+=2.5){box(levelGroup,[side*11.58,.53,z],[.14,.66,.14],gold);const tip=new THREE.Mesh(new THREE.OctahedronGeometry(.14),inlay);tip.position.set(side*11.58,.91,z);levelGroup.add(tip);}
      for(const z of [-16.5,9.5]){const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.45,.55,.55,8),dark);plinth.position.set(side*10.6,.47,z);levelGroup.add(plinth);
        const lamp=new THREE.Mesh(new THREE.OctahedronGeometry(.33),gold);lamp.scale.y=1.5;lamp.position.set(side*10.6,1.04,z);levelGroup.add(lamp);}
    }
    for(const side of [-1,1]){box(levelGroup,[side*2.1,1.9,9.1],[.3,3.4,.3],gold);const cap=new THREE.Mesh(new THREE.OctahedronGeometry(.24),inlay);cap.position.set(side*2.1,3.8,9.1);levelGroup.add(cap);}
    const entry=new THREE.Mesh(new THREE.TorusGeometry(2.1,.18,8,36,Math.PI),gold);entry.position.set(0,3.25,9.1);levelGroup.add(entry);
    buildPlazaFountain(-8.1,-8.2,gold,water);buildPlazaFountain(8.1,-8.2,gold,water);buildPlazaPalace(gold,dark);
    for(const reward of PLAZA_REWARDS){
      const base=new THREE.Mesh(new THREE.CylinderGeometry(1.76,1.98,.16,12),dark);base.position.set(reward.x,.25,reward.z);base.receiveShadow=true;levelGroup.add(base);
      const foot=new THREE.Mesh(new THREE.CylinderGeometry(1.66,1.76,.08,12),gold);foot.position.set(reward.x,.34,reward.z);levelGroup.add(foot);
      const ringMat=mat(reward.color,.27,.15);ringMat.emissive=new THREE.Color(reward.color);ringMat.emissiveIntensity=.65;
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1.58,.075,8,40),ringMat);ring.rotation.x=Math.PI/2;ring.position.set(reward.x,.4,reward.z);levelGroup.add(ring);
      const orbit=new THREE.Group();orbit.position.set(reward.x,.48,reward.z);levelGroup.add(orbit);
      for(let i=0;i<6;i++){const a=i*Math.PI/3,gem=new THREE.Mesh(new THREE.OctahedronGeometry(.09),gold);gem.position.set(Math.cos(a)*1.35,0,Math.sin(a)*1.35);orbit.add(gem);}
      const display=plazaRewardDisplay(levelGroup,reward,gold);display.position.set(reward.x,1.35,reward.z);
      const beaconMat=new THREE.MeshBasicMaterial({color:reward.color,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide});
      const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.32,1.35,3.3,18,1,true),beaconMat);beacon.position.set(reward.x,2.03,reward.z);levelGroup.add(beacon);
      const marker=new THREE.Group();marker.position.set(reward.x,1.2,reward.z);const medal=new THREE.Mesh(new THREE.OctahedronGeometry(.46),mat('#79e5ac',.25,.12));marker.add(medal);levelGroup.add(marker);
      const lock=new THREE.Group();lock.position.set(reward.x,2.35,reward.z);box(lock,[0,0,0],[.3,.25,.15],gold);
      const shackle=new THREE.Mesh(new THREE.TorusGeometry(.11,.035,6,16,Math.PI),gold);shackle.position.y=.12;lock.add(shackle);levelGroup.add(lock);
      const guide=new THREE.Mesh(new THREE.OctahedronGeometry(.21),gold);guide.position.set(reward.x,4.75,reward.z);levelGroup.add(guide);
      const canvas=document.createElement('canvas');canvas.width=640;canvas.height=200;const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
      const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));label.position.set(reward.x,3.5,reward.z);label.scale.set(4.05,1.27,1);levelGroup.add(label);
      plazaObjects.push({reward,ring,orbit,display,beacon,marker,lock,guide,label});
    }
    for(let i=0;i<36;i++){const a=i*2.39996,mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.045+(i%3)*.018),gold);
      const x=Math.cos(a)*(12+(i%5)*1.1),z=8-(i%13)*2.8,y=1+(i%7)*.64;mesh.position.set(x,y,z);levelGroup.add(mesh);plazaVisuals.motes.push({mesh,x,y,z,phase:a});}
    refreshPlazaObjects();checkpoint={x:0,y:.26,z:6.5};player.position.set(checkpoint.x,checkpoint.y,checkpoint.z);velocityY=0;grounded=true;player.rotation.set(0,Math.PI,0);if(cameraMode==='first'){firstYaw=Math.PI;firstPitch=0;}player.visible=cameraMode==='third';
    document.querySelector('#stageCounter').textContent='Bonus plaza';document.querySelector('.progress-head span').textContent='Vaults collected';document.querySelector('#plazaExit').classList.add('active');createPlazaBurst(0,6.5,'#ffdc87');
    document.querySelector('#plazaDetails').open=!window.matchMedia('(max-width:760px)').matches;
  }
  function resolvePlazaSolids(){
    if(player.position.y>1.8)return;
    for(const s of plazaSolids){const dx=player.position.x-s.x,dz=player.position.z-s.z,d=Math.hypot(dx,dz),r=s.r+.18;if(d<r&&d>.001){player.position.x=s.x+dx/d*r;player.position.z=s.z+dz/d*r;}}
  }
  function updatePlazaVisuals(dt,time){
    if(!plazaVisuals)return;
    for(let i=0;i<plazaObjects.length;i++){
      const o=plazaObjects[i],r=o.reward,marked=plazaGuideId===r.id;
      o.display.position.y=1.35+Math.sin(time*2.1+i)*.12;o.display.rotation.y=Math.sin(time*.85+i)*.3;
      o.orbit.rotation.y=time*.36+i;o.marker.rotation.y=time*.9;o.lock.rotation.y=Math.sin(time*1.4)*.12;
      o.guide.visible=marked;o.guide.position.y=4.75+Math.sin(time*2.8+i)*.17;o.guide.rotation.y=time*1.8;
      o.beacon.material.opacity=marked ? .14 : .055;o.ring.material.emissiveIntensity=marked?1.3:.55;
    }
    for(const f of plazaVisuals.fountains){for(const d of f.drops){const t=(time*.42+d.phase)%1;d.mesh.position.copy(d.curve.getPoint(t));d.mesh.scale.setScalar(.7+Math.sin(t*Math.PI)*.5);}
      const s=.85+Math.sin(time*2)*.12;f.ripple.scale.set(s,s,s);}
    for(const m of plazaVisuals.motes){m.mesh.position.set(m.x+Math.sin(time*.6+m.phase)*.18,m.y+Math.sin(time*1.1+m.phase)*.25,m.z);m.mesh.rotation.y=time*.5+m.phase;}
    for(let i=plazaBursts.length-1;i>=0;i--){const b=plazaBursts[i];b.age+=dt;
      b.wave.scale.setScalar(1+b.age*2.1);b.wave.material.opacity=Math.max(0,.9-b.age*.55);
      for(const p of b.particles){p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=(p.vy-3.8*b.age)*dt;p.mesh.position.z+=p.vz*dt;p.mesh.rotation.x+=p.spin*dt;p.mesh.rotation.z+=p.spin*.7*dt;p.mesh.scale.setScalar(Math.max(.01,1-b.age/2.5));}
      if(b.age>2.5){levelGroup.remove(b.group);b.geometry.dispose();b.materials.forEach(m=>m.dispose());b.wave.geometry.dispose();b.wave.material.dispose();plazaBursts.splice(i,1);}
    }
    if(time>=nextPlazaUiTime){nextPlazaUiTime=time+.12;const reward=PLAZA_REWARDS.find(r=>r.id===plazaGuideId);
      if(reward){const dx=reward.x-player.position.x,dz=reward.z-player.position.z,heading=cameraMode==='first'?Math.atan2(Math.sin(firstYaw),-Math.cos(firstYaw)):0,angle=Math.atan2(dx,-dz)-heading;
        document.querySelector('#plazaArrow').style.transform='rotate('+angle+'rad)';document.querySelector('#plazaDirection').textContent=reward.title+' · '+Math.round(Math.hypot(dx,dz))+' away';}
    }
  }
  function updatePlazaRewards(){
    if(!inBonusPlaza)return;
    for(const obj of plazaObjects){
      const r=obj.reward,inside=grounded&&player.position.y<.7&&Math.hypot(player.position.x-r.x,player.position.z-r.z)<1.55;
      if(r.id==='crown'){if(inside&&!plazaGrandInside&&save.bonusClaims.length<3)showToast('Collect the other three vaults to open the crown vault.');plazaGrandInside=inside;}
      if(!inside||save.bonusClaims.includes(r.id)||(r.id==='crown'&&save.bonusClaims.length<3))continue;
      save.bonusClaims.push(r.id);let coins=r.coins,upgradeText='';
      if(r.upgrade){if(save.upgrades[r.upgrade]<MAX_UPGRADE){save.upgrades[r.upgrade]++;upgradeText=' and a '+r.upgrade+' upgrade';}else{coins+=500;upgradeText=' (includes 500 coins for maxed upgrades)';}}
      save.coins+=coins;saveNow();createPlazaBurst(r.x,r.z,r.color);if(r.id==='crown')createPlazaBurst(r.x,r.z,'#ffdc87');refreshPlazaObjects();checkAwards();syncMenu();showPlazaCelebration(r.title,'+'+coins.toLocaleString()+' coins'+upgradeText);
    }
  }
  function buildLevel(index){
    inBonusPlaza=false;plazaObjects=[];plazaVisuals=null;plazaBursts=[];plazaSolids=[];plazaGuideId=null;clearTimeout(plazaCelebrationTimer);document.querySelector('#plazaCelebration').classList.remove('show');document.body.classList.remove('in-plaza');document.querySelector('#plazaExit').classList.remove('active');document.querySelector('.progress-head span').textContent='Rainbow trail';
    currentIndex=index;currentLevel=LEVELS[index];won=false;for(const k in keys)keys[k]=false;jumpQueued=false;clearWorld();applyLighting();
    const isNew=index>=ORIGINAL_LEVEL_COUNT,difficulty=Math.min(1,index/(ORIGINAL_LEVEL_COUNT-1)),late=isNew?(index-ORIGINAL_LEVEL_COUNT)/(LEVELS.length-1-ORIGINAL_LEVEL_COUNT):0,count=isNew?20+Math.floor(late*8):8+Math.floor(index/3),spacing=3.25+difficulty*.52,depth=2.65-difficulty*.8,baseWidth=2.95-difficulty*1.25,xRange=.95+difficulty*.65;
    let previousX=0,previousZ=0;
    for(let i=0;i<count;i++){
      let x,z,y;
      if(!isNew){x=i===0?0:Math.sin(i*1.18+index*.67)*xRange;z=-i*spacing;y=.18+Math.sin(i*1.35+index*.53)*(.11+difficulty*.18)+i*.014;}
      else{const route=currentLevel.route,step=3.68+late*.15+(route===4?(i%3===0 ? .11 : -.045):.065*Math.sin(i*1.7+route));z=i===0?0:previousZ-step;const target=routeX(route,i,index);x=i===0?0:THREE.MathUtils.clamp(target,previousX-1.55,previousX+1.55);y=.18+i*.012+Math.sin(i*1.35+index*.53)*(.13+late*.08)+(route===2?(i%5)*.045:0)+(route===3?(i%2)*.09:0);}
      const width=isNew?(i===0?2.95:i===count-1?2.15:Math.max(1.38,1.82-late*.24-((i+currentLevel.route)%4===0 ? .14 : 0))):Math.max(1.55,baseWidth-((i===3||i%5===4) ? .4 : 0));
      const d=isNew?(i===0?2.65:i===count-1?2.2:Math.max(1.7,1.97-late*.2-(i%4===2 ? .09 : 0))):Math.max(1.7,depth-(i%4===2 ? .18 : 0)),color=currentLevel.colors[i%currentLevel.colors.length];
      box(levelGroup,[x,y-.25,z],[width,.5,d],mat(color,.52,.03));box(levelGroup,[x,y+.025,z],[width-.1,.045,d-.1],mat(color,.4),false,false);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.32,.055,6,16),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.2}));ring.rotation.x=Math.PI/2;ring.position.set(x,y+.07,z);levelGroup.add(ring);
      if(i>0&&i%3===0){const cp=new THREE.Mesh(new THREE.TorusGeometry(.4,.045,6,18),new THREE.MeshStandardMaterial({color:'#fff3a2',emissive:'#ffe675',emissiveIntensity:.9}));cp.rotation.x=Math.PI/2;cp.position.set(x,y+.14,z);levelGroup.add(cp);}
      platforms.push({x,y,z,w:width,d,finish:i===count-1,index:i});
      previousX=x;previousZ=z;
    }
    const last=platforms.at(-1),gateColor=mat('#fff6de',.35);gateColor.emissive=new THREE.Color(currentLevel.colors.at(-1));gateColor.emissiveIntensity=.42;const half=Math.min(last.w*.36,.76);
    for(const side of [-1,1])box(levelGroup,[last.x+side*half,last.y+1,last.z-.48],[.15,2,.15],gateColor);
    box(levelGroup,[last.x,last.y+1.95,last.z-.48],[half*2+.15,.16,.15],gateColor);
    populateCourseDevices(index,late);
    addDecor(currentLevel,index);spawnCharacters();const first=platforms[0];checkpoint={x:first.x,y:first.y+.06,z:first.z};player.position.set(checkpoint.x,checkpoint.y,checkpoint.z);velocityY=0;grounded=true;player.rotation.set(0,Math.PI,0);if(cameraMode==='first'){firstYaw=Math.PI;firstPitch=0;}player.visible=cameraMode==='third';
    document.querySelector('#stageCounter').textContent=`Stage ${index+1} / ${LEVELS.length}`;document.querySelector('#levelEyebrow').textContent=`LEVEL ${String(index+1).padStart(2,'0')}`;document.querySelector('#levelName').textContent=currentLevel.name;document.querySelector('#levelDesc').textContent=currentLevel.desc;
    const dots=document.querySelector('#levelDots'),groupSize=Math.ceil(LEVELS.length/20);dots.innerHTML='';for(let i=0;i<LEVELS.length;i+=groupSize){const dot=document.createElement('span');dot.className='level-dot'+(Math.min(i+groupSize,LEVELS.length)<=save.unlocked-1?' done':'')+(Math.floor(index/groupSize)===Math.floor(i/groupSize)?' current':'');dot.title=`Stages ${i+1}–${Math.min(i+groupSize,LEVELS.length)}`;dots.appendChild(dot);}document.querySelector('#progressFill').style.width='0%';document.querySelector('#progressText').textContent='0%';
  }
  function setCamera(mode,notify=true){cameraMode=mode==='first'?'first':'third';if(cameraMode==='first'){firstYaw=player.rotation.y;firstPitch=0;}else if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();document.body.classList.toggle('first-person',cameraMode==='first');player.visible=cameraMode==='third';camera.fov=cameraMode==='first'?72:54;camera.updateProjectionMatrix();document.querySelector('#cameraLabel').textContent=cameraMode==='first'?'1ST':'3RD';document.querySelector('#cameraToggle').title=cameraMode==='first'?'Switch to third person · press C · move mouse to look':'Switch to first person · press C';document.querySelector('#crosshair').style.display=cameraMode==='first'?'grid':'none';updateHeldView();if(notify)showToast(cameraMode==='first'?(navigator.maxTouchPoints?'First person · drag to look':'First person · click and move to look'):'Third person view');}
  const toggleCamera=()=>setCamera(cameraMode==='first'?'third':'first');
  function turnFirstPerson(dx,dy){firstYaw-=dx*.0025;firstPitch=THREE.MathUtils.clamp(firstPitch-dy*.0022,-1.22,1.22);}
  const lookCanvas=renderer.domElement;
  lookCanvas.addEventListener('pointerdown',e=>{if(cameraMode!=='first'||document.querySelector('.modal-wrap.open')||e.button!==0)return;lookDragging=true;lookPointerId=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;if(e.pointerType!=='mouse'){lookCanvas.setPointerCapture(e.pointerId);e.preventDefault();}else if(lookCanvas.requestPointerLock){try{const request=lookCanvas.requestPointerLock();request?.catch?.(()=>{});}catch{}}});
  lookCanvas.addEventListener('pointermove',e=>{if(cameraMode!=='first')return;if(document.pointerLockElement===lookCanvas){turnFirstPerson(e.movementX,e.movementY);return;}if(!lookDragging||e.pointerId!==lookPointerId)return;turnFirstPerson(e.clientX-lastLookX,e.clientY-lastLookY);lastLookX=e.clientX;lastLookY=e.clientY;});
  const stopLookDrag=e=>{if(lookPointerId!==null&&e.pointerId!==lookPointerId)return;lookDragging=false;lookPointerId=null;};
  lookCanvas.addEventListener('pointerup',stopLookDrag);lookCanvas.addEventListener('pointercancel',stopLookDrag);
  document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==lookCanvas){lookDragging=false;lookPointerId=null;}});
  function applyCharacter(style,notify=true){const girl=style==='girl';save.character=girl?'girl':'boy';boyHair.visible=!girl;girlHair.visible=girl;girlSkirt.visible=girl;bodyMat.color.set(girl?'#ff648f':'#36bddd');shoeMat.color.set(girl?'#7656c9':'#4c55a9');hairMat.color.set(girl?'#7950bd':'#34478f');scarf.material.color.set(girl?'#ff526f':'#ffb347');collar.material.color.set(girl?'#ffb34e':'#ffe071');document.querySelector('#boyChoice').classList.toggle('selected',!girl);document.querySelector('#girlChoice').classList.toggle('selected',girl);saveNow();if(notify)showToast(girl?'Girl runner selected 🌸':'Boy runner selected 🧢');}
  function showModal(id){if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();document.querySelector(`#${id}`).classList.add('open');}function closeModals(){document.querySelectorAll('.modal-wrap').forEach(m=>m.classList.remove('open'));}
  function drawBag(){const grid=document.querySelector('#itemGrid');grid.innerHTML='';LEVELS.forEach((l,i)=>{const got=save.earned.includes(i),equipped=save.equipped===i,p=powerOf(i),desc={float:'Float',jump:'Super jump',speed:'Comet speed',shield:'Shield'}[p];const card=document.createElement('div');card.className=`item${got?' earned':''}${equipped?' equipped':''}`;card.innerHTML=`<div class="emoji">${got?l.emoji:'🔒'}</div><div class="item-name">${l.reward}</div><div class="item-desc">${desc} power</div><div class="status">${equipped?'Equipped':(got?'Collected':'Unfound')}</div>`;if(got){const tools=document.createElement('div');tools.className='item-tools';tools.innerHTML=`<button class="item-tool">${equipped?'Holding':'Equip'}</button><button class="item-tool use">Use</button>`;const [equipButton,useButton]=tools.querySelectorAll('button');equipButton.addEventListener('click',()=>equip(i));useButton.addEventListener('click',()=>{if(save.equipped!==i)equip(i);useItem(i);});card.appendChild(tools);}grid.appendChild(card);});document.querySelector('#bagCount').textContent=String(save.earned.length);updateUseButton();}
  function drawLevels(){
    const list=document.querySelector('#levelList');list.innerHTML='';
    LEVELS.forEach((l,i)=>{
      const portalUnlocked=i===LEVELS.length-1&&save.secretAccess,unlocked=i<save.unlocked||portalUnlocked,cleared=save.earned.includes(i),row=document.createElement('div');
      row.className=`level-row${unlocked?'':' locked'}`;
      row.innerHTML=`<div class="row-emoji">${unlocked?l.emoji:'🔒'}</div><div class="row-text"><div class="row-title">${l.name}</div><div class="row-sub">${cleared?'✓ Stage cleared':(portalUnlocked&&i>=save.unlocked?'Secret portal unlocked':unlocked?'Ready to play':`Clear stage ${i} to unlock`)}</div></div><button class="row-action" ${unlocked?'':'disabled'}>${i===currentIndex?'Playing':(unlocked?'Play':'Locked')}</button>`;
      const button=row.querySelector('button');if(unlocked)button.addEventListener('click',()=>{closeModals();buildLevel(i);});list.appendChild(row);
    });
  }
  function questValue(q){return Math.max(0,Number(save.stats[q.metric])||0);}
  function checkAwards(){let changed=false;for(const a of AWARDS)if(!save.awards.includes(a.id)&&a.test(save)){save.awards.push(a.id);showToast(`Award unlocked: ${a.title} ${a.emoji}`);changed=true;}if(changed)saveNow();}
  function checkQuests(){let changed=false;for(const q of QUESTS)if(!save.questsClaimed.includes(q.id)&&questValue(q)>=q.goal){save.questsClaimed.push(q.id);save.coins+=q.reward;showToast(`Quest complete: ${q.title} · +${q.reward} coins`);changed=true;}if(changed)saveNow();checkAwards();syncMenu();}
  function drawAwards(){const grid=document.querySelector('#awardGrid');grid.innerHTML='';for(const a of AWARDS){const got=save.awards.includes(a.id),card=document.createElement('div');card.className=`item${got?' earned':''}`;card.innerHTML=`<div class="emoji">${got?a.emoji:'🔒'}</div><div class="item-name">${a.title}</div><div class="item-desc">${a.desc}</div><div class="status">${got?'Earned':'Locked'}</div>`;grid.appendChild(card);}document.querySelector('#awardSummary').textContent=`${save.awards.length} of ${AWARDS.length} awards earned`;
  }
  function drawQuests(){const list=document.querySelector('#questList');list.innerHTML='';for(const q of QUESTS){const value=questValue(q),done=save.questsClaimed.includes(q.id),percent=Math.min(100,value/q.goal*100),card=document.createElement('div');card.className=`quest-card${done?' complete':''}`;card.innerHTML=`<div class="quest-heading"><div class="quest-title">${q.title}</div><div class="quest-reward">${done?'✓ Claimed':`🪙 +${q.reward}`}</div></div><div class="quest-desc">${q.desc}</div><div class="quest-track"><div class="quest-fill" style="width:${percent}%"></div></div><div class="quest-progress"><span>${done?'Complete':`${Math.min(q.goal,value)} / ${q.goal}`}</span><span>${done?'Reward collected':'Progress'}</span></div>`;list.appendChild(card);}document.querySelector('#questSummary').textContent=`Coins: ${save.coins} · Complete quests to earn more.`;}
  function upgradeCost(type){const level=save.upgrades[type];return type==='speed'?35+level*25:40+level*30;}
  function drawShop(){document.querySelector('#shopBalance').textContent=save.coins;const list=document.querySelector('#upgradeList');list.innerHTML='';for(const [type,title,emoji,desc] of [['speed','Rainbow Sneakers','👟','Run 12% faster for every upgrade level.'],['jump','Cloudspring Boots','🥾','Jump higher for every upgrade level.']]){const level=save.upgrades[type],max=level>=MAX_UPGRADE,cost=upgradeCost(type),card=document.createElement('div');card.className='upgrade-card';card.innerHTML=`<div class="upgrade-top"><div class="upgrade-title">${emoji} ${title}</div><div class="upgrade-level">Level ${level} / ${MAX_UPGRADE}</div></div><div class="upgrade-desc">${desc}</div><div class="upgrade-meter"><span style="width:${level/MAX_UPGRADE*100}%"></span></div><button class="upgrade-buy" ${max||save.coins<cost?'disabled':''}>${max?'Max level':`Upgrade · 🪙 ${cost}`}</button>`;card.querySelector('button').addEventListener('click',()=>buyUpgrade(type));list.appendChild(card);}}
  function buyUpgrade(type){if(save.upgrades[type]>=MAX_UPGRADE){showToast('That upgrade is already at max level.');return;}const cost=upgradeCost(type);if(save.coins<cost){showToast(`You need ${cost-save.coins} more coins.`);return;}save.coins-=cost;save.upgrades[type]++;saveNow();if(inBonusPlaza)refreshPlazaObjects();drawShop();syncMenu();showToast(`${type==='speed'?'Speed':'Jump'} upgraded to level ${save.upgrades[type]}!`);}
  function syncMenu(){document.querySelector('#menuRebirths').textContent=save.rebirths;document.querySelector('#menuStars').textContent=save.stars;document.querySelector('#menuCoins').textContent=save.coins;document.querySelector('#coinCount').textContent=save.coins;const b=document.querySelector('#rebirthButton'),ready=save.earned.length>=LEVELS.length;b.disabled=!ready;b.textContent=ready?'🌟 Rebirth · start a fresh rainbow run':`🌟 Rebirth · collect all ${LEVELS.length} treasures first`;const plaza=document.querySelector('#bonusButton');plaza.disabled=!save.bonusUnlocked;plaza.textContent=save.bonusUnlocked?'🏆 Visit reward plaza':'🏆 Reward plaza · complete level 100';}
  let confirmHandler=null;
  function askConfirm(kind){closeModals();if(kind==='restart'){document.querySelector('#confirmIcon').textContent='↻';document.querySelector('#confirmTitle').textContent='Restart everything?';document.querySelector('#confirmCopy').textContent='This clears all saved stages, treasures, awards, quests, coins, and rebirths. You will start again at Cloudtop Dash.';document.querySelector('#confirmAction').textContent='Reset all progress';confirmHandler=restartEverything;}else{document.querySelector('#confirmIcon').textContent='🌟';document.querySelector('#confirmTitle').textContent='Rebirth and begin again?';document.querySelector('#confirmCopy').textContent='Your stage unlocks and treasure bag reset. You keep awards, quest rewards, and lifetime stats, and gain one permanent Star.';document.querySelector('#confirmAction').textContent='Rebirth';confirmHandler=rebirth;}showModal('confirmModal');}
  function resetPowerups(){abilityCooldownUntil=0;floatUntil=0;speedUntil=0;shieldUntil=0;jumpBoostUntil=0;jumpBoost=false;}
  function restartEverything(){musicOn=false;clearInterval(musicTimer);musicTimer=null;resetPowerups();save={unlocked:1,earned:[],secretAccess:false,bonusUnlocked:false,bonusClaims:[],equipped:-1,character:'boy',rebirths:0,stars:0,coins:0,upgrades:{speed:0,jump:0},stats:{jumps:0,wins:0,treasures:0},awards:[],questsClaimed:[],musicVolume:28};if(masterGain)masterGain.gain.setTargetAtTime(.42*.28,audioContext.currentTime,.04);saveNow();closeModals();refreshMusic();applyCharacter('boy',false);setCamera('third',false);buildItem(-1);buildLevel(0);drawBag();syncMenu();showToast('Fresh start! Your rainbow run is ready.');}
  function rebirth(){if(save.earned.length<LEVELS.length)return;resetPowerups();save.rebirths++;save.stars++;save.unlocked=1;save.earned=[];save.secretAccess=false;save.equipped=-1;saveNow();closeModals();buildItem(-1);buildLevel(0);drawBag();checkAwards();syncMenu();showToast('Rebirth complete! You earned a permanent Star.');}
  function completeLevel(){
    if(won)return;won=true;const first=!save.earned.includes(currentIndex),coinReward=first?12+Math.floor(currentIndex/6)*3:0;save.stats.wins++;
    if(first){save.earned.push(currentIndex);save.stats.treasures++;save.coins+=coinReward;}
    if(currentIndex===LEVELS.length-1)save.bonusUnlocked=true;
    if(currentIndex<save.unlocked)save.unlocked=Math.max(save.unlocked,Math.min(LEVELS.length,currentIndex+2));saveNow();checkQuests();checkAwards();drawBag();drawLevels();syncMenu();
    const level=currentLevel;document.querySelector('#winEmoji').textContent=first?'🎉':'✨';document.querySelector('#winTitle').textContent=first?'Level clear!':'Run complete!';
    document.querySelector('#winCopy').textContent=first?`You made it through ${level.name}! +${coinReward} coins and ${level.reward} for your bag.`:'You made it through again. Nice run!';
    if(currentIndex===LEVELS.length-1)document.querySelector('#winCopy').textContent+=' The Rainbow Reward Plaza is open!';
    document.querySelector('#rewardEmoji').textContent=level.emoji;document.querySelector('#rewardName').textContent=first?`${level.reward} added to your bag`:`${level.reward} already collected`;
    document.querySelector('#nextButton').textContent=currentIndex<LEVELS.length-1?'Next level →':'Reward plaza →';showModal('winModal');
  }
  function respawn(){player.position.set(checkpoint.x,checkpoint.y,checkpoint.z);velocityY=0;grounded=true;}

  document.querySelector('#bagButton').addEventListener('click',()=>{drawBag();showModal('bagModal');});document.querySelector('#awardsButton').addEventListener('click',()=>{drawAwards();showModal('awardsModal');});document.querySelector('#questsButton').addEventListener('click',()=>{drawQuests();showModal('questsModal');});document.querySelector('#shopButton').addEventListener('click',()=>{drawShop();showModal('shopModal');});document.querySelector('#menuShopButton').addEventListener('click',()=>{closeModals();drawShop();showModal('shopModal');});document.querySelector('#menuButton').addEventListener('click',()=>{syncMenu();showModal('menuModal');});document.querySelector('#cameraToggle').addEventListener('click',toggleCamera);document.querySelector('#useItemButton').addEventListener('click',()=>useItem());document.querySelector('#levelCard').addEventListener('click',()=>{drawLevels();showModal('levelsModal');});document.querySelector('#boyChoice').addEventListener('click',()=>applyCharacter('boy'));document.querySelector('#girlChoice').addEventListener('click',()=>applyCharacter('girl'));document.querySelector('#restartButton').addEventListener('click',()=>askConfirm('restart'));document.querySelector('#rebirthButton').addEventListener('click',()=>{if(!document.querySelector('#rebirthButton').disabled)askConfirm('rebirth');});document.querySelector('#confirmAction').addEventListener('click',()=>{const fn=confirmHandler;confirmHandler=null;closeModals();if(fn)fn();});document.querySelector('#winBag').addEventListener('click',()=>{closeModals();drawBag();showModal('bagModal');});document.querySelector('#nextButton').addEventListener('click',()=>{closeModals();if(currentIndex<LEVELS.length-1)buildLevel(currentIndex+1);else buildBonusPlaza();});document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',closeModals));document.querySelectorAll('.modal-wrap').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModals();}));

  document.querySelector('#bonusButton').addEventListener('click',()=>{if(!save.bonusUnlocked)return;closeModals();resetPowerups();buildBonusPlaza();});
  document.querySelector('#plazaExit').addEventListener('click',()=>{drawLevels();showModal('levelsModal');});
  const portalInput=document.querySelector('#portalCode'),portalMessage=document.querySelector('#portalMessage');
  function portalHash(value){let hash=2166136261;for(const digit of value)hash=Math.imul(hash^digit.charCodeAt(0),16777619)>>>0;return hash;}
  function clearPortalMessage(){portalMessage.textContent='';portalInput.removeAttribute('aria-invalid');}
  document.querySelector('#portalButton').addEventListener('click',()=>{
    closeModals();portalInput.value='';clearPortalMessage();showModal('portalModal');
    if(window.matchMedia('(pointer: fine)').matches)portalInput.focus();
  });
  portalInput.addEventListener('input',()=>{portalInput.value=portalInput.value.replace(/[^0-9]/g,'').slice(0,6);clearPortalMessage();});
  document.querySelectorAll('[data-portal-digit]').forEach(button=>button.addEventListener('click',()=>{portalInput.value=(portalInput.value+button.dataset.portalDigit).slice(0,6);clearPortalMessage();}));
  document.querySelector('[data-portal-clear]').addEventListener('click',()=>{portalInput.value='';clearPortalMessage();});
  document.querySelector('[data-portal-back]').addEventListener('click',()=>{portalInput.value=portalInput.value.slice(0,-1);clearPortalMessage();});
  document.querySelector('#portalForm').addEventListener('submit',event=>{
    event.preventDefault();
    if(!/^[0-9]{6}$/.test(portalInput.value)){portalMessage.textContent='Enter six numbers to open the portal.';portalInput.setAttribute('aria-invalid','true');return;}
    if(portalHash(portalInput.value)!==990676406){portalMessage.textContent='The portal stayed closed. Try another code.';portalInput.setAttribute('aria-invalid','true');return;}
    save.secretAccess=true;saveNow();portalInput.value='';closeModals();resetPowerups();buildLevel(LEVELS.length-1);
    showToast('Secret portal opened! Welcome to level 100.');
  });
  function talkToGuide(){if(nearestGuide)showBotChat(nearestGuide.name,nearestGuide.tip,5000);}
  document.querySelector('#talkButton').addEventListener('click',talkToGuide);

  window.addEventListener('keydown',e=>{if(e.target instanceof HTMLElement&&e.target.closest('button,input,select,textarea,[contenteditable="true"]')){if(e.key==='Escape')closeModals();if(e.key.toLowerCase()==='f'&&e.target.closest('#talkButton')){e.preventDefault();talkToGuide();}return;}const k=e.key.toLowerCase();if(k==='f'&&!document.querySelector('.modal-wrap.open')){talkToGuide();return;}if(k==='c'&&!document.querySelector('.modal-wrap.open')){toggleCamera();return;}if(k==='e'&&!document.querySelector('.modal-wrap.open')){useItem();return;}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys[k]=true;if((k===' '||k==='arrowup')&&!e.repeat)jumpQueued=true;if(k==='escape')closeModals();});
  window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
  document.querySelectorAll('.touch-btn').forEach(b=>{const k=b.dataset.key,on=e=>{e.preventDefault();keys[k]=true;},off=e=>{e.preventDefault();keys[k]=false;};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);});document.querySelector('#jumpButton').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true;});

  function updateCompanions(dt,time){
    for(let i=0;i<guides.length;i++){const guide=guides[i],wave=Math.sin(time*2.15+i*.9);guide.arms[0].rotation.z=.24;guide.arms[1].rotation.z=-.5+wave*.42;guide.group.position.y=guide.baseY+Math.sin(time*1.7+i)*.035;}
    const end=platforms.length-1;
    for(const bot of bots){
      if(!bot.finished)bot.progress=Math.min(end,bot.progress+dt*bot.speed);
      const segment=Math.min(end,Math.floor(bot.progress)),t=segment<end?bot.progress-segment:0,a=platforms[segment],b=platforms[Math.min(end,segment+1)],rise=Math.sin(Math.PI*t)*(.55+Math.min(.3,Math.hypot(b.x-a.x,b.z-a.z)*.08));
      bot.group.position.set(a.x+(b.x-a.x)*t+bot.lane,a.y+(b.y-a.y)*t+.06+rise,a.z+(b.z-a.z)*t+(segment===0 ? .4*(1-t) : 0));
      if(segment<end)bot.group.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);const swing=bot.finished?0:Math.sin(time*11+segment*.7);bot.legs[0].rotation.x=-swing*.58;bot.legs[1].rotation.x=swing*.58;bot.arms[0].rotation.x=swing*.45;bot.arms[1].rotation.x=-swing*.45;if(bot.finished)bot.arms[1].rotation.z=-.75+Math.sin(time*4)*.35;
      if(bot.name==='Dash'&&segment>=4&&segment%4===0&&!bot.announced.has(segment)){bot.announced.add(segment);showBotChat(bot.name,segment>=end-1?'Almost there! The finish gate is just ahead!':'Checkpoint ahead. You’re doing great!');}
      if(bot.name==='Pip'&&segment>=Math.max(3,Math.floor(end*.55))&&!bot.announced.has('half')){bot.announced.add('half');showBotChat(bot.name,'Nice jumps! I can see the next part of the course.');}
      if(!bot.finished&&bot.progress>=end){bot.finished=true;bot.announced.add('finish');showBotChat(bot.name,'I made it to the finish! Come join me!');}
    }
  }
  function hazardHitsPlayer(h){
    if(!h.active)return false;
    const root=h.root,dx=player.position.x-h.plat.x-root.position.x,dz=player.position.z-h.plat.z-root.position.z;
    const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y),x=c*dx-s*dz,z=s*dx+c*dz;
    const feet=player.position.y-(h.plat.y+root.position.y);
    for(const b of h.colliders){
      if(feet+1.55<=b.y-b.hy||feet+.06>=b.y+b.hy)continue;
      const ex=Math.max(0,Math.abs(x-b.x)-b.hx),ez=Math.max(0,Math.abs(z-b.z)-b.hz);
      if(ex*ex+ez*ez<.18*.18)return true;
    }
    return false;
  }
  function update(dt,time){
    updateCourseDevices(time);
    updateCourseCue();
    updateCompanions(dt,time);
    if(!botGreetingShown&&loading.style.display==='none'){botGreetingShown=true;showBotChat('Dash','Hello! I’m Dash. Ready for a rainbow race?');}
    const canMove=!document.querySelector('.modal-wrap.open')&&!won;let moving=false;
    if(canMove){let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(cameraMode==='first'){const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);dx=Math.sin(firstYaw)*forward-Math.cos(firstYaw)*strafe;dz=Math.cos(firstYaw)*forward+Math.sin(firstYaw)*strafe;}const mag=Math.hypot(dx,dz);moving=mag>.1;if(mag){dx/=mag;dz/=mag;}const speed=5.1*(1+save.upgrades.speed*.12)*(time<speedUntil?1.55:1);player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;if(mag>.1)player.rotation.y=Math.atan2(dx,dz);
      if(inBonusPlaza)resolvePlazaSolids();
      if(jumpQueued&&grounded){const boosted=jumpBoost&&time<jumpBoostUntil;velocityY=boosted?11.2+save.upgrades.jump*.6:8.5+save.upgrades.jump*.55;jumpBoost=false;grounded=false;save.stats.jumps++;saveNow();checkQuests();}jumpQueued=false;
      const before=player.position.y;velocityY-=(time<floatUntil?6.5:19)*dt;player.position.y+=velocityY*dt;
      if(velocityY<=0){let land=null;for(const p of platforms){if(inBonusPlaza&&!plazaFloorContains(player.position.x,player.position.z))continue;if(Math.abs(player.position.x-p.x)<p.w/2+.18&&Math.abs(player.position.z-p.z)<p.d/2+.18&&before>=p.y&&player.position.y<=p.y){if(!land||p.y>land.y)land=p;}}if(land){player.position.y=land.y;velocityY=0;grounded=true;if(land.index>0&&land.index%3===0)checkpoint={x:land.x,y:land.y+.06,z:land.z};if(land.finish&&Math.abs(player.position.z-land.z)<1.2)completeLevel();}else grounded=false;}
      if(time>=shieldUntil)for(const h of hazards){if(hazardHitsPlayer(h)){respawn();break;}}if(player.position.y< -5)respawn();
    }else jumpQueued=false;
    const swing=moving?Math.sin(time*11):0;arms[0].rotation.x=swing*.72;arms[1].rotation.x=-swing*.72;legs[0].rotation.x=-swing*.62;legs[1].rotation.x=swing*.62;body.position.y=.9+(moving?Math.abs(swing)*.035:0);scarf.rotation.z=-.55+(moving?swing*.1:0);
    runnerGlow.position.set(player.position.x,player.position.y+1.1,player.position.z);runnerGlow.visible=cameraMode==='third';runnerGlow.color.set(time<shieldUntil?'#b4f2ff':(time<speedUntil?'#ffe17b':(time<floatUntil?'#9ae6ff':'#ff9ac5')));
    trail.visible=moving&&cameraMode==='third';const bx=-Math.sin(player.rotation.y),bz=-Math.cos(player.rotation.y);trailBits.forEach((bit,i)=>{const wobble=time*3+i*1.25;bit.position.set(player.position.x+bx*(.45+i*.12)+Math.sin(wobble)*.13,player.position.y+.4+Math.sin(wobble*1.4)*.13,player.position.z+bz*(.45+i*.12)+Math.cos(wobble)*.13);bit.rotation.set(wobble,wobble*.7,wobble*.4);});
    if(heldItemGroup&&heldIndex>=0){heldItemGroup.rotation.y=Math.sin(time*1.7)*.38;heldItemGroup.rotation.z=-.18+Math.sin(time*1.35)*.06;if(cameraMode==='third'){heldItemGroup.position.y=.68+(moving?Math.abs(swing)*.035:0);heldItemGroup.position.z=.2+(moving?swing*.055:0);}}
    if(inBonusPlaza){updatePlazaRewards();updatePlazaVisuals(dt,time);}
    nearestGuide=null;let guideDistance=2.65;const canTalk=!won&&!document.querySelector('.modal-wrap.open');if(canTalk)for(const guide of guides){const d=Math.hypot(player.position.x-guide.x,player.position.z-guide.z);if(d<guideDistance){nearestGuide=guide;guideDistance=d;}}const talkButton=document.querySelector('#talkButton');talkButton.classList.toggle('active',!!nearestGuide);if(nearestGuide)talkButton.innerHTML=`Talk to ${nearestGuide.name} <kbd>F</kbd>`;
    if(!inBonusPlaza){const first=platforms[0],last=platforms.at(-1),progress=Math.max(0,Math.min(100,Math.round(Math.abs(player.position.z-first.z)/Math.abs(last.z-first.z)*100)));document.querySelector('#progressFill').style.width=`${progress}%`;document.querySelector('#progressText').textContent=`${progress}%`;}
    if(cameraMode==='first'){const pitchCos=Math.cos(firstPitch),fx=Math.sin(firstYaw)*pitchCos,fy=Math.sin(firstPitch),fz=Math.cos(firstYaw)*pitchCos,bob=moving?Math.sin(time*11)*.02:0,eye=new THREE.Vector3(player.position.x+fx*.12,player.position.y+1.66+bob,player.position.z+fz*.12);camera.position.lerp(eye,1-Math.exp(-11*dt));camera.lookAt(eye.x+fx*9,eye.y+fy*9,eye.z+fz*9);}else{const target=new THREE.Vector3(player.position.x,player.position.y+(inBonusPlaza?1.65:1.15),player.position.z-(inBonusPlaza?2:0)),desired=new THREE.Vector3(player.position.x*.5,player.position.y+(inBonusPlaza?3.8:5.25),player.position.z+8.5);camera.position.lerp(desired,1-Math.exp(-4.2*dt));camera.lookAt(target);}
    if(time>=nextAbilityUiTime){updateUseButton();nextAbilityUiTime=time+.25;}
  }
  function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);update(dt,clock.elapsedTime);updateDayNight();renderer.render(scene,camera);if(!gameFrameReady){gameFrameReady=true;tryHideSplash();}}
  window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));});
  applyCharacter(save.character,false);buildItem(save.equipped);buildLevel(0);drawBag();syncMenu();refreshMusic();checkQuests();animate();
})().catch(error=>console.error('Rainbow Run failed to start:',error));
