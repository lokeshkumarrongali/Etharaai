const admin = require('firebase-admin');

// Ensure to add your Firebase service account JSON key to backend/config/serviceAccountKey.json
// or set FIREBASE_CONFIG environment variable
const path = require('path');
let serviceAccount;

try {
  // Try to parse the env variable first
  const envConfig = JSON.parse(process.env.FIREBASE_CONFIG);
  // Check if it's still using the placeholder
  if (envConfig.private_key === "YOUR_PRIVATE_KEY_WITH_\\n_NEWLINES" || envConfig.private_key === "YOUR_PRIVATE_KEY_WITH_\n_NEWLINES") {
      throw new Error("Placeholder detected");
  }
  serviceAccount = envConfig;
} catch (error) {
  // If no valid env config, fall back to reading the JSON file directly
  try {
      serviceAccount = require(path.join(__dirname, 'serviceAccountKey.json'));
      console.log('Successfully loaded Firebase credentials from serviceAccountKey.json');
  } catch (fileError) {
      console.log('WARNING: Could not find valid FIREBASE_CONFIG in .env or serviceAccountKey.json in config folder. Firebase Admin will fail if no default credentials exist.');
  }
}

if (serviceAccount) {
    if (serviceAccount.private_key) {
        // Fix newlines just in case they came from the env string
        serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} else {
    // For local dev without a valid private key, initialize with just the project ID 
    // This allows verifyIdToken to work perfectly even without credentials!
    admin.initializeApp({ projectId: 'worknear-c430a' });
}

module.exports = admin;
