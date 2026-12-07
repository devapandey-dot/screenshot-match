import { getDB, saveDB } from "../config/db.js";

export const UserModel = {
  findAll() {
    return getDB().users;
  },
  findById(id) {
    return getDB().users.find((u) => u.id === id) ?? null;
  },
  findByEmailOrRole(email, role) {
    const users = getDB().users;
    return (
      users.find((u) => u.email.toLowerCase() === (email ?? "").toLowerCase()) ??
      users.find((u) => u.role === role) ??
      users[0] ??
      null
    );
  },
  async upsert(user) {
    const db = getDB();
    const idx = db.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) db.users[idx] = user;
    else db.users.unshift(user);
    await saveDB();
    return user;
  },
  async remove(id) {
    const db = getDB();
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx >= 0) db.users.splice(idx, 1);
    await saveDB();
    return id;
  },
};
