import { useState, useEffect } from 'react';
import { getDraft, setDraft, clearDraft } from './draftStore';

/**
 * Form state that stays while navigating editor panels, but clears on page reload
 * unless the section was saved (draft is cleared on save; server data reloads).
 */
export default function useSectionDraft(entityId, sectionKey, initialValue) {
  const [state, setState] = useState(() => {
    const draft = getDraft(entityId, sectionKey);
    return draft !== undefined ? draft : initialValue;
  });

  useEffect(() => {
    setDraft(entityId, sectionKey, state);
  }, [entityId, sectionKey, state]);

  const clear = () => clearDraft(entityId, sectionKey);

  return [state, setState, clear];
}
