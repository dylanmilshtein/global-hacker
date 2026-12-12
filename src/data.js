// ===== GLOBAL HACKER :: static world data (all fictional) =====
const SKILLS = [
  {id:'net', name:'Network Intelligence', short:'NET', desc:'Map networks and plot clean routes.'},
  {id:'for', name:'Digital Forensics', short:'FOR', desc:'Read logs and trace anomalies in game datasets.'},
  {id:'cry', name:'Cryptography', short:'CRY', desc:'Crack in-game ciphers and lock puzzles.'},
  {id:'mal', name:'Malware Analysis', short:'MAL', desc:'Spot hostile signatures in symbol grids.'},
  {id:'def', name:'System Defense', short:'DEF', desc:'Hold barriers and react under pressure.'},
  {id:'soc', name:'Social Engineering Sim', short:'SOC', desc:'Read people and identify the right contact.'},
  {id:'fin', name:'Financial Intelligence', short:'FIN', desc:'Follow money trails.'},
  {id:'inf', name:'Infrastructure Security', short:'INF', desc:'Understand grids, rails and control rooms.'},
  {id:'dat', name:'Data Analysis', short:'DAT', desc:'Find patterns hidden in noise.'},
  {id:'ops', name:'Operational Planning', short:'OPS', desc:'Timing, tempo and keyboard discipline.'}
];
const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));

const BLOC_COLOR = {'Western Alliance':'#00B8FF','Eastern Bloc':'#FF4057','Non-aligned':'#FFB020'};
const MAPXY = {usa:[170,190],bra:[300,370],gbr:[420,120],fra:[440,215],deu:[525,150],ukr:[610,130],isr:[580,270],irn:[680,250],are:[650,345],rus:[740,90],ind:[770,330],chn:[850,210],prk:[915,120],jpn:[940,260]};
// Real countries; all stats are invented game values.
const COUNTRIES = [
  ['usa','United States','Western Alliance',['New York','Washington','San Francisco'],39,-98,[82,88,95,95,94,90,48],'Biggest economy, biggest banks, biggest tech. Everyone wants in.'],
  ['gbr','United Kingdom','Western Alliance',['London','Manchester','Edinburgh'],54,-2,[76,84,80,84,88,78,30],'Old money in the City of London and a sharp cyber service.'],
  ['deu','Germany','Western Alliance',['Berlin','Frankfurt','Munich'],51,10,[84,80,85,86,70,86,24],'Industrial powerhouse. Factories, rail and energy run on code.'],
  ['fra','France','Western Alliance',['Paris','Lyon','Marseille'],46,2,[72,78,78,80,76,82,28],'Nuclear grid, luxury brands and a proud intelligence scene.'],
  ['isr','Israel','Western Alliance',['Tel Aviv','Jerusalem','Haifa'],31.5,35,[66,94,74,92,93,80,72],'Startup nation. Small, fast and one of the hardest targets on the map.'],
  ['ukr','Ukraine','Western Alliance',['Kyiv','Lviv','Odesa'],49,32,[45,70,40,62,66,64,88],'Front line of the world\'s cyber war. Its defenders are battle-hardened.'],
  ['jpn','Japan','Western Alliance',['Tokyo','Osaka','Yokohama'],36,138,[86,79,86,90,64,84,40],'Electronics, banking and very old servers next to very new ones.'],
  ['rus','Russia','Eastern Bloc',['Moscow','St. Petersburg','Novosibirsk'],56,60,[58,84,60,72,90,72,80],'Huge, cold and home to some of the most feared hacker crews.'],
  ['chn','China','Eastern Bloc',['Beijing','Shanghai','Shenzhen'],35,105,[78,88,90,92,88,86,62],'Tech superpower. Its apps and chips shape the world.'],
  ['irn','Iran','Eastern Bloc',['Tehran','Isfahan','Mashhad'],32,53,[48,66,46,58,74,60,82],'Sanctioned and isolated, with aggressive state-backed crews.'],
  ['prk','North Korea','Eastern Bloc',['Pyongyang','Hamhung','Wonsan'],40,127,[60,62,18,40,78,30,85],'Tiny internet, huge appetite for crypto heists.'],
  ['ind','India','Non-aligned',['Mumbai','Bangalore','Delhi'],21,78,[68,66,72,74,68,74,44],'IT outsourcing giant. Half the world\'s back offices run here.'],
  ['bra','Brazil','Non-aligned',['São Paulo','Rio de Janeiro','Brasília'],-10,-52,[60,56,64,62,52,64,26],'Fast-growing fintech and a busy cybercrime underground.'],
  ['are','UAE','Non-aligned',['Dubai','Abu Dhabi','Sharjah'],24,54,[80,76,84,78,72,80,36],'Neutral money hub. Crypto exchanges love it here.']
].map(([id,name,bloc,cities,lat,lon,st,blurb]) => ({id,name,bloc,cities,x:MAPXY[id][0],y:MAPXY[id][1],stability:st[0],cyber:st[1],economy:st[2],tech:st[3],intel:st[4],infra:st[5],tension:st[6],blurb,color:BLOC_COLOR[bloc]}));
const COUNTRY = Object.fromEntries(COUNTRIES.map(c => [c.id, c]));
const TENSIONS = [['usa','rus'],['usa','chn'],['isr','irn'],['rus','ukr'],['prk','jpn'],['chn','ind'],['gbr','rus']];

