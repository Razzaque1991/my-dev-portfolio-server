const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

module.exports = (db) => {
  const usersCollection = db.collection("users");

  // Login / Register
  router.post("/login", async (req, res) => {
    const { email, name } = req.body;

    let user = await usersCollection.findOne({ email });
    if (!user) {
      await usersCollection.insertOne({ email, name });
    }

    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.send({ token });
  });

  return router;
};
