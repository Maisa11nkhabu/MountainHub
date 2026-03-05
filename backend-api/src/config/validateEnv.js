// Environment Variable Validator
// Ensures all required environment variables are present

const requiredEnvVars = [
  "PORT",
  "MONGODB_URI",
  "JWT_SECRET",
];

const optionalEnvVars = [
  "NODE_ENV",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const validateEnv = () => {
  console.log("\n🔍 Validating environment variables...\n");

  let hasError = false;

  // Check required variables
  requiredEnvVars.forEach((envVar) => {
    if (!process.env[envVar]) {
      console.error(`❌ ${envVar} is required but not set`);
      hasError = true;
    } else {
      console.log(`✅ ${envVar} is set`);
    }
  });

  // Log optional variables
  optionalEnvVars.forEach((envVar) => {
    if (process.env[envVar]) {
      console.log(`✅ ${envVar} is set (optional)`);
    } else {
      console.log(`⚠️  ${envVar} is not set (optional)`);
    }
  });

  if (hasError) {
    console.error("\n❌ Missing required environment variables!");
    console.error("Please create a .env file with the required variables.\n");
    process.exit(1);
  }

  console.log("\n✅ All required environment variables are set!\n");
};

module.exports = validateEnv;
