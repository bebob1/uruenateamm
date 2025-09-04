import React, { useState, useEffect } from "react";
import { API_URL } from '../config/config';
import { Link } from 'react-router-dom';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  // Simular carga de datos del usuario
useEffect(() => {
  const fetchUserData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        console.warn("Token no encontrado en localStorage.");
        return alert("No hay sesión iniciada.");
      }

      const res = await fetch(`${API_URL}/api/users/profile`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Error al obtener los datos del usuario.");
      }

      const userData = json.data;

      if (!userData) {
        throw new Error("La respuesta del servidor no contiene datos de usuario.");
      }

      setUser(userData);
      setFormData({
        name: userData.Name || "",
        email: userData.Email || "",
        phone: userData.Phone || "",
        address: userData.Address || ""
      });
    } catch (error) {
      console.error("Error al obtener el perfil:", error);
      alert("No se pudo cargar el perfil del usuario.");
    } finally {
      setLoading(false);
    }
  };

  fetchUserData();
}, []);




  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

const handleSave = async () => {
  try {
    const token = localStorage.getItem("token");


    const response = await fetch(`${API_URL}/api/users/profile`, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        Name: formData.name,
        Phone: formData.phone,
        Address: formData.address
      })
    });

    const json = await response.json();

    if (response.ok && json.success) {
      setUser(prev => ({
        ...prev,
        Name: formData.name,
        Phone: formData.phone,
        Address: formData.address
      }));
      setEditing(false);
      alert("Perfil actualizado correctamente");
    } else {
      throw new Error(json.message || "Error al actualizar el perfil");
    }
  } catch (error) {
    console.error("Error al actualizar el perfil:", error);
    alert("Error al actualizar el perfil.");
  }
};



  const handleCancel = () => {
    setFormData({
      Name: user.Name,
      Phone: user.Phone,
      Address: user.Address,
    });
    setEditing(false);
  };

const handleLogout = () => {
  const confirm = window.confirm("¿Estás seguro de que deseas cerrar sesión?");
  if (confirm) {
    localStorage.removeItem("token");
    window.location.href = "/";
  }
};

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading-wrapper">
          <div className="spinner"></div>
          <p>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* Background Effects */}
      <div className="bg-gradient-1"></div>
      <div className="bg-gradient-2"></div>
      <div className="bg-particles"></div>

      {/* Header with Cover Photo */}
      <div className="profile-header">
        <div className="cover-photo">
          <div className="cover-overlay"></div>
        </div>
        
        <div className="profile-hero">
                
          <div className="hero-content">
            <h1 className="hero-name">{user.Name}</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        <div className="content-layout">
          {/* Left Column - Personal Info */}
          <div className="left-column">
            <div className="info-section">
              <div className="section-header">
                <h2 className="section-title-p">Información Personal</h2>
                {!editing ? (
                  <button onClick={() => setEditing(true)} className="edit-btn">
                    <span>Editar</span>
                  </button>
                ) : (
                  <div className="edit-actions">
                    <button onClick={handleSave} className="save-btn">Guardar</button>
                    <button onClick={handleCancel} className="cancel-btn">Cancelar</button>
                  </div>
                )}
              </div>

              <div className="info-grid">
                <div className="info-item">
                  <label className="info-label">Nombre Completo</label>
                  {editing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="info-input"
                    />
                  ) : (
                    <div className="info-value">{user.Name}</div>
                  )}
                </div>

                <div className="info-item">
                  <label className="info-label">Email</label>
                  <div className="info-value">{user.Email}</div>
                </div>

                <div className="info-item">
                  <label className="info-label">Teléfono</label>
                  {editing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="info-input"
                    />
                  ) : (
                    <div className="info-value">{user.Phone}</div>
                  )}
                </div>

                <div className="info-item full-width">
                  <label className="info-label">Dirección</label>
                  {editing ? (
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="info-input"
                    />
                  ) : (
                    <div className="info-value">{user.Address}</div>
                  )}
                </div>
              </div>
            </div>
          </div> 

          {/* Right Column - Quick Actions */}
          <div className="right-column">
            <div className="actions-section">
              <h2 className="section-title">Acciones Rápidas</h2>
              <div className="actions-grid">
                <Link
                to ='/Ordenes'
                className="action-card orders"
                >
                  <div className="action-icon">📦</div>
                  <div className="action-content">
                    <h3>Mis Pedidos</h3>
                    <p>Ver historial completo</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div><br />
    </div>
  );
};

export default Profile;