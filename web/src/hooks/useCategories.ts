import { useMemo, useState } from 'react';
import { createCategory, deleteCategory, updateCategory } from '../api';
import type { Category } from '../api';
import { categoryIconOptions } from '../constants/options';
import { useAppDispatch, useAppState } from '../state';

const emptyCategoryForm = {
  name: '',
  color: '#ff6b35',
  icon: categoryIconOptions[0].value,
  type: 'EXPENSE' as Category['type']
};

export function useCategories(setModalError: (value: string) => void) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [categoryForm, setCategoryForm] = useState({ ...emptyCategoryForm });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [iconSearch, setIconSearch] = useState('');
  const [iconTypeFilter, setIconTypeFilter] = useState<'ALL' | 'EXPENSE' | 'INCOME'>('ALL');
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const resetCategoryForm = () => {
    setCategoryForm({ ...emptyCategoryForm });
    setIconSearch('');
    setIconTypeFilter('ALL');
    setEditingCategoryId(null);
  };

  const filteredCategoryIcons = useMemo(() => {
    const search = iconSearch.trim().toLowerCase();
    return categoryIconOptions.filter((option) => {
      const matchesType = iconTypeFilter === 'ALL' || option.type === iconTypeFilter;
      const matchesSearch = !search || option.label.toLowerCase().includes(search);
      return matchesType && matchesSearch;
    });
  }, [iconSearch, iconTypeFilter]);

  const handleCreateCategory = async () => {
    if (!categoryForm.name.trim()) {
      setModalError('El nombre de la categoria es obligatorio.');
      return;
    }
    if (!state.activeSpaceId || !categoryForm.name.trim()) return;
    if (editingCategoryId) {
      const response = await updateCategory(state.activeSpaceId, editingCategoryId, categoryForm);
      const updated = state.categories.map((c) => (c.id === editingCategoryId ? response.category : c));
      dispatch({ type: 'setCategories', categories: updated });
      setEditingCategoryId(null);
    } else {
      const response = await createCategory(state.activeSpaceId, categoryForm);
      dispatch({ type: 'setCategories', categories: [...state.categories, response.category] });
    }
    setCategoryForm({ ...emptyCategoryForm });
    setIconSearch('');
    setIconTypeFilter('ALL');
    setShowCategoryModal(false);
    setModalError('');
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name,
      color: category.color,
      icon: category.icon,
      type: category.type
    });
    setIconSearch('');
    setIconTypeFilter(category.type);
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!state.activeSpaceId) return;
    await deleteCategory(state.activeSpaceId, categoryId);
    dispatch({ type: 'setCategories', categories: state.categories.filter((c) => c.id !== categoryId) });
  };

  return {
    categoryForm,
    setCategoryForm,
    editingCategoryId,
    setEditingCategoryId,
    iconSearch,
    setIconSearch,
    iconTypeFilter,
    setIconTypeFilter,
    showCategoryModal,
    setShowCategoryModal,
    filteredCategoryIcons,
    resetCategoryForm,
    handleCreateCategory,
    handleEditCategory,
    handleDeleteCategory
  };
}
