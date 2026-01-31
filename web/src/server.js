const express = require("express");
const morgan = require("morgan");
const { connectMongo } = require("./db/mongo");

async function start() {
  const app = express();

  app.use(morgan(":method :url :status :res[content-length] - :response-time ms"));

  app.use((req, _, next) => {
    if (req.headers["x-traffic-sim"]) {
      console.log("[SIMULATED TRAFFIC]");
    }
    next();
  });

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "100mb", extended: true }));

  // Block until Mongo is ready
  await connectMongo(process.env.MONGO_URI);

  // Only now load routes
  app.use("/auth", require("./routes/auth"));

  app.get("/", (_, res) => res.send("MongoBleed Test App"));

  app.listen(3000, () => {
    console.log("Web app running on port 3000");
  });
}

start().catch(err => {
  console.error("Startup failed:", err);
  process.exit(1);
});
