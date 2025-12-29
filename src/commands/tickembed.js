const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const { writeJSON } = require("../utils/db");
const { isOwner } = require("../utils/permissions");
const { askRequired, askOptional, isValidUrl } = require("../utils/prompt");

const TICKET_OPEN_EMBED_DB = path.join(__dirname, "..", "..", "data", "ticketOpenEmbed.json");

function parseHexColor(input) {
  if (!input) return null;
  const t = input.trim();
  if (/^#?[0-9a-f]{6}$/i.test(t)) return t.startsWith("#") ? t : `#${t}`;
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("tickembed")
    .setDescription("Configure l'embed envoye quand un ticket est cree (Owner bot)."),

  async execute(interaction) {
    const { client } = interaction;

    if (!isOwner(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse.", ephemeral: true });
    }

    await interaction.reply({
      content: "🧾 TickEmbed: reponds aux questions. ✅ skip = rien mettre.",
      ephemeral: true
    });

    const ch = interaction.channel;

    try {
      const title = await askRequired(ch, interaction.user.id, "🏷️ Titre de l'embed ticket ?");
      const desc = await askRequired(ch, interaction.user.id, "📝 Description de l'embed ticket ?");
      const colorInput = await askOptional(ch, interaction.user.id, "🎨 Couleur (hex) ?");
      const footer = await askOptional(ch, interaction.user.id, "🔻 Footer ?");
      const image = await askOptional(ch, interaction.user.id, "🖼️ Image (URL) ?");
      const thumb = await askOptional(ch, interaction.user.id, "🧩 Thumbnail (URL) ?");
      const content = await askOptional(ch, interaction.user.id, "📌 Message au dessus (optionnel) ?");

      const hex = parseHexColor(colorInput || "");

      const data = {
        title,
        description: desc,
        color: hex || "",
        footer: footer || "",
        image: image && isValidUrl(image) ? image : "",
        thumbnail: thumb && isValidUrl(thumb) ? thumb : "",
        content: content || ""
      };

      writeJSON(TICKET_OPEN_EMBED_DB, data);

      // preview in current channel
      const embed = new EmbedBuilder().setTitle(title).setDescription(desc);
      if (hex) embed.setColor(hex);
      if (footer) embed.setFooter({ text: footer });
      if (data.image) embed.setImage(data.image);
      if (data.thumbnail) embed.setThumbnail(data.thumbnail);

      await ch.send({ content: data.content || undefined, embeds: [embed] });

      return ch.send("✅ TickEmbed enregistre. Il sera utilise a l'ouverture de chaque ticket.");
    } catch (e) {
      if (String(e.message) === "timeout") return ch.send("⏳ Timeout. Relance /tickembed.");
      console.error(e);
      return ch.send("❌ Erreur pendant /tickembed.");
    }
  }
};
