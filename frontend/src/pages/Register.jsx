import React, { useState } from "react";
import { Link } from "react-router-dom";
import {Googlebtn} from "../components/Icons"; 
import { API_URL } from '../config/config';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false
  });
  
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("weak");
  const [showSuccess, setShowSuccess] = useState(false);

  // Validar fortaleza de contraseña
  const checkPasswordStrength = (password) => {
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasMinLength = password.length >= 8;

    const criteriaCount = [hasLower, hasUpper, hasNumbers, hasSpecial, hasMinLength].filter(Boolean).length;

    if (criteriaCount < 3) return "weak";
    if (criteriaCount < 5) return "medium";
    return "strong";
  };

  // Validar formulario
  const validateForm = () => {
    const newErrors = {};

    // Validar nombre
    if (!formData.firstName.trim()) {
      newErrors.firstName = "El nombre es requerido";
    }

    // Validar apellido
    if (!formData.lastName.trim()) {
      newErrors.lastName = "El apellido es requerido";
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = "El email es requerido";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Email inválido";
    }

    // Validar contraseña
    if (!formData.password) {
      newErrors.password = "La contraseña es requerida";
    } else if (formData.password.length < 8) {
      newErrors.password = "La contraseña debe tener al menos 8 caracteres";
    }

    // Validar confirmación de contraseña
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirma tu contraseña";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
    }

    /* Validar términos y condiciones
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Debes aceptar los términos y condiciones";
    }*/

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Manejar cambios en inputs
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));

    // Limpiar error cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }

    // Verificar fortaleza de contraseña
    if (name === "password") {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Aquí iría tu lógica de registro
      const response = await fetch(`${API_URL}/api/users/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          tipe: "client",       
          login: "Registro"       
        }),
      });

      if (response.ok) {
        setShowSuccess(true);
        // Resetear formulario
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          confirmPassword: "",
          acceptTerms: false
        });
        
        // Redirigir después de 3 segundos
        setTimeout(() => {
          window.location.href = "/login";
        }, 3000);
      } else {
        const errorData = await response.json();
        if (errorData.email) {
          setErrors({ email: "Este email ya está registrado" });
        } else {
          setErrors({ general: "Error al registrar usuario" });
        }
      }
    } catch (error) {
      console.error("Error:", error);
      setErrors({ general: "Error de conexión. Intenta nuevamente." });
    } finally {
      setIsLoading(false);
    }
  };

  // Registro con Google
  const handleGoogleRegister = () => {
    //window.location.href = "https://uruenateam.com/api/users/auth/google";
    window.location.href = `${API_URL}/api/users/auth/google`;
  };

  // Ir a login
  const handleLoginClick = () => {
    window.location.href = "/login";
  };

  const getStrengthText = () => {
    switch (passwordStrength) {
      case "weak": return "Débil";
      case "medium": return "Media";
      case "strong": return "Fuerte";
      default: return "Débil";
    }
  };

  return (
    <div className="register-container">
      {/* Background effect */}
      <div className="register-background-effect"></div>
      
      <div className="register-card">
        {/* Header */}
        <div className="register-header">
          <div className="register-logo">
            <span className="register-logo-text">UT</span>
          </div>
          <h1 className="register-title">URUENA TEAM</h1>
          {/*<p className="register-subtitle">Únete a la transformación</p>*/}
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="register-success-message">
            ¡Registro exitoso! Redirigiendo al login...
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="register-form">
          {/* Nombre y Apellido */}
          <div className="register-input-row">
            <div className={`register-input-group ${errors.firstName ? 'invalid' : ''}`}>
              <input
                type="text"
                name="firstName"
                placeholder="Nombre"
                value={formData.firstName}
                onChange={handleInputChange}
                className={`register-input ${errors.firstName ? 'error' : ''}`}
                disabled={isLoading}
              />
              {errors.firstName && (
                <span className="register-error-message">{errors.firstName}</span>
              )}
            </div>
            
            <div className={`register-input-group ${errors.lastName ? 'invalid' : ''}`}>
              <input
                type="text"
                name="lastName"
                placeholder="Apellido"
                value={formData.lastName}
                onChange={handleInputChange}
                className={`register-input ${errors.lastName ? 'error' : ''}`}
                disabled={isLoading}
              />
              {errors.lastName && (
                <span className="register-error-message">{errors.lastName}</span>
              )}
            </div>
          </div>

          {/* Email */}
          <div className={`register-input-group ${errors.email ? 'invalid' : ''}`}>
            <input
              type="email"
              name="email"
              placeholder="Correo electrónico"
              value={formData.email}
              onChange={handleInputChange}
              className={`register-input ${errors.email ? 'error' : ''}`}
              disabled={isLoading}
            />
            {errors.email && (
              <span className="register-error-message">{errors.email}</span>
            )}
          </div>

          {/* Contraseña y Confirmar Contraseña */}
          <div className="register-input-row">
            <div className={`register-input-group ${errors.password ? 'invalid' : ''}`}>
              <input
                type="password"
                name="password"
                placeholder="Contraseña"
                value={formData.password}
                onChange={handleInputChange}
                className={`register-input ${errors.password ? 'error' : ''}`}
                disabled={isLoading}
              />
              {errors.password && (
                <span className="register-error-message">{errors.password}</span>
              )}
            </div>

            <div className={`register-input-group ${errors.confirmPassword ? 'invalid' : ''}`}>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirmar contraseña"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`register-input ${errors.confirmPassword ? 'error' : ''}`}
                disabled={isLoading}
              />
              {errors.confirmPassword && (
                <span className="register-error-message">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          {/* Indicador de fortaleza de contraseña */}
          {formData.password && (
            <div className="register-password-strength">
              <div className="register-strength-bar">
                <div className={`register-strength-fill ${passwordStrength}`}></div>
              </div>
              <span className="register-strength-text">
                Fortaleza: {getStrengthText()}
              </span>
            </div>
          )}

          {/* Términos y Condiciones 
          <div className="register-checkbox-group">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={formData.acceptTerms}
              onChange={handleInputChange}
              className="register-checkbox"
              disabled={isLoading}
            />
            <label className="register-checkbox-label">
              Acepto los <a href="/terms" target="_blank">términos y condiciones</a> y la <a href="/privacy" target="_blank">política de privacidad</a>
            </label>
          </div>
          {errors.acceptTerms && (
            <span className="register-error-message">{errors.acceptTerms}</span>
          )}*/}

          {/* Error general */}
          {errors.general && (
            <span className="register-error-message">{errors.general}</span>
          )}

          {/* Botón de registro */}
          <button
            type="submit"
            className="register-primary-button"
            disabled={isLoading}
          >
            {isLoading ? "Registrando..." : "CREAR CUENTA"}
          </button>

          {/* Divider */}
          <div className="register-divider">
            <div className="register-divider-line"></div>
            <span className="register-divider-text">o regístrate con</span>
            <div className="register-divider-line"></div>
          </div>

          {/* Google Register */}
          <Link
            onClick={handleGoogleRegister}
            className="register-google-button"
            disabled={isLoading}
          >
            <Googlebtn/> Continuar con Google
          </Link>

          {/* Footer */}
          <div className="register-footer">
            <span className="register-footer-text">¿Ya tienes cuenta? </span>
            <button 
              type="button"
              onClick={handleLoginClick}
              className="register-link-button"
              disabled={isLoading}
            >
              Inicia sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;