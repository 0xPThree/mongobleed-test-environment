// init-mongo.js
// MongoDB initialization for password-reset PoC
// All secrets, keys, and tokens are UNIQUE per document

// -----------------------
// ADMIN SETUP
// -----------------------
db = db.getSiblingDB("admin");

db.createUser({
  user: "appuser",
  pwd: "AppPassword456!",
  roles: [{ role: "readWrite", db: "secretdb" }]
});

// -----------------------
// APPLICATION DATABASE
// -----------------------
db = db.getSiblingDB("secretdb");

// -----------------------
// INTERNAL USERS
// -----------------------
db.createCollection("internal_users");

db.internal_users.insertMany([
  {
    username: "john.admin",
    email: "john.admin@company.com",
    password_plain: "JohnAdmin2026!#A1",
    role: "superadmin",
    mfa_secret: "JBSWY3DPEHPK3PXP-JA",
    api_token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.john.admin.1700000001.superadmin",
    aws_credentials: {
      access_key: "AKIAJAADMIN000001",
      secret_key: "johnAdminSecretKey-7f91c2a9c0e8"
    },
    ssh_private_key:
      "-----BEGIN OPENSSH PRIVATE KEY-----\nJOHNADMIN-SSH-KEY-UNIQUE-000001\n-----END OPENSSH PRIVATE KEY-----"
  },

  {
    username: "sarah.devops",
    email: "sarah.devops@company.com",
    password_plain: "SarahDevOps2026$B2",
    role: "devops",
    mfa_secret: "JBSWY3DPEHPK3PXP-SD",
    api_token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sarah.devops.1700000002.devops",
    aws_credentials: {
      access_key: "AKIASDDEVOPS000002",
      secret_key: "sarahDevOpsSecretKey-b83d01e71f44"
    },
    ssh_private_key:
      "-----BEGIN OPENSSH PRIVATE KEY-----\nSARAHDEVOPS-SSH-KEY-UNIQUE-000002\n-----END OPENSSH PRIVATE KEY-----"
  },

  {
    username: "mike.developer",
    email: "mike.developer@company.com",
    password_plain: "MikeDev2026!C3",
    role: "developer",
    mfa_secret: "JBSWY3DPEHPK3PXP-MD",
    api_token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mike.developer.1700000003.developer",
    aws_credentials: {
      access_key: "AKIAMDDEV000003",
      secret_key: "mikeDeveloperSecretKey-3e9c77ad92f1"
    },
    ssh_private_key:
      "-----BEGIN OPENSSH PRIVATE KEY-----\nMIKEDEV-SSH-KEY-UNIQUE-000003\n-----END OPENSSH PRIVATE KEY-----"
  }
]);

// -----------------------
// PASSWORD RESET AUDIT
// -----------------------
db.createCollection("password_resets");

// -----------------------
// API / SERVICE KEYS
// -----------------------
db.createCollection("api_keys");

db.api_keys.insertMany([
  {
    service: "stripe",
    api_key: "sk_test_stripe_unique_000001",
    secret_key: "whsec_stripe_unique_9a13f0e2",
    created_at: new Date(),
    environment: "production"
  },
  {
    service: "aws",
    access_key_id: "AKIAAWSUNIQUE000004",
    secret_access_key: "awsSecretAccessKey-ff21b9c0887c",
    region: "us-east-1",
    created_at: new Date()
  },
  {
    service: "github",
    personal_access_token: "ghp_unique_github_token_000005",
    webhook_secret: "githubWebhookSecret-12c9eabf",
    created_at: new Date()
  },
  {
    service: "openai",
    api_key: "sk-proj-openai-unique-000006",
    organization_id: "org-openai-unique-42",
    created_at: new Date()
  }
]);

print("==============================================");
print("MongoDB PoC Environment Initialized");
print("User: appuser / AppPassword456!");
print("==============================================");
print("Database: secretdb");
print("Collections:");
print(" - internal_users");
print(" - password_resets");
print(" - api_keys");
print("----------------------------------------------");
print("⚠️ VULNERABLE BY DESIGN - DO NOT USE IN PROD ⚠️");
print("-- Designed for CVE-2025-14847, MongoBleed --");
print("==============================================");
