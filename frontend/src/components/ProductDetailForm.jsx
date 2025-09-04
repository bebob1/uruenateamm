import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  X,
  DollarSign,
  Tag,
  Layers,
  Edit,
  Upload,
  Image,
} from "lucide-react";

import { API_URL } from "../config/config";

export default function ProductDetailForm({
  productId,
  detailsData,
  newDetail,
  onDetailChange,
  onAddDetail,
  onRemoveDetail,
  onLoadDetails,
}) {
  // Fetch references inside component
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [flavors, setFlavors] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Referencias para scroll automático
  const formRef = useRef(null);
  const detailsListRef = useRef(null);

  
  const [product, setProduct] = useState(null);

  const [isUniqueProduct, setIsUniqueProduct] = useState(false);
  const [uniqueStock, setUniqueStock] = useState("");

  

  useEffect(() => {
    if (productId) {
      fetch(`${API_URL}/products/${productId}`)
        .then((res) => res.json())
        .then((data) => {
          setProduct(data);
          // Si el producto no tiene variantes -> stock va en products
          setIsUniqueProduct(!data.has_variants);
          if (!data.has_variants) {
            setUniqueStock(data.stock || "");
          }
        });
    }
  }, [productId]);
//
  // Guardar stock en la tabla products
  const handleSaveUniqueStock = async () => {
    if (!productId) return;

    try {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: uniqueStock }),
      });

      if (!response.ok) throw new Error("Error al guardar stock en products");

      alert("Stock actualizado correctamente en producto único ✅");
    } catch (error) {
      console.error("Error:", error);
      alert("No se pudo actualizar el stock.");
    }
  };

  useEffect(() => {
  //  console.log(">>> detailsData changed:", detailsData);
  }, [detailsData]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };
    // Parallel fetch
    Promise.all([
      fetch(`${API_URL}/api/categories`, { headers }).then((res) => res.json()),
      fetch(`${API_URL}/api/sizes`, { headers }).then((res) => res.json()),
      fetch(`${API_URL}/api/flavors`, { headers }).then((res) => res.json()),
    ])
      .then(([catJson, sizeJson, flavJson]) => {
        if (catJson.success) setCategories(catJson.data);
        if (sizeJson.success) setSizes(sizeJson.data);
        if (flavJson.success) setFlavors(flavJson.data);
      })
      .catch((err) => console.error("Error cargando referencias:", err));
  }, []);

  // Cargar detalles del producto
  useEffect(() => {
    if (!productId || !categories.length) return;
    const token = localStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
    fetch(`${API_URL}/api/detail/${productId}`, { headers })
      .then((r) => r.json())
      .then((json) => {
        if (!json.success) return;
        // FILTRAR detalles que solo tienen imagen (excluir los que no tienen Category_id, SizeS_id, Flavor_id)
        const filteredData = json.data.filter(d => 
          d.Category_id !== null 
        );
        
        const mapped = filteredData.map((d) => ({
          ...d,
          category_name: categories.find((c) => c.Id === d.Category_id)?.Name,
          size_name: sizes.find((s) => s.Id === d.SizeS_id)?.Name,
          flavor_name: flavors.find((f) => f.Id === d.Flavor_id)?.Name,
          discount_percentage: (parseFloat(d.Discount) * 100).toFixed(0),
        }));
        onLoadDetails(mapped);
      })
      .catch(console.error);
  }, [productId, categories, sizes, flavors]);

  // Manejar selección de imagen
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  // Función para calcular el precio con descuento automáticamente
  const calculateDiscountPrice = (price, discount) => {
    if (!price || !discount) return "";
    const numPrice = parseFloat(price);
    const numDiscount = parseFloat(discount);
    if (isNaN(numPrice) || isNaN(numDiscount)) return "";
    return (numPrice - (numPrice * numDiscount) / 100).toFixed(2);
  };

  // Manejador especial para el precio
  const handlePriceChange = (value) => {
    onDetailChange("price", value);
    if (newDetail.discount) {
      const discountPrice = calculateDiscountPrice(value, newDetail.discount);
      onDetailChange("price_discount", discountPrice);
    }
  };

  // Manejador especial para el descuento
  const handleDiscountChange = (value) => {
    onDetailChange("discount", value);
    if (newDetail.price) {
      const discountPrice = calculateDiscountPrice(newDetail.price, value);
      onDetailChange("price_discount", discountPrice);
    }
  };

  // Scroll automático hacia la lista de detalles
  const scrollToDetailsList = () => {
    setTimeout(() => {
      if (detailsListRef.current) {
        detailsListRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }
    }, 100);
  };

  // Scroll automático hacia el formulario
  const scrollToForm = () => {
    setTimeout(() => {
      if (formRef.current) {
        formRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }
    }, 100);
  };

  // Función para agregar detalle con backend
  const handleAddDetail = async () => {
    if (!isFormValid()) return;

    setLoading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();

    // Agregar campos del formulario
    formData.append("Product_id", productId);
    formData.append("Category_id", newDetail.category_id);
    formData.append("SizeS_id", newDetail.size_id);
    formData.append("Flavor_id", newDetail.flavor_id);
    formData.append("Price", newDetail.price);
    formData.append("Discount", newDetail.discount || 0);
    formData.append("Price_discount", newDetail.price_discount || null);
    formData.append("Stock", newDetail.stock);

    // Agregar imagen si existe
    if (selectedImage) {
      formData.append("image", selectedImage);
    }

    try {
      const response = await fetch(`${API_URL}/api/detail/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        // Recargar detalles
        loadDetails();
        // Limpiar formulario
        clearForm();
        alert("Detalle agregado exitosamente");
        // Scroll automático a la lista
        scrollToDetailsList();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("Error agregando detalle:", error);
      alert("Error al agregar detalle");
    } finally {
      setLoading(false);
    }
  };

  // Función para cargar detalles
 const loadDetails = async () => {
    if (!productId || !categories.length) return;
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const response = await fetch(`${API_URL}/api/detail/${productId}`, {
        headers,
      });
      const json = await response.json();

      if (json.success) {
        // FILTRAR detalles que solo tienen imagen (excluir los que SOLO tienen product_id e imagen_id)
        // Mostrar todos los que tengan al menos Category_id
        const filteredData = json.data.filter(d => 
          d.Category_id !== null // Solo excluir los que no tienen categoría
        );
        
     //   console.log('Detalles antes del filtro:', json.data);
      //  console.log('Detalles después del filtro:', filteredData);
        
        const mapped = filteredData.map((d) => ({
          ...d,
          category_name: categories.find((c) => c.Id === d.Category_id)?.Name,
          size_name: sizes.find((s) => s.Id === d.SizeS_id)?.Name || 'Sin tamaño',
          flavor_name: flavors.find((f) => f.Id === d.Flavor_id)?.Name || 'Sin sabor',
          discount_percentage: (parseFloat(d.Discount) * 100).toFixed(0),
        }));
        onLoadDetails(mapped);
      }
    } catch (error) {
      console.error("Error cargando detalles:", error);
    }
  };

  // Función para eliminar detalle
  const handleRemoveDetail = async (index) => {
    const detail = detailsData[index];
    if (!detail.Id) {
      // Si no tiene ID, es solo local
      onRemoveDetail(index);
      return;
    }

    if (!window.confirm("¿Estás seguro de eliminar este detalle?")) return;

    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/api/detail/${detail.Id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        loadDetails();
        alert("Detalle eliminado exitosamente");
        // Scroll automático a la lista
        scrollToDetailsList();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("Error eliminando detalle:", error);
      alert("Error al eliminar detalle");
    } finally {
      setLoading(false);
    }
  };

  // Función startEdit
  const startEdit = (idx) => {
    const d = detailsData[idx];
    setEditingIndex(idx);
    onDetailChange("category_id", String(d.Category_id));
    onDetailChange("size_id", String(d.SizeS_id));
    onDetailChange("flavor_id", String(d.Flavor_id));
    onDetailChange("price", String(d.Price));
    onDetailChange(
      "discount",
      String(d.discount_percentage || (parseFloat(d.Discount) * 100).toFixed(0))
    );
    onDetailChange("price_discount", String(d.Price_discount));
    onDetailChange("stock", String(d.Stock));

    // Limpiar imagen seleccionada
    setSelectedImage(null);
    setImagePreview(null);

    // Scroll automático al formulario
    scrollToForm();

   // console.log(d);
  };

  // Función para guardar edición
  const saveEdit = async () => {
    if (editingIndex === null) return;

    const detail = detailsData[editingIndex];
    setLoading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();

    // Agregar campos del formulario
    formData.append("Category_id", newDetail.category_id);
    formData.append("SizeS_id", newDetail.size_id);
    formData.append("Flavor_id", newDetail.flavor_id);
    formData.append("Price", newDetail.price);
    formData.append("Discount", newDetail.discount || 0);
    formData.append("Price_discount", newDetail.price_discount || null);
    formData.append("Stock", newDetail.stock);

    // Agregar imagen si existe
    if (selectedImage) {
      formData.append("image", selectedImage);
    }

    try {
      const response = await fetch(`${API_URL}/api/detail/${detail.Id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        loadDetails();
        cancelEdit();
        alert("Detalle actualizado exitosamente");
        // Scroll automático a la lista
        scrollToDetailsList();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("Error actualizando detalle:", error);
      alert("Error al actualizar detalle");
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    clearForm();
  };

  const clearForm = () => {
    onDetailChange("category_id", "");
    onDetailChange("size_id", "");
    onDetailChange("flavor_id", "");
    onDetailChange("price", "");
    onDetailChange("discount", "");
    onDetailChange("price_discount", "");
    onDetailChange("stock", "");
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Función para validar que todos los campos requeridos estén llenos
  const isFormValid = () => {
    const basicFieldsValid = (
      newDetail.category_id &&
      newDetail.price &&
      newDetail.stock
    );

    // Para agregar nuevo detalle, la imagen es obligatoria
    if (editingIndex === null) {
      return basicFieldsValid && selectedImage;
    }
    
    // Para editar, la imagen es opcional
    return basicFieldsValid;
  };

  return (
    <div className="pm-form-section">
      <h3>
        <Layers size={20} /> Detalles del Producto
      </h3>
      {productId && <p>Editando variantes para el producto #{productId}</p>}

      {detailsData.length > 0 && (
        <div className="pm-details-list-container" ref={detailsListRef}>
          <h4>Detalles ({detailsData.length})</h4>
          <ul className="pm-details-list">
            {detailsData.map((d, i) => (
              <li key={i} className="pm-detail-item">
                <div className="pm-detail-info">
                  <div className="pm-detail-image">
                    {d.Image_url ? (
                      <img
                        src={`${API_URL}${d.Image_url}`}
                        alt={d.Alt_text || "Product"}
                        style={{
                          width: "50px",
                          height: "50px",
                          objectFit: "cover",
                          borderRadius: "4px",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "50px",
                          height: "50px",
                          backgroundColor: "#f0f0f0",
                          borderRadius: "4px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Image size={20} color="#ccc" />
                      </div>
                    )}
                  </div>
                  <div className="pm-detail-text">
                    <strong>Categoría:</strong>{" "}
                    {categories.find((c) => c.Id === d.Category_id)?.Name ||
                      d.Category_id}
                    , <strong>Tamaño:</strong>{" "}
                    {sizes.find((s) => s.Id === d.SizeS_id)?.Name || d.SizeS_id}
                    , <strong>Sabor:</strong>{" "}
                    {flavors.find((f) => f.Id === d.Flavor_id)?.Name ||
                      d.Flavor_id}
                    <div>
                      <strong>Precio:</strong> ${parseFloat(d.Price).toFixed(2)}
                      ,{" "}
                      {d.Discount > 0 && (
                        <>
                          <strong>Desc:</strong>{" "}
                          {d.discount_percentage ||
                            (parseFloat(d.Discount) * 100).toFixed(0)}
                          %<strong> Final:</strong> $
                          {parseFloat(d.Price_discount).toFixed(2)},{" "}
                        </>
                      )}
                      <strong>Stock:</strong> {d.Stock}
                    </div>{isUniqueProduct && (
  <div className="pm-form-row">
    <label>Stock del Producto Único *</label>
    <input 
      type="number" 
      min="0"
      value={uniqueStock} 
      onChange={e => setUniqueStock(e.target.value)} 
      placeholder="0" 
    />
    <button 
      type="button" 
      onClick={handleSaveUniqueStock}
      className="pm-btn-primary"
    >
      Guardar Stock
    </button>
  </div>
)}


                  </div>
                </div>
                <div className="pm-actions">
                  <button
                    onClick={() => startEdit(i)}
                    title="Editar detalle"
                    disabled={loading}
                    className="pm-action-btn edit"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => handleRemoveDetail(i)}
                    title="Eliminar detalle"
                    disabled={loading}
                    className="pm-action-btn delete"
                  >
                    <X size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pm-detail-form" ref={formRef}>
        <div className="pm-form-grid">
          <div className="pm-form-row">
            <label>Categoría *</label>
            <select 
              value={newDetail.category_id || ''} 
              onChange={e => onDetailChange('category_id', e.target.value)}
              required
            >
              <option value="">Seleccionar categoría</option>
              {categories.map(c => (
                <option key={c.Id} value={c.Id}>{c.Name}</option>
              ))}
            </select>
          </div>
          
          <div className="pm-form-row">
            <label>Tamaño</label>
            <select 
              value={newDetail.size_id || ''} 
              onChange={e => onDetailChange('size_id', e.target.value)}
              required
            >
              <option value="">Seleccionar tamaño</option>
              {sizes.map(s => (
                <option key={s.Id} value={s.Id}>{s.Name}</option>
              ))}
            </select>
          </div>
          
          <div className="pm-form-row">
            <label>Sabor</label>
            <select 
              value={newDetail.flavor_id || ''} 
              onChange={e => onDetailChange('flavor_id', e.target.value)}
              required
            >
              <option value="">Seleccionar sabor</option>
              {flavors.map(f => (
                <option key={f.Id} value={f.Id}>{f.Name}</option>
              ))}
            </select>
          </div>
          
          <div className="pm-form-row">
            <label>Precio *</label>
            <div>
              <DollarSign size={14} />
              <input 
                type="number" 
                step="0.01" 
                min="0"
                value={newDetail.price || ''} 
                onChange={e => handlePriceChange(e.target.value)} 
                placeholder="0.00" 
                required
              />
            </div>
          </div>
          
          <div className="pm-form-row">
            <label>Descuento (%)</label>
            <input 
              type="number" 
              step="0.01" 
              min="0" 
              max="100"
              value={newDetail.discount || ''} 
              onChange={e => handleDiscountChange(e.target.value)} 
              placeholder="0.00" 
            />
          </div>
          
          <div className="pm-form-row">
            <label>Precio con descuento</label>
            <div>
              <Tag size={14} />
              <input 
                type="number" 
                step="0.01" 
                value={newDetail.price_discount || ''} 
                placeholder="Calculado automáticamente"
                readOnly
                style={{ backgroundColor: 'rgba(251, 191, 36, 0.2)', cursor: 'not-allowed' }}
              />
            </div>
          </div>
          
          <div className="pm-form-row">
            <label>Stock *</label>
            <input 
              type="number" 
              min="0"
              value={newDetail.stock || ''} 
              onChange={e => onDetailChange('stock', e.target.value)} 
              placeholder="0" 
              required
            />
          </div>


          <div className="pm-form-row full-width">
            <label>
              Imagen del producto {editingIndex === null && <span style={{ color: '#ef4444' }}>*</span>}
            </label>
            <div className="pm-image-upload">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
                id="image-upload"
                required={editingIndex === null}
              />
              <label htmlFor="image-upload" className="pm-upload-button">
                <Upload size={16} />
                {selectedImage ? 'Cambiar imagen' : (editingIndex === null ? 'Seleccionar imagen (Obligatorio)' : 'Seleccionar imagen')}
              </label>
              
              {imagePreview && (
                <div className="pm-image-preview">
                  <img src={imagePreview} alt="Preview" style={{ maxWidth: '100px', maxHeight: '100px' }} />
                  <button className="pm-action-btn delete" type="button" onClick={() => {setSelectedImage(null); setImagePreview(null);}}>
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="pm-form-row full-width">
            {editingIndex === null ? (
              <button 
                onClick={handleAddDetail} 
                disabled={!isFormValid() || loading} 
                className="pm-btn-secondary"
                title={!isFormValid() && !selectedImage ? "Selecciona una imagen para continuar" : ""}
              >
                <Plus size={16} /> {loading ? 'Agregando...' : 'Agregar Detalle'}
              </button>
            ) : (
              <>
                <button 
                  onClick={saveEdit} 
                  disabled={loading}
                  className="pm-btn-primary"
                >
                  <Edit size={16}/> {loading ? 'Guardando...' : 'Guardar'}
                </button>
                <button 
                  onClick={cancelEdit} 
                  disabled={loading}
                  className="pm-btn-secondary"
                >
                  <X size={16}/> Cancelar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}