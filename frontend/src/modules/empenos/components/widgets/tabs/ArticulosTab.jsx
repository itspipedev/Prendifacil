import { useState } from 'react';
import Button from '../../../../../components/ui/Button';
import PermissionGate from '../../../../../components/PermissionGate';
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog';
import AddArticuloModal from '../AddArticuloModal';
import { articuloService } from '../../../../articulos/services/articuloService';
import toast from 'react-hot-toast';

const ArticulosTab = ({ empeno, onSuccess }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingArticulo, setEditingArticulo] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, articulo: null });

  const canDeleteArticle = empeno.prestamos?.length === 0;

  const handleDelete = async (articulo) => {
    if (!canDeleteArticle) {
      toast.error('No se puede eliminar artículos cuando hay préstamos activos');
      return;
    }

    try {
      await articuloService.deleteArticulo(articulo.id_articulo_pk);
      toast.success('Artículo eliminado correctamente');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al eliminar artículo');
    }
    setConfirmDelete({ open: false, articulo: null });
  };

  const handleEdit = (articulo) => {
    setEditingArticulo(articulo);
    setShowAddModal(true);
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    setEditingArticulo(null);
    onSuccess();
  };

  const avaluoTotal = empeno.articulos?.reduce((sum, art) => sum + (parseFloat(art.valor_estimado) || 0), 0) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Artículos Empeñados</h3>
        <PermissionGate permission="editar_empenos">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowAddModal(true)}
          >
            + Agregar Artículo
          </Button>
        </PermissionGate>
      </div>

      {/* Articles List */}
      {empeno.articulos && empeno.articulos.length > 0 ? (
        <div className="space-y-3">
          {empeno.articulos.map((articulo) => (
            <div
              key={articulo.id_articulo_pk}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{articulo.nombre_articulo}</h4>
                  <p className="text-sm text-gray-500 mt-1">Tipo: {articulo.tipo_articulo}</p>
                  <p className="text-lg font-bold text-blue-600 mt-2">
                    ${parseFloat(articulo.valor_estimado).toLocaleString('es-CO')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <PermissionGate permission="editar_empenos">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(articulo)}
                    >
                      Editar
                    </Button>
                  </PermissionGate>
                  <PermissionGate permission="eliminar_empenos">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setConfirmDelete({ open: true, articulo })}
                      disabled={!canDeleteArticle}
                      title={!canDeleteArticle ? 'No se puede eliminar artículos con préstamos activos' : ''}
                    >
                      Eliminar
                    </Button>
                  </PermissionGate>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">No hay artículos registrados</p>
          <PermissionGate permission="editar_empenos">
            <Button
              variant="primary"
              onClick={() => setShowAddModal(true)}
            >
              Agregar Primer Artículo
            </Button>
          </PermissionGate>
        </div>
      )}

      {/* Total */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div className="flex justify-between items-center">
          <span className="font-semibold text-gray-700">Avalúo Total:</span>
          <span className="text-2xl font-bold text-blue-600">
            ${avaluoTotal.toLocaleString('es-CO')}
          </span>
        </div>
      </div>

      {/* Modals */}
      <AddArticuloModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingArticulo(null);
        }}
        onSuccess={handleAddSuccess}
        empenoId={empeno.id_empeno_pk}
        articulo={editingArticulo}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Artículo"
        message={`¿Estás seguro de que quieres eliminar "${confirmDelete.articulo?.nombre_articulo}"?`}
        onConfirm={() => handleDelete(confirmDelete.articulo)}
        onCancel={() => setConfirmDelete({ open: false, articulo: null })}
      />
    </div>
  );
};

export default ArticulosTab;
