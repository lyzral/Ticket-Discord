const { SlashCommandBuilder } = require("discord.js");
const { isSys, removeOwner } = require("../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("unowner")
    .setDescription("Retire un owner du bot (SYS uniquement).")
    .addUserOption(o => o.setName("membre").setDescription("Membre a retirer owner.").setRequired(true)),

  async execute(interaction) {
    const { client } = interaction;

    if (!isSys(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse. (SYS uniquement)", ephemeral: true });
    }

    const user = interaction.options.getUser("membre");
    removeOwner(user.id);

    return interaction.reply({ content: `✅ <@${user.id}> n'est plus owner du bot.`, ephemeral: true });
  }
};