const INDUSTRIES = {
  bank:'Banking', gov:'Government', news:'News media', crypto:'Crypto exchange', stock:'Stock market', infra:'Infrastructure',
  tech:'Technology', social:'Social network', private:'Private organization', intel:'Intelligence agency', health:'Healthcare', rival:'Hacker group'
};

// Abstract vulnerability traits. Pure game attributes, no real-world meaning.
const VULNS = [
  'Legacy gateway','Understaffed night shift','Over-trusting vendor portal','Fragmented monitoring','Rushed migration',
  'Shadow IT sprawl','Weak key rotation','Insider friction','Outdated audit trail','Single point of failure',
  'Noisy alerting','Poor segmentation ','Exposed staff directory','Unpatched simulation node'
];

// t: industry, imp: importance 1-5
// Parody versions of real-world organizations. Names are deliberately misspelled; everything about them is invented.
const TARGETS = [
  ['ciri','Ciribank','usa','bank',84,5,'Advanced','Global megabank. Millions of accounts, thousands of branches.'],
  ['jpmg','JP Morgen Chase','usa','bank',88,5,'Advanced','The biggest bank in the game. Huge vault, huge security team.'],
  ['gogl','Gogle','usa','tech',91,5,'Classified','Search, email, maps, cloud. Knows everything about everyone.'],
  ['mecta','Mecta','usa','social',86,5,'Advanced','Three social apps, three billion users.'],
  ['nyse','New Yolk Stock Exchange','usa','stock',89,5,'Advanced','The world\'s biggest stock market.'],
  ['coinbz','Coinbaze','usa','crypto',78,4,'Complex','Big, regulated crypto exchange.'],
  ['cnm','CNM News','usa','news',58,3,'Moderate','24-hour cable news. Breaking stories, weak passwords.'],
  ['coned','ConEdisun Grid','usa','infra',72,5,'Industrial','Keeps the lights on in New York.'],
  ['sinay','Mount Sinay Health','usa','health',60,4,'Moderate','Hospital network with a lot of old machines.'],
  ['fcb','Federal Cyber Bureau','usa','intel',94,5,'Classified','The game\'s top US cyber agency. Nobody gets in.'],
  ['hsbs','HSBS Bank','gbr','bank',80,4,'Advanced','International bank based in London.'],
  ['bbz','BBZ News','gbr','news',57,3,'Moderate','Britain\'s big public broadcaster.'],
  ['lse','London Stock Exchainge','gbr','stock',82,4,'Advanced','Europe\'s oldest trading floor.'],
  ['nhs','NHZ Digital','gbr','health',59,4,'Moderate','National health records system.'],
  ['dbunk','Deutsche Bunk','deu','bank',79,4,'Advanced','Germany\'s biggest bank.'],
  ['siem','Siemenz Energy','deu','infra',75,4,'Industrial','Turbines, power plants and factory control systems.'],
  ['bnpp','BNB Paribuz','fra','bank',76,4,'Advanced','French banking giant.'],
  ['tottal','TottalEnergies','fra','infra',71,4,'Industrial','Oil, gas and power across three continents.'],
  ['leumy','Bank Leumy','isr','bank',78,4,'Advanced','One of Israel\'s largest banks.'],
  ['chkp','Chek Poynt','isr','tech',93,4,'Classified','Cybersecurity company. Breaking in here is a legend move.'],
  ['ielec','Israil Elektric','isr','infra',76,4,'Industrial','National power company.'],
  ['privat','PrivatBunk','ukr','bank',58,3,'Moderate','Ukraine\'s biggest bank.'],
  ['sonny','Sonny','jpn','tech',76,4,'Complex','Consoles, cameras and a famous history of getting hacked.'],
  ['tse','Tokyo Stock Exchanje','jpn','stock',83,4,'Advanced','Asia\'s biggest stock market.'],
  ['sber','Sberbunk','rus','bank',72,4,'Complex','Russia\'s largest state bank.'],
  ['gazp','Gazpron','rus','infra',74,5,'Industrial','Gas giant. Pipelines across half a continent.'],
  ['yndx','Yandox','rus','tech',70,4,'Complex','Russia\'s search engine and taxi app.'],
  ['mskd','Moskva Signals Directorate','rus','intel',90,5,'Classified','State cyber agency. Runs its own crews.'],
  ['alib','Alibubba','chn','tech',82,5,'Advanced','Online shopping empire.'],
  ['tens','TenSent','chn','social',84,5,'Advanced','Messaging, games and payments in one app.'],
  ['huaw','Huawoi','chn','tech',86,5,'Advanced','Phones and telecom networks worldwide.'],
  ['boc','Bank of Chyna','chn','bank',80,5,'Advanced','State-owned banking giant.'],
  ['mellet','Bank Mellet','irn','bank',55,3,'Moderate','Iran\'s largest bank. Under sanctions.'],
  ['irgov','Iran e-Gov Portall','irn','gov',60,3,'Moderate','Government services portal.'],
  ['ryug','Ryugyong Trade Bank','prk','bank',60,3,'Moderate','Moves the regime\'s money. And stolen crypto.'],
  ['infos','Infosis','ind','tech',68,4,'Complex','IT outsourcing giant.'],
  ['sbi','State Bunk of India','ind','bank',64,4,'Complex','India\'s biggest bank.'],
  ['petro','Petrobraz','bra','infra',62,4,'Industrial','Brazil\'s oil company.'],
  ['nubunk','NuBunk','bra','bank',66,3,'Complex','Hot digital bank with 100 million users.'],
  ['binan','Binanse','are','crypto',74,5,'Complex','World\'s biggest crypto exchange.'],
  ['dubp','Dubay Ports','are','infra',70,4,'Industrial','Shipping and logistics hub.'],
  ['govuk','Gov.YK Portall','gbr','gov',72,4,'Advanced','UK government services portal.'],
  ['bund','Bundes-ID Portal','deu','gov',74,4,'Advanced','German citizen ID system.']
].map(([id,name,c,t,sec,imp,cx,d]) => ({id,name,c,t,sec,imp,cx,d}));
const TARGET = Object.fromEntries(TARGETS.map(t => [t.id, t]));

