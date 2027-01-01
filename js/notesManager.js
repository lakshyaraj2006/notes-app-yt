import { Note } from "./note.js";

export class NotesManager {
  #storageManager;
  #storageKey;
  #notes;

  constructor(storageManager) {
    if (!storageManager) {
      throw new Error("StorageManager is required");
    }

    this.#storageManager = storageManager;
    this.#storageKey = "inotes";
    this.#notes = [];
    this.#loadNotes();
  }

  #loadNotes() {
    const storedNotes = this.#storageManager.get(this.#storageKey);

    if (!Array.isArray(storedNotes)) return;

    this.#notes = storedNotes.map((note) => {
      return new Note(
        note.title,
        note.content,
        note.id,
        note.createdAt,
        note.updatedAt,
      );
    });
  }

  #saveNotes() {
    return this.#storageManager.save(this.#storageKey, this.#notes);
  }

  getNotes() {
    return [...this.#notes];
  }

  findNote(id) {
    return this.#notes.find((note) => note.id === id) ?? null;
  }

  addNote(title, content) {
    const note = new Note(title, content);

    this.#notes.push(note);

    if (!this.#saveNotes()) {
      this.#notes.pop();
      return null;
    }

    return note;
  }

  updateNote(id, title, content) {
    const note = this.findNote(id);

    if (!note) return false;

    const previousState = {
      title: note.title,
      content: note.content,
      updatedAt: note.updatedAt,
    };

    note.update(title, content);

    if (!this.#saveNotes()) {
      note.restore(
        previousState.title,
        previousState.content,
        previousState.updatedAt,
      );

      return false;
    }

    return true;
  }

  deleteNote(id) {
    const index = this.#notes.findIndex((note) => note.id === id);

    if (index === -1) return false;

    const [deletedNote] = this.#notes.splice(index, 1);

    if (!this.#saveNotes()) {
      this.#notes.splice(index, 0, deletedNote);
      return false;
    }

    return true;
  }

  searchNotes(query) {
    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) {
      return this.getNotes();
    }

    return this.#notes.filter((note) => {
      return (
        note.title.toLowerCase().includes(searchTerm) ||
        note.content.toLowerCase().includes(searchTerm)
      );
    });
  }
}
