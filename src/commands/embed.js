const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require("discord.js");
const path = require("path");
const { writeJSON } = require("../utils/db");
const perms = require("../utils/permissions");
const isOwner = perms.isOwner;
const { askRequired, askOptional, isValidUrl } = require("../utils/prompt");

const EMBED_DB = path.join(__dirname, "..", "..", "data", "ticketEmbed.json");

function parseHexColor(input) {
  if (!input) return null;
  const t = input.trim();
  if (/^#?[0-9a-f]{6}$/i.test(t)) return t.startsWith("#") ? t : `#${t}`;
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Configurer l'embed ticket (Owner bot)."),

  async execute(interaction) {
    const { client } = interaction;

    if (!isOwner(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse.", ephemeral: true });
    }

    await interaction.reply({
      content: "🧾 Embed ticket: reponds aux questions. ✅ skip = rien mettre.",
      ephemeral: true
    });

    const ch = interaction.channel;

    try {
      const where = await askRequired(ch, interaction.user.id, "📨 Salon ou envoyer l'embed ? (# ou ID)");
      const channelId = (where || "").replace(/[<#>]/g, "");
      const target = await interaction.guild.channels.fetch(channelId).catch(() => null);
      if (!target || target.type !== ChannelType.GuildText) {
        return ch.send("❌ Salon invalide. Relance /embed.");
      }

      const title = await askRequired(ch, interaction.user.id, "🏷️ Titre ?");
      const desc = await askRequired(ch, interaction.user.id, "📝 Description ?");

      const colorInput = await askOptional(ch, interaction.user.id, "🎨 Couleur (hex) ?");
      const footer = await askOptional(ch, interaction.user.id, "🔻 Footer ?");
      const image = await askOptional(ch, interaction.user.id, "🖼️ Image (URL) ?");
      const thumb = await askOptional(ch, interaction.user.id, "🧩 Thumbnail (URL) ?");

      const embed = new EmbedBuilder().setTitle(title).setDescription(desc);

      const hex = parseHexColor(colorInput || "");
      if (hex) embed.setColor(hex);

      if (footer) embed.setFooter({ text: footer });

      if (image) {
        if (isValidUrl(image)) embed.setImage(image);
        else await ch.send("⚠️ Image ignoree (URL invalide).");
      }

      if (thumb) {
        if (isValidUrl(thumb)) embed.setThumbnail(thumb);
        else await ch.send("⚠️ Thumbnail ignore (URL invalide).");
      }

      const sent = await target.send({ embeds: [embed] });
      writeJSON(EMBED_DB, { channelId: target.id, messageId: sent.id });

      return ch.send("✅ Embed envoye. Fais /menumess pour mettre le menu sous le message.");
    } catch (e) {
      if (String(e.message) === "timeout") return ch.send("⏳ Timeout. Relance /embed.");
      console.error(e);
      return ch.send("❌ Erreur pendant /embed.");
    }
  }
};
