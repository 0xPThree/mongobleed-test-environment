const express = require("express");
const crypto = require("crypto");
const { getDb } = require("../db/mongo");

const router = express.Router();

/**
 * BAD PRACTICE:
 * Global retention of password reset contexts
 * (simulates sloppy auth / audit buffers)
 */
global.__passwordResetContexts = [];

function randomString(bytes = 64) {
  return crypto.randomBytes(bytes).toString("hex");
}

router.post("/reset-password", async (req, res) => {
  const db = getDb();

  // Load ALL internal users with sensitive fields (dense read)
  const users = await db
    .collection("internal_users")
    .find({})
    .project({
      username: 1,
      email: 1,
      password_plain: 1,
      role: 1,
      mfa_secret: 1,
      ssh_private_key: 1,
      aws_credentials: 1,
      api_token: 1
    })
    .toArray();

  if (!users.length) {
    return res.status(500).json({ error: "No users available" });
  }

  // Pick one user randomly (non-deterministic reuse)
  const user = users[Math.floor(Math.random() * users.length)];

  // Generate new credentials (high entropy, unique each time)
  const newPassword = randomString(48);
  const resetToken = randomString(64);

  /**
   * FULL reset context object
   * This is what we WANT to show up as a JSON fragment
   */
  const resetContext = {
    username: user.username,
    password_old: user.password_plain,
    password_new: newPassword,
    password_reset_date: new Date().toISOString(),
    reset_token: resetToken,
    role: user.role,
    secrets_snapshot: {
      mfa_secret: user.mfa_secret,
      api_token: user.api_token,
      aws_credentials: user.aws_credentials,
      ssh_private_key: user.ssh_private_key
    },
    request_metadata: {
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      padding: randomString(128) // allocator poison
    }
  };

  // Update user document
  const updateResult = await db.collection("internal_users").updateOne(
    { username: user.username },
    {
      $set: {
        password_plain: newPassword,
        last_password_reset: new Date(),
        last_reset_token: resetToken
      },
      $push: {
        password_reset_audit: {
          ...resetContext,
          audit_recorded_at: new Date()
        }
      }
    }
  );

  // Persist full reset context in a dedicated collection
  await db.collection("password_resets").insertOne({
    ...resetContext,
    stored_at: new Date()
  });

  /**
   * PEDAGOGICAL LOGGING
   * This intentionally prints a full JSON fragment
   * like the Mongobleed research examples
   */
  console.log(
    "[RESET-PASSWORD-CONTEXT]\n" +
    JSON.stringify(resetContext, null, 2)
  );

  console.log(
    `[RESET-PASSWORD-RESULT] user=${user.username} ` +
    `matched=${updateResult.matchedCount} ` +
    `modified=${updateResult.modifiedCount}`
  );

  /**
   * BAD PRACTICE:
   * Retain MULTIPLE copies of the same context
   * (realistic audit fan-out / retry buffers)
   */
  for (let i = 0; i < 3; i++) {
    global.__passwordResetContexts.push({ ...resetContext });
  }

  // Delayed cleanup (not tied to request lifecycle)
  setTimeout(() => {
    global.__passwordResetContexts.splice(0, 3);
  }, 10_000);

  res.json({
    status: "password reset issued",
    user: user.username
  });
});

module.exports = router;
