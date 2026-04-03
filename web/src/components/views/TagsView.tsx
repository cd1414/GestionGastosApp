import type { Tag } from '../../api';

type TagsViewProps = {
  tags: Tag[];
  tagForm: { name: string };
  editingTagId: string | null;
  showTagModal: boolean;
  modalError: string;
  onOpenTagModal: () => void;
  onCloseTagModal: () => void;
  onTagFormChange: (value: string) => void;
  onCreateTag: () => void;
  onEditTag: (tag: Tag) => void;
  onDeleteTag: (tagId: string) => void;
  onCancelEdit: () => void;
};

export function TagsView({
  tags,
  tagForm,
  editingTagId,
  showTagModal,
  modalError,
  onOpenTagModal,
  onCloseTagModal,
  onTagFormChange,
  onCreateTag,
  onEditTag,
  onDeleteTag,
  onCancelEdit
}: TagsViewProps) {
  return (
    <section className="stack">
      <div className="view-actions">
        <button className="primary" onClick={onOpenTagModal}>
          Nueva etiqueta
        </button>
      </div>
      {showTagModal && (
        <div className="modal-backdrop" onClick={onCloseTagModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingTagId ? 'Editar etiqueta' : 'Nueva etiqueta'}</h3>
              <button className="ghost neutral" onClick={onCloseTagModal}>
                Cerrar
              </button>
            </div>
            {modalError && <div className="modal-error">{modalError}</div>}
            <div className="form-grid">
              <label>
                Nombre
                <input value={tagForm.name} onChange={(e) => onTagFormChange(e.target.value)} />
              </label>
            </div>
            <div className="actions-row">
              <button className="primary" onClick={onCreateTag}>
                {editingTagId ? 'Guardar cambios' : 'Crear etiqueta'}
              </button>
              {editingTagId && (
                <button className="ghost neutral" onClick={onCancelEdit}>
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="panel">
        <h3>Etiquetas</h3>
        <div className="list-table">
          <div className="list-header list-row-2">
            <span>Etiqueta</span>
            <span className="cell-right">Acciones</span>
          </div>
          {tags.map((tag) => (
            <div key={tag.id} className="list-row list-row-2">
              <div className="cell-main">
                <strong>{tag.name}</strong>
              </div>
              <div className="cell-right list-actions">
                <button className="ghost neutral" onClick={() => onEditTag(tag)}>
                  Editar
                </button>
                <button className="ghost danger" onClick={() => onDeleteTag(tag.id)}>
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
