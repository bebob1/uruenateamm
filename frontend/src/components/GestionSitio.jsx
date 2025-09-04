import React, { useState, useEffect } from 'react';
import { Save, RefreshCw } from 'lucide-react';
import { API_URL } from '../config/config';
import {Truck, Gift} from './Icons';

const SiteConfigCRUD = () => {
  const [config, setConfig] = useState({
    Send: '',
    Send_free: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState({
    send: false,
    sendFree: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // URL base de tu API - ajusta según tu configuración
  const API_BASE_URL = `${API_URL}/api`; // Asegúrate de que API_URL esté importado o definido

  // Cargar configuración al montar el componente
  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/site-config`);
      if (response.ok) {
        const data = await response.json();
        setConfig({
          Send: data.Send || '',
          Send_free: data.Send_free || ''
        });
        setError('');
      } else {
        setError('Error al cargar la configuración');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const updateSend = async () => {
    if (!config.Send || config.Send < 0) {
      setError('El costo de envío debe ser un valor válido mayor o igual a 0');
      return;
    }

    setSaving(prev => ({ ...prev, send: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/site-config/send`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Send: parseFloat(config.Send)
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Costo de envío actualizado correctamente');
        setError('');
        // Limpiar mensaje de éxito después de 3 segundos
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Error al actualizar el costo de envío');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }
    setSaving(prev => ({ ...prev, send: false }));
  };

  const updateSendFree = async () => {
    if (!config.Send_free || config.Send_free < 0) {
      setError('El monto para envío gratuito debe ser un valor válido mayor o igual a 0');
      return;
    }

    setSaving(prev => ({ ...prev, sendFree: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/site-config/send-free`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Send_free: parseFloat(config.Send_free)
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Monto para envío gratuito actualizado correctamente');
        setError('');
        // Limpiar mensaje de éxito después de 3 segundos
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Error al actualizar el monto para envío gratuito');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error:', err);
    }
    setSaving(prev => ({ ...prev, sendFree: false }));
  };

  return (
    <div className="pm-form-section">
      <h3>
         Configuración de Envío
      </h3>

      <div className="pm-details-list-container">
        <h4>Opciones actuales</h4>
        <ul className="pm-details-list">
          <li className="pm-detail-item">
            <div className="pm-detail-text ">
              <strong>Costo de envío:</strong> ${config.Send || "0.00"}
            </div>
            <div className="pm-detail-text">
              <strong>Envío gratuito desde:</strong> $
              {config.Send_free || "0.00"}
            </div>
          </li>
        </ul>
      </div>

      <div className="pm-detail-form">
        <div className="pm-form-grid">
          {/* Costo de envío */}
          <div className="pm-form-row">
            <label>
              Costo de envío ($) 
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={config.Send}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, Send: e.target.value }))
              }
              placeholder="0.00"
              required
            />
            <button
              onClick={updateSend}
              disabled={saving.send || !config.Send}
              className="pm-btn-primary flex items-center gap-2"
            >
              <Save size={16} />
              {saving.send ? "Guardando..." : "Guardar"}
            </button>
          </div>
          <br />

          {/* Envío gratuito */}
          <div className="pm-form-row">
            <label>
              Monto mínimo para envío gratuito ($) 
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={config.Send_free}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, Send_free: e.target.value }))
              }
              placeholder="0.00"
              required
            />
            <button
              onClick={updateSendFree}
              disabled={saving.sendFree || !config.Send_free}
              className="pm-btn-primary flex items-center gap-2"
            >
              <Save size={16} />
              {saving.sendFree ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>
        <br />

        <div className="pm-form-row full-width">
          <button
            onClick={fetchConfig}
            className="pm-btn-secondary flex items-center gap-2"
            disabled={loading}
          >
            Actualizar
          </button>
        </div>

        {/* Mensajes */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}
        {loading && (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando configuración...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteConfigCRUD;