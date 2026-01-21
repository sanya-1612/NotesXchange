const express = require('express');
const fs = require('fs/promises'); // For async file operations
const path = require('path');
const cors = require('cors');
const multer = require('multer'); // For handling file uploads
const { v4: uuidv4 } = require('uuid'); // For generating unique IDs

const app = express();
const PORT = 3000;

const DATA_FILE = path.join(__dirname, 'notes.json'); // Renamed from data.json for consistency
const UPLOADS_DIR = path.join(__dirname, 'uploads'); // Directory for uploaded files

// Ensure uploads directory exists
(async () => {
    try {
        await fs.mkdir(UPLOADS_DIR, { recursive: true });
        console.log(`Uploads directory (${UPLOADS_DIR}) ensured.`);
    } catch (err) {
        console.error('Failed to ensure uploads directory:', err);
    }
})();

// --- Multer Storage Configuration (for file uploads) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_DIR); // Store files in the 'uploads' directory
    },
    filename: (req, file, cb) => {
        // Generate a unique filename to prevent conflicts
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
// !!! IMPORTANT: Multer instance should be created with the correct name attribute from HTML form for the file input
// In your HTML, the file input has name="file", so it should be upload.single('file')
const upload = multer({ storage: storage });
// --- End Multer Setup ---

// --- Middleware ---
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // To parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Important for Multer to parse other form fields
app.use('/uploads', express.static(UPLOADS_DIR)); // Serve uploaded files statically


// --- Utility Functions ---

/**
 * Reads notes from the JSON file.
 * @returns {Promise<Array>} An array of note objects.
 */
async function readNotes() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        if (!data.trim()) {
            return [];
        }
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            await fs.writeFile(DATA_FILE, '[]', 'utf8'); // Create empty file if not found
            return [];
        }
        console.error('Error reading notes file:', error);
        throw error;
    }
}

/**
 * Writes the notes array to the JSON file.
 * @param {Array} notes The array of note objects to write.
 */
async function writeNotes(notes) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8'); // Use 2 spaces for formatting
    } catch (error) {
        console.error('Error writing notes file:', error);
        throw error;
    }
}

// --- API Routes ---

// GET /api/notes: Get all notes
app.get('/api/notes', async (req, res) => {
    try {
        const notes = await readNotes();
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve notes.' });
    }
});

// POST /api/notes: Create a new note (now handles file upload)
// !!! IMPORTANT: 'file' here must match the `name` attribute of your file input in HTML
app.post('/api/notes', upload.single('file'), async (req, res) => { // Changed 'noteFile' to 'file'
    try {
        // Check if a file was actually uploaded by Multer
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }

        // newNote data comes from req.body (form fields)
        const { title, subject, uploader, description } = req.body; // Destructure directly from req.body
        
        // Basic validation and mandatory fields
        if (!title || !subject) {
            // Deleted '|| !uploader' as uploader has a default 'Anonymous'
            // and `uploader` is not strictly required by your HTML form validation (it has a placeholder)
            return res.status(400).json({ message: 'Missing required fields: title or subject.' });
        }

        const notes = await readNotes();
        
        const newNote = {
            id: uuidv4(), // Generate a unique ID for the note
            title: title || 'Untitled Note',
            subject: subject || 'General',
            description: description || '',
            uploader: uploader || 'Anonymous', // Use 'uploader' from req.body
            uploadDate: new Date().toISOString(),
            fileName: req.file.originalname, // Original name of the uploaded file
            filePath: `/uploads/${req.file.filename}`, // Path to access the file from the client
            downloads: 0
        };

        notes.push(newNote);
        await writeNotes(notes);
        
        res.status(201).json(newNote); // Send back the created note
    } catch (error) {
        console.error("POST Error:", error);
        // If a file was uploaded but an error occurred during note saving, delete the file
        if (req.file) {
            await fs.unlink(req.file.path).catch(err => console.error("Failed to delete uploaded file:", err));
        }
        res.status(500).json({ message: 'Failed to create new note.', error: error.message });
    }
});

// PUT /api/notes/:id: Update an existing note (used for incrementing downloads)
app.put('/api/notes/:id', async (req, res) => {
    try {
        const noteId = req.params.id;
        const updatedData = req.body; // Contains the new 'downloads' count
        let notes = await readNotes();
        
        const index = notes.findIndex(note => note.id === noteId);

        if (index === -1) {
            return res.status(404).json({ message: 'Note not found.' });
        }

        // Only update the downloads count or specific fields if necessary
        // Ensure id cannot be changed this way
        notes[index] = { ...notes[index], ...updatedData, id: noteId }; // Merge updates, keep original ID

        await writeNotes(notes);
        res.json(notes[index]);

    } catch (error) {
        console.error("PUT Error:", error);
        res.status(500).json({ message: 'Failed to update note.' });
    }
});

// GET /api/notes/:id/download - Endpoint to serve the actual file for download
app.get('/api/notes/:id/download', async (req, res) => {
    try {
        const { id } = req.params;
        const notes = await readNotes();
        const note = notes.find(n => n.id === id);

        if (!note) {
            return res.status(404).json({ message: 'Note not found.' });
        }

        // Construct the absolute path to the file
        // Use note.filePath directly from data, but ensure it's secure (starts with /uploads)
        const filePath = path.join(__dirname, note.filePath); // Changed to use __dirname for absolute path
        
        // Check if the file actually exists on the server's file system
        try {
            await fs.access(filePath, fs.constants.F_OK); // Check if file exists
        } catch (fileError) {
            console.error(`File not found on server for note ID ${id}: ${filePath}`, fileError);
            return res.status(404).json({ message: 'File associated with this note was not found on the server.' });
        }

        // Use res.download() to send the file and suggest a filename
        res.download(filePath, note.fileName, (err) => {
            if (err) {
                console.error('Error during file download:', err);
                // If headers were already sent, this might not work
                if (!res.headersSent) {
                    res.status(500).json({ message: 'Could not download the file.' });
                }
            }
        });
    } catch (error) {
        console.error('Error in /api/notes/:id/download:', error);
        res.status(500).json({ message: 'An unexpected error occurred during download preparation.' });
    }
});


// --- Server Initialization ---
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT} (Using JSON file database)`);
});