const fs = require("fs");
const path = require("path");

async function loadCommands(client) {
  client.commands = new Map();

  const commandsPath = path.join(__dirname, "..", "commands");
  const files = fs.readdirSync(commandsPath).filter(f => f.endsWith(".js"));

  const slashData = [];
  for (const file of files) {
    const cmd = require(path.join(commandsPath, file));
    client.commands.set(cmd.data.name, cmd);
    slashData.push(cmd.data.toJSON());
  }

  // Guild commands => instant
  await client.application.commands.set(slashData, client.config.GUILD_ID);
  console.log(`[Commands] ${slashData.length} commandes enregistrées sur la guild.`);
}

module.exports = { loadCommands };
