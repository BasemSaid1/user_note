import mongoose from "mongoose";
import noteModel from "../../DB/Models/note.model.js";

export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    const note = await noteModel.create({
      title,
      content,
      userId: req.userId,
    });

    return res.status(201).json({ message: "Note created", note });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const updateNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { title, content } = req.body;

    const note = await noteModel.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.status(403).json({ message: "You are not the owner" });
    }

    const updatedNote = await noteModel.findByIdAndUpdate(
      noteId,
      { $set: { title, content } },
      { new: true, runValidators: true },
    );

    return res.status(200).json({ message: "updated", note: updatedNote });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const replaceNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { title, content, userId } = req.body;

    const note = await noteModel.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.status(403).json({ message: "You are not the owner" });
    }

    const replacedNote = await noteModel.findOneAndReplace(
      { _id: noteId },
      { title, content, userId },
      { returnDocument: "after", runValidators: true },
    );

    return res.status(200).json(replacedNote);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

export const updateAllNotes = async (req, res) => {
  try {
    const { title } = req.body;

    const result = await noteModel.updateMany(
      { userId: req.userId },
      { $set: { title } },
      { runValidators: true },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "No note found" });
    }

    return res.status(200).json({
      message: "All notes updated",
      result,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const { noteId } = req.params;

    const note = await noteModel.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.userId.toString() !== req.userId) {
      return res.status(403).json({ message: "You are not the owner" });
    }

    const deleteNote = await noteModel.findByIdAndDelete(noteId);

    return res.status(200).json({ message: "delete", note: deleteNote });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const getPaginatedNotes = async (req, res) => {
  try {
    const { page, limit } = req.query;

    if (!page || !limit) {
      return res.status(400).json({
        message: "page and limit are required",
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const notes = await noteModel
      .find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const getNoteById = async (req, res) => {
  try {
    const { noteId } = req.params;

    const note = await noteModel.findOne({
      _id: noteId,
      userId: req.userId,
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    return res.status(200).json({
      message: "Fetch note successfully",
      note,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const getNoteByContent = async (req, res) => {
  try {
    const { content } = req.query;

    const note = await noteModel.findOne({
      content,
      userId: req.userId,
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    return res.status(200).json({
      message: "Fetch note successfully",
      note,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const getNotesWithUser = async (req, res) => {
  try {
    const notes = await noteModel
      .find(
        {
          userId: req.userId,
        },
        "title userId createdAt",
      )
      .populate("userId", "email");

    return res.status(200).json({
      message: "Fetch notes successfully",
      notes,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const aggregateNotes = async (req, res) => {
  try {
    const { title } = req.query;

    const matchStage = { userId: new mongoose.Types.ObjectId(req.userId) };
    if (title) matchStage.title = { $regex: title, $options: "i" };

    const notes = await noteModel.aggregate([
      { $match: matchStage },

      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },

      { $unwind: "$user" },

      {
        $project: {
          _id: 0,
          title: 1,
          userId: 1,
          createdAt: 1,
          user: {
            name: "$user.name",
            email: "$user.email",
          },
        },
      },
    ]);

    return res.status(200).json({ message: "Fetched successfully", notes });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const deleteAllNotes = async (req, res) => {
  try {
    const result = await noteModel.deleteMany({
      userId: req.userId,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "No notes found",
      });
    }

    return res.status(200).json({
      message: "Deleted",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};