const RIVALS = [
  {id:'bveil', name:'Black Veil', c:'prk', type:'Government-backed', spec:'Espionage', size:42, rep:78, fin:70, leader:'"Abbess"', glyph:'◆', color:'#FF4057'},
  {id:'ghost', name:'Ghost Protocol', c:'usa', type:'Private', spec:'Penetration testing', size:28, rep:64, fin:76, leader:'Mara Quist', glyph:'◇', color:'#00B8FF'},
  {id:'iron', name:'Iron Shadow', c:'rus', type:'Government-backed', spec:'Infrastructure ops', size:60, rep:82, fin:81, leader:'Colonel Veyr', glyph:'▲', color:'#FF4057'},
  {id:'null', name:'Null Division', c:'bra', type:'Criminal', spec:'Financial schemes', size:19, rep:55, fin:68, leader:'"Zero-Sum"', glyph:'∅', color:'#FFB020'},
  {id:'pgrid', name:'Phantom Grid', c:'chn', type:'Independent', spec:'Data brokerage', size:33, rep:61, fin:59, leader:'Lin "Static" Ao', glyph:'⬡', color:'#00FF9C'},
  {id:'rspec', name:'Red Spectre', c:'irn', type:'Criminal', spec:'Ransom crews', size:25, rep:58, fin:52, leader:'"Hound"', glyph:'✕', color:'#FF4057'},
  {id:'ztrace', name:'Zero Trace', c:'are', type:'Independent', spec:'Anonymity services', size:12, rep:49, fin:44, leader:'unknown', glyph:'○', color:'#8190A3'},
  {id:'night', name:'Nightfall', c:'fra', type:'Hacktivist', spec:'Leaks & exposure', size:37, rep:57, fin:30, leader:'"Vesper"', glyph:'☾', color:'#00B8FF'},
  {id:'dvec', name:'Dark Vector', c:'deu', type:'Criminal', spec:'Corporate espionage', size:22, rep:60, fin:63, leader:'Henrik Sault', glyph:'➤', color:'#FFB020'},
  {id:'score', name:'Silent Core', c:'isr', type:'Government-backed', spec:'Defense & counter-intel', size:30, rep:66, fin:58, leader:'Director Imari', glyph:'■', color:'#00FF9C'}
];
const RIVAL = Object.fromEntries(RIVALS.map(r => [r.id, r]));

