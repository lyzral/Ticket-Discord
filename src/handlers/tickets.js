const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  ChannelType,
  AttachmentBuilder,
  EmbedBuilder
} = require("discord.js");

const path = require("path");
const { readJSON } = require("../utils/db");
const { isOwner } = require("../utils/permissions");

const MENU_DB = path.join(__dirname, "..", "..", "data", "menu.json");
const OPEN_EMBED_GLOBAL_DB = path.join(__dirname, "..", "..", "data", "ticketOpenEmbed.json");
const OPEN_EMBEDS_DB = path.join(__dirname, "..", "..", "data", "ticketOpenEmbeds.json");

function hasRole(member, ids) {
  if (!member || !member.roles) return false;
  if (!Array.isArray(ids)) return false;
  return ids.some((r) => member.roles.cache.has(r));
}

function getStaffRoleIds(config) {
  const a = Array.isArray(config.SUPPORT_ROLES) ? config.SUPPORT_ROLES : [];
  const b = Array.isArray(config.OWNER_ROLES) ? config.OWNER_ROLES : [];
  return a.concat(b).filter(Boolean);
}

function buildTicketEmbed(cfg) {
  if (!cfg || !cfg.title || !cfg.description) return null;
  const embed = new EmbedBuilder().setTitle(cfg.title).setDescription(cfg.description);
  if (cfg.color) embed.setColor(cfg.color);
  if (cfg.footer) embed.setFooter({ text: cfg.footer });
  if (cfg.image) embed.setImage(cfg.image);
  if (cfg.thumbnail) embed.setThumbnail(cfg.thumbnail);
  return embed;
}

function canStaff(i, client) {
  if (isOwner(i.user.id, client.config)) return true;
  const staffRoles = getStaffRoleIds(client.config);
  return hasRole(i.member, staffRoles);
}

async function fetchAllMessages(channel) {
  const all = [];
  let lastId = null;
  while (true) {
    const opts = { limit: 100 };
    if (lastId) opts.before = lastId;
    const batch = await channel.messages.fetch(opts).catch(() => null);
    if (!batch || batch.size === 0) break;
    const arr = Array.from(batch.values());
    all.push.apply(all, arr);
    lastId = arr[arr.length - 1].id;
    if (batch.size < 100) break;
  }
  all.sort((a, b) => a.createdTimestamp - b.createdTimestamp);
  return all;
}

function fmtDate(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, "0");
  return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() +
    " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
}

function safeText(s) {
  if (!s) return "";
  return String(s).replace(/\r/g, "");
}

function summarizeEmbeds(msg) {
  if (!msg.embeds || msg.embeds.length === 0) return "";
  const lines = [];
  msg.embeds.forEach((e, idx) => {
    const t = e.title ? safeText(e.title) : "";
    const d = e.description ? safeText(e.description) : "";
    let one = "[EMBED " + (idx + 1) + "]";
    if (t) one += " title=" + t;
    if (d) one += " desc=" + d.slice(0, 300);
    lines.push(one);
  });
  return lines.join("\n");
}

function listAttachments(msg) {
  if (!msg.attachments || msg.attachments.size === 0) return "";
  const lines = [];
  msg.attachments.forEach((a) => {
    lines.push("[FILE] " + a.name + " " + a.url);
  });
  return lines.join("\n");
}

async function buildTxtTranscript(channel) {
  const msgs = await fetchAllMessages(channel);
  const header = "Transcript TXT\n" +
    "Channel: #" + channel.name + " (" + channel.id + ")\n" +
    "Generated: " + fmtDate(Date.now()) + "\n\n";
  const parts = [header];
  for (const m of msgs) {
    const author = m.author ? (m.author.tag || m.author.username || m.author.id) : "Unknown";
    parts.push("[" + fmtDate(m.createdTimestamp) + "] " + author + " (" + (m.author ? m.author.id : "") + ")");
    const content = safeText(m.content);
    if (content) parts.push(content);
    const emb = summarizeEmbeds(m);
    if (emb) parts.push(emb);
    const att = listAttachments(m);
    if (att) parts.push(att);
    parts.push("");
  }
  return Buffer.from(parts.join("\n"), "utf8");
}

