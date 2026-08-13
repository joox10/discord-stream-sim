#!/usr/bin/env node

/**
 * Discord Badge Farmer v3.0
 * Self Bot for farming Discord Badges (Streaming, Game Time, Game Variety)
 * Author: Venice
 */

const { Client, RichPresence } = require('discord.js-selfbot-v13');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, StreamType, AudioPlayerStatus } = require('@discordjs/voice');
const { Readable } = require('stream');
const fs = require('fs');
const path = require('path');

// ===== CONFIGURATION =====
const CONFIG = {
    // حسابك
    TOKEN: 'NTg4NjczNDg3MzYzNjM3MjUw.G0lXwh.xz4IqEd_Njo9TiBx-Mx-SaNJGRlrDbPtry1I1M',
    GUILD_ID: '1329030226235097171',
    VOICE_CHANNEL_ID: '1329030226713383003',
    
    // إعدادات الشارات
    STREAMING: {
        enabled: true,
        hoursPerDay: 8,        // ساعات البث يومياً
        targetHours: 5000,     // هدف شارة Phenomenon
        startTime: '00:00',    // وقت بدء البث (24h format)
        endTime: '08:00'       // وقت انتهاء البث
    },
    
    GAMING: {
        enabled: true,
        minutesPerGame: 30,    // دقايق اللعب لكل لعبة
        targetGames: 100,      // هدف شارة Universalist
        targetHours: 5000      // هدف شارة Eternal
    },
    
    // مكتبة الألعاب (100+ لعبة)
    GAMES: [
        'League of Legends', 'Valorant', 'Counter-Strike 2', 'Dota 2', 'Fortnite',
        'Minecraft', 'Grand Theft Auto V', 'Apex Legends', 'Overwatch 2', 'Rocket League',
        'Call of Duty: Warzone', 'Rainbow Six Siege', 'PUBG', 'Rust', 'Team Fortress 2',
        'Destiny 2', 'Genshin Impact', 'Roblox', 'Among Us', 'Fall Guys',
        'The Witcher 3', 'Cyberpunk 2077', 'Elden Ring', 'Dark Souls III', 'Sekiro',
        'Red Dead Redemption 2', 'God of War', 'Horizon Zero Dawn', 'Spider-Man', 'The Last of Us',
        'Uncharted 4', 'Ghost of Tsushima', 'Bloodborne', 'Demon Souls', 'Ratchet & Clank',
        'Returnal', 'Death Stranding', 'Metal Gear Solid V', 'Resident Evil Village', 'Silent Hill 2',
        'Civilization VI', 'Stellaris', 'Crusader Kings III', 'Europa Universalis IV', 'Hearts of Iron IV',
        'Total War: Warhammer III', 'Age of Empires IV', 'StarCraft II', 'Company of Heroes 3', 'XCOM 2',
        'Into the Breach', 'Slay the Spire', 'FTL: Faster Than Light', 'Cities: Skylines', 'Factorio',
        'Satisfactory', 'Dyson Sphere Program', 'Oxygen Not Included', 'RimWorld', 'Prison Architect',
        'Baldur\'s Gate 3', 'Divinity: Original Sin 2', 'Pillars of Eternity', 'Pathfinder: Kingmaker', 'Dragon Age: Inquisition',
        'Mass Effect Legendary Edition', 'The Elder Scrolls V: Skyrim', 'Fallout 4', 'Fallout: New Vegas', 'The Outer Worlds',
        'Potion Craft', 'Wartales', 'Battle Brothers', 'Mount & Blade II: Bannerlord', 'Kenshi',
        'Project Zomboid', 'DayZ', 'SCUM', 'Escape from Tarkov', 'Hunt: Showdown',
        'Hades', 'Hollow Knight', 'Celeste', 'Dead Cells', 'Ori and the Will of the Wisps',
        'Cuphead', 'Terraria', 'Starbound', 'Valheim', 'Core Keeper',
        'Don\'t Starve Together', 'Left 4 Dead 2', 'Deep Rock Galactic', 'Payday 3', 'Warframe',
        'Path of Exile', 'Diablo IV', 'Lost Ark', 'Final Fantasy XIV', 'World of Warcraft',
        'Guild Wars 2', 'The Elder Scrolls Online', 'Black Desert Online', 'New World', 'Albion Online',
        'ARK: Survival Evolved', 'Conan Exiles', 'The Forest', 'Sons of the Forest', 'Green Hell',
        'Subnautica', 'Subnautica: Below Zero', 'No Man\'s Sky', 'Elite Dangerous', 'Star Citizen',
        'Microsoft Flight Simulator', 'Forza Horizon 5', 'Need for Speed Heat', 'Gran Turismo 7', 'Assetto Corsa',
        'FIFA 24', 'eFootball', 'NBA 2K24', 'Madden NFL 24', 'UFC 5',
        'Street Fighter 6', 'Tekken 8', 'Mortal Kombat 1', 'Guilty Gear Strive', 'The King of Fighters XV'
    ],
    
    // إعدادات عامة
    ANTI_AFK: true,
    AUTO_RESTART: true,
    RESTART_DELAY: 5000,
    LOG_LEVEL: 'info' // debug, info, warn, error
};

