// ===== GLOBAL HACKER :: static world data (all fictional) =====
const SKILLS = [
  {id:'net', name:'Network Intelligence', short:'NET', desc:'Map fictional networks and plot clean routes.'},
  {id:'for', name:'Digital Forensics', short:'FOR', desc:'Read logs and trace anomalies in game datasets.'},
  {id:'cry', name:'Cryptography', short:'CRY', desc:'Crack in-game ciphers and lock puzzles.'},
  {id:'mal', name:'Malware Analysis', short:'MAL', desc:'Spot hostile signatures in symbol grids.'},
  {id:'def', name:'System Defense', short:'DEF', desc:'Hold barriers and react under pressure.'},
  {id:'soc', name:'Social Engineering Sim', short:'SOC', desc:'Read people and identify the right contact.'},
  {id:'fin', name:'Financial Intelligence', short:'FIN', desc:'Follow fictional money trails.'},
  {id:'inf', name:'Infrastructure Security', short:'INF', desc:'Understand grids, rails and control rooms.'},
  {id:'dat', name:'Data Analysis', short:'DAT', desc:'Find patterns hidden in noise.'},
  {id:'ops', name:'Operational Planning', short:'OPS', desc:'Timing, tempo and keyboard discipline.'}
];
const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));

const COUNTRIES = [
  {id:'arv', name:'Arventa Federation', bloc:'Atlantic Concord', cities:['Port Calder','Vesna','New Harlow'], stability:78, cyber:84, economy:90, tech:88, intel:86, infra:82, tension:34, color:'#00B8FF',
   blurb:'Wealthy federal democracy and financial hub. Hosts several of the world\'s largest fictional banks.', poly:'120,110 230,90 290,130 280,200 210,240 140,220 100,170'},
  {id:'sol', name:'Solenne', bloc:'Atlantic Concord', cities:['Lyrenne','Marchault','Saint-Ives-sur-Mer'], stability:72, cyber:76, economy:74, tech:79, intel:70, infra:80, tension:28, color:'#00B8FF',
   blurb:'Old republic with a dense power grid and a famously stubborn energy regulator.', poly:'300,140 360,120 400,150 390,210 330,225 295,195'},
  {id:'ost', name:'Ostmark', bloc:'Atlantic Concord', cities:['Kessel','Brann','Vöhringen'], stability:80, cyber:81, economy:82, tech:84, intel:72, infra:86, tension:26, color:'#00B8FF',
   blurb:'Industrial powerhouse. Rail and logistics networks are its pride and its weak point.', poly:'410,100 470,85 500,120 490,170 430,180 405,145'},
  {id:'mer', name:'Meridian Isles', bloc:'Atlantic Concord', cities:['Coralport','Saltmere','Isla Verde'], stability:66, cyber:58, economy:61, tech:60, intel:44, infra:52, tension:22, color:'#00B8FF',
   blurb:'Island state and offshore finance haven. Fast money, thin security.', poly:'210,300 260,290 280,320 255,350 215,345'},
  {id:'nov', name:'Novaskaya Republic', bloc:'Eastern Compact', cities:['Gorodin','Varensk','Mirograd'], stability:61, cyber:82, economy:63, tech:74, intel:90, infra:70, tension:71, color:'#FF4057',
   blurb:'Vast republic with a formidable intelligence apparatus and frosty relations with the Concord.', poly:'520,70 680,55 740,100 720,170 620,190 540,160 510,115'},
  {id:'tav', name:'Tavrin', bloc:'Eastern Compact', cities:['Teshkar','Ulvan','Dorrin'], stability:49, cyber:55, economy:47, tech:52, intel:61, infra:58, tension:63, color:'#FF4057',
   blurb:'Strategic corridor state. Its telecom backbone carries half the region\'s traffic.', poly:'520,180 590,195 600,250 550,275 505,240'},
  {id:'kar', name:'Karthos', bloc:'Eastern Compact', cities:['Askel','Myrrh Bay','Ostrava Nova'], stability:44, cyber:68, economy:51, tech:59, intel:79, infra:49, tension:76, color:'#FF4057',
   blurb:'Militarised state run by its intelligence directorate. Exports talent to rival groups.', poly:'610,200 680,190 710,240 670,290 615,270'},
  {id:'zhe', name:'Zhenhai Commonwealth', bloc:'Pacific Sphere', cities:['Haiyun','Linshan','Taoport'], stability:74, cyber:87, economy:86, tech:92, intel:83, infra:84, tension:52, color:'#FFB020',
   blurb:'Technology superpower. Its social platforms and chip foundries shape the world.', poly:'760,110 860,100 910,150 890,220 800,235 750,180'},
  {id:'lum', name:'Lumeria', bloc:'Pacific Sphere', cities:['Aurel','Port Senna','Kavi'], stability:69, cyber:63, economy:66, tech:71, intel:52, infra:64, tension:38, color:'#FFB020',
   blurb:'Rapidly digitising archipelago with ambitious health and transit systems.', poly:'820,270 880,260 910,300 880,345 825,335'},
  {id:'qad', name:'Qadir Emirates', bloc:'Non-aligned', cities:['Al-Saqr','Rimah','Dunescape'], stability:70, cyber:71, economy:88, tech:73, intel:68, infra:77, tension:44, color:'#8190A3',
   blurb:'Neutral broker state with sovereign wealth to spare. Everybody\'s money passes through here.', poly:'470,250 500,240 540,290 500,340 450,320 440,280'}
];
const COUNTRY = Object.fromEntries(COUNTRIES.map(c => [c.id, c]));
const TENSIONS = [['arv','nov'],['ost','kar'],['zhe','arv'],['tav','sol'],['kar','qad'],['nov','zhe']];

