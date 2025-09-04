import React, { useState, useEffect } from 'react';
import { Trash2, Edit, Plus, X, Save } from 'lucide-react';
import { API_URL } from '../config/config';

const CategoriesCRUD = () => {
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCategory, setCurrentCategory] = useState({
    Id: null,
    Name: '',
    Slug: '',
    Description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // URL base de tu API - ajusta según tu configuración
  const API_BASE_URL = `${API_URL}/api/categories`; // Ajusta el puerto según tu backend

  // Cargar categorías al montar el componente
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_BASE_URL);
      const data = await response.json();
      if (data.success) {
        setCategories(data.data);
      } else {
        setError('Error al cargar categorías');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = isEditing
        ? `${API_BASE_URL}/${currentCategory.Id}`
        : API_BASE_URL;

      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Name: currentCategory.Name,
          Slug: currentCategory.Slug,
          Description: currentCategory.Description
        })
      });

      const data = await response.json();

      if (data.success) {
        fetchCategories(); // Recargar la lista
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
    if (!window.confirm('¿Estás seguro de eliminar esta categoría?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        fetchCategories();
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

  const openModal = (category = null) => {
    if (category) {
      setIsEditing(true);
      setCurrentCategory(category);
    } else {
      setIsEditing(false);
      setCurrentCategory({
        Id: null,
        Name: '',
        Slug: '',
        Description: ''
      });
    }
    setIsModalOpen(true);
    setError('');
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentCategory({
      Id: null,
      Name: '',
      Slug: '',
      Description: ''
    });
    setError('');
  };

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[áéíóúñ]/g, (match) => {
        const map = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ñ: 'n' };
        return map[match];
      })
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  };

  const handleNameChange = (name) => {
    setCurrentCategory(prev => ({
      ...prev,
      Name: name,
      Slug: generateSlug(name)
    }));
  };

  return (
    <div className="pm-table-container">
      <div className="pm-header-content">
        <h1 className="pm-title">Gestión de Categorías</h1>
        <button
          onClick={() => openModal()}
          className="pm-create-btn"
        >
          <Plus size={20} />
          Nueva Categoría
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Slug</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Creado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {categories.map((category) => (
                <tr key={category.Id} className="hover:bg-gray-50">
                  <td className="pm-id-cell">
                    {category.Id}
                  </td>
                  <td className="pm-product-name">
                    {category.Name}
                  </td>
                  <td className="pm-labels-cell">
                    <code className="pm-label">{category.Slug}</code>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                    {category.Description}
                  </td>
                  <td className="pm-date-cell">
                    {new Date(category.Created_at).toLocaleDateString('es-ES')}
                  </td>
                  <td className="pm-actions-cell">
                    <div className="pm-actions">
                      <button
                        onClick={() => openModal(category)}
                        className="pm-action-btn edit"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(category.Id)}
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

          {categories.length === 0 && (
            <div className="pm-empty-state">
              No hay categorías registradas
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
                {isEditing ? 'Editar Categoría' : 'Nueva Categoría'}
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
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={currentCategory.Name}
                    onChange={(e) => handleNameChange(e.target.value)}                />
                </div>

                <div className="pm-form-row">
                  <label>
                    Slug *
                  </label>
                  <input
                    type="text"
                    value={currentCategory.Slug}
                    onChange={(e) => setCurrentCategory(prev => ({ ...prev, Slug: e.target.value }))}
                    placeholder ="Se genera automáticamente desde el nombre"
                    />


                </div>

                <div className="pm-form-row">
                  <label>
                    Descripción
                  </label>
                  <textarea
                    value={currentCategory.Description}
                    onChange={(e) => setCurrentCategory(prev => ({ ...prev, Description: e.target.value }))}
                    rows={3}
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
                    disabled={loading}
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

export default CategoriesCRUD;