import { Router } from "express";
import * as noteService from "./note.service.js";
import authMiddleware from "../../Middlewares/authMiddleware.js";

const router = Router();

router.post("/", authMiddleware, noteService.createNote);
router.patch("/:noteId", authMiddleware, noteService.updateNote);
router.put("/replace/:noteId", authMiddleware, noteService.replaceNote);
router.patch("/update/all", authMiddleware, noteService.updateAllNotes);
router.delete("/delete/:noteId", authMiddleware, noteService.deleteNote);
router.get("/paginate-sort", authMiddleware, noteService.getPaginatedNotes);
router.get("/getNote/:noteId", authMiddleware, noteService.getNoteById);
router.get("/getNote", authMiddleware, noteService.getNoteByContent);
router.get("/note-with-user", authMiddleware, noteService.getNotesWithUser);
router.get("/aggregate", authMiddleware, noteService.aggregateNotes);
router.delete("/deleteAllNotes", authMiddleware, noteService.deleteAllNotes);

export default router;