const INDUSTRIES = {
  bank:'Banking', gov:'Government', news:'News media', crypto:'Crypto exchange', stock:'Stock market', infra:'Infrastructure',
  tech:'Technology', social:'Social network', private:'Private organization', intel:'Intelligence agency', health:'Healthcare', rival:'Hacker group'
};

// Abstract vulnerability traits. Pure game attributes, no real-world meaning.
const VULNS = [
  'Legacy gateway','Understaffed night shift','Over-trusting vendor portal','Fragmented monitoring','Rushed migration',
  'Shadow IT sprawl','Weak key rotation','Insider friction','Outdated audit trail','Single point of failure',
  'Noisy alerting','Poor segmentation (abstract)','Exposed staff directory','Unpatched simulation node'
];

// t: industry, imp: importance 1-5
const TARGETS = [
  {id:'gnb', name:'Global National Bank', c:'arv', t:'bank', sec:85, imp:5, cx:'Advanced', d:'Flagship retail and investment bank of Arventa. Moves a fictional third of the federation\'s capital every day.'},
  {id:'amda', name:'Arventa Ministry of Digital Affairs', c:'arv', t:'gov', sec:79, imp:4, cx:'Advanced', d:'Runs the federation\'s e-government portal and citizen identity registry.'},
  {id:'helix', name:'Helix Dynamics', c:'arv', t:'tech', sec:74, imp:4, cx:'Complex', d:'Cloud and robotics conglomerate with a sprawling partner network.'},
  {id:'sga', name:'Solenne Grid Authority', c:'sol', t:'infra', sec:71, imp:5, cx:'Industrial', d:'Operates the national electricity network across forty fictional regions.'},
  {id:'lyre', name:'Le Courant Lyrenne', c:'sol', t:'news', sec:48, imp:3, cx:'Moderate', d:'Solenne\'s oldest newspaper, now a sprawling digital newsroom.'},
  {id:'cms', name:'Clinique Marchault System', c:'sol', t:'health', sec:58, imp:4, cx:'Moderate', d:'Hospital network serving three million fictional patients.'},
  {id:'orn', name:'Ostmark Rail Network', c:'ost', t:'infra', sec:76, imp:5, cx:'Industrial', d:'Signalling and scheduling backbone for the continent\'s busiest rail lines.'},
  {id:'kbx', name:'Kessel Börse', c:'ost', t:'stock', sec:83, imp:5, cx:'Advanced', d:'Ostmark\'s stock exchange. Microsecond trading, ancient back office.'},
  {id:'brw', name:'Brann Werke', c:'ost', t:'private', sec:66, imp:3, cx:'Complex', d:'Defence-adjacent engineering firm with a long list of secrets.'},
  {id:'cvault', name:'CoralVault Exchange', c:'mer', t:'crypto', sec:52, imp:3, cx:'Moderate', d:'Offshore crypto exchange listing every token nobody else will.'},
  {id:'sbt', name:'Saltmere Bank & Trust', c:'mer', t:'bank', sec:49, imp:3, cx:'Moderate', d:'Discreet private bank. Asks few questions, keeps fewer records.'},
  {id:'ncx', name:'Novaskaya Central Exchange', c:'nov', t:'stock', sec:78, imp:4, cx:'Advanced', d:'State-controlled exchange and sanctions-evasion rumour mill.'},
  {id:'fsd', name:'Federal Signals Directorate', c:'nov', t:'intel', sec:94, imp:5, cx:'Classified', d:'Novaskaya\'s signals intelligence service. Nobody gets in. Officially.'},
  {id:'mirt', name:'Mirograd Telecom', c:'nov', t:'tech', sec:69, imp:4, cx:'Complex', d:'National carrier with a habit of buying smaller carriers.'},
  {id:'tst', name:'Tavrin State Telecom', c:'tav', t:'infra', sec:57, imp:4, cx:'Industrial', d:'Backbone carrier for the regional corridor.'},
  {id:'tmi', name:'Tavrin Ministry of Interior', c:'tav', t:'gov', sec:61, imp:3, cx:'Moderate', d:'Police, borders and a famously leaky records office.'},
  {id:'kid', name:'Karthos Intelligence Directorate', c:'kar', t:'intel', sec:88, imp:5, cx:'Classified', d:'The real government of Karthos. Runs proxy hacker crews.'},
  {id:'askb', name:'Askel Commercial Bank', c:'kar', t:'bank', sec:54, imp:3, cx:'Moderate', d:'Bank of choice for the directorate\'s front companies.'},
  {id:'pulse', name:'Pulse Social', c:'zhe', t:'social', sec:81, imp:5, cx:'Advanced', d:'Two billion fictional users. The world\'s favourite feed.'},
  {id:'zfab', name:'Zhenhai Silicon Foundry', c:'zhe', t:'tech', sec:86, imp:5, cx:'Advanced', d:'Fabricates most of the world\'s advanced chips. Paranoid by design.'},
  {id:'hgx', name:'Haiyun Gold Exchange', c:'zhe', t:'crypto', sec:72, imp:4, cx:'Complex', d:'Regulated digital asset exchange with suspicious volume spikes.'},
  {id:'lhn', name:'Lumeria Health Network', c:'lum', t:'health', sec:55, imp:4, cx:'Moderate', d:'National digital health record system, rolled out in a hurry.'},
  {id:'aurt', name:'Aurel Transit Authority', c:'lum', t:'infra', sec:51, imp:3, cx:'Moderate', d:'Smart-ticketing and metro control for Lumeria\'s capital.'},
  {id:'qsf', name:'Qadir Sovereign Fund', c:'qad', t:'private', sec:80, imp:5, cx:'Advanced', d:'Half a trillion fictional credits in assets and a very private board.'},
  {id:'rimn', name:'Rimah News Network', c:'qad', t:'news', sec:59, imp:3, cx:'Moderate', d:'Pan-regional broadcaster. Every side accuses it of working for the other.'},
  {id:'orbit', name:'Orbit Messenger', c:'qad', t:'social', sec:68, imp:4, cx:'Complex', d:'Encrypted messenger favoured by journalists and fixers alike.'},
  {id:'nexw', name:'Nexus Wire', c:'arv', t:'news', sec:62, imp:3, cx:'Moderate', d:'Global newswire. If it happened, Nexus Wire had it first.'},
  {id:'vhold', name:'Vantor Holdings', c:'mer', t:'private', sec:60, imp:3, cx:'Complex', d:'Shell-company factory with a client list that would end careers.'}
];
const TARGET = Object.fromEntries(TARGETS.map(t => [t.id, t]));

