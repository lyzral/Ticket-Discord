const { SlashCommandBuilder } = require("discord.js");
const { isOwner, getOwners } = require("../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ownerlist")
    .setDescription("Affiche la liste des owners du bot."),

  async execute(interaction) {
    const { client } = interaction;

    if (!isOwner(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse.", ephemeral: true });
    }

    const owners = getOwners();
    if (!owners.length) {
      return interaction.reply({ content: "Aucun owner enregistre.", ephemeral: true });
    }

    const lines = owners.map(id => `<@${id}> (\`${id}\`)`).join("\n");
    return interaction.reply({ content: `👑 Owners du bot :\n${lines}`, ephemeral: true });
  }
};