// ===== LOGGER =====
class Logger {
    static log(level, message, data = '') {
        const timestamp = new Date().toLocaleString('en-US', { 
            hour12: false,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const colors = {
            debug: '\x1b[36m', // Cyan
            info: '\x1b[32m',  // Green
            warn: '\x1b[33m',  // Yellow
            error: '\x1b[31m', // Red
            reset: '\x1b[0m'
        };
        
        const icon = {
            debug: '🔍',
            info: 'ℹ️',
            warn: '⚠️',
            error: '❌'
        };
        
        if (CONFIG.LOG_LEVEL === 'debug' || level !== 'debug') {
            console.log(`${colors[level]}[${timestamp}] ${icon[level]} ${message}${colors.reset}`, data);
        }
        
        // Save to file
        const logEntry = `[${timestamp}] [${level.toUpperCase()}] ${message} ${JSON.stringify(data)}\n`;
        fs.appendFileSync('bot.log', logEntry);
    }
    
    static debug(msg, data) { this.log('debug', msg, data); }
    static info(msg, data) { this.log('info', msg, data); }
    static warn(msg, data) { this.log('warn', msg, data); }
    static error(msg, data) { this.log('error', msg, data); }
}

// ===== STATS MANAGER =====
class StatsManager {
    constructor() {
        this.data = {
            startedAt: Date.now(),
            streamingHours: 0,
            gamingHours: 0,
            gamesPlayed: 0,
            currentGame: null,
            isStreaming: false,
            status: 'idle'
        };
        this.load();
    }
    
    load() {
        try {
            if (fs.existsSync('stats.json')) {
                const saved = JSON.parse(fs.readFileSync('stats.json', 'utf8'));
                this.data = { ...this.data, ...saved };
                Logger.info('Stats loaded from file');
            }
        } catch (e) {
            Logger.error('Failed to load stats', e.message);
        }
    }
    
    save() {
        try {
            fs.writeFileSync('stats.json', JSON.stringify(this.data, null, 2));
        } catch (e) {
            Logger.error('Failed to save stats', e.message);
        }
    }
    
    addStreamingHours(hours) {
        this.data.streamingHours += hours;
        this.save();
    }
    
    addGamingHours(hours) {
        this.data.gamingHours += hours;
        this.save();
    }
    
    incrementGames() {
        this.data.gamesPlayed++;
        this.save();
    }
    
    getProgress() {
        const accountAge = Math.floor((Date.now() - (client?.user?.createdTimestamp || Date.now())) / 31536000000);
        
        return {
            accountAge,
            streaming: {
                current: Math.floor(this.data.streamingHours),
                target: CONFIG.STREAMING.targetHours,
                percent: ((this.data.streamingHours / CONFIG.STREAMING.targetHours) * 100).toFixed(2)
            },
            gaming: {
                hours: Math.floor(this.data.gamingHours),
                hoursTarget: CONFIG.GAMING.targetHours,
                games: this.data.gamesPlayed,
                gamesTarget: CONFIG.GAMING.targetGames,
                hoursPercent: ((this.data.gamingHours / CONFIG.GAMING.targetHours) * 100).toFixed(2),
                gamesPercent: ((this.data.gamesPlayed / CONFIG.GAMING.targetGames) * 100).toFixed(2)
            }
        };
    }
    
    display() {
        const p = this.getProgress();
        Logger.info('═══════════════════════════════════════');
        Logger.info('         BADGE PROGRESS REPORT          ');
        Logger.info('═══════════════════════════════════════');
        Logger.info(`Account Age: ${p.accountAge} years ${'⭐'.repeat(Math.min(p.accountAge, 10))}`);
        Logger.info(`Streaming:   ${p.streaming.current}h / ${p.streaming.target}h (${p.streaming.percent}%)`);
        Logger.info(`Gaming Time: ${p.gaming.hours}h / ${p.gaming.hoursTarget}h (${p.gaming.hoursPercent}%)`);
        Logger.info(`Game Variety: ${p.gaming.games} / ${p.gaming.gamesTarget} games (${p.gaming.gamesPercent}%)`);
        Logger.info(`Status: ${this.data.status}`);
        Logger.info(`Uptime: ${Math.floor((Date.now() - this.data.startedAt) / 3600000)}h`);
        Logger.info('═══════════════════════════════════════');
    }
}

// ===== STREAMING MANAGER =====
class StreamingManager {
    constructor(client, stats) {
        this.client = client;
        this.stats = stats;
        this.connection = null;
        this.player = null;
        this.interval = null;
    }
    
    async start() {
        if (!CONFIG.STREAMING.enabled) {
            Logger.info('Streaming disabled in config');
            return;
        }
        
        try {
            const guild = this.client.guilds.cache.get(CONFIG.GUILD_ID);
            const channel = guild?.channels.cache.get(CONFIG.VOICE_CHANNEL_ID);
            
            if (!channel) {
                Logger.error('Voice channel not found');
                return;
            }
            
            Logger.info(`Joining voice channel: ${channel.name}`);
            
            this.connection = joinVoiceChannel({
                channelId: channel.id,
                guildId: guild.id,
                adapterCreator: guild.voiceAdapterCreator,
                selfDeaf: false,
                selfMute: false,
                selfVideo: true
            });
            
            await this.waitForConnection();
            
            // Setup audio (silence to keep alive)
            this.setupAudio();
            
            // Set streaming presence
            await this.setStreamingPresence();
            
            this.stats.data.isStreaming = true;
            this.stats.data.status = 'streaming';
            this.stats.save();
            
            // Keep alive interval
            this.interval = setInterval(() => this.keepAlive(), 30000);
            
            // Schedule end
            const duration = CONFIG.STREAMING.hoursPerDay * 3600000;
            setTimeout(() => this.stop(), duration);
            
            Logger.info(`Streaming started for ${CONFIG.STREAMING.hoursPerDay} hours`);
            
        } catch (error) {
            Logger.error('Failed to start streaming', error.message);
        }
    }
    
    async waitForConnection() {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('Connection timeout')), 30000);
            this.connection.on('stateChange', (oldState, newState) => {
                if (newState.status === 'ready') {
                    clearTimeout(timeout);
                    resolve();
                }
            });
        });
    }
    
    setupAudio() {
        this.player = createAudioPlayer();
        
        const silence = new Readable({
            read() {
                this.push(Buffer.from([0xF8, 0xFF, 0xFE]));
            }
        });
        
        const resource = createAudioResource(silence, { inputType: StreamType.Opus });
        this.player.play(resource);
        this.connection.subscribe(this.player);
        
        this.player.on('error', error => {
            Logger.error('Audio player error', error.message);
            this.setupAudio(); // Retry
        });
    }
    
    async setStreamingPresence() {
        try {
            const rpc = new RichPresence()
                .setApplicationId('123456789')
                .setType('STREAMING')
                .setURL('https://www.twitch.tv/discord')
                .setState('Live Streaming')
                .setDetails('Farming Discord Badges')
                .setStartTimestamp(new Date());
            
            await this.client.user.setActivity(rpc);
            Logger.info('Streaming presence set');
        } catch (error) {
            Logger.error('Failed to set presence', error.message);
        }
    }
    
    keepAlive() {
        if (this.player?.state?.status !== AudioPlayerStatus.Playing) {
            const silence = new Readable({
                read() { this.push(Buffer.from([0xF8, 0xFF, 0xFE])); }
            });
            this.player?.play(createAudioResource(silence, { inputType: StreamType.Opus }));
        }
        
        // Add streaming hours
        this.stats.addStreamingHours(1/120); // 30 seconds = 1/120 hour
    }
    
    stop() {
        this.stats.data.isStreaming = false;
        this.stats.data.status = 'idle';
        this.stats.save();
        
        clearInterval(this.interval);
        this.connection?.destroy();
        
        Logger.info('Streaming stopped');
    }
}

