function isSkip(text) {
  if (!text) return true;
  return String(text).trim().toLowerCase() === "skip";
}

async function waitAnswer(channel, userId, timeMs) {
  const collected = await channel.awaitMessages({
    filter: (m) => m.author.id === userId,
    max: 1,
    time: timeMs
  });
  if (!collected.size) throw new Error("timeout");
  return collected.first().content.trim();
}

// Backward compatible: optional by default in old code paths
async function ask(channel, userId, question, { required = true, timeMs = 120000 } = {}) {
  await channel.send({ content: question });
  const ans = await waitAnswer(channel, userId, timeMs);
  if (isSkip(ans)) return null;
  if (required && (!ans || ans.length === 0)) return null;
  return ans;
}

// New helpers
async function askOptional(channel, userId, question, { timeMs = 120000 } = {}) {
  await channel.send({ content: question + "\n*(skip = rien mettre)*" });
  const ans = await waitAnswer(channel, userId, timeMs);
  if (isSkip(ans)) return null;
  return ans;
}

async function askRequired(channel, userId, question, { timeMs = 120000 } = {}) {
  while (true) {
    await channel.send({ content: question });
    const ans = await waitAnswer(channel, userId, timeMs);

    if (isSkip(ans) || !ans) {
      await channel.send({ content: "Champ obligatoire. Repond sans 'skip'." });
      continue;
    }
    return ans;
  }
}

function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeEmoji(input) {
  if (!input) return null;
  const t = input.trim();
  if (isSkip(t)) return null;
  if (/^<a?:\w+:\d+>$/.test(t)) return t;
  // reject plain letters like "s"
  if (/^[a-z0-9_]+$/i.test(t)) return null;
  return t;
}

module.exports = { ask, askOptional, askRequired, isSkip, isValidUrl, normalizeEmoji };