async function handleSelect(i, client) {
  const menu = readJSON(MENU_DB, { placeholder: "Choisis une categorie", options: [] });
  const selectedValue = i.values[0];
  const opt = (menu.options || []).find((o) => o.value === selectedValue);
  if (!opt) return i.reply({ content: "Option invalide.", ephemeral: true });

  const g = i.guild;
  const u = i.user;
  const cat = await g.channels.fetch(opt.categoryId).catch(() => null);
  if (!cat) return i.reply({ content: "Categorie invalide.", ephemeral: true });
  if (cat.type !== ChannelType.GuildCategory) {
    return i.reply({
      content: "Erreur: l'ID donne n'est pas une CATEGORIE. Mets l'ID d'une categorie Discord (pas un salon).",
      ephemeral: true
    });
  }

  const rawName = (client.config.TICKET_NAME_FORMAT || "ticket-{user}")
    .replace("{user}", u.username.toLowerCase().replace(/[^a-z0-9-]/g, ""));
  const name = rawName.slice(0, 90);

  const overwrites = [
    { id: g.id, deny: [PermissionsBitField.Flags.ViewChannel] },
    { id: u.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] }
  ];

  const staffRoles = getStaffRoleIds(client.config);
  staffRoles.forEach((r) => {
    overwrites.push({
      id: r,
      allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory]
    });
  });

  const ch = await g.channels.create({
    name: name,
    type: ChannelType.GuildText,
    parent: cat.id,
    permissionOverwrites: overwrites,
    topic: "owner:" + u.id + " | type:" + selectedValue
  });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("ticket_claim").setLabel("Claim").setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId("ticket_close").setLabel("Fermer").setStyle(ButtonStyle.Danger)
  );

  const per = readJSON(OPEN_EMBEDS_DB, {});
  const cfg = per[selectedValue] || readJSON(OPEN_EMBED_GLOBAL_DB, null);
  const embed = buildTicketEmbed(cfg);

  if (embed) {
    await ch.send({ content: cfg && cfg.content ? cfg.content : undefined, embeds: [embed], components: [row] });
  } else {
    await ch.send({ content: "Ticket pour <@" + u.id + ">", components: [row] });
  }

  return i.reply({ content: "Ticket cree: <#" + ch.id + ">", ephemeral: true });
}

async function handleClaim(i, client) {
  if (!canStaff(i, client)) return i.reply({ content: "Pas autorise.", ephemeral: true });
  await i.reply({ content: "Ticket claim par <@" + i.user.id + ">" });
  const safe = i.user.username.toLowerCase().replace(/[^a-z0-9-]/g, "");
  await i.channel.setName(("claimed-" + safe).slice(0, 90)).catch(() => {});
}

async function handleClose(i, client) {
  if (!canStaff(i, client)) return i.reply({ content: "Pas autorise.", ephemeral: true });
  await i.reply({ content: "Fermeture du ticket...", ephemeral: true });
  const tchan = await i.guild.channels.fetch(client.config.TRANSCRIPT_CHANNEL_ID).catch(() => null);
  try {
    const buf = await buildTxtTranscript(i.channel);
    const filename = (i.channel.name || "ticket").replace(/[^a-z0-9-_]/gi, "-").slice(0, 80) + ".txt";
    const file = new AttachmentBuilder(buf, { name: filename });
    if (tchan) await tchan.send({ files: [file] }).catch(() => {});
  } catch (err) {
    if (tchan) await tchan.send({ content: "Transcript TXT impossible a generer." }).catch(() => {});
  }
  setTimeout(() => i.channel.delete().catch(() => {}), 1000);
}

function registerTicketHandlers(client) {
  client.on("interactionCreate", async (i) => {
    if (i.isStringSelectMenu() && i.customId === "ticket_select") return handleSelect(i, client);
    if (i.isButton() && i.customId === "ticket_claim") return handleClaim(i, client);
    if (i.isButton() && i.customId === "ticket_close") return handleClose(i, client);
  });
}

module.exports = { registerTicketHandlers };
