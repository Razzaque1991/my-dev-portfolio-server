// verifyFirebaseToken.js
const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json"); // Firebase Admin SDK json

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decodedUser = await admin.auth().verifyIdToken(token);

    // 👉 চাইলে এখানে role check করতে পারো
    if (!decodedUser.email.endsWith("@youradmin.com")) {
      return res.status(403).json({ message: "Forbidden: Not an admin" });
    }

    req.user = decodedUser;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = verifyFirebaseToken;
