
import React, { useState, useEffect } from 'react';
import { Trash2, Edit, Plus, X } from 'lucide-react';
import { API_URL } from '../config/config';

const FlavorsCRUD = () => {
  const [flavors, setFlavors] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentFlavor, setCurrentFlavor] = useState({
    Id: null,
    Name: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // URL base de tu API - ajusta según tu configuración
  const API_BASE_URL = `${API_URL}/api/flavors`; // Asegúrate de que API_URL esté importado o definido

  // Cargar sabores al montar el componente
  useEffect(() => {
    fetchFlavors();
  }, []);

  const fetchFlavors = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_BASE_URL);
      const data = await response.json();
      if (data.success) {
        setFlavors(data.data);
      } else {
        setError('Error al cargar sabores');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar que el nombre no esté vacío
    if (!currentFlavor.Name.trim()) {
      setError('El nombre del sabor es obligatorio');
      return;
    }

    setLoading(true);

    try {
      const url = isEditing
        ? `${API_BASE_URL}/${currentFlavor.Id}`
        : API_BASE_URL;

      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Name: currentFlavor.Name.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        fetchFlavors(); // Recargar la lista
        closeModal();
        setError('');
      } else {
        setError(data.message || 'Error al guardar');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }

    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este sabor?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        fetchFlavors();
        setError('');
      } else {
        setError(data.message || 'Error al eliminar');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const openModal = (flavor = null) => {
    if (flavor) {
      setIsEditing(true);
      setCurrentFlavor(flavor);
    } else {
      setIsEditing(false);
      setCurrentFlavor({
        Id: null,
        Name: ''
      });
    }
    setIsModalOpen(true);
    setError('');
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentFlavor({
      Id: null,
      Name: ''
    });
    setError('');
  };

  return (
    <div className="pm-table-container">
      <div className="pm-header-content">
        <h1 className="pm-title">Gestión de Sabores</h1>
        <button
          onClick={() => openModal()}
          className="pm-create-btn"
        >
          <Plus size={20} />
          Nuevo Sabor
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="pm-table">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {flavors.map((flavor) => (
                <tr key={flavor.Id} className="hover:bg-gray-50">
                  <td className="pm-id-cell">
                    {flavor.Id}
                  </td>
                  <td className="pm-product-name">
                    {flavor.Name}
                  </td>
                  <td className="pm-actions-cell">
                    <div className="pm-actions">
                      <button
                        onClick={() => openModal(flavor)}
                        className="pm-action-btn edit"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(flavor.Id)}
                        className="pm-action-btn delete"
                        title="Eliminar"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {flavors.length === 0 && (
            <div className="pm-empty-state">
              No hay sabores registrados
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="pm-modal-overlay">
          <div className="pm-modal">
            <div className="pm-modal-header">
              <h2 className="text-xl font-bold">
                {isEditing ? 'Editar Sabor' : 'Nuevo Sabor'}
              </h2>
              <button
                onClick={closeModal}
                className="pm-modal-close"
              >
                <X size={24} />
              </button>
            </div>
            <div className='pm-modal-content'>
              <div className="pm-form">
                <div className="pm-form-row">
                  <label>
                    Nombre del Sabor *
                  </label>
                  <input
                    type="text"
                    value={currentFlavor.Name}
                    onChange={(e) => setCurrentFlavor(prev => ({ ...prev, Name: e.target.value }))}
                    placeholder="Ingresa el nombre del sabor"
                  />
                </div>

                <div className="pm-form-actions">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="pm-btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || !currentFlavor.Name.trim()}
                    className="pm-btn-primary"
                  >
                    {loading ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlavorsCRUD;