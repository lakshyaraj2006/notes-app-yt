import { BaseEntity } from "./baseEntity.js";

export class Note extends BaseEntity {
  #title;
  #content;

  constructor(title, content, id = null, createdAt = null, updatedAt = null) {
    super(id, createdAt, updatedAt);

    this.#title = title;
    this.#content = content;
  }

  get title() {
    return this.#title;
  }

  get content() {
    return this.#content;
  }

  update(title, content) {
    this.#title = title;
    this.#content = content;

    this.touch();
  }

  restore(title, content, updatedAt) {
    this.#title = title;
    this.#content = content;

    this._restoreUpdatedAt(updatedAt);
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