const RANKS = {
  good:['Junior Analyst','Cyber Intelligence Specialist','Senior Operator','Team Commander','National Cyber Director','International Cyber Intelligence Leader'],
  evil:['Independent Hacker','Freelance Operator','Underground Group Founder','Cybercrime Organization Leader','International Syndicate Commander','Global Underground Power']
};
const RANK_LEVELS = [1,3,6,10,15,21];

const AVATARS = ['◉','◈','⬢','✦','◭','⌬','⟁','⏣','⛬','☍','⧉','⨀'];
const LOGO_GLYPHS = ['◆','⬡','▲','✕','☾','⟁','⌬','◈','✦','⏣','⧉','∅'];
const LOGO_COLORS = ['#00FF9C','#00B8FF','#FFB020','#FF4057','#C77DFF','#E8EDF4'];
const PERSONALITIES = [
  {id:'methodical', name:'Methodical', desc:'+15% time on all challenges.', },
  {id:'reckless', name:'Reckless', desc:'+20% rewards, but failures hit harder.'},
  {id:'charismatic', name:'Charismatic', desc:'Recruits ask for 15% less salary. Better negotiation.'},
  {id:'analytical', name:'Analytical', desc:'Intelligence costs 25% less. Recon reveals more.'}
];
const MODES = [
  {id:'career', name:'Career', desc:'Long-term progression and organization building. The full experience.'},
  {id:'campaign', name:'Campaign', desc:'Story-driven: storyline contracts appear more often and the clock runs slower.'},
  {id:'free', name:'Free', desc:'Sandbox: 1,000,000 starting credits, failures cost nothing.'}
];