// ===== GAMING MANAGER =====
class GamingManager {
    constructor(client, stats) {
        this.client = client;
        this.stats = stats;
        this.currentIndex = 0;
        this.isRunning = false;
    }
    
    async start() {
        if (!CONFIG.GAMING.enabled) {
            Logger.info('Gaming disabled in config');
            return;
        }
        
        this.isRunning = true;
        await this.playNextGame();
    }
    
    async playNextGame() {
        if (!this.isRunning) return;
        if (this.currentIndex >= CONFIG.GAMES.length) {
            Logger.info('All games completed!');
            return;
        }
        
        const game = CONFIG.GAMES[this.currentIndex];
        this.stats.data.currentGame = game;
        this.stats.data.status = `playing: ${game}`;
        this.stats.save();
        
        Logger.info(`Starting game: ${game} (${this.currentIndex + 1}/${CONFIG.GAMES.length})`);
        
        try {
            await this.client.user.setActivity(game, { type: 'PLAYING' });
            
            // Play for configured duration
            const duration = CONFIG.GAMING.minutesPerGame * 60 * 1000;
            
            await new Promise(resolve => setTimeout(resolve, duration));
            
            this.stats.incrementGames();
            this.stats.addGamingHours(CONFIG.GAMING.minutesPerGame / 60);
            
            Logger.info(`Finished game: ${game}`);
            
            // Small delay between games
            this.currentIndex++;
            setTimeout(() => this.playNextGame(), 5000);
            
        } catch (error) {
            Logger.error(`Error playing ${game}`, error.message);
            setTimeout(() => this.playNextGame(), 10000);
        }
    }
    
