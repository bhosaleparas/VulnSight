import { db } from "../prisma/db.js";
// Fetch multiple users
const users = await db.orm.public.User.many();

// Update a user
const updated = await db.orm.public.User
    .whereUnique({ id: 1 })
    .update({ name: "Test" });

// Delete a user
const deleted = await db.orm.public.User
    .whereUnique({ id: 2 })
    .delete();

console.log(users)
console.log(updated)
console.log(deleted)