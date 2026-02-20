let notes = [];
let deleteIndex = null;

const API_URL = "./api/notes.php";

async function loadNotes() {
    try {
        const res = await fetch(API_URL);
        notes = await res.json();
        renderNotes();
    } catch (err) {
        console.error("Failed to load notes", err);
    }
}

async function saveNotes() {
    try {
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(notes),
        });
    } catch (err) {
        console.error("Failed to save notes", err);
    }
}

function renderNotes() {
    const container = document.getElementById("notesContainer");
    const emptyState = document.getElementById("emptyState");

    container.innerHTML = "";

    if (notes.length === 0) {
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    notes
        .map((note, index) => ({ note, index }))
        .reverse()
        .forEach(({ note, index }) => {
            const noteEl = document.createElement("div");
            noteEl.className =
                "note bg-white 700 rounded-lg shadow-sm border border-gray-200";

            const inner = document.createElement("div");
            inner.className =
                "note-inner max-w-full p-4 resize-y overflow-hidden min-h-[140px] min-w-[220px] flex flex-col";

            // restore saved size
            if (note.width && note.height) {
                inner.style.width = note.width + "px";
                inner.style.height = note.height + "px";
            }

            inner.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <span class="text-xs text-gray-400">
                        ${new Date(note.date).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "2-digit",
                        })}
                    </span>
                    <button
                        onclick="deleteNote(${index})"
                        class="text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                <textarea
                    oninput="updateNote(${index}, this.value)"
                    class="flex-1 min-h-0 w-full bg-transparent outline-none text-gray-800 text-base leading-relaxed resize-none overflow-auto break-words whitespace-pre-wrap"
                    placeholder="Write something..."
                >${note.text || ""}</textarea>
            `;

            // save size after resize
            inner.addEventListener("mouseup", () => {
                const rect = inner.getBoundingClientRect();
                notes[index].width = Math.round(rect.width);
                notes[index].height = Math.round(rect.height);
                saveNotes();
            });

            noteEl.appendChild(inner);
            container.appendChild(noteEl);
        });
}


document.getElementById("addNote").addEventListener("click", () => {
    notes.unshift({
        text: "",
        date: new Date().toISOString(),
        width: 0,
        height: 0,
    });
    saveNotes();
    renderNotes();
});

document.getElementById("cancelDelete").addEventListener("click", () => {
    deleteIndex = null;
    document.getElementById("deleteModal").classList.add("hidden");
});

document.getElementById("confirmDelete").addEventListener("click", () => {
    if (deleteIndex !== null) {
        notes.splice(deleteIndex, 1);
        saveNotes();
        renderNotes();
    }

    deleteIndex = null;
    document.getElementById("deleteModal").classList.add("hidden");
});

function updateNote(index, text) {
    notes[index].text = text;
    saveNotes();
}

function deleteNote(index) {
    deleteIndex = index;
    document.getElementById("deleteModal").classList.remove("hidden");
}

loadNotes();
