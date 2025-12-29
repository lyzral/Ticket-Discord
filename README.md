# 🎫 Ticket — Discord Ticket Bot

Ticket is a **Discord ticket bot** designed to manage member requests through an **interactive dropdown menu**, with **claim**, **close**, and **automatic TXT transcripts**.

The bot works **exclusively with slash commands** and is intended for **SYS / Bot Owners only**.

---

## ✨ Features

- 🎫 Ticket system via dropdown menu (`/menu`)
- 🧩 Custom ticket categories
- 📝 Custom embeds when a ticket is opened (`/tickembed`)
- 🧑‍💼 **Claim** and **Close** buttons
- 📂 Automatic channel creation in the correct category
- 🔐 Secure permissions (user + staff only)
- 📄 **TXT transcript automatically generated** on ticket close
- 🧾 Transcript file name based on ticket name
- 👑 **SYS / Owners** permission system
- 💾 Persistent JSON storage
- ⚡ Slash commands only (no prefix)

---

## 🧱 Project Structure

```txt
TICKET/
├── index.js
├── config.js
├── package.json
├── data/
│   ├── menu.json
│   ├── owners.json
│   ├── ticketOpenEmbed.json
│   └── ticketOpenEmbeds.json
└── src/
    ├── commands/
    ├── handlers/
    ├── utils/
    └── events/
```

---

## ⚙️ Requirements

- Node.js v18 or higher
- discord.js v14
- A Discord application (bot)

**Administrator permission is recommended.**

---

## 📦 Installation

```bash
npm install
```

---

## 🔑 Configuration

Edit the `config.js` file before starting the bot:

```js
module.exports = {
  TOKEN: "YOUR_BOT_TOKEN",
  GUILD_ID: "YOUR_GUILD_ID",

  // SYS users (full access)
  SYS: ["YOUR_DISCORD_ID"],

  // Staff roles allowed to claim / close tickets
  SUPPORT_ROLES: ["ROLE_ID"],
  OWNER_ROLES: ["ROLE_ID"],

  // Channel where TXT transcripts will be sent
  TRANSCRIPT_CHANNEL_ID: "CHANNEL_ID",

  // Ticket channel name format
  TICKET_NAME_FORMAT: "ticket-{user}"
};
```

⚠️ **Never share your bot token.**

---

## ▶️ Start the Bot

```bash
node index.js
```

Production usage (recommended):

```bash
pm2 start index.js --name Ticket
```

---

## 🎮 Slash Commands

### Ticket Commands
- `/menu` – Configure the ticket menu
- `/menumess` – Attach the menu to an existing message
- `/tickembed` – Configure the embed sent when a ticket opens

### Owner Commands
- `/owner` – Add a bot owner (SYS only)
- `/unowner` – Remove a bot owner (SYS only)
- `/ownerlist` – View the list of bot owners

---

## 🔄 Ticket Flow

1. User selects a ticket type
2. Ticket channel is created automatically
3. Opening embed is sent
4. Staff claims the ticket
5. Discussion with the user
6. Staff closes the ticket
7. TXT transcript is generated and sent
8. Ticket channel is deleted

---

## ⚠️ Important Notes

- The category ID **must be a Discord category**, not a channel
- Transcripts are generated in **TXT only** (no HTML)
- The bot is protected against crashes caused by embeds, buttons, or menus
- JSON files store all persistent data
- One instance per server is recommended

---

## 📜 License

Private / educational use only.  
Redistribution or resale without permission is prohibited.

---

⭐ If you use this project, consider starring the repository.
