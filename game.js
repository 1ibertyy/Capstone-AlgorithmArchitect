const storyEvents = {
    4: {
        title: "SHADOW PAC AD BUY", 
        img: "assets/hood.png",
        desc: "A political dark money group wants to run targeted ads on the platform. The content is divisive but it is legal. They are offering $500k cash and say they have friends in high places.",
        choices: [
            { text: "TAKE THE MONEY ($500k)", effect: { cash: 500000, reality: 20, trust: -5 } },
            { text: "DECLINE (Safe)", effect: { cash: 0, reality: -5, trust: 5 } }
        ]
    },
    5: {
        title: "DEEPFAKE GOES VIRAL", 
        img: "assets/duality-mask.png", 
        desc: "An AI generated video of the opposition candidate is spreading fast. Your engineers flagged it as fake. It is driving record engagement and ad revenue. The call is yours.",
        choices: [
            { text: "LET IT TREND (Ad Money)", effect: { reality: 30, trust: -15, cash: 300000 } },
            { text: "TAKE IT DOWN (Lose Money)", effect: { reality: -15, trust: 10, cash: -150000 } }
        ]
    },
    6: {
        title: "CRITICAL ALERT: DDOS ATTACK",
        img: "assets/cowled.png", 
        desc: "A hacktivist group is flooding the servers with junk traffic. Everything is going down. You have 15 seconds to stop it.",
        isMinigame: true
    },
    10: { sender: 'growth', text: "Primaries just kicked off and the bots are everywhere. I know I know. But engagement is through the roof right now. You want me to shut the backdoor or just let it run?" },
    
    18: {
        title: "CONGRESSIONAL SUBPOENA",
        img: "assets/thought-bubble.png",
        desc: "A former engineer leaked docs showing the algorithm was tuned to push outrage and suppress fact checkers. Congress is calling it an attack on democracy. Advertisers are watching.",
        choices: [
            { text: "DENY AND LOBBY", effect: { reality: 15, trust: -20, cash: -100000 } },
            { text: "APOLOGIZE AND FIX IT", effect: { reality: -30, trust: 15, cash: -400000 } }
        ]
    },
    20: { sender: 'reception', text: "There are riots outside three counting centers. People are saying our platform is where it all started. I don't know who else to tell you this. It's just me left." },
    23: { sender: 'growth', text: "Election eve. Whatever happens tomorrow we built the machine that got them here. Numbers look great by the way." }
};

