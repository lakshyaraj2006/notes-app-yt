import { StoreManager } from "./storageManager.js";
import { NotesManager } from "./notesManager.js";

class App {
  #storageManager;
  #notesManager;

  #notesDiv;
  #newNoteForm;
  #noteTitle;
  #noteContent;
  #searchInput;
  #noteModal;
  #alertsContainer;

  #editingNoteId;

  constructor() {
    this.#storageManager = new StoreManager();
    this.#notesManager = new NotesManager(this.#storageManager);

    this.#notesDiv = document.querySelector("#notesDiv");
    this.#newNoteForm = document.querySelector("#newNoteForm");
    this.#noteTitle = document.querySelector("#noteTitle");
    this.#noteContent = document.querySelector("#noteContent");
    this.#searchInput = document.querySelector("#searchInput");
    this.#noteModal = $("#noteModal");
    this.#alertsContainer = document.querySelector("#alertsContainer");

    this.#editingNoteId = null;
    this.#init();
  }

  #init() {
    this.#addEventListeners();
    this.#populateNotes();
  }

  #addEventListeners() {
    document.querySelector("#addNoteBtn").addEventListener("click", () => {
      this.#resetForm();
      this.#noteModal.modal("show");
    });

    this.#newNoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.#handleSaveNote();
    });

    this.#searchInput.addEventListener("input", () => {
      this.#populateNotes();
    });

    this.#notesDiv.addEventListener("click", (e) => {
      const btn = e.target.closest("button");

      if (!btn || !this.#notesDiv.contains(btn)) {
        return;
      }

      const id = btn.dataset.id;

      if (btn.classList.contains("edit-btn")) {
        this.#handleEditNote(id);
      } else if (btn.classList.contains("delete-btn")) {
        this.#handleDeleteNote(id);
      }
    });

    this.#noteModal.on("hidden.bs.modal", () => {
      this.#resetForm();
    });
  }

  #resetForm() {
    this.#newNoteForm.reset();
    this.#editingNoteId = null;

    document.querySelector("#noteModalLabel").textContent = "Add Note";
    document.querySelector("#saveNoteBtn").textContent = "Save Note";
  }

  #showAlert(type, message) {
    const alert = document.createElement("div");
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.setAttribute("role", "alert");

    const text = document.createElement("span");
    text.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "close";
    closeBtn.setAttribute("data-dismiss", "alert");
    closeBtn.setAttribute("aria-label", "Close");

    const closeIcon = document.createElement("span");
    closeIcon.setAttribute("aria-hidden", "true");
    closeIcon.innerHTML = "&times";

    closeBtn.appendChild(closeIcon);
    alert.append(text, closeBtn);

    this.#alertsContainer.appendChild(alert);

    setTimeout(() => {
      $(alert).alert("close");
    }, 4000);
  }

  #populateNotes() {
    const query = this.#searchInput.value;

    const notes = this.#notesManager.searchNotes(query);

    this.#notesDiv.replaceChildren();

    if (notes.length === 0) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-message";
      emptyDiv.textContent = query.trim()
        ? "No matching notes found"
        : "No notes to be displayed! Add your first note";

      this.#notesDiv.appendChild(emptyDiv);
      return;
    }

    const fragment = document.createDocumentFragment();

    notes.forEach((note) => {
      const col = document.createElement("div");
      col.className = "col-md-4 mb-4";

      const card = document.createElement("div");
      card.className = "card note-card shadow-sm";

      const cardBody = document.createElement("div");
      cardBody.className = "card-body";

      const title = document.createElement("h5");
      title.className = "card-title";
      title.textContent = note.title;

      const content = document.createElement("p");
      content.className = "card-text note-content";
      content.textContent = note.content;

      const date = document.createElement("small");
      date.className = "note-date";
      date.textContent = `Last updated: ${new Date(note.updatedAt).toLocaleString()}`;

      const actions = document.createElement("div");
      actions.className = "note-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-sm btn-outline-primary edit-btn mr-2";
      editBtn.textContent = "Edit";
      editBtn.dataset.id = note.id;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-sm btn-outline-danger delete-btn mr-2";
      deleteBtn.textContent = "Delete";
      deleteBtn.dataset.id = note.id;

      actions.append(editBtn, deleteBtn);
      cardBody.append(title, content, date, actions);
      card.appendChild(cardBody);
      col.appendChild(card);
      fragment.appendChild(col);
    });

    this.#notesDiv.appendChild(fragment);
  }

  #handleSaveNote() {
    const title = this.#noteTitle.value.trim();
    const content = this.#noteContent.value.trim();

    if (!title || !content) {
      this.#showAlert("warning", "Please provide both title and content");
      return;
    }

    let success;

    if (this.#editingNoteId) {
      success = this.#notesManager.updateNote(
        this.#editingNoteId,
        title,
        content,
      );

      if (!success) {
        this.#showAlert("danger", "Unable to update note. Please try again");
        return;
      }

      this.#showAlert("success", "Note updated successfully");
    } else {
      const note = this.#notesManager.addNote(title, content);

      if (!note) {
        this.#showAlert("danger", "Unable to save note. Please try again");
        return;
      }

      this.#showAlert("success", "Note saved successfully");
    }

    this.#noteModal.modal("hide");
    this.#populateNotes();
  }

  #handleEditNote(id) {
    const note = this.#notesManager.findNote(id);

    if (!note) {
      this.#showAlert("danger", "Note not found");
      return;
    }

    this.#editingNoteId = id;
    this.#noteTitle.value = note.title;
    this.#noteContent.value = note.content;

    document.querySelector("#noteModalLabel").textContent = "Edit Note";
    document.querySelector("#saveNoteBtn").textContent = "Update Note";

    this.#noteModal.modal("show");
  }

  #handleDeleteNote(id) {
    const note = this.#notesManager.findNote(id);

    if (!note) {
      this.#showAlert("danger", "Note not found");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete this note ?`,
    );

    if (!confirmed) return;

    const success = this.#notesManager.deleteNote(id);

    if (!success) {
      this.#showAlert("danger", "Unable to save note. Please try again");
      return;
    }

    this.#showAlert("success", "Note deleted successfully");
    this.#populateNotes();
  }
}

new App();
