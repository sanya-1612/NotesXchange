// --- Configuration ---
const API_URL = 'http://localhost:3000/api/notes';
let currentRecordCount = 0;
let allNotes = []; // To store all fetched notes for filtering

// --- Utility Functions ---

/**
 * Shows a toast notification message.
 * @param {string} message The message to display.
 * @param {boolean} isError If true, displays as an "error" toast (red background).
 */
function showToast(message, isError = false) {
    const toast = document.getElementById('toast-notification');
    if (!toast) return;

    toast.textContent = message;

    // Reset classes first
    // More prominent styling for toast notifications
    toast.className = 'toast-notification fixed bottom-8 right-8 z-50 min-w-[280px] p-4 text-center text-base rounded-lg shadow-lg';

    if (isError) {
        toast.classList.add('bg-red-500', 'text-white'); // Vibrant red for error
    } else {
        toast.classList.add('bg-green-500', 'text-white'); // Vibrant green for success
    }

    toast.classList.remove('hidden', 'opacity-0');
    toast.classList.add('opacity-100');

    // Hide the toast after 4 seconds
    setTimeout(() => {
        toast.classList.remove('opacity-100');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 400);
    }, 4000);
}


/**
 * Renders a single note list item for display with enhanced styling.
 * @param {object} note The note object.
 * @returns {string} The HTML string for the note list item.
 */
function renderNoteListItem(note) {
    const date = new Date(note.uploadDate).toLocaleDateString();

    // Determine the color based on the subject (more vibrant, complementary tones)
    const subjectHash = note.subject.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colors = ['bg-blue-50', 'bg-purple-50', 'bg-indigo-50', 'bg-pink-50']; // More playful light colors
    const bgColor = colors[subjectHash % colors.length];

    const textColor = ['text-blue-700', 'text-purple-700', 'text-indigo-700', 'text-pink-700'];
    const currentTextColor = textColor[subjectHash % textColor.length];

    return `
        <div class="note-list-item ${bgColor} p-5 rounded-xl shadow-md hover:shadow-lg transition duration-200 flex items-center justify-between group border border-gray-100 transform hover:scale-[1.005]">
            <div class="flex-grow mr-4">
                <h3 class="text-xl font-semibold text-gray-800 group-hover:${currentTextColor} transition duration-200">${note.title}</h3>
                <p class="text-sm font-medium ${currentTextColor} mt-1">${note.subject} <span class="text-gray-400 mx-1">•</span> ${note.uploader}</p>
                ${note.description ? `<p class="text-gray-600 text-sm mt-2 line-clamp-2">${note.description}</p>` : ''}
                <p class="text-xs text-gray-500 mt-3">Uploaded: ${date} <span class="mx-1">•</span> Downloads: <span class="font-semibold text-green-600">${note.downloads}</span></p>
            </div>
            <button
                onclick="handleDownload({ id: '${note.id}', downloads: ${note.downloads} })"
                class="flex-shrink-0 bg-purple-600 text-white text-base py-3 px-6 rounded-lg hover:bg-purple-700 transition duration-200 shadow-md transform hover:scale-105">
                Download
            </button>
        </div>
    `;
}

/**
 * Handles the logic for displaying notes after fetching data.
 * @param {Array} notesToDisplay The array of note objects to display (can be filtered).
 */
function displayNotes(notesToDisplay) {
    const notesContainer = document.getElementById('notes-container');

    if (!notesContainer) {
       console.error("The element with ID 'notes-container' is missing from the HTML. Check your index.html.");
       return;
    }

    notesContainer.innerHTML = '';

    currentRecordCount = notesToDisplay.length;

    if (notesToDisplay.length === 0) {
        notesContainer.innerHTML = '<p class="text-center text-gray-500 py-10 bg-white rounded-lg shadow-md border border-gray-200">No matching notes found.</p>';
        return;
    }

    notesToDisplay.forEach(note => {
        notesContainer.innerHTML += renderNoteListItem(note);
    });
}


// --- Data Handling & API Communication ---

const dataHandler = {
    onDataChanged(data) {
        allNotes = data;
        displayNotes(allNotes);
    }
};

/**
 * Function to handle the download button click.
 * First, increments the download count via PUT request, then triggers the actual file download.
 * @param {object} note The note object with ID, downloads, and fileName.
 */
async function handleDownload(note) {
    // event.target is used here. Make sure handleDownload is called with an event or access event globally if not passing it.
    // For cleaner code, consider passing event directly or getting the button by ID if event is not guaranteed.
    const btn = event.target; 
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳';
    btn.disabled = true;

    const updatedNote = { ...note, downloads: note.downloads + 1 };

    try {
        const response = await fetch(`${API_URL}/${note.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedNote) 
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();
        showToast('Download count updated successfully!');

        // Trigger the actual file download
       window.location.href = `${API_URL}/${note.id}/download`;

        // Re-fetch notes to update the display with the new download count
        await fetchNotes();

    } catch (error) {
        console.error('Error updating download count or downloading file:', error);
        showToast('Failed to download note. Please try again.', true);
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

/**
 * Fetches all notes from the API and updates the UI.
 */
async function fetchNotes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const notes = await response.json();
        dataHandler.onDataChanged(notes);
    } catch (error) {
        console.error('Error fetching notes:', error);
        showToast('Failed to load notes. Please check the server connection.', true);
    }
}

/**
 * Handles the submission of a new note.
 * @param {Event} event The form submission event.
 */
async function uploadNote(event) {
    event.preventDefault(); // Prevent default form submission

    const form = event.target;
    const formData = new FormData(form);

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner"></span> Uploading...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData, // FormData automatically sets 'Content-Type': 'multipart/form-data'
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
        }

        const newNote = await response.json();
        showToast('Note uploaded successfully!');
        form.reset(); // Clear the form
        
        // Clear file name display after successful upload and form reset
        const fileNameDisplay = document.getElementById('file-name-display');
        if (fileNameDisplay) {
            fileNameDisplay.textContent = ''; // Clear the text
        }

        // Re-fetch all notes to update the display
        await fetchNotes();

    } catch (error) {
        console.error('Error uploading note:', error);
        showToast(`Failed to upload note: ${error.message}`, true);
    } finally {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
    }
}

/**
 * Filters the displayed notes based on the search input.
 */
function filterNotes() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm === '') {
        displayNotes(allNotes); // If search is empty, show all notes
        return;
    }

    const filteredNotes = allNotes.filter(note =>
        note.title.toLowerCase().includes(searchTerm) ||
        note.subject.toLowerCase().includes(searchTerm) ||
        note.uploader.toLowerCase().includes(searchTerm) ||
        (note.description && note.description.toLowerCase().includes(searchTerm))
    );

    displayNotes(filteredNotes);
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    fetchNotes(); // Fetch notes when the page loads

    const uploadForm = document.getElementById('upload-note-form');
    if (uploadForm) {
        uploadForm.addEventListener('submit', uploadNote);
    } else {
        console.warn("Upload note form with ID 'upload-note-form' not found.");
    }

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', filterNotes); // Filter as user types
    } else {
        console.warn("Search input with ID 'search-input' not found.");
    }

    // Initialize an empty toast notification if it doesn't exist to prevent errors
    if (!document.getElementById('toast-notification')) {
        const toastDiv = document.createElement('div');
        toastDiv.id = 'toast-notification';
        toastDiv.className = 'toast-notification hidden';
        document.body.appendChild(toastDiv);
    }

    // --- File Name Display for New HTML Structure ---
    const fileInput = document.getElementById('file'); // Changed ID from 'note-file' to 'file'
    const fileNameDisplay = document.getElementById('file-name-display');

    if (fileInput && fileNameDisplay) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                fileNameDisplay.textContent = `Selected: ${fileInput.files[0].name}`;
            } else {
                fileNameDisplay.textContent = ''; // Clear text if no file selected
            }
        });
    }
});