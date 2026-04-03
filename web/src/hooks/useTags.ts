import { useState } from 'react';
import { createTag, deleteTag, updateTag } from '../api';
import type { Tag } from '../api';
import { useAppDispatch, useAppState } from '../state';

export function useTags(
  setModalError: (value: string) => void,
  onTagRemovedFromSelection: (tagId: string) => void
) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [tagForm, setTagForm] = useState({ name: '' });
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [showTagModal, setShowTagModal] = useState(false);

  const resetTagForm = () => {
    setTagForm({ name: '' });
    setEditingTagId(null);
  };

  const handleCreateTag = async () => {
    if (!tagForm.name.trim()) {
      setModalError('El nombre de la etiqueta es obligatorio.');
      return;
    }
    if (!state.activeSpaceId) return;
    if (editingTagId) {
      const response = await updateTag(state.activeSpaceId, editingTagId, { name: tagForm.name.trim() });
      const updated = state.tags.map((t) => (t.id === editingTagId ? response.tag : t));
      dispatch({ type: 'setTags', tags: updated });
      setEditingTagId(null);
    } else {
      const response = await createTag(state.activeSpaceId, { name: tagForm.name.trim() });
      dispatch({ type: 'setTags', tags: [...state.tags, response.tag] });
    }
    setTagForm({ name: '' });
    setShowTagModal(false);
    setModalError('');
  };

  const handleEditTag = (tag: Tag) => {
    setEditingTagId(tag.id);
    setTagForm({ name: tag.name });
    setShowTagModal(true);
  };

  const handleDeleteTag = async (tagId: string) => {
    if (!state.activeSpaceId) return;
    await deleteTag(state.activeSpaceId, tagId);
    dispatch({ type: 'setTags', tags: state.tags.filter((t) => t.id !== tagId) });
    dispatch({
      type: 'setTransactions',
      transactions: state.transactions.map((t) => ({
        ...t,
        tags: t.tags ? t.tags.filter((tag) => tag.id !== tagId) : t.tags
      }))
    });
    onTagRemovedFromSelection(tagId);
  };

  return {
    tagForm,
    setTagForm,
    editingTagId,
    setEditingTagId,
    showTagModal,
    setShowTagModal,
    resetTagForm,
    handleCreateTag,
    handleEditTag,
    handleDeleteTag
  };
}
