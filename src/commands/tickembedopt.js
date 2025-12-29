const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const { readJSON, writeJSON } = require("../utils/db");
const { isOwner } = require("../utils/permissions");
const { askRequired, askOptional, isValidUrl } = require("../utils/prompt");

const OPEN_EMBEDS_DB = path.join(__dirname, "..", "..", "data", "ticketOpenEmbeds.json");

function parseHexColor(input) {
  if (!input) return "";
  const t = String(input).trim();
  if (/^#?[0-9a-f]{6}$/i.test(t)) return t.startsWith("#") ? t : `#${t}`;
  return "";
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("tickembedopt")
    .setDescription("Embed ticket specifique a une option du menu (Owner bot).")
    .addStringOption(o => o.setName("value").setDescription("Identifiant interne (value) de l'option menu.").setRequired(true)),

  async execute(interaction) {
    const { client } = interaction;
    if (!isOwner(interaction.user.id, client.config)) {
      return interaction.reply({ content: "Acces refuse.", ephemeral: true });
    }

    const value = interaction.options.getString("value").trim();

    await interaction.reply({ content: "🧾 TickEmbed option: reponds. ✅ skip = rien mettre.", ephemeral: true });

    const ch = interaction.channel;

    try {
      const title = await askRequired(ch, interaction.user.id, "🏷️ Titre ?");
      const desc = await askRequired(ch, interaction.user.id, "📝 Description ?");
      const colorInput = await askOptional(ch, interaction.user.id, "🎨 Couleur (hex) ?");
      const footer = await askOptional(ch, interaction.user.id, "🔻 Footer ?");
      const image = await askOptional(ch, interaction.user.id, "🖼️ Image (URL) ?");
      const thumb = await askOptional(ch, interaction.user.id, "🧩 Thumbnail (URL) ?");
      const content = await askOptional(ch, interaction.user.id, "📌 Message au dessus ?");

      const data = readJSON(OPEN_EMBEDS_DB, {});
      data[value] = {
        title,
        description: desc,
        color: parseHexColor(colorInput),
        footer: footer || "",
        image: image && isValidUrl(image) ? image : "",
        thumbnail: thumb && isValidUrl(thumb) ? thumb : "",
        content: content || ""
      };
      writeJSON(OPEN_EMBEDS_DB, data);

      const embed = new EmbedBuilder().setTitle(title).setDescription(desc);
      if (data[value].color) embed.setColor(data[value].color);
      if (data[value].footer) embed.setFooter({ text: data[value].footer });
      if (data[value].image) embed.setImage(data[value].image);
      if (data[value].thumbnail) embed.setThumbnail(data[value].thumbnail);

      await ch.send({ content: data[value].content || undefined, embeds: [embed] });

      return ch.send(`✅ Embed enregistre pour l'option: ${value}`);
    } catch (e) {
      if (String(e.message) === "timeout") return ch.send("⏳ Timeout. Relance /tickembedopt.");
      console.error(e);
      return ch.send("❌ Erreur /tickembedopt.");
    }
  }
};
