# 🎫 Ticket — Discord Ticket Bot

Ticket est un **bot de tickets Discord** permettant de gérer les demandes des membres via un **menu déroulant interactif**, avec système de **claim**, **fermeture**, et **transcripts TXT automatiques**.

Le bot fonctionne **exclusivement avec des slash commands** et est pensé pour être utilisé par les **SYS / Owners uniquement**.

---

## ✨ Features

- 🎫 Système de tickets via menu déroulant (`/menu`)
- 🧩 Catégories de tickets personnalisables
- 📝 Embeds personnalisés à l’ouverture des tickets (`/tickembed`)
- 🧑‍💼 Boutons **Claim** et **Fermer**
- 📂 Création automatique des salons dans la bonne catégorie
- 🔐 Permissions sécurisées (utilisateur + staff uniquement)
- 📄 **Transcript TXT automatique** à la fermeture du ticket
- 🧾 Nom du fichier basé sur le nom du ticket
- 👑 Système **SYS / Owners**
- 💾 Données persistantes en JSON
- ⚡ Slash commands uniquement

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

- Node.js v18 ou supérieur
- discord.js v14
- Une application Discord (bot)

Permission **Administrateur** recommandée.

---

## 📦 Installation

```bash
npm install
```

---

## 🔑 Configuration

Édite le fichier `config.js` :

```js
module.exports = {
  TOKEN: "YOUR_BOT_TOKEN",
  GUILD_ID: "YOUR_GUILD_ID",

  SYS: ["YOUR_DISCORD_ID"],

  SUPPORT_ROLES: ["ROLE_ID"],
  OWNER_ROLES: ["ROLE_ID"],

  TRANSCRIPT_CHANNEL_ID: "CHANNEL_ID",
  TICKET_NAME_FORMAT: "ticket-{user}"
};
```

⚠️ Ne partage jamais ton token.

---

## ▶️ Lancer le bot

```bash
node index.js
```

---

## 🎮 Slash Commands

### Tickets
- `/menu`
- `/menumess`
- `/tickembed`

### Owners
- `/owner`
- `/unowner`
- `/ownerlist`

---

## 🔄 Ticket Flow

1. Sélection du ticket
2. Création automatique
3. Claim par le staff
4. Fermeture
5. Transcript TXT envoyé
6. Suppression du ticket

---

## 📜 License

Usage privé uniquement.
