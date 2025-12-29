const { SlashCommandBuilder } = require("discord.js");
const { isSys, addOwner } = require("../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("owner")
    .setDescription("Ajoute un owner du bot (SYS uniquement).")
    .addUserOption(o => o.setName("membre").setDescription("Membre a ajouter owner.").setRequired(true)),

  async execute(interaction) {
    const { client } = interaction;

    if (!isSys(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse. (SYS uniquement)", ephemeral: true });
    }

    const user = interaction.options.getUser("membre");
    addOwner(user.id);

    return interaction.reply({ content: `✅ <@${user.id}> est maintenant owner du bot.`, ephemeral: true });
  }
};