// Mission templates. cat = A..E. Text is and abstract by design.
// Missions. ch = extra puzzle pool (the main stage is always a keyboard hack).
const MISSION_TEMPLATES = {
  good:[
    {cat:'Defense', name:'Defend {T}', desc:'Hackers are inside {T}. Kick them out.', ch:['timing','pattern'], sk:['def','net'], ind:['bank','gov','stock','health','infra','crypto']},
    {cat:'Defense', name:'Restore {T}', desc:'{T} went dark. Get it back online.', ch:['sequence','timing'], sk:['inf','for'], ind:['infra','health']},
    {cat:'Defense', name:'Stop ransomware at {T}', desc:'Ransomware is spreading through {T}. Lock it down.', ch:['pattern','timing'], sk:['mal','def'], ind:['health','gov','bank','infra']},
    {cat:'Intel', name:'Find the leak at {T}', desc:'Secret files from {T} were leaked. Find who did it.', ch:['select','anomaly'], sk:['for','soc'], ind:['gov','intel','tech','news']},
    {cat:'Intel', name:'Unmask the crew hitting {T}', desc:'Someone keeps attacking {T}. Find out who.', ch:['select','pattern'], sk:['dat','soc'], ind:['tech','social','crypto','news']},
    {cat:'Intel', name:'Decode traffic from {T}', desc:'We intercepted messages from {T}. Crack them.', ch:['cipher','sequence'], sk:['cry','net'], ind:['intel','gov','tech']},
    {cat:'Finance', name:'Follow the money at {T}', desc:'Dirty money is moving through {T}. Trace it.', ch:['anomaly','route'], sk:['fin','dat'], ind:['bank','crypto','stock']},
    {cat:'Global', name:'Counter-strike on {T}', desc:'Enemy hackers are operating from {T}. Shut them down.', ch:['route','lock'], sk:['ops','net'], ind:['intel','gov','infra','tech'], big:true}
  ],
  evil:[
    {cat:'Heist', name:'Rob the vault at {T}', desc:'A buyer wants into {T}\'s vault. Get in, grab it, get out.', ch:['lock','sequence'], sk:['net','cry'], ind:['bank','crypto']},
    {cat:'Heist', name:'Steal the database of {T}', desc:'Steal {T}\'s user database for a buyer.', ch:['route','timing'], sk:['for','net'], ind:['social','tech','health','gov']},
    {cat:'Market', name:'Pump & dump via {T}', desc:'Plant a fake story on {T} and cash in.', ch:['select','sequence'], sk:['fin','soc'], ind:['news','stock','social','crypto']},
    {cat:'Espionage', name:'Steal secrets from {T}', desc:'A rival company pays big for {T}\'s secret plans.', ch:['pattern','lock'], sk:['mal','cry'], ind:['tech','infra']},
    {cat:'Espionage', name:'Find an insider at {T}', desc:'Find someone inside {T} who will sell access.', ch:['select','anomaly'], sk:['soc','dat'], ind:['tech','bank','stock','gov','infra']},
    {cat:'Heist', name:'Wipe the logs at {T}', desc:'Erase a client\'s transfers from {T}\'s records.', ch:['cipher','anomaly'], sk:['fin','for'], ind:['bank','crypto','stock']},
    {cat:'Contract', name:'Beat the rivals to {T}', desc:'Three crews want {T}. Be the fastest.', ch:['sequence','timing'], sk:['ops','def'], ind:['crypto','social','news','tech']},
    {cat:'Global', name:'Blackout contract: {T}', desc:'A foreign client wants {T} embarrassed. Big money, big heat.', ch:['route','lock'], sk:['ops','inf'], ind:['infra','gov','intel'], big:true}
  ]
};
const ISSUERS = {
  good:['{C} Cyber Command','{C} Intelligence','Allied Cyber Cell','{C} Emergency Desk'],
  evil:['Broker "Mute"','Fixer Okoro','A voice calling itself "Lantern"','The Dubai Table','Anonymous client (escrowed)','Broker "Kestrel"']
};

const APPROACHES = [
  {id:'stealth', name:'Stealth', desc:'More time on challenges, 20% less reward, half the heat.', time:1.25, reward:0.8, heat:0.5},
  {id:'balanced', name:'Balanced', desc:'Standard tempo, standard payout.', time:1, reward:1, heat:1},
  {id:'aggressive', name:'Aggressive', desc:'Less time, 40% more reward, more heat and attention.', time:0.8, reward:1.4, heat:1.6}
];

const ACHIEVEMENTS = [
  {id:'first', name:'First Contact', desc:'Complete your first mission.'},
  {id:'flawless', name:'Ghost in the Machine', desc:'Finish a mission with a score of 95+.'},
  {id:'five', name:'Operator', desc:'Complete 5 missions.'},
  {id:'twenty', name:'Veteran', desc:'Complete 20 missions.'},
  {id:'rich', name:'Seven Figures', desc:'Hold 1,000,000 credits.'},
  {id:'team', name:'No Longer Alone', desc:'Hire your first employee.'},
  {id:'crew5', name:'Crew', desc:'Have 5 employees.'},
  {id:'skill5', name:'Specialist', desc:'Max out any skill.'},
  {id:'rank3', name:'Rising Name', desc:'Reach rank 3.'},
  {id:'rank6', name:'Legend', desc:'Reach the top rank.'},
  {id:'intel', name:'Know Your Enemy', desc:'Reach full intel on any target.'},
  {id:'typer', name:'Keyboard Storm', desc:'Type 1,000 keys in free-typing mode.'},
  {id:'hq', name:'Moving Up', desc:'Upgrade your headquarters.'},
  {id:'research', name:'Eureka', desc:'Finish a research project.'}
];

