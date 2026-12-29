const express = require('express');
const router = express.Router();

const db = require('../config/database');
const authMiddleware = require('../middleware/auth.middleware');

function parseNoteId(value) {
    const id = Number(value);

    return Number.isSafeInteger(id) && id > 0
        ? id
        : null;
}

// POST /notes
router.post('/', authMiddleware, (req, res) => {
    const { title, content } = req.body;

    if (!title || typeof title !== 'string') {
        return res.status(400).json({ error: 'Title is required and must be a string' });
    }

    // Implementação para criar uma nova nota
    const note = db.prepare('INSERT INTO notes (title, content, user_id) VALUES (?, ?, ?)').run(title, content, req.user.id);

    res.status(201).json({
        message: 'Note created successfully',
        note: { id: note.lastInsertRowid, title, content, user_id: req.user.id }
    });
});

router.get('/', authMiddleware, (req, res) => {
    // Implementação para listar todas as notas do usuário autenticado
    const notes = db.prepare('SELECT * FROM notes WHERE user_id = ?').all(req.user.id);
    res.status(200).json({ notes });
});

router.get('/:id', authMiddleware, (req, res) => {
    try {
        const noteId = parseNoteId(req.params.id);
        const userId = req.user.id;

        if (!noteId) {
            return res.status(400).json({
                error: 'Invalid note ID'
            });
        }

        const note = db.prepare(`
            SELECT id, title, content, user_id
            FROM notes
            WHERE id = ? AND user_id = ?
        `).get(noteId, userId);

        if (!note) {
            return res.status(404).json({
                error: 'Note not found'
            });
        }

        return res.status(200).json({ note });

    } catch (error) {
        console.error('Get note error:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});

router.put('/:id', authMiddleware, (req, res) => {
    try {
        const { title, content } = req.body;
        const noteId = req.params.id;
        const userId = req.user.id;

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                error: 'Title is required and must be a string'
            });
        }

        if (content !== undefined && typeof content !== 'string') {
            return res.status(400).json({
                error: 'Content must be a string'
            });
        }

        const result = db.prepare(`
            UPDATE notes
            SET title = ?, content = ?
            WHERE id = ? AND user_id = ?
        `).run(title.trim(), content ?? '', noteId, userId);

        if (result.changes === 0) {
            return res.status(404).json({
                error: 'Note not found'
            });
        }

        return res.status(200).json({
            message: 'Note updated successfully'
        });

    } catch (error) {
        console.error('Update note error:', error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});

router.delete('/:id', authMiddleware, (req, res) => {
    try {
        const noteId = req.params.id;
        const userId = req.user.id;

        const result = db.prepare(`
            DELETE FROM notes
            WHERE id = ? AND user_id = ?
        `).run(noteId, userId);

        if (result.changes === 0) {
            return res.status(404).json({
                error: 'Note not found'
            });
        }

        return res.status(200).json({
            message: 'Note deleted successfully'
        });

    } catch (error) {
        console.error('Delete note error:', error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});

module.exports = router;