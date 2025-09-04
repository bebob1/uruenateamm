import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter,
  Package,
  AlertCircle,
  CheckCircle,
  Upload,
  X,
} from "lucide-react";
import { API_URL } from "../config/config";
import ProductDetailForm from '../components/ProductDetailForm';
import GestionOrder from '../components/GestionOrder';
import GestionCategory from '../components/GestionCategory';
import GestionFlavor from '../components/GestionFlavor';
import GestionSize from '../components/GestionSize';
import GestionSitio from '../components/GestionSitio';



const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // 'create', 'edit', 'view'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [flavors, setFlavors] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  // Después de la línea con selectedImage
  const [imagePreview, setImagePreview] = useState(null);
  const [productMainImage, setProductMainImage] = useState(null);
  const [productInfoImage, setProductInfoImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);
  const [infoImagePreview, setInfoImagePreview] = useState(null);

  const [notification, setNotification] = useState({
    show: false,
    type: "",
    message: "",
  });

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    stock: "",
    description: "",
    labels: "",
    is_active: true,
    state: "Disponible",
  });

  // detail form state
  const [detailsData, setDetailsData] = useState([]);
  const [newDetail, setNewDetail] = useState({
    category_id: '',
    size_id: '',
    flavor_id: '',
    price: '',
    price_discount: '',
    discount: '',
    stock: ''
  });

  // Nueva función para mapear detalles del API
  const mapProductDetails = (apiDetails) => {
    if (!apiDetails || !Array.isArray(apiDetails)) {
      return [];
    }

    return apiDetails.map(detail => ({
      id: detail.Id,
      price: detail.Price,
      stock: detail.Stock,
      discount: detail.Discount ? (detail.Discount * 100) : 0, // Convertir a porcentaje
      size_id: detail.SizeS_id,
      flavor_id: detail.Flavor_id,
      category_id: detail.Category_id,
      price_discount: detail.Price_discount,
      product_image_id: detail.Product_image_id,
      // Estos campos probablemente vendrán de joins en versiones futuras del API
      category_name: '',
      size_name: '',
      flavor_name: ''
    }));

    //console.log("Producto mapeado:", apiDetails);
    //console.log("========================");
  };

  

  // Función para mapear datos del API al formato esperado por el componente
  const mapProductData = (apiProduct) => {
    //console.log("Producto desde API:", apiProduct); // 👈 Ver cómo vienen los nombres

    const mainImage = apiProduct.MainImageUrl || apiProduct.mainImage || apiProduct.main_image;
    const infoImage = apiProduct.InfoImageUrl || apiProduct.infoImage || apiProduct.info_image;
    return {
      id: apiProduct.ProductId,
      name: apiProduct.ProductName,
      slug: apiProduct.Slug,
      description: apiProduct.Description,
      stock: apiProduct.Stock,
      labels: apiProduct.labels || "",
      is_active: Boolean(apiProduct.Is_active),
      state: apiProduct.State || apiProduct.state,  
      category_id: apiProduct.Category_id,
      category_name: apiProduct.CategoryName,
      mainImageUrl: mainImage ? `${API_URL}${mainImage}` : null,
      infoImageUrl: infoImage ? `${API_URL}${infoImage}` : null,
      min_price_discount: apiProduct.MinPriceDiscount,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      Details: mapProductDetails(apiProduct.Details)
    };
  };


  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Obtener el token del localStorage o donde lo tengas guardado
        const token = localStorage.getItem("token"); // Ajusta según tu implementación

        const res = await fetch(`${API_URL}/api/products/management`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const json = await res.json();
        if (json.success) {
          // Mapear los datos del API al formato esperado
          const mappedProducts = json.data.map(mapProductData);
          setProducts(mappedProducts);
          setFilteredProducts(mappedProducts);
        } else {
          console.error("Error al obtener productos:", json.message);
          // Si el token es inválido, redirigir al login
          if (
            json.message.includes("Token") ||
            json.message.includes("Acceso denegado")
          ) {
            // Redirigir al login o mostrar mensaje de error
            showNotification(
              "error",
              "No tienes permisos para acceder a esta sección"
            );
          }
        }
      } catch (error) {
        console.error("Error de red al obtener productos:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products
  useEffect(() => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          product.labels.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((product) => {
        switch (filterStatus) {
          case "active":
            return product.is_active;
          case "inactive":
            return !product.is_active;
          case "available":
            return product.state === "Disponible";
          case "out_of_stock":
            return product.state === "Agotado";
          default:
            return true;
        }
      });
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, filterStatus]);

  // datos del detalle
  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    // Parallel fetch
    Promise.all([
      fetch(`${API_URL}/api/categories`, { headers }).then(res => res.json()),
      fetch(`${API_URL}/api/sizes`, { headers }).then(res => res.json()),
      fetch(`${API_URL}/api/flavors`, { headers }).then(res => res.json()),
    ]).then(([catJson, sizeJson, flavJson]) => {
      if (catJson.success) setCategories(catJson.data);
      if (sizeJson.success) setSizes(sizeJson.data);
      if (flavJson.success) setFlavors(flavJson.data);
    }).catch(err => console.error('Error cargando referencias:', err));
  }, []);

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: "", message: "" });
    }, 3000);
  };

  // función para cargar detalles desde back
  const loadDetails = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/detail/${productId}`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      const json = await res.json();
      if (json.success) {
        setDetailsData(json.data);
      }
    } catch (err) {
      console.error('No se pudieron cargar los detalles:', err);
    }
  };

  const handleCreate = () => {
    setModalMode("create");
    setFormData({
      name: "",
      slug: "",
      stock: "",
      description: "",
      labels: "",
      is_active: true,
      state: "Disponible",
    });
    setDetailsData([]);
    setShowModal(true);
    setProductMainImage(null);
    setProductInfoImage(null);
    setMainImagePreview(null);
    setInfoImagePreview(null);
  };

const handleEdit = (product) => {
//  console.log("=== DEBUG handleEdit ===");
  //console.log("Producto recibido:", product);
  //console.log("Nombre:", product.name);
  //console.log("Descripción:", product.description);
  //console.log("========================");

  setModalMode("edit");
  setSelectedProduct(product);
  
  // ✅ CARGAR DATOS EXISTENTES CON VALORES POR DEFECTO
  setFormData({
    name: product.name || "",
    slug: product.slug || "",
    stock: product.stock ? product.stock.toString() : "0",
    description: product.description || "",
    labels: product.labels || "",
    is_active: Boolean(product.is_active),
    state: product.state || "Disponible",
  });
  
  loadDetails(product.id);

  if (product.mainImageUrl) setMainImagePreview(product.mainImageUrl);
  if (product.infoImageUrl) setInfoImagePreview(product.infoImageUrl);

  setShowModal(true);
  setProductMainImage(null);
  setProductInfoImage(null);
};

  const handleView = (product) => {
    setModalMode("view");
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleDelete = async (product) => {
    if (
      window.confirm(`¿Estás seguro de que quieres eliminar "${product.name}"?`)
    ) {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API_URL}/api/products/${product.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const json = await res.json();
        if (json.success) {
          setProducts(products.filter((p) => p.id !== product.id));
          showNotification("success", "Producto eliminado exitosamente");
        } else {
          showNotification("error", "Error al eliminar producto");
        }
      } catch (error) {
        console.error("Error al eliminar producto:", error.message);
        showNotification("error", "Error al eliminar producto");
      }
    }
  };

 const handleSubmit = async () => {
 // console.log("=== DEBUG handleSubmit ===");
 // console.log("FormData actual:", formData);
//  console.log("Modo:", modalMode);
// console.log("========================");

  // ✅ VALIDACIONES DIFERENTES SEGÚN EL MODO
  if (modalMode === "create") {
    // En modo CREATE, todos los campos son requeridos
    if (!formData.name.trim() || !formData.description.trim()) {
      showNotification("error", "Nombre y descripción son requeridos");
      return;
    }
  } else if (modalMode === "edit") {
    // En modo EDIT, solo validar si los campos tienen contenido
    if (formData.name !== "" && !formData.name.trim()) {
      showNotification("error", "El nombre no puede estar vacío");
      return;
    }
    if (formData.description !== "" && !formData.description.trim()) {
      showNotification("error", "La descripción no puede estar vacía");
      return;
    }
  }

  try {
    const token = localStorage.getItem("token");
    const formDataToSend = new FormData();

    // ✅ SOLO ENVIAR CAMPOS QUE HAN SIDO MODIFICADOS EN MODO EDIT
    if (modalMode === "create") {
      // En CREATE, enviar todos los campos
      formDataToSend.append('Name', formData.name.trim());
      formDataToSend.append('Slug', formData.slug.trim());
      formDataToSend.append('Description', formData.description.trim());
      formDataToSend.append('Stock', parseInt(formData.stock).toString());
      formDataToSend.append('Is_active', formData.is_active ? '1' : '0');
      formDataToSend.append('labels', formData.labels.trim());
      formDataToSend.append('state', formData.state || 'Disponible');
    } else if (modalMode === "edit") {
      // En EDIT, solo enviar campos que no estén vacíos o que hayan cambiado
      if (formData.name.trim()) {
        formDataToSend.append('Name', formData.name.trim());
      }
      if (formData.slug.trim()) {
        formDataToSend.append('Slug', formData.slug.trim());
      }
      if (formData.description.trim()) {
        formDataToSend.append('Description', formData.description.trim());
      }
      if (formData.stock !== "") {
        formDataToSend.append('Stock', parseInt(formData.stock).toString());
      }
      // Para is_active, siempre enviar porque es un boolean
      formDataToSend.append('Is_active', formData.is_active ? '1' : '0');
      
      if (formData.labels.trim()) {
        formDataToSend.append('labels', formData.labels.trim());
      }
      if (formData.state) {
        formDataToSend.append('state', formData.state);
      }
    }

    // Agregar imágenes si existen
    if (productMainImage) {
      formDataToSend.append('mainImage', productMainImage);
    }
    if (productInfoImage) {
      formDataToSend.append('infoImage', productInfoImage);
    }

    // Debug: Ver qué se está enviando
   // console.log('Datos enviados (FormData):');
    for (let [key, value] of formDataToSend.entries()) {
    //  console.log(key, value);
    }

    if (modalMode === "create") {
      const res = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      const json = await res.json();
      //console.log('Respuesta del servidor:', json);

      if (json.success) {
        const newProduct = mapProductData(json.data);
        setProducts([...products, newProduct]);
        showNotification("success", "Producto creado exitosamente");
        setShowModal(false);
        window.location.reload();
      } else {
        showNotification("error", json.message || "Error al crear producto");
        console.error('Error del servidor:', json);
      }
    } else if (modalMode === "edit") {
      //console.log('=== DEBUGGING BACKEND ===');
      //console.log('URL:', `${API_URL}/api/products/${selectedProduct.id}`);
    //  console.log('Method: PUT');
    // console.log('Token exists:', !!token);
     // console.log('========================');
      
      const res = await fetch(
        `${API_URL}/api/products/${selectedProduct.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        }
      );

      const json = await res.json();
      if (json.success) {
        // ✅ ACTUALIZAR SOLO LOS CAMPOS QUE FUERON ENVIADOS
        const updated = products.map((p) => {
          if (p.id === selectedProduct.id) {
            const updatedProduct = { ...p };
            
            // Solo actualizar campos que fueron enviados
            if (formData.name.trim()) updatedProduct.name = formData.name;
            if (formData.slug.trim()) updatedProduct.slug = formData.slug;
            if (formData.description.trim()) updatedProduct.description = formData.description;
            if (formData.stock !== "") updatedProduct.stock = parseInt(formData.stock);
            if (formData.labels.trim()) updatedProduct.labels = formData.labels;
            if (formData.state) updatedProduct.state = formData.state;
            
            updatedProduct.is_active = formData.is_active;
            updatedProduct.updated_at = new Date().toISOString();
            
            return updatedProduct;
          }
          return p;
        });
        
        setProducts(updated);
        showNotification("success", "Producto actualizado exitosamente");
        setShowModal(false);
      } else {
        showNotification("error", json.message || "Error al actualizar producto");
      }
    }

    // Limpiar imágenes después del éxito
    setProductMainImage(null);
    setProductInfoImage(null);
    setMainImagePreview(null);
    setInfoImagePreview(null);

  } catch (error) {
    console.error("Error al guardar producto:", error.message);
    showNotification("error", "Error de conexión al guardar producto");
  }
};


  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name),
    });
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProductMainImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setMainImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleInfoImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProductInfoImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setInfoImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (product) => {
    if (!product.is_active) {
      return <span className="status-badge inactive">Inactivo</span>;
    }
    if (product.state === "Agotado") {
      return <span className="status-badge out-of-stock">Agotado</span>;
    }
    return <span className="status-badge available">Disponible</span>;
  };

  if (loading) {
    return (
      <div className="product-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando productos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-management">
      {/* Notification */}
      {notification.show && (
        <div className={`notification ${notification.type}`}>
          {notification.type === "success" ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="pm-header">
        <div className="pm-header-content">
          <div className="pm-title-section">
            <Package className="pm-title-icon" size={32} />
            <div>
              <h1 className="pm-title">Gestión de Productos</h1>
              <p className="pm-subtitle">Administra tu catálogo de productos</p>
            </div>
          </div>
          <button className="pm-create-btn" onClick={handleCreate}>
            <Plus size={20} />
            Nuevo Producto
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="pm-filters">
        <div className="pm-search-container">
          <Search className="pm-search-icon" size={20} />
          <input
            type="text"
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pm-search-input"
          />
        </div>
        <div className="pm-filter-container">
          <Filter className="pm-filter-icon" size={20} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pm-filter-select"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
            <option value="available">Disponibles</option>
            <option value="out_of_stock">Agotados</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="pm-stats">
        <div className="pm-stat-card">
          <div className="pm-stat-number">{products.length}</div>
          <div className="pm-stat-label">Total Productos</div>
        </div>
        <div className="pm-stat-card">
          <div className="pm-stat-number">
            {products.filter((p) => p.is_active).length}
          </div>
          <div className="pm-stat-label">Activos</div>
        </div>
        <div className="pm-stat-card">
          <div className="pm-stat-number">
            {products.filter((p) => p.state === "Disponible").length}
          </div>
          <div className="pm-stat-label">Disponibles</div>
        </div>
        <div className="pm-stat-card">
          <div className="pm-stat-number">
            {products.filter((p) => p.state === "Agotado").length}
          </div>
          <div className="pm-stat-label">Agotados</div>
        </div>
      </div>

      {/* Table */}
      <div className="pm-table-container">
        <table className="pm-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              {/*<th>Stock</th>*/}
              <th>Estado</th>
              <th>Etiquetas</th>
              <th>Actualizado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td className="pm-id-cell">{product.id}</td>
                <td className="pm-name-cell">
                  <div className="pm-product-info">
                    <div className="pm-product-name">{product.name}</div>
                    <div className="pm-product-slug">{product.slug}</div>
                  </div>
                </td>
                {/*<td className="pm-stock-cell">
                  <span
                    className={`pm-stock-badge ${
                      product.stock === 0
                        ? "zero"
                        : product.stock < 10
                        ? "low"
                        : "normal"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>*/}
                <td className="pm-status-cell">{getStatusBadge(product)}</td>
                <td className="pm-labels-cell">
                  <div className="pm-labels">
                    {product.labels
                      .split(",")
                      .slice(0, 2)
                      .map((label, index) => (
                        <span key={index} className="pm-label">
                          {label.trim()}
                        </span>
                      ))}
                    {product.labels.split(",").length > 2 && (
                      <span className="pm-label-more">
                        +{product.labels.split(",").length - 2}
                      </span>
                    )}
                  </div>
                </td>
                <td className="pm-date-cell">
                  {formatDate(product.updated_at)}
                </td>
                <td className="pm-actions-cell">
                  <div className="pm-actions">
                    <button
                      className="pm-action-btn view"
                      onClick={() => handleView(product)}
                      title="Ver"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="pm-action-btn edit"
                      onClick={() => handleEdit(product)}
                      title="Editar"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      className="pm-action-btn delete"
                      onClick={() => handleDelete(product)}
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredProducts.length === 0 && (
          <div className="pm-empty-state">
            <Package size={48} />
            <h3>No se encontraron productos</h3>
            <p>Intenta ajustar los filtros o crear un nuevo producto</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="pm-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pm-modal-header">
              <h2>
                {modalMode === "create" && "Crear Nuevo Producto"}
                {modalMode === "edit" && "Editar Producto"}
                {modalMode === "view" && "Detalles del Producto"}
              </h2>
              <button
                className="pm-modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div className="pm-modal-content">
              {modalMode === "view" ? (
                <div className="pm-product-details">
                  <div className="pm-detail-row">
                    <label>Imagen principal del producto:</label>
                    {selectedProduct.mainImageUrl ? (
                      <img src={selectedProduct.mainImageUrl} alt="Imagen principal" style={{ maxWidth: "150px" }} />
                    ) : (
                      <span>Sin imagen</span>
                    )}
                  </div>

                  <div className="pm-detail-row">
                    <label>Imagen de información del producto:</label>
                    {selectedProduct.infoImageUrl ? (
                      <img src={selectedProduct.infoImageUrl} alt="Imagen de información" style={{ maxWidth: "150px" }} />
                    ) : (
                      <span>Sin imagen</span>
                    )}
                  </div>

                  <div className="pm-detail-row">
                    <label>Nombre:</label>
                    <span>{selectedProduct.name}</span>
                  </div>
                  <div className="pm-detail-row">
                    <label>Slug:</label>
                    <span>{selectedProduct.slug}</span>
                  </div>
                  <div className="pm-detail-row">
                    <label>Descripción:</label>
                    <span>{selectedProduct.description}</span>
                  </div>
                  <div className="pm-detail-row">
                    <label>Etiquetas:</label>
                    <span>{selectedProduct.labels}</span>
                  </div>
                  <div className="pm-detail-row">
                    <label>Estado:</label>
                    {getStatusBadge(selectedProduct)}
                  </div>
                  <div className="pm-detail-row">
                    <label>Creado:</label>
                    <span>{formatDate(selectedProduct.created_at)}</span>
                  </div>
                  <div className="pm-detail-row">
                    <label>Actualizado:</label>
                    <span>{formatDate(selectedProduct.updated_at)}</span>
                  </div>

                  {/* Mostrar detalles del producto en modo vista */}
                  {selectedProduct.Details && selectedProduct.Details.length > 0 && (
                    <div className="pm-detail-row">
                      <label>Variantes del producto:</label>
                      <div className="pm-product-variants">
                        {selectedProduct.Details.map((detail, idx) => (
                          <div key={idx} className="pm-variant-item">
                            <strong>Tamaño:</strong> {sizes.find(s => s.Id === detail.size_id)?.Name || detail.size_id},
                            <strong> Sabor:</strong> {flavors.find(f => f.Id === detail.flavor_id)?.Name || detail.flavor_id},
                            <strong> Precio:</strong> ${detail.price},
                            <strong> Stock:</strong> {detail.stock}
                            {detail.discount > 0 && (
                              <>
                                , <strong>Descuento:</strong> {detail.discount}%
                                , <strong>Precio final:</strong> ${detail.price_discount}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="pm-form">
                  <div className="pm-form-row">
                    <label htmlFor="name">Nombre del Producto *</label>
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={handleNameChange}
                      required
                    />
                  </div>

                  <div className="pm-form-row">
                    <label htmlFor="slug">Slug</label>
                    <input
                      id="slug"
                      type="text"
                      value={formData.slug}
                      onChange={(e) =>
                        setFormData({ ...formData, slug: e.target.value })
                      }
                      placeholder="Se genera automáticamente"
                    />
                  </div>

                  {/*<div className="pm-form-row">
                    <label htmlFor="stock">Stock *</label>
                    <input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData({ ...formData, stock: e.target.value })
                      }
                      min="0"
                      required
                    />
                  </div>*/}

                  <div className="pm-form-row">
                    <label htmlFor="description">Descripción *</label>
                    <textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows="3"
                      required
                    />
                  </div>

                  <div className="pm-form-row">
                    <label htmlFor="labels">Etiquetas</label>
                    <input
                      id="labels"
                      type="text"
                      value={formData.labels}
                      onChange={(e) =>
                        setFormData({ ...formData, labels: e.target.value })
                      }
                      placeholder="Separadas por comas"
                    />
                  </div>

                  <div className="pm-form-row">
                    <label htmlFor="state">Estado del Producto</label>
                    <select
                      id="state"
                      value={formData.state}
                      onChange={(e) =>
                        setFormData({ ...formData, state: e.target.value })
                      }
                    >
                      <option value="Disponible">Disponible</option>
                      <option value="Agotado">Agotado</option>
                    </select>
                  </div>

                  <div className="pm-form-row">
                    <label className="pm-checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_active: e.target.checked, // ✅ actualiza según el estado del checkbox
                          })
                        }
                      />
                      Producto activo
                    </label>
                  </div>


                  <div className="pm-form-row full-width">
                    <label>Imagen principal del producto</label>
                    <div className="pm-image-upload">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMainImageChange}
                        style={{ display: 'none' }}
                        id="main-image-upload"
                      />
                      <label htmlFor="main-image-upload" className="pm-upload-button">
                        <Upload size={16} />
                        {productMainImage ? 'Cambiar imagen principal' : 'Seleccionar imagen principal'}
                      </label>

                      {mainImagePreview && (
                        <div className="pm-image-preview">
                          <img src={mainImagePreview} alt="Preview principal" style={{ maxWidth: '100px', maxHeight: '100px' }} />
                          <button className="pm-action-btn delete" type="button" onClick={() => { setProductMainImage(null); setMainImagePreview(null); }}>
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pm-form-row full-width">
                    <label>Imagen de información del producto</label>
                    <div className="pm-image-upload">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleInfoImageChange}
                        style={{ display: 'none' }}
                        id="info-image-upload"
                      />
                      <label htmlFor="info-image-upload" className="pm-upload-button">
                        <Upload size={16} />
                        {productInfoImage ? 'Cambiar imagen de información' : 'Seleccionar imagen de información'}
                      </label>

                      {infoImagePreview && (
                        <div className="pm-image-preview">
                          <img src={infoImagePreview} alt="Preview información" style={{ maxWidth: '100px', maxHeight: '100px' }} />
                          <button className="pm-action-btn delete" type="button" onClick={() => { setProductInfoImage(null); setInfoImagePreview(null); }}>
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Detalle form */}
                  {modalMode === "edit" && selectedProduct && (
                    <ProductDetailForm
                      productId={selectedProduct.id}
                      detailsData={detailsData}
                      newDetail={newDetail}
                      onLoadDetails={loaded => setDetailsData(loaded)}
                      onDetailChange={(f, v) => setNewDetail(prev => ({ ...prev, [f]: v }))}
                      onAddDetail={() => {
                        const d = { ...newDetail, id: Date.now(), category_name: '', size_name: '', flavor_name: '' };
                        setDetailsData([...detailsData, d]);
                        setNewDetail({ category_id: '', size_id: '', flavor_id: '', price: '', price_discount: '', discount: '', stock: '' });
                      }}
                      onRemoveDetail={idx => setDetailsData(detailsData.filter((_, i) => i !== idx))}
                    />
                  )}

                  <div className="pm-form-actions">
                    <button
                      type="button"
                      className="pm-btn-secondary"
                      onClick={() => setShowModal(false)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      className="pm-btn-primary"
                      onClick={handleSubmit}
                    >
                      {modalMode === "create"
                        ? "Crear Producto"
                        : "Actualizar Producto"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <br />
      <GestionOrder />
      <br />
      <GestionCategory />
      <br />
      <GestionFlavor />
      <br />
      <GestionSize />
      <br />
      <GestionSitio />
    </div>
  );
};

export default ProductManagement;