const HQS = [
  {name:'Small underground apartment', cost:0, upkeep:40, slots:2, bonus:0, desc:'A desk, a mattress, two monitors and a lot of cables.'},
  {name:'Private hacker office', cost:60000, upkeep:150, slots:4, bonus:2, desc:'Rented floor above a print shop. Real chairs.'},
  {name:'Underground server room', cost:180000, upkeep:400, slots:7, bonus:4, desc:'Racks, cooling, a back door and a generator.'},
  {name:'Professional cyber operations center', cost:450000, upkeep:900, slots:12, bonus:6, desc:'Wall of screens, a watch floor and badge access.'},
  {name:'International headquarters', cost:1100000, upkeep:2000, slots:20, bonus:8, desc:'Glass tower, two time zones, a legal team.'},
  {name:'High-security intelligence facility', cost:2600000, upkeep:4200, slots:32, bonus:11, desc:'Hardened bunker campus. Nothing gets in or out unseen.'}
];

const MARKET_ITEMS = [
  {id:'rig2', cat:'Computers', name:'Sable X2 workstation', price:12000, rarity:'Common', q:2, lvl:1, eff:{score:3}, desc:'Twin-GPU rig. Every challenge scores +3.'},
  {id:'rig3', cat:'Computers', name:'Obsidian Mk.IV tower', price:55000, rarity:'Rare', q:4, lvl:5, eff:{score:6}, desc:'Liquid-cooled monster. +6 challenge score.'},
  {id:'srv1', cat:'Servers', name:'Rented relay cluster', price:20000, rarity:'Common', q:2, lvl:2, eff:{heat:-0.1}, desc:'Bounces your traffic. -10% heat and attention.'},
  {id:'srv2', cat:'Servers', name:'Private bunker rack', price:90000, rarity:'Rare', q:4, lvl:7, eff:{heat:-0.2}, desc:'Off-grid racks. -20% heat and attention.'},
  {id:'hw1', cat:'Hardware', name:'Mechanical keyboard "Tempest"', price:4000, rarity:'Common', q:2, lvl:1, eff:{seq:0.15}, desc:'+15% time on keyboard sequence challenges.'},
  {id:'hw2', cat:'Hardware', name:'Signal analyzer kit', price:16000, rarity:'Uncommon', q:3, lvl:3, eff:{time:0.08}, desc:'+8% time on every challenge.'},
  {id:'sw1', cat:'software', name:'CipherSuite Pro', price:14000, rarity:'Uncommon', q:3, lvl:2, eff:{cipherHint:1}, desc:'Reveals the first letter of every cipher.'},
  {id:'sw2', cat:'software', name:'Lockpick AI', price:30000, rarity:'Rare', q:4, lvl:4, eff:{lockTries:2}, desc:'+2 attempts on lock puzzles.'},
  {id:'sw3', cat:'software', name:'Anomaly Lens', price:22000, rarity:'Uncommon', q:3, lvl:3, eff:{anomHint:1}, desc:'Removes two decoy rows from log analysis.'},
  {id:'sw4', cat:'software', name:'PathFinder overlay', price:26000, rarity:'Uncommon', q:3, lvl:3, eff:{routeHint:1}, desc:'Shows node costs on network routing.'},
  {id:'int1', cat:'Intelligence services', name:'Broker subscription', price:25000, rarity:'Uncommon', q:3, lvl:2, eff:{intelDisc:0.25}, desc:'Intel purchases cost 25% less.'},
  {id:'res1', cat:'Research tools', name:'Sandbox lab license', price:35000, rarity:'Uncommon', q:3, lvl:4, eff:{resSpeed:0.25}, desc:'Research finishes 25% faster.'},
  {id:'emp1', cat:'Employee services', name:'Headhunter retainer', price:18000, rarity:'Uncommon', q:3, lvl:3, eff:{cands:2}, desc:'+2 candidates in every recruitment round.'},
  {id:'dig1', cat:'Digital assets', name:'Zero-day voucher', price:65000, rarity:'Epic', q:5, lvl:6, eff:{reward:0.15}, desc:'Mission rewards +15%.'},
  {id:'prem1', cat:'Premium equipment', name:'Quantum-sim co-processor', price:240000, rarity:'Legendary', q:5, lvl:12, eff:{score:8,time:0.1}, desc:'+8 score and +10% time on everything.'}
];