    stop() {
        this.isRunning = false;
        this.stats.data.status = 'idle';
        this.stats.save();
    }
}

// ===== ANTI-AFK =====
class AntiAFK {
    constructor(client) {
        this.client = client;
        this.interval = null;
    }
    
    start() {
        if (!CONFIG.ANTI_AFK) return;
        
        Logger.info('Anti-AFK started');
        
        this.interval = setInterval(async () => {
            const statuses = ['online', 'idle', 'dnd'];
            const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
            
            try {
                await this.client.user.setStatus(randomStatus);
                Logger.debug(`Status changed to: ${randomStatus}`);
            } catch (e) {
                // Ignore
            }
        }, 10 * 60 * 1000); // Every 10 minutes
    }
    
    stop() {
        clearInterval(this.interval);
    }
}

// ===== MAIN BOT =====
const stats = new StatsManager();
let streamingManager, gamingManager, antiAFK;

const client = new Client({
    checkUpdate: false,
    patchVoice: true
});

client.on('ready', async () => {
    Logger.info('═══════════════════════════════════════');
    Logger.info(`     Discord Badge Farmer v3.0         `);
    Logger.info(`     Logged in as: ${client.user.tag}     `);
    Logger.info('═══════════════════════════════════════');
    
    // Initialize managers
    streamingManager = new StreamingManager(client, stats);
    gamingManager = new GamingManager(client, stats);
    antiAFK = new AntiAFK(client);
    
    // Start operations
    antiAFK.start();
    
    if (CONFIG.STREAMING.enabled) {
        await streamingManager.start();
    }
    
    if (CONFIG.GAMING.enabled) {
        gamingManager.start();
    }
    
    // Display stats every hour
    setInterval(() => stats.display(), 3600000);
    
    // Initial display
    setTimeout(() => stats.display(), 5000);
});

// Commands
client.on('messageCreate', async (message) => {
    if (message.author.id !== client.user.id) return;
    
    const args = message.content.split(' ');
    const cmd = args[0].toLowerCase();
    
    switch(cmd) {
        case '.stats':
            stats.display();
            message.delete().catch(() => {});
            break;
            
        case '.progress':
            const p = stats.getProgress();
            message.edit(`
📊 **Badge Progress**
\`\`\`diff
+ Account Age: ${p.accountAge} years
+ Streaming:   ${p.streaming.current}h / ${p.streaming.target}h (${p.streaming.percent}%)
+ Gaming:      ${p.gaming.hours}h / ${p.gaming.hoursTarget}h (${p.gaming.hoursPercent}%)
+ Games:       ${p.gaming.games} / ${p.gaming.gamesTarget} (${p.gaming.gamesPercent}%)
\`\`\`
            `).catch(() => {});
            break;
            
        case '.skip':
            gamingManager.currentIndex++;
            message.delete().catch(() => {});
            Logger.info('Skipped to next game');
            break;
            
        case '.speed':
            CONFIG.GAMING.minutesPerGame = 5;
            message.delete().catch(() => {});
            Logger.info('Speed mode activated (5 min/game)');
            break;
            
        case '.normal':
            CONFIG.GAMING.minutesPerGame = 30;
            message.delete().catch(() => {});
            Logger.info('Normal speed restored');
            break;
            
        case '.stop':
            await message.edit('🛑 Stopping...').catch(() => {});
            streamingManager?.stop();
            gamingManager?.stop();
            antiAFK?.stop();
            setTimeout(() => process.exit(0), 2000);
            break;
            
        case '.restart':
            await message.edit('🔄 Restarting...').catch(() => {});
            process.exit(1); // Will auto-restart if PM2/nodemon
            break;
    }
});

// Error handling
client.on('error', (error) => {
    Logger.error('Client error', error.message);
});

process.on('unhandledRejection', (error) => {
    Logger.error('Unhandled rejection', error.message);
});

process.on('uncaughtException', (error) => {
    Logger.error('Uncaught exception', error.message);
    if (CONFIG.AUTO_RESTART) {
        Logger.info(`Restarting in ${CONFIG.RESTART_DELAY}ms...`);
        setTimeout(() => process.exit(1), CONFIG.RESTART_DELAY);
    }
});

// Start
Logger.info('Starting Discord Badge Farmer...');
client.login(CONFIG.TOKEN);