# discord-stream-sim

A Node.js script that simulates Discord voice channel presence, streaming status, gaming activity rotation, and online status cycling while tracking local session statistics.

> **Disclaimer:** Using a self-bot (automating a personal user account via `DISCORD_TOKEN`) violates [Discord's Terms of Service](https://discord.com/terms) and can result in permanent account suspension. In addition, simulating `STREAMING` or `PLAYING` presence does **not** grant official Discord badges—all progress tracked by this script is stored locally in `stats.json`. Keep this repository private and use it strictly for educational or code-reference purposes.

---

## Features

- **Voice & Streaming Presence (`StreamingManager`):** Joins a configured voice channel with `selfVideo: true`, plays a silent Opus audio stream to keep the connection alive, and sets a `STREAMING` Rich Presence.
- **Game Activity Rotation (`GamingManager`):** Cycles through a built-in list of 100+ games and updates the user's `PLAYING` activity on a configurable timer.
- **Status Rotation (`AntiAFK`):** Randomly switches between `online`, `idle`, and `dnd` every 10 minutes.
- **Local Stats & Logging (`StatsManager` & `Logger`):** Tracks uptime, streaming hours, gaming hours, and games played in `stats.json`, and writes timestamped logs to `bot.log` and the console.
- **In-Chat Commands:** Supports simple dot-prefixed commands sent from the same account.

---

## Project Structure

```text
discord-stream-sim/
├── index.js            # Main entry point and managers
├── package.json        # Dependencies and project metadata
├── package-lock.json   # Locked dependency versions
├── .env.example        # Environment variables template
├── .gitignore          # Ignored files (node_modules, .env, logs, stats)
└── README.md           # Project documentation
```

*Runtime files generated automatically (ignored by Git):*
- `bot.log` — Persistent log file
- `stats.json` — Local progress counters

---

## Prerequisites

- **Node.js** `v18+` (recommended `v20.6+` if loading `.env` natively via `--env-file=.env`)
- **npm**

---

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in the required values:
   ```bash
   cp .env.example .env
   ```

3. **Run the script:**
   - Using Node.js `v20.6+` (since `index.js` reads `process.env` directly without `dotenv`):
     ```bash
     node --env-file=.env index.js
     ```
   - Or after exporting the variables in your shell / hosting platform:
     ```bash
     node index.js
     ```

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | :---: | --- | --- |
| `DISCORD_TOKEN` | Yes | — | Discord account token used for login |
| `GUILD_ID` | Yes* | — | Target server (guild) ID for voice streaming |
| `VOICE_CHANNEL_ID` | Yes* | — | Target voice channel ID |
| `STREAMING_ENABLED` | No | `false` | Set to `true` to enable voice/streaming presence |
| `STREAMING_HOURS_PER_DAY` | No | `8` | Duration (in hours) before streaming stops automatically |
| `STREAMING_TARGET_HOURS` | No | `5000` | Target streaming hours shown in local progress reports |
| `STREAMING_START_TIME` | No | `00:00` | Configured start time string |
| `STREAMING_END_TIME` | No | `08:00` | Configured end time string |
| `GAMING_ENABLED` | No | `false` | Set to `true` to enable game activity rotation |
| `GAMING_MINUTES_PER_GAME` | No | `30` | Minutes spent per game before moving to the next |
| `GAMING_TARGET_GAMES` | No | `100` | Target game count shown in local progress reports |
| `GAMING_TARGET_HOURS` | No | `5000` | Target gaming hours shown in local progress reports |
| `ANTI_AFK` | No | `true` | Set to `false` to disable random status rotation |
| `AUTO_RESTART` | No | `true` | Set to `false` to disable exit-on-exception restart delay |
| `RESTART_DELAY` | No | `5000` | Delay (in ms) before exiting on uncaught exception |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`info` or `debug`) |

*\*Required when `STREAMING_ENABLED=true`.*

---

## Commands

Commands are triggered only by messages sent from the logged-in account:

| Command | Action |
| --- | --- |
| `.stats` | Prints the current progress report to the console/log and deletes the message |
| `.progress` | Edits the message to display account age and local streaming/gaming progress |
| `.skip` | Increments the game index counter |
| `.speed` | Switches `minutesPerGame` to `5` minutes |
| `.normal` | Restores `minutesPerGame` to `30` minutes |
| `.stop` | Stops all active managers and exits cleanly (`code 0`) |
| `.restart` | Exits the process (`code 1`) for an external process manager to restart it |

---

## Known Code Limitations

- `StreamingManager` and `GamingManager` both call `client.user.setActivity()`, so enabling both simultaneously causes one presence to overwrite the other.
- `Logger` and `StatsManager` use synchronous file writes (`fs.appendFileSync` / `fs.writeFileSync`).
- `.skip` increments `currentIndex` without canceling the active `setTimeout` for the current game.
- `RichPresence` uses a placeholder application ID (`123456789`).
- `STREAMING_START_TIME` and `STREAMING_END_TIME` are defined in `CONFIG` but not scheduled in code.
- `DISCORD_TOKEN` is not validated before calling `client.login()`.

---

## License

Private / personal reference repository.
