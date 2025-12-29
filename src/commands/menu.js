const { SlashCommandBuilder } = require("discord.js");
const path = require("path");
const { writeJSON } = require("../utils/db");
const perms = require("../utils/permissions");
const isOwner = perms.isOwner;
const { askOptional, askRequired, normalizeEmoji } = require("../utils/prompt");

const MENU_DB = path.join(__dirname, "..", "..", "data", "menu.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("menu")
    .setDescription("Configurer le menu tickets (Owner bot)."),

  async execute(interaction) {
    const { client } = interaction;

    if (!isOwner(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse.", ephemeral: true });
    }

    await interaction.reply({
      content: "🧩 Menu tickets: reponds aux questions. ✅ skip = rien mettre. 🛑 stop = terminer.",
      ephemeral: true
    });

    const ch = interaction.channel;

    try {
      const placeholder = await askOptional(ch, interaction.user.id, "🧷 Texte du menu ?");

      const options = [];
      await ch.send("➕ Ajout des categories (une par une).");

      while (true) {
        const label = await askRequired(ch, interaction.user.id, "🏷️ Nom de la categorie ? (stop pour finir)");
        if (String(label).trim().toLowerCase() === "stop") break;

        const value = await askRequired(ch, interaction.user.id, "🔑 Identifiant (unique) ?");
        const description = await askOptional(ch, interaction.user.id, "📝 Description ?");

        const emojiInput = await askOptional(ch, interaction.user.id, "😄 Emoji ?");
        const categoryId = await askRequired(ch, interaction.user.id, "📁 ID de la categorie Discord ou creer le ticket ?");

        const emoji = normalizeEmoji(emojiInput);

        options.push({
          label: String(label).trim().slice(0, 100),
          value: String(value).trim().slice(0, 100),
          description: description ? String(description).trim().slice(0, 100) : "",
          emoji: emoji || "",
          categoryId: String(categoryId).trim()
        });

        await ch.send("✅ Categorie ajoutee.");
      }

      writeJSON(MENU_DB, {
        placeholder: (placeholder ? String(placeholder).trim().slice(0, 100) : "Choisis une categorie"),
        options
      });

      return ch.send("✅ MENU ENREGISTRE. Fais /menumess pour le placer sous ton embed.");
    } catch (e) {
      if (String(e.message) === "timeout") return ch.send("⏳ Timeout. Relance /menu.");
      console.error(e);
      return ch.send("❌ Erreur pendant /menu.");
    }
  }
};
