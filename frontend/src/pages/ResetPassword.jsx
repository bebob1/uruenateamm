import React, { useState, useEffect } from 'react';
import { API_URL } from "../config/config";
import { useNavigate } from 'react-router-dom'; // Importar useNavigate

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [token, setToken] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(false); // Para controlar si el token es válido
  const [email, setEmail] = useState(null);
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  // Calcular la fortaleza de la contraseña
  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 12.5;
    if (/[^A-Za-z0-9]/.test(password)) strength += 12.5;
    return Math.min(strength, 100);
  };

  const getPasswordStrengthText = (strength) => {
    if (strength < 25) return 'Muy débil';
    if (strength < 50) return 'Débil';
    if (strength < 75) return 'Moderada';
    return 'Fuerte';
  };

  const getPasswordStrengthColor = (strength) => {
    if (strength < 25) return '#ef4444';
    if (strength < 50) return '#f59e0b';
    if (strength < 75) return '#eab308';
    return '#22c55e';
  };

  // Validación de la contraseña
  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) {
      errors.push('Mínimo 8 caracteres');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Al menos una minúscula');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Al menos una mayúscula');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Al menos un número');
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      errors.push('Al menos un carácter especial');
    }
    return errors;
  };

  // Manejo del cambio en los inputs del formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }

    // Limpiar errores cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

const verifyToken = async (token) => {
  setIsLoading(true);
  try {
    //console.log("Enviando token:", token);
    const response = await fetch(`${API_URL}/api/users/recuPss/${token}`);

    // Verificar si la respuesta es exitosa (código 2xx)
    if (!response.ok) {
      throw new Error(`Error HTTP: Estado ${response.status}`);
    }

    // Intentar obtener la respuesta como texto antes de convertirlo a JSON
    const textResponse = await response.text(); 
    //console.log("Respuesta como texto:", textResponse);

    // Ahora intenta convertir el texto a JSON
    let data = {};
    try {
      data = JSON.parse(textResponse); // Intentar convertir a JSON
    } catch (err) {
      throw new Error("La respuesta no es un JSON válido.");
    }

    //console.log("Respuesta de la API:", data);

    // Verificar que la respuesta tenga la propiedad `success`
    if (data.success) {
      setIsTokenValid(true);    // Token válido
      setIsSuccess(false);      // No hay éxito aún
      setEmail(data.email);     // Guardamos el email recibido
    } else {
      setIsTokenValid(false);   // Token inválido
      setIsSuccess(false);      // No hay éxito
    }
  } catch (error) {
    console.error('Error al verificar el token:', error.message);
    setIsTokenValid(false);    // Marcar como inválido si hay un error
  }
  setIsLoading(false);  // Terminar carga
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    const passwordErrors = validatePassword(formData.password);

    if (passwordErrors.length > 0) {
      newErrors.password = passwordErrors[0];
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/users/recuPss/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          newPassword: formData.password
        }),
      });

      const result = await response.json();
      if (result.success) {
        setIsSuccess(true);
        alert("¡Contraseña actualizada exitosamente!");
        navigate('/login');
      } else {
        alert(result.message || 'Error desconocido');
      }
    } catch (error) {
      console.error('Error al actualizar la contraseña', error);
      alert('Hubo un error al intentar actualizar la contraseña.');
    }
    setIsLoading(false);
  };

  // Manejar el envío del token
  const handleTokenSubmit = (e) => {
    e.preventDefault();
    verifyToken(token);
  };

  if (isSuccess) {
    return (
      <div className="reset-password-container">
        <div className="card">
          <div className="success-content">
            <div className="success-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20,6 9,17 4,12"></polyline>
              </svg>
            </div>
            
            <h2 className="success-title">¡Contraseña Actualizada!</h2>
            
            <p className="success-description">
              Tu contraseña ha sido cambiada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-password-container">
      <div className="card_reset">
        {/* Ingreso del token */}
        <form onSubmit={handleTokenSubmit} className="form">
          <div className="form-group">
            <label htmlFor="token" className="form-label">Ingresa tu token</label>
            <input
              type="text"
              id="token"
              name="token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="form-input"
              placeholder="Ej. sample-token-123"
              disabled={isLoading}
            />
            {isTokenValid === false && (
              <div className="error-message">
                El token no es válido. Intenta nuevamente.
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className={`btn btn-primary ${isLoading ? 'loading' : ''}`}
          >
            {isLoading ? 'Verificando...' : 'Verificar Token'}
          </button>
        </form>

        {/* Si el token es válido, mostramos el formulario de cambio de contraseña */}
        {isTokenValid && (
          <form onSubmit={handleSubmit} className="form">
            {/* Nueva Contraseña */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Nueva Contraseña
              </label>
              <div className="input-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="Ingresa tu nueva contraseña"
                  disabled={isLoading || !isTokenValid}
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {/* Confirmar Contraseña */}
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirmar Contraseña
              </label>
              <div className="input-container">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Confirma tu nueva contraseña"
                  disabled={isLoading || !isTokenValid}
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {/* Mostrar la fortaleza de la contraseña */}
            <div className="password-strength">
              <div className="strength-text">
                {getPasswordStrengthText(passwordStrength)}
              </div>
              <div
                className="strength-bar"
                style={{
                  width: `${passwordStrength}%`,
                  backgroundColor: getPasswordStrengthColor(passwordStrength),
                }}
              />
            </div>

            {/* Errores de validación */}
            {errors.password && <div className="error-message">{errors.password}</div>}
            {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}

            {/* Botón para enviar la contraseña */}
            <button
              type="submit"
              disabled={isLoading || !isTokenValid}
              onClick={handleSubmit}
              className={`btn btn-primary ${isLoading ? 'loading' : ''}`}
            >
              {isLoading ? 'Actualizando...' : 'Actualizar Contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