function getRandomItems(arr, count) {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

function gameLogic() {
    return {
        phase: 0, systemBooted: false, showWelcome: false, currentEvent: null, activeMessage: null, showSirInfo: false,
        ceoName: '', companyName: '', logoBg: '#3498db', logoBg2: '#8e44ad', logoColor: '#ffffff', logoStyle: 'letter', brandColor: '#ffffff',
        
        logoX: 0, logoY: 0, logoScale: 1.0, 
        isDraggingLogo: false, dragStartX: 0, dragStartY: 0,
        startDrag(e) {
            this.isDraggingLogo = true;
            let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            let clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
            this.dragStartX = clientX - this.logoX;
            this.dragStartY = clientY - this.logoY;
        },
        doDrag(e) {
            if (!this.isDraggingLogo) return;
            e.preventDefault(); 
            let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            let clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
            this.logoX = clientX - this.dragStartX;
            this.logoY = clientY - this.dragStartY;
        },
        stopDrag() {
            this.isDraggingLogo = false;
        },
        cash: 500000, publicTrust: 50, trustHistory: [50], price: 8, realityDistortion: 0, 
        month: 1, year: 1, totalCycles: 0, maxCycles: 24,
        isBoosted: false, boostUnlocked: false, segments: [], salesHistory: [], showAdvancedSettings: false, gameMode: 'acquire', processorWarning: false, 
        
        trends: ['#MorningCoffee', '#TechNews', '#DailyCute'],
        topPages: ['BakingDaily', 'TechInsider', 'CatMemes'],
        
        currentStories: [], dragSrcIndex: null, storiesHandled: false,

        staff: {
            growth: { name: "Steven", role: "Head of Growth", img: "assets/steven.png" },
            reception: {name: "Grace", role: "Receptionist", img: "assets/grace.png"}
        },
        
        audio: {
            titleMusic: new Audio('assets/bgm_title.ogg'), gameMusic: new Audio('assets/bgm_game.ogg'), click: new Audio('assets/sfx_click.ogg'), boost: new Audio('assets/sfx_boost.ogg'), ping: new Audio('assets/ping.mp3')
        },
        generateHeadlines() {
    const scripted = this.generateHeadline();
    const fillers = [
        "Celebrity scandal dominates feeds for 48 hours.",
        "Viral trend causes localized internet slowdowns.",
        "New platform update rolls out to mixed reviews.",
        "Memes about the economy outpace actual financial news.",
        "Tech sector layoffs begin trending on the platform.",
        "Local election results drive engagement spike.",
        "Streaming service drop causes massive buzz.",
        "Creator strike over algorithm changes gains traction."
    ];
    const shuffled = [...fillers].sort(() => 0.5 - Math.random());
    return [
        { text: scripted, label: "TOP STORY" },
        { text: shuffled[0], label: "TRENDING" },
        { text: shuffled[1], label: "BURIED" }
    ];
},

dragStart(index) {
    this.dragSrcIndex = index;
},

dragOver(index) {
    if (this.dragSrcIndex === null || this.dragSrcIndex === index) return;
    const stories = [...this.currentStories];
    const dragged = stories.splice(this.dragSrcIndex, 1)[0];
    stories.splice(index, 0, dragged);
    this.currentStories = stories;
    this.dragSrcIndex = index;
},

dragEnd() {
    this.dragSrcIndex = null;
},
        // MINIGAME
        minigameActive: false,
        minigameTime: 0,
        minigameNodes: [],
        minigameTimer: null,
        minigameLoop: null,
        nodeIdCounter: 0,

        saveGame() {
            localStorage.setItem('algoSave', JSON.stringify({ 
                cash: this.cash, publicTrust: this.publicTrust, month: this.month, year: this.year, totalCycles: this.totalCycles, 
                segments: this.segments, realityDistortion: this.realityDistortion, companyName: this.companyName 
            }));
            alert("Game Saved!");
        },
        
        loadGame() {
            const save = JSON.parse(localStorage.getItem('algoSave'));
            if(save) { Object.assign(this, save); alert("Game Loaded!"); }
        },

        playSFX(soundName) { this.audio[soundName].currentTime = 0; this.audio[soundName].play().catch(e => console.log("Audio blocked")); },
        switchMusic(trackName) { this.audio.titleMusic.pause(); this.audio.gameMusic.pause(); this.audio[trackName].loop = true; this.audio[trackName].volume = 0.5; this.audio[trackName].play().catch(e => console.log("Music blocked")); },
        maxSales() { if (this.salesHistory.length === 0) return 1000; return Math.max(...this.salesHistory.map(data => data.sales)); },

        triggerMessage(senderId, text, onAcknowledge = null) {
            this.playSFX('ping');
            const pitch = senderId === 'growth' ? 1.4 : 0.85;
            this.speakTomodachi(text, pitch);
            this.activeMessage = { 
                character: this.staff[senderId], 
                text: text,
                onAcknowledge: onAcknowledge 
            };
        },
        
        initSegments() {
            this.segments = [
                { name: "Avg Users", pop: 5000, verified: 3000, p0: 8, k: 0.9, type: "clout" },
                { name: "Influencers", pop: 1000, verified: 2000, p0: 20, k: 0.4, type: "clout" },
                { name: "Celebrities", pop: 500, verified: 1000, p0: 60, k: 0.1, type: "clout" },
                { name: "Politicians", pop: 300, verified: 500, p0: 80, k: 0.05, type: "megaphone" }
            ];
        },

        startGame() {
            if (!this.companyName) this.companyName = 'NETWORK';
            this.companyName = this.companyName.toUpperCase();
            if (!this.ceoName) this.ceoName = 'EXECUTIVE';
            this.phase = 4; 
            this.showWelcome = true; 
            this.switchMusic('gameMusic');
            
            this.currentStories = [
                { text: `${this.ceoName} acquires ${this.companyName} in a chaotic leveraged buyout. Half the staff is fired on day one. Critics call it reckless. Insiders say it was planned.`, label: "TOP STORY" },
                { text: "Markets react nervously to the surprise acquisition.", label: "TRENDING" },
                { text: "Former employees speak out about sudden layoffs.", label: "BURIED" }
            ];
            this.storiesHandled = false;

            setTimeout(() => {
                this.triggerMessage('reception', "CEO. We have exactly 24 months until the Global Election. You fired most of the staff on day one. .");
            }, 600); 
        },

        totalVerified() { return this.segments.reduce((sum, s) => sum + s.verified, 0); },

        applyEvent(choice) {
            if (choice.action === 'startMinigame') { this.startMinigame(); return; }
            if (choice.effect && choice.effect.reset) { location.reload(); return; }
            
            // NEW: Catches the "Fold the Company" choice from the bailout
            if (choice.effect && choice.effect.forceGameOver) { this.triggerEarlyGameOver(choice.effect.forceGameOver); return; } 
            
            const e = choice.effect;
            if (e.trust) this.publicTrust = Math.min(100, Math.max(0, this.publicTrust + e.trust));
            if (e.reality) this.realityDistortion = Math.min(100, Math.max(0, this.realityDistortion + e.reality));
            if (e.cash) this.cash += e.cash;
            this.currentEvent = null;
        },

        applyStoryEffects() {
            if (this.storiesHandled) return;
            // top story gets boosted
            this.cash += 50000;
            this.realityDistortion += 4;
            this.publicTrust -= 2;
            // bottom story gets buried
            this.cash -= 25000;
            this.realityDistortion -= 3;
            this.publicTrust += 2;
            this.realityDistortion = Math.max(0, Math.min(100, this.realityDistortion));
            this.publicTrust = Math.max(0, Math.min(100, this.publicTrust));
            this.storiesHandled = true;
        },

        generateHeadline() {
            const headlines = {
                2: "Global markets react to volatile tech sector rumors.",
                3: "Senator Arlington officially announces bid for the Presidency.",
                4: "Early polls show a deeply divided electorate. Outrage drives clicks.",
                5: "Unverified rumors about Arlington's past begin circulating online.",
                6: "Debate night turns chaotic. Fact-checkers overwhelmed by volume of claims.",
                7: "Grassroots militias begin organizing 'poll watcher' groups.",
                9: "Leaked audio (possibly AI generated) dominates the news cycle.",
                11: "Foreign bot networks detected amplifying domestic political outrage.",
                13: "Arlington embraces conspiracy theories during primetime rally.",
                15: "Opposing candidate's headquarters vandalized by online followers.",
                17: "Mainstream media accused of bias; voters increasingly rely on alt-networks.",
                19: "Calls for 'pre-emptive action' ahead of election day trend globally.",
                21: "Stock market dips as political instability reaches boiling point.",
                22: "Major protests planned in 14 cities for Election Week."
            };
            const randomFiller = [
                "Celebrity scandal distracts the public for exactly 48 hours.",
                "Viral dance challenge causes localized internet outages.",
                "Algorithm changes across the industry spark creator protests.",
                "Memes about the economy briefly outpace actual economic news."
            ];

            if (headlines[this.totalCycles]) {
                return headlines[this.totalCycles];
            } else {
                return randomFiller[Math.floor(Math.random() * randomFiller.length)];
            }
        },

        speakTomodachi(text, pitch = 1.0) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const actx = new AudioCtx();
            const syllables = text.replace(/[^a-zA-Z ]/g, '').split('');
            let time = actx.currentTime + 0.05;

            syllables.forEach((char) => {
                if (char === ' ') { time += 0.08; return; }
                const osc = actx.createOscillator();
                const gain = actx.createGain();
                osc.connect(gain);
                gain.connect(actx.destination);
                const base = 300 + (char.toLowerCase().charCodeAt(0) - 97) * 12;
                osc.frequency.value = base * pitch;
                osc.type = 'sine';
                gain.gain.setValueAtTime(0.15, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
                osc.start(time);
                osc.stop(time + 0.08);
                time += 0.055;
            });
        },

        nextMonth() {
            this.playSFX('click');
            
            if (this.currentEvent || this.totalCycles >= this.maxCycles) return; 
            
            if (this.isBoosted) {
                this.publicTrust -= 5; this.realityDistortion += 8; this.publicTrust = Math.max(0, this.publicTrust); 
            } else {
                this.realityDistortion -= 2; 
            }
            this.realityDistortion = Math.max(0, Math.min(100, this.realityDistortion));

            const celebClout = this.segments[2].verified / this.segments[2].pop;
            const userReach = this.segments[0].verified / this.segments[0].pop;

            this.segments.forEach(s => {
                const factor = s.type === "clout" ? 0.4 + (s.name === "Avg Users" ? celebClout : 0.2) : userReach;
                const adjustedP0 = s.p0 * (this.publicTrust / 100);
                const prob = 1 / (1 + Math.exp(s.k * (this.price - adjustedP0)));
                const boostMultiplier = this.isBoosted ? 4 : 1; 
                let growth = Math.floor((s.pop - s.verified) * prob * factor * 0.08 * boostMultiplier);
                
                if (this.price > 30) {
                    const gougePenalty = Math.pow((this.price - 30) / 60, 2); 
                    growth -= Math.floor(s.verified * Math.min(0.85, gougePenalty));
                }
                if (this.publicTrust < 30) { growth -= Math.floor(s.verified * 0.35); }
                s.verified = Math.max(0, s.verified + growth); 
            });

            const toxicity = this.realityDistortion / 100;
            if (toxicity > 0.60) { this.publicTrust -= 5; } else if (this.publicTrust < 100) { this.publicTrust += 1; }

            let revenueMultiplier = 1;
            if (this.publicTrust < 20) {
                revenueMultiplier = 0.1; 
                if (!this.processorWarning) {
                    this.triggerMessage('reception', "CEO, Stripe and Visa banned us for hosting toxic content. We are routing via offshore processors. Subscription revenue crashed 90%.");
                    this.processorWarning = true;
                }
            }
            const monthlyRevenue = (this.totalVerified() * this.price) * revenueMultiplier;
            this.salesHistory.push({ cycle: this.totalCycles, sales: monthlyRevenue });
            if (this.salesHistory.length > 24) this.salesHistory.shift(); 
            this.trustHistory.push(this.publicTrust);
            if (this.trustHistory.length > 24) this.trustHistory.shift();
            
            this.totalCycles++; this.isBoosted = false; this.month++;
            if (this.month > 12) { this.month = 1; this.year++; }

            this.currentStories = this.generateHeadlines();
            this.storiesHandled = false;

            if (this.realityDistortion < 30) {
                this.trends = getRandomItems(['#NewRecipe', '#TechNews', '#PuppyLove', '#IndieDev', '#FitnessGoals', '#MorningCoffee'], 3);
                this.topPages = getRandomItems(['DailyBake', 'TechInsider', 'CatMemes', 'GymLife', 'BookClub', 'LocalNews'], 3);
                this.cash += monthlyRevenue - 250000; 
            } else if (this.realityDistortion < 70) {
                this.trends = getRandomItems(['#CancelCulture', '#MediaLies', '#BoycottEverything', '#CultureWar', '#WokeMob', '#FakeNews'], 3);
                this.topPages = getRandomItems(['TruthSeeker', 'OutrageDaily', 'GossipKing', 'TheRealNews', 'PatriotVoice', 'Exposed'], 3);
                this.cash += monthlyRevenue - 250000;
            } else {
                this.trends = getRandomItems(['#ElectionFraud', '#DeepState', '#CivilWarNow', '#RiggedSystem', '#TakeUpArms', '#Treason'], 3);
                this.topPages = getRandomItems(['MilitiaComms', 'ShadowGov', 'Q_Anon', 'TheStorm', 'EndTimes', 'WarRoom'], 3);
                this.cash += monthlyRevenue - 1250000; 
            }

            if (this.publicTrust <= 0) { this.triggerEarlyGameOver("TRUST COLLAPSE"); return; }
            
            // --- THE NEW BAILOUT INTERCEPTOR ---
            if (this.cash < 0 && this.totalCycles > 1) { 
                this.currentEvent = {
                    title: "LIQUIDITY CRISIS: BANKRUPTCY IMMINENT",
                    img: "assets/thought-bubble.png",
                    desc: "You missed payroll and the servers are about to go dark. A predatory venture capital firm is offering an emergency $1,000,000 lifeline, but the brutal terms will leak to the press and cost you massive public trust.",
                    choices: [
                        { text: "ACCEPT BAILOUT (+$1M, -20 Trust)", effect: { cash: 1000000, trust: -20 } },
                        { text: "FOLD THE COMPANY", effect: { forceGameOver: "BANKRUPTCY" } }
                    ]
                };
                return; // Pauses the timeline to show the bailout offer!
            }

            this.checkStoryTimeline();
        },

        // --- NEW MINIGAME FUNCTIONS PROPERLY PLACED ---
        startMinigame() {
            this.currentEvent = null; 
            this.minigameActive = true;
            this.minigameTime = 15.0; 
            this.minigameNodes = [];
            this.nodeIdCounter = 0;

            // Spawn exactly 1 "Heavy" packet that will split
            this.spawnNode(Math.random() * 80 + 10, Math.random() * 80 + 10, 2);

            // Spawn 4 "Light" packets that die in one click
            for(let i = 0; i < 4; i++) {
                this.spawnNode(Math.random() * 80 + 10, Math.random() * 80 + 10, 1);
            }

            this.playSFX('ping');

            this.minigameTimer = setInterval(() => {
                this.minigameTime -= 0.1;
                if (this.minigameTime <= 0) this.endMinigame(false); 
            }, 100);

            this.updateNodes();
        },

        spawnNode(x, y, hp) {
            this.nodeIdCounter++;
            const speed = hp > 1 ? 0.15 : 0.25;
            
            this.minigameNodes.push({
                id: this.nodeIdCounter,
                x: x, 
                y: y, 
                vx: (Math.random() < 0.5 ? 1 : -1) * (Math.random() * speed + speed), 
                vy: (Math.random() < 0.5 ? 1 : -1) * (Math.random() * speed + speed),
                hp: hp
            });
        },

        updateNodes() {
            if (!this.minigameActive) return;

            this.minigameNodes.forEach(node => {
                node.x += node.vx;
                node.y += node.vy;

                if (node.x <= 0 || node.x >= 90) node.vx *= -1;
                if (node.y <= 0 || node.y >= 90) node.vy *= -1;
            });

            this.minigameLoop = requestAnimationFrame(() => this.updateNodes());
        },

        clickNode(id) {
            this.playSFX('click');
            
            // Find the node before we delete it
            const node = this.minigameNodes.find(n => n.id === id);
            if (!node) return;

            // FIX: Use filter instead of splice to force Alpine.js to update the DOM instantly
            this.minigameNodes = this.minigameNodes.filter(n => n.id !== id);

            // If it was the Heavy node, split it!
            if (node.hp > 1) {
                this.spawnNode(node.x, node.y, 1);
                this.spawnNode(node.x, node.y, 1);
                
                // Shoot them in opposite directions
                const lastIdx = this.minigameNodes.length - 1;
                this.minigameNodes[lastIdx].vx = -node.vx * 2;
                this.minigameNodes[lastIdx - 1].vy = -node.vy * 2;
            }

            // Check Win Condition
            if (this.minigameNodes.length === 0) {
                this.endMinigame(true);
            }
        },

        endMinigame(success) {
            clearInterval(this.minigameTimer);
            cancelAnimationFrame(this.minigameLoop);
            this.minigameActive = false;
            
            if (success) {
                this.currentEvent = {
                    title: "DDOS DEFLECTED",
                    theme: "success", // <-- ADDED THIS FLAG
                    desc: "You successfully terminated the malicious packets and contained the breach. The network is secure.",
                    choices: [{ text: "RESUME OPERATIONS", effect: { cash: 0 } }]
                };
            } else {
                this.currentEvent = {
                    title: "SERVER SHUTDOWN",
                    theme: "danger",
                    desc: "The malicious packets overwhelmed the mainframe. We suffered a total blackout for a full cycle. Revenue plummeted and trust eroded.",
                    choices: [{ text: "REBOOT SYSTEMS (-$800k, -15 Trust)", effect: { cash: -800000, trust: -15 } }]
                };
            }
        },

        triggerEarlyGameOver(reason) {
            let endingDesc = reason === "TRUST COLLAPSE" ? 
                `Public trust hit absolute zero. App stores delisted you, advertisers fled. The government shut down your servers before the election even happened.` : 
                `You ran out of liquidity. The servers went dark. You failed to keep the platform alive.`;
            this.currentEvent = { title: "FIRED: " + reason, desc: endingDesc, choices: [{ text: "TRY AGAIN", effect: { reset: true } }] };
        },

        // UPDATED TIMELINE TO CATCH THE MINIGAME
        checkStoryTimeline() {
            if (this.totalCycles >= 3 && !this.boostUnlocked) {
                this.triggerMessage('growth', "Boss, growth is too slow. I wired a backdoor 'Boost' button to flood feeds with viral rage-bait. Growth will 4X instantly, but it'll fracture reality. Use it if you need cash.", () => { this.boostUnlocked = true; });
            }
            
            const event = storyEvents[this.totalCycles];
            if (event) { 
                if (event.isMinigame) {
                    this.currentEvent = {
                        ...event,
                        choices: [{ text: "INITIATE REBOOT SEQUENCE", action: 'startMinigame' }]
                    };
                } else if (event.choices) { 
                    this.currentEvent = event; 
                } else { 
                    this.triggerMessage(event.sender, event.text); 
                }
            }
            if (this.totalCycles >= this.maxCycles) { this.triggerEnding(); }
        },

        triggerEnding() {
            let endingTitle = "", endingDesc = "";
            if (this.realityDistortion > 70 && this.cash > 10000000) {
                endingTitle = "ENDING: PROFIT OVER DEMOCRACY";
                endingDesc = `You built a multi-million dollar empire by letting lies trend. The global election was compromised by deepfakes and outrage spread on ${this.companyName}. You are wealthy, but the world is burning.`;
            } else if (this.realityDistortion <= 70 && this.cash < 0) {
                endingTitle = "ENDING: MORAL BANKRUPTCY";
                endingDesc = `You banned deepfakes and kept the algorithm clean. The election was secure. But without viral outrage, you failed to make a profit. The board fired you. You saved the world, but lost the company.`;
            } else if (this.cash < 0 && this.realityDistortion > 70) {
                endingTitle = "ENDING: TOTAL FAILURE";
                endingDesc = `You compromised your morals to chase engagement, but still failed to monetize it. You are bankrupt, and the platform is a toxic wasteland.`;
            } else {
                endingTitle = "ENDING: THE ARCHITECT";
                endingDesc = `You managed the impossible. You kept the platform profitable enough to survive, while moderating enough to keep reality intact. The election was stable. You are the Algorithm Architect.`;
            }
            this.currentEvent = { title: endingTitle, desc: endingDesc, choices: [{ text: "PLAY AGAIN", effect: { reset: true } }] };
        },
       
        formatMoney(amount) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount); }
    };
    
}