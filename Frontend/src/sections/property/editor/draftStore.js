/**
 * In-memory drafts for editor sections.
 * Survives switching panels within the same page session; clears on full reload.
 * Cleared for a section after a successful save (server becomes source of truth).
 */
const drafts = new Map();

const keyOf = (entityId, sectionKey) => `${entityId || 'new'}:${sectionKey}`;

export const getDraft = (entityId, sectionKey) => drafts.get(keyOf(entityId, sectionKey));

export const setDraft = (entityId, sectionKey, value) => {
  drafts.set(keyOf(entityId, sectionKey), value);
};

export const clearDraft = (entityId, sectionKey) => {
  drafts.delete(keyOf(entityId, sectionKey));
};
