const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");
const path = require("path");
const { readJSON } = require("../utils/db");
const { isSys } = require("../utils/permissions");

const MENU_DB = path.join(__dirname, "..", "..", "data", "menu.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("menumess")
    .setDescription("Met le menu sous un message (embed).")
    .addStringOption(o => o.setName("salon").setDescription("ID du salon").setRequired(true))
    .addStringOption(o => o.setName("message").setDescription("ID du message").setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const { client } = interaction;
    if (!isSys(interaction.user.id, client.config)) {
      return interaction.editReply({ content: "Commande réservée au SYS." });
    }

    const channelId = interaction.options.getString("salon");
    const messageId = interaction.options.getString("message");

    const menu = readJSON(MENU_DB, { placeholder: "Choisis…", options: [] });
    if (!menu.options?.length) {
      return interaction.editReply({ content: "Aucun menu configuré. Fais /menu d'abord." });
    }

    const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!channel) return interaction.editReply({ content: "Salon introuvable." });

    const msg = await channel.messages.fetch(messageId).catch(() => null);
    if (!msg) return interaction.editReply({ content: "Message introuvable." });

    const select = new StringSelectMenuBuilder()
      .setCustomId("ticket_select")
      .setPlaceholder(menu.placeholder || "Choisis une catégorie…")
      .addOptions(
        menu.options.slice(0, 25).map(opt => ({
          label: opt.label,
          value: opt.value,
          description: opt.description?.slice(0, 100) || undefined,
          emoji: opt.emoji || undefined
        }))
      );

    const row = new ActionRowBuilder().addComponents(select);
    await msg.edit({ components: [row] });

    return interaction.editReply({ content: "Menu ajouté sous le message." });
  }
};
