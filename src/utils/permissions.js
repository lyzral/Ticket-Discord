const path = require("path");
const { readJSON, writeJSON } = require("./db");

const OWNERS_DB = path.join(__dirname, "..", "..", "data", "owners.json");

function isSys(userId, config) {
  return Array.isArray(config.SYS) && config.SYS.includes(userId);
}

function getOwners() {
  return readJSON(OWNERS_DB, []);
}

function setOwners(list) {
  writeJSON(OWNERS_DB, Array.isArray(list) ? list : []);
}

function addOwner(id) {
  const owners = getOwners();
  if (!owners.includes(id)) owners.push(id);
  setOwners(owners);
  return owners;
}

function removeOwner(id) {
  const owners = getOwners().filter(x => x !== id);
  setOwners(owners);
  return owners;
}

function isOwner(userId, config) {
  if (isSys(userId, config)) return true;
  const owners = getOwners();
  return owners.includes(userId);
}

module.exports = {
  isSys,
  isOwner,
  getOwners,
  setOwners,
  addOwner,
  removeOwner,
  OWNERS_DB
};
