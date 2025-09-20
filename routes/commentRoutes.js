const express = require("express");
const { ObjectId } = require("mongodb");

module.exports = function (db) {
  const router = express.Router();
  const comments = db.collection("comments");

  // ✅ Get only approved comments (frontend UI জন্য)
  router.get("/", async (req, res) => {
    const result = await comments.find({ approved: true }).toArray();
    res.json(result);
  });

  // ✅ Get all comments (admin panel এর জন্য)
  router.get("/all", async (req, res) => {
    const result = await comments.find().toArray();
    res.json(result);
  });

  // ✅ Post a new comment (default approved: false)
  router.post("/", async (req, res) => {
    const newComment = {
      ...req.body,
      approved: false,
      createdAt: new Date(),
    };
    const result = await comments.insertOne(newComment);
    res.json({ _id: result.insertedId, ...newComment });
  });

  // ✅ Approve a comment
  router.put("/approve/:id", async (req, res) => {
    const { id } = req.params;
    const result = await comments.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { approved: true } },
      { returnDocument: "after" }
    );
    res.json(result.value);
  });

  // ✅ Delete a comment
  router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    const result = await comments.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount > 0) {
      res.json({ success: true, message: "Comment deleted" });
    } else {
      res.status(404).json({ success: false, message: "Comment not found" });
    }
  });

  return router;
};