const RESEARCH = [
  {id:'ai1', cat:'AI intelligence systems', name:'Triage assistant', cost:30000, days:5, lvl:2, eff:{score:2}, desc:'+2 score on all challenges.'},
  {id:'def1', cat:'Defensive security systems', name:'Adaptive barrier model', cost:40000, days:6, lvl:3, eff:{timing:0.2}, desc:'Timing windows 20% wider.'},
  {id:'for1', cat:'Digital forensics', name:'Log correlation engine', cost:45000, days:7, lvl:4, eff:{anomHint:1}, desc:'Removes two decoy rows in log analysis.'},
  {id:'enc1', cat:'Encryption research', name:'Frequency attack toolkit', cost:50000, days:7, lvl:4, eff:{cipherHint:1}, desc:'Reveals the first letter of ciphers.'},
  {id:'net1', cat:'Network monitoring', name:'Passive topology mapper', cost:55000, days:8, lvl:5, eff:{routeHint:1}, desc:'Shows node costs on routing.'},
  {id:'thr1', cat:'Threat prediction', name:'Heat forecaster', cost:70000, days:9, lvl:6, eff:{heat:-0.15}, desc:'-15% heat and attention.'},
  {id:'auto1', cat:'Automated mission analysis', name:'Ops autopilot', cost:90000, days:10, lvl:8, eff:{delegate:10}, desc:'Delegated operations score +10.'},
  {id:'sim1', cat:'Advanced simulation tools', name:'Digital twin range', cost:150000, days:12, lvl:10, eff:{time:0.12,score:3}, desc:'+12% time and +3 score.'}
];

const TOKENS = [
  {sym:'BMC', name:'Bimcoin', p:64000, vol:0.03},
  {sym:'ETN', name:'Etherion', p:3200, vol:0.04},
  {sym:'SLN', name:'Solanna', p:140, vol:0.06},
  {sym:'XRB', name:'Ripel', p:0.62, vol:0.07},
  {sym:'DGC', name:'Dogcoin', p:0.18, vol:0.12}
];

const FIRST = ['Mira','Jonas','Aiko','Tomas','Leila','Viktor','Sana','Dario','Noor','Elias','Katya','Rafael','Ines','Oskar','Yuki','Amara','Felix','Zara','Ivo','Lena','Kofi','Mateo','Ilse','Ren'];
const LAST = ['Varga','Okafor','Lindqvist','Moreau','Haddad','Petrov','Tanaka','Reyes','Kovac','Brandt','Ashani','Delacroix','Novak','Ferreira','Halloran','Sato','Mbeki','Ostrova','Quist','Ilyin'];
const HANDLES = ['wraith','nullbyte','kestrel','glitch','vanta','socket','m0th','pilot','cinder','echo','lattice','frost','rook','cipher','drift','static','ion','hex','nomad','loom','spline','vesper','quill','tarn'];
const ROLES = [
  {id:'net', name:'Network Specialist'},{id:'dat', name:'Intelligence Analyst'},{id:'cry', name:'Cryptography Specialist'},
  {id:'for', name:'Digital Forensics Expert'},{id:'mal', name:'Software Developer'},{id:'def', name:'Security Engineer'},
  {id:'inf', name:'Infrastructure Defense Specialist'},{id:'fin', name:'Financial Analyst'},{id:'ops', name:'Operations Manager'},{id:'soc', name:'Research Specialist'}
];
const TRAITS = ['Loyal','Ambitious','Greedy','Unreliable','Brilliant','Difficult','Steady','Paranoid'];

