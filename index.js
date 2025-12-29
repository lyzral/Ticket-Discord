(async () => {
  try {
    if (typeof globalThis.File === "undefined") {
      const mod = await import("fetch-blob/file.js");
      globalThis.File = mod.File;
    }
  } catch (e) {
    console.warn("File polyfill not loaded:", e?.message || e);
  }

  const { Client, GatewayIntentBits, Partials } = require("discord.js");
  const config = require("./config");
  const { loadCommands } = require("./src/handlers/commands");
  const { registerTicketHandlers } = require("./src/handlers/tickets");

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message]
  });

  client.config = config;

  client.once("ready", async () => {
    console.log(`Connecte en tant que ${client.user.tag}`);
    await loadCommands(client);
    registerTicketHandlers(client);
    console.log("Bot pret.");
  });

  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    const cmd = client.commands?.get(interaction.commandName);
    if (cmd) await cmd.execute(interaction);
  });

  process.on("unhandledRejection", (err) => console.error("UnhandledRejection:", err));
  process.on("uncaughtException", (err) => console.error("UncaughtException:", err));

  client.login(config.TOKEN);
})();
