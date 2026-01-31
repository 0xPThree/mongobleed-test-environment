const { MongoClient } = require("mongodb");

let client;
let db;

async function connectMongo(uri) {
  if (db) return db;

  client = new MongoClient(uri, {
    monitorCommands: true,
    compressors: ["zlib"]
  });

  await client.connect();
  db = client.db("secretdb");

  console.log("Connected to MongoDB (native driver, zlib enabled)");

  // --- Command event logging ---
  client.on("commandStarted", event => {
    const collection = Object.keys(event.command)[0];

    switch (event.commandName) {
      case "find":
        console.log(`[MONGO ▶] find collection=${collection}`);
        break;
      case "getMore":
        console.log(`[MONGO ▶] getMore cursorId=${event.command.getMore}`);
        break;
      case "killCursors":
        console.log(`[MONGO ▶] killCursors cursorId=${event.command.cursors[0]}`);
        break;
      case "insert":
        console.log(`[MONGO ▶] insert collection=${collection} docs=${event.documents?.length || 0}`);
        break;
      case "update":
        console.log(`[MONGO ▶] update collection=${collection} updates=${event.updates?.length || 0}`);
        break;
      case "delete":
        console.log(`[MONGO ▶] delete collection=${collection} deletes=${event.deletes?.length || 0}`);
        break;
      default:
        console.log(`[MONGO ▶] ${event.commandName}`);
    }
  });

  client.on("commandSucceeded", event => {
    switch (event.commandName) {
      case "find":
      case "getMore":
      case "killCursors":
        console.log(`[MONGO ✔] ${event.commandName} succeeded`);
        break;
      case "insert":
        console.log(`[MONGO ✔] insert acknowledged insertedCount=${event.reply?.insertedCount ?? 0}`);
        break;
      case "update":
        console.log(
          `[MONGO ✔] update acknowledged matched=${event.reply?.matchedCount ?? event.reply?.n ?? 0} ` +
          `modified=${event.reply?.modifiedCount ?? event.reply?.nModified ?? 0}`
        );
        break;
      case "delete":
        console.log(`[MONGO ✔] delete acknowledged deletedCount=${event.reply?.deletedCount ?? event.reply?.n ?? 0}`);
        break;
      default:
        console.log(`[MONGO ✔] ${event.commandName} succeeded`);
    }
  });

  client.on("commandFailed", event => {
    console.log(`[MONGO X] ${event.commandName} failed: ${event.failure}`);
  });

  return db;
}

function getDb() {
  if (!db) throw new Error("MongoDB not initialized");
  return db;
}

module.exports = { connectMongo, getDb };
