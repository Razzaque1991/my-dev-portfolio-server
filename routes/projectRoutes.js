const express = require("express");
const multer = require("multer");
const { ObjectId } = require("mongodb");
const path = require("path");
const fs = require("fs");

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

module.exports = function (db) {
  const router = express.Router();
  const projects = db.collection("projects");

  // ✅ GET all projects
  router.get("/", async (req, res) => {
    try {
      const result = await projects.find().toArray();
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  // ✅ POST project with multiple images
  router.post("/", upload.array("images", 4), async (req, res) => {
    try {
      console.log("Body:", req.body);
      console.log("Files:", req.files);

      const { name, github, live, technologies, description } = req.body;

      if (!name || !req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ message: "Name and at least one image required" });
      }

      const imageUrls = req.files.map(
        (f) => `${req.protocol}://${req.get("host")}/uploads/${f.filename}`
      );

      const newProject = {
        name,
        github,
        live,
        description: description || "",
        technologies: technologies
          ? JSON.parse(technologies)
          : [],
        images: imageUrls,
        createdAt: new Date(),
      };

      const result = await projects.insertOne(newProject);
      res.json(result);
    } catch (err) {
      console.error("POST /api/projects error:", err);
      res.status(500).json({ message: err.message });
    }
  });

  // ✅ UPDATE project (PUT)
  router.put("/:id", upload.array("images", 4), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, github, live, technologies, description } = req.body;

      const project = await projects.findOne({ _id: new ObjectId(id) });
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      let updatedImages = project.images || [];

      // যদি নতুন ছবি পাঠানো হয় তাহলে পুরোনো ছবি ডিলিট করে নতুন যোগ হবে
      if (req.files && req.files.length > 0) {
        // পুরোনো ফাইল ডিলিট
        if (project.images && project.images.length > 0) {
          project.images.forEach((imgUrl) => {
            const filename = path.basename(imgUrl);
            const filePath = path.join(__dirname, "../uploads", filename);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          });
        }

        // নতুন ইমেজ URL বানানো
        updatedImages = req.files.map(
          (f) => `${req.protocol}://${req.get("host")}/uploads/${f.filename}`
        );
      }

      const updatedProject = {
        name: name || project.name,
        github: github || project.github,
        live: live || project.live,
        description: description || project.description,
        technologies: technologies
          ? JSON.parse(technologies)
          : project.technologies,
        images: updatedImages,
        updatedAt: new Date(),
      };

      const result = await projects.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedProject }
      );

      res.json({ success: true, message: "Project updated", result });
    } catch (err) {
      console.error("PUT /api/projects error:", err);
      res.status(500).json({ message: err.message });
    }
  });

  // ✅ DELETE project
  router.delete("/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await projects.findOne({ _id: new ObjectId(id) });

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      // Delete images from server
      if (project.images && project.images.length > 0) {
        project.images.forEach((imgUrl) => {
          const filename = path.basename(imgUrl);
          const filePath = path.join(__dirname, "../uploads", filename);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });
      }

      const result = await projects.deleteOne({ _id: new ObjectId(id) });
      res.json({ success: true, message: "Project deleted", result });
    } catch (err) {
      console.error("DELETE /api/projects error:", err);
      res.status(500).json({ message: err.message });
    }
  });

  return router;
};
