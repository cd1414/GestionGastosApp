import type { Category } from '../../api';
import { categoryIconValues } from '../../constants/options';
import { renderCategoryIcon } from '../../utils/icons';

type CategoriesViewProps = {
  categories: Category[];
  categoryForm: {
    name: string;
    color: string;
    icon: string;
    type: Category['type'];
  };
  editingCategoryId: string | null;
  iconSearch: string;
  iconTypeFilter: 'ALL' | 'EXPENSE' | 'INCOME';
  filteredCategoryIcons: Array<{ label: string; value: string; type: Category['type'] }>;
  showCategoryModal: boolean;
  modalError: string;
  onOpenCategoryModal: () => void;
  onCloseCategoryModal: () => void;
  onCategoryFormChange: (next: Partial<CategoriesViewProps['categoryForm']>) => void;
  onIconSearchChange: (value: string) => void;
  onIconTypeFilterChange: (value: 'ALL' | 'EXPENSE' | 'INCOME') => void;
  onCreateCategory: () => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onCancelEdit: () => void;
};

export function CategoriesView({
  categories,
  categoryForm,
  editingCategoryId,
  iconSearch,
  iconTypeFilter,
  filteredCategoryIcons,
  showCategoryModal,
  modalError,
  onOpenCategoryModal,
  onCloseCategoryModal,
  onCategoryFormChange,
  onIconSearchChange,
  onIconTypeFilterChange,
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
  onCancelEdit
}: CategoriesViewProps) {
  return (
    <section className="stack">
      <div className="view-actions">
        <button className="primary" onClick={onOpenCategoryModal}>
          Nueva categoria
        </button>
      </div>
      {showCategoryModal && (
        <div className="modal-backdrop" onClick={onCloseCategoryModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingCategoryId ? 'Editar categoria' : 'Nueva categoria'}</h3>
              <button className="ghost neutral" onClick={onCloseCategoryModal}>
                Cerrar
              </button>
            </div>
            {modalError && <div className="modal-error">{modalError}</div>}
            <div className="form-grid">
              <label>
                Nombre
                <input value={categoryForm.name} onChange={(e) => onCategoryFormChange({ name: e.target.value })} />
              </label>
              <label>
                Tipo
                <select
                  value={categoryForm.type}
                  onChange={(e) => onCategoryFormChange({ type: e.target.value as Category['type'] })}
                >
                  <option value="EXPENSE">Gasto</option>
                  <option value="INCOME">Ingreso</option>
                </select>
              </label>
              <label>
                Color
                <div className="color-picker">
                  <input
                    type="color"
                    value={categoryForm.color}
                    onChange={(e) => onCategoryFormChange({ color: e.target.value })}
                  />
                  <span className="color-dot" style={{ backgroundColor: categoryForm.color }} />
                </div>
              </label>
              <label>
                Icono
                <div className="icon-picker">
                  <div className="icon-picker-controls">
                    <input
                      placeholder="Buscar icono"
                      value={iconSearch}
                      onChange={(e) => onIconSearchChange(e.target.value)}
                    />
                    <div className="icon-type-toggle">
                      <button
                        type="button"
                        className={iconTypeFilter === 'ALL' ? 'active' : ''}
                        onClick={() => onIconTypeFilterChange('ALL')}
                      >
                        Todos
                      </button>
                      <button
                        type="button"
                        className={iconTypeFilter === 'EXPENSE' ? 'active' : ''}
                        onClick={() => onIconTypeFilterChange('EXPENSE')}
                      >
                        Gasto
                      </button>
                      <button
                        type="button"
                        className={iconTypeFilter === 'INCOME' ? 'active' : ''}
                        onClick={() => onIconTypeFilterChange('INCOME')}
                      >
                        Ingreso
                      </button>
                    </div>
                  </div>
                  <div className="icon-picker-grid">
                    {!categoryIconValues.has(categoryForm.icon) && (
                      <button
                        type="button"
                        className="icon-option selected"
                        onClick={() => onCategoryFormChange({ icon: categoryForm.icon })}
                      >
                        {renderCategoryIcon(categoryForm.icon, categoryForm.color)}
                        <span>Icono actual</span>
                      </button>
                    )}
                    {filteredCategoryIcons.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`icon-option ${categoryForm.icon === option.value ? 'selected' : ''}`}
                        onClick={() => onCategoryFormChange({ icon: option.value })}
                      >
                        {renderCategoryIcon(option.value, categoryForm.color)}
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </label>
            </div>
            <div className="actions-row">
              <button className="primary" onClick={onCreateCategory}>
                {editingCategoryId ? 'Guardar cambios' : 'Crear categoria'}
              </button>
              {editingCategoryId && (
                <button className="ghost neutral" onClick={onCancelEdit}>
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="panel">
        <h3>Categorias</h3>
        <div className="list-table">
          <div className="list-header list-row-3">
            <span>Categoria</span>
            <span>Tipo</span>
            <span className="cell-right">Acciones</span>
          </div>
          {categories.map((category) => (
            <div key={category.id} className="list-row list-row-3">
              <div className="cell-main">
                <strong>{category.name}</strong>
                <span className="cell-muted icon-inline">{renderCategoryIcon(category.icon, category.color)}</span>
              </div>
              <div className="cell-muted">{category.type === 'EXPENSE' ? 'Gasto' : 'Ingreso'}</div>
              <div className="cell-right list-actions">
                <button className="ghost neutral" onClick={() => onEditCategory(category)}>
                  Editar
                </button>
                <button className="ghost danger" onClick={() => onDeleteCategory(category.id)}>
                  Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