const RIVALS = [
  {id:'bveil', name:'Black Veil', c:'kar', type:'Government-backed', spec:'Espionage', size:42, rep:78, fin:70, leader:'"Abbess"', glyph:'◆', color:'#FF4057'},
  {id:'ghost', name:'Ghost Protocol', c:'arv', type:'Private', spec:'Penetration testing', size:28, rep:64, fin:76, leader:'Mara Quist', glyph:'◇', color:'#00B8FF'},
  {id:'iron', name:'Iron Shadow', c:'nov', type:'Government-backed', spec:'Infrastructure ops', size:60, rep:82, fin:81, leader:'Colonel Veyr', glyph:'▲', color:'#FF4057'},
  {id:'null', name:'Null Division', c:'mer', type:'Criminal', spec:'Financial schemes', size:19, rep:55, fin:68, leader:'"Zero-Sum"', glyph:'∅', color:'#FFB020'},
  {id:'pgrid', name:'Phantom Grid', c:'zhe', type:'Independent', spec:'Data brokerage', size:33, rep:61, fin:59, leader:'Lin "Static" Ao', glyph:'⬡', color:'#00FF9C'},
  {id:'rspec', name:'Red Spectre', c:'tav', type:'Criminal', spec:'Ransom crews (fictional)', size:25, rep:58, fin:52, leader:'"Hound"', glyph:'✕', color:'#FF4057'},
  {id:'ztrace', name:'Zero Trace', c:'qad', type:'Independent', spec:'Anonymity services', size:12, rep:49, fin:44, leader:'unknown', glyph:'○', color:'#8190A3'},
  {id:'night', name:'Nightfall', c:'sol', type:'Hacktivist', spec:'Leaks & exposure', size:37, rep:57, fin:30, leader:'"Vesper"', glyph:'☾', color:'#00B8FF'},
  {id:'dvec', name:'Dark Vector', c:'ost', type:'Criminal', spec:'Corporate espionage', size:22, rep:60, fin:63, leader:'Henrik Sault', glyph:'➤', color:'#FFB020'},
  {id:'score', name:'Silent Core', c:'lum', type:'Government-backed', spec:'Defense & counter-intel', size:30, rep:66, fin:58, leader:'Director Imari', glyph:'■', color:'#00FF9C'}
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

// Mission templates. cat = A..E. Text is fictional and abstract by design.
const MISSION_TEMPLATES = {
  good:[
    {cat:'National Defense', name:'Shield {T}', desc:'A hostile crew is probing {T}. Hold the perimeter and seal the simulated breach before data is lost.', ch:['timing','route','lock'], sk:['def','net'], ind:['bank','gov','stock','health','infra']},
    {cat:'National Defense', name:'Restore {T}', desc:'{T} reports a simulated disruption. Trace the fault, isolate the compromised node and bring services back.', ch:['anomaly','route','sequence'], sk:['inf','for'], ind:['infra','health']},
    {cat:'National Defense', name:'Ransomware drill at {T}', desc:'A fictional ransomware strain is spreading in {T}\'s simulation range. Identify the signature and lock it out.', ch:['pattern','lock','timing'], sk:['mal','def'], ind:['health','gov','bank','infra']},
    {cat:'Intelligence Operations', name:'Trace the leak at {T}', desc:'Classified fictional files from {T} surfaced on a darknet board. Find which account moved them.', ch:['anomaly','select','cipher'], sk:['for','soc'], ind:['gov','intel','private','news']},
    {cat:'Intelligence Operations', name:'Unmask the crew behind {T}', desc:'An unknown group keeps hitting {T}. Correlate the clues and identify the actor.', ch:['select','pattern','anomaly'], sk:['dat','soc'], ind:['tech','social','crypto','news']},
    {cat:'Intelligence Operations', name:'Decode intercept from {T}', desc:'Our listening post captured traffic attributed to {T}. Break the cipher and report the contents.', ch:['cipher','lock','sequence'], sk:['cry','net'], ind:['intel','gov','tech']},
    {cat:'Corporate Espionage', name:'Insider audit at {T}', desc:'{T} suspects an insider is selling secrets. Audit the fictional logs and expose the pattern.', ch:['anomaly','pattern','select'], sk:['for','dat'], ind:['tech','private','bank','stock']},
    {cat:'Financial Intelligence', name:'Follow the money at {T}', desc:'Suspicious fictional transfers keep passing through {T}. Map the flow and flag the shell accounts.', ch:['route','anomaly','cipher'], sk:['fin','dat'], ind:['bank','crypto','stock','private']},
    {cat:'Global Conflict', name:'Counter-op: {T}', desc:'Foreign operators are staging from {T}. Coordinate with allied agencies and disrupt their simulated staging nodes.', ch:['route','sequence','lock','timing'], sk:['ops','net'], ind:['intel','gov','infra','tech'], big:true}
  ],
  evil:[
    {cat:'Underground Operations', name:'Black-market contract: {T}', desc:'A broker wants proof-of-access to {T}\'s fictional vault. Get in, grab the token, get out.', ch:['route','lock','sequence'], sk:['net','cry'], ind:['bank','crypto','private']},
    {cat:'Underground Operations', name:'Data heist: {T}', desc:'Lift a simulated customer archive from {T} for a buyer who pays in untraceable tokens.', ch:['anomaly','route','timing'], sk:['for','net'], ind:['social','tech','health','gov']},
    {cat:'Underground Operations', name:'Market squeeze via {T}', desc:'Nudge fictional market sentiment by planting a story in {T}. Pure game manipulation, pure profit.', ch:['select','sequence','pattern'], sk:['fin','soc'], ind:['news','stock','social','crypto']},
    {cat:'Underground Operations', name:'Pressure play on {T}', desc:'A story contract: lean on {T}\'s board with fabricated leverage. Choices matter more than skill here.', ch:['select','cipher','timing'], sk:['soc','ops'], ind:['private','bank','news']},
    {cat:'Corporate Espionage', name:'Steal the blueprint at {T}', desc:'A rival corp will pay handsomely for {T}\'s fictional prototype files.', ch:['pattern','lock','route'], sk:['mal','cry'], ind:['tech','private']},
    {cat:'Corporate Espionage', name:'Insider recruitment at {T}', desc:'Identify a disgruntled (fictional) employee inside {T} who might sell access.', ch:['select','anomaly','sequence'], sk:['soc','dat'], ind:['tech','bank','stock','gov','infra']},
    {cat:'Underground Operations', name:'Ghost the ledgers at {T}', desc:'Rewrite the simulated audit trail at {T} so a client\'s transfers vanish.', ch:['cipher','anomaly','lock'], sk:['fin','for'], ind:['bank','crypto','stock']},
    {cat:'Underground Operations', name:'Outbid the rivals for {T}', desc:'Three crews want the {T} contract. Prove you\'re fastest in a head-to-head sprint.', ch:['sequence','timing','pattern'], sk:['ops','def'], ind:['crypto','social','news','tech']},
    {cat:'Global Conflict', name:'Proxy war contract: {T}', desc:'A foreign patron wants {T} embarrassed during a crisis. Big money, big heat.', ch:['route','lock','anomaly','timing'], sk:['ops','inf'], ind:['infra','gov','intel'], big:true}
  ]
};

const ISSUERS = {
  good:['{C} National Cyber Command','{C} Intelligence Liaison','Office of Digital Resilience ({C})','Concord Joint Cyber Cell','{C} Emergency Response Desk'],
  evil:['Broker "Mute"','Fixer Okoro','A voice calling itself "Lantern"','The Saltmere Table','Anonymous client (escrowed)','Broker "Kestrel"']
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
  {id:'srv1', cat:'Servers', name:'Rented relay cluster', price:20000, rarity:'Common', q:2, lvl:2, eff:{heat:-0.1}, desc:'Bounces your fictional traffic. -10% heat and attention.'},
  {id:'srv2', cat:'Servers', name:'Private bunker rack', price:90000, rarity:'Rare', q:4, lvl:7, eff:{heat:-0.2}, desc:'Off-grid racks. -20% heat and attention.'},
  {id:'hw1', cat:'Hardware', name:'Mechanical keyboard "Tempest"', price:4000, rarity:'Common', q:2, lvl:1, eff:{seq:0.15}, desc:'+15% time on keyboard sequence challenges.'},
  {id:'hw2', cat:'Hardware', name:'Signal analyzer kit', price:16000, rarity:'Uncommon', q:3, lvl:3, eff:{time:0.08}, desc:'+8% time on every challenge.'},
  {id:'sw1', cat:'Fictional software', name:'CipherSuite Pro', price:14000, rarity:'Uncommon', q:3, lvl:2, eff:{cipherHint:1}, desc:'Reveals the first letter of every cipher.'},
  {id:'sw2', cat:'Fictional software', name:'Lockpick AI (sim)', price:30000, rarity:'Rare', q:4, lvl:4, eff:{lockTries:2}, desc:'+2 attempts on lock puzzles.'},
  {id:'sw3', cat:'Fictional software', name:'Anomaly Lens', price:22000, rarity:'Uncommon', q:3, lvl:3, eff:{anomHint:1}, desc:'Removes two decoy rows from log analysis.'},
  {id:'sw4', cat:'Fictional software', name:'PathFinder overlay', price:26000, rarity:'Uncommon', q:3, lvl:3, eff:{routeHint:1}, desc:'Shows node costs on network routing.'},
  {id:'int1', cat:'Intelligence services', name:'Broker subscription', price:25000, rarity:'Uncommon', q:3, lvl:2, eff:{intelDisc:0.25}, desc:'Intel purchases cost 25% less.'},
  {id:'res1', cat:'Research tools', name:'Sandbox lab license', price:35000, rarity:'Uncommon', q:3, lvl:4, eff:{resSpeed:0.25}, desc:'Research finishes 25% faster.'},
  {id:'emp1', cat:'Employee services', name:'Headhunter retainer', price:18000, rarity:'Uncommon', q:3, lvl:3, eff:{cands:2}, desc:'+2 candidates in every recruitment round.'},
  {id:'dig1', cat:'Digital assets', name:'Zero-day voucher (fictional)', price:65000, rarity:'Epic', q:5, lvl:6, eff:{reward:0.15}, desc:'Mission rewards +15%.'},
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
  {sym:'NXC', name:'NexCoin', p:420, vol:0.03},
  {sym:'VLT', name:'Voltaire', p:58, vol:0.05},
  {sym:'GHO', name:'GhostChain', p:3.2, vol:0.09},
  {sym:'ZHN', name:'Zhenbit', p:1210, vol:0.025},
  {sym:'SALT', name:'SaltToken', p:0.84, vol:0.12}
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
  {id:'bank', title:'International banking crisis', body:'{C}\'s banking sector reports a major simulated cyber incident. Bank security tightens worldwide.', kind:'crisis', eff:{ind:'bank', sec:+6, market:-0.08, missions:'bank'}},
  {id:'grid', title:'Regional infrastructure emergency', body:'A fictional electricity network in {C} suffers a simulated disruption. Emergency contracts open.', kind:'crisis', eff:{ind:'infra', sec:+4, missions:'infra', stab:-6}},
  {id:'leak', title:'Intelligence leak', body:'Confidential fictional files tied to {C} spill onto darknet boards. Intel prices drop for a while.', kind:'intel', eff:{intelPrice:-0.3, stab:-4}},
  {id:'war', title:'Cyber war escalation', body:'{C} and {C2} enter a major simulated cyber conflict. Government and intelligence targets go on high alert.', kind:'war', eff:{ind:'gov', sec:+5, tension:+15, missions:'gov', market:-0.05}},
  {id:'synd', title:'Underground syndicate expansion', body:'{R} expands into {C}. Underground competition heats up.', kind:'rival', eff:{rival:+6}},
  {id:'crash', title:'Token collapse', body:'{K} loses a third of its value overnight after a fictional exchange scandal.', kind:'market', eff:{crash:true}},
  {id:'boom', title:'Token rally', body:'{K} rallies hard on rumours of a sovereign fund buying in.', kind:'market', eff:{boom:true}},
  {id:'newgrp', title:'New hacker crew surfaces', body:'A previously unknown crew claims an operation against a fictional target in {C}.', kind:'rival', eff:{attention:+3}},
  {id:'polit', title:'Political crisis', body:'{C}\'s government faces a confidence vote. Ministries scramble to lock down systems.', kind:'crisis', eff:{stab:-10, ind:'gov', sec:+3}},
  {id:'peace', title:'Cyber accord signed', body:'{C} and {C2} sign a fictional cyber non-aggression accord. Tensions ease.', kind:'diplo', eff:{tension:-15}},
  {id:'patch', title:'Global patch wave', body:'Vendors push a huge simulated patch cycle. Security levels rise across the board.', kind:'tech', eff:{allsec:+3}},
  {id:'sale', title:'Black-market fire sale', body:'A broker is liquidating stock. Darknet prices drop 20% for a few days.', kind:'market', eff:{price:-0.2}},
  {id:'shortage', title:'Hardware shortage', body:'Fictional foundry delays push equipment prices up 25%.', kind:'market', eff:{price:+0.25}}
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