// World event pool. eff is applied by EventEngine.
const EVENTS = [
  {id:'bank', title:'International banking crisis', body:'{C}\'s banking sector reports a major cyber incident. Bank security tightens worldwide.', kind:'crisis', eff:{ind:'bank', sec:+6, market:-0.08, missions:'bank'}},
  {id:'grid', title:'Regional infrastructure emergency', body:'An electricity network in {C} suffers a disruption. Emergency contracts open.', kind:'crisis', eff:{ind:'infra', sec:+4, missions:'infra', stab:-6}},
  {id:'leak', title:'Intelligence leak', body:'Secret files tied to {C} spill onto darknet boards. Intel prices drop for a while.', kind:'intel', eff:{intelPrice:-0.3, stab:-4}},
  {id:'war', title:'Cyber war escalation', body:'{C} and {C2} enter a major cyber conflict. Government and intelligence targets go on high alert.', kind:'war', eff:{ind:'gov', sec:+5, tension:+15, missions:'gov', market:-0.05}},
  {id:'synd', title:'Underground syndicate expansion', body:'{R} expands into {C}. Underground competition heats up.', kind:'rival', eff:{rival:+6}},
  {id:'crash', title:'Token collapse', body:'{K} loses a third of its value overnight after an exchange scandal.', kind:'market', eff:{crash:true}},
  {id:'boom', title:'Token rally', body:'{K} rallies hard on rumours of a sovereign fund buying in.', kind:'market', eff:{boom:true}},
  {id:'newgrp', title:'New hacker crew surfaces', body:'A previously unknown crew claims an operation against a target in {C}.', kind:'rival', eff:{attention:+3}},
  {id:'polit', title:'Political crisis', body:'{C}\'s government faces a confidence vote. Ministries scramble to lock down systems.', kind:'crisis', eff:{stab:-10, ind:'gov', sec:+3}},
  {id:'peace', title:'Cyber accord signed', body:'{C} and {C2} sign a cyber non-aggression accord. Tensions ease.', kind:'diplo', eff:{tension:-15}},
  {id:'patch', title:'Global patch wave', body:'Vendors push a huge patch cycle. Security levels rise across the board.', kind:'tech', eff:{allsec:+3}},
  {id:'sale', title:'Black-market fire sale', body:'A broker is liquidating stock. Darknet prices drop 20% for a few days.', kind:'market', eff:{price:-0.2}},
  {id:'shortage', title:'Hardware shortage', body:'foundry delays push equipment prices up 25%.', kind:'market', eff:{price:+0.25}}
];

// Decorative pseudo-code for free-typing mode. Non-executable, invented API.
const FREE_CODE = `// gh::sim — decorative output, not executable
import { lattice, veil, pulse } from "@ghost/sim-core";
const node = lattice.spawn({ sector: 7, mask: veil.random() });
for (let i = 0; i < node.depth; i++) {
  pulse.emit(node.layer[i], { phase: i * 0.618 });
  if (node.layer[i].barrier) node.layer[i].barrier.shimmer();
}
await veil.handshake(node, { cipher: "ORCHID-256-SIM", rounds: 12 });
struct Packet { u32 seq; u8 ttl; char tag[8]; };
fn route(graph: &Mesh, from: Id, to: Id) -> Path { graph.weave(from, to).calm() }
>> mapping sector grid ........ [ OK ]
>> spectral index ............. 0x7F3A 0x1C08 0xEE21
SELECT ghost_id, drift FROM simulation.ledger WHERE drift > 0.42 ORDER BY drift DESC;
def shimmer(layer):
    return [cell ^ 0xA5 for cell in layer.cells if cell.awake]
#pragma lattice unroll(4)
while (veil.listening()) { echo.trace(); drift.settle(); }
>> uplink to sim-relay 04 ..... handshake ACK
const map = new Map(Object.entries(sector.heat));
map.forEach((v, k) => console.log(\`\${k} :: \${(v*100).toFixed(1)}%\`));
module orchid { export const bloom = (s) => s.split("").reverse().join(""); }
>> rendering noise field ...... ████████░░ 82%
let entropy = Σ(p_i · log₂(1/p_i)); // purely cosmetic
class Specter extends Process { wake(){ this.state = "humming"; } }
>> decoy layer 3 dissolved .... ok
fn main() { let mesh = Mesh::dream(64); mesh.breathe(); }
`;
