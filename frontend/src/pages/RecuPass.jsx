import React, { useState } from 'react';
import { API_URL } from "../config/config";

const PasswordRecovery = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('El correo electrónico es requerido');
      return;
    }

    if (!validateEmail(email)) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }
    const token = localStorage.getItem("token");
    setIsLoading(true);
    // recupass
    const verifyEmail = await fetch(`${API_URL}/api/users/correo`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            email: email
        })
    });

    if (!verifyEmail.ok) {
        // Maneja error si la respuesta no es exitosa
        throw new Error(`Error en la petición: ${verifyEmail.status}`);
    }

    const responseData = await verifyEmail.json(); // Convierte la respuesta en JSON

    if (responseData.data.login === "GOOGLE") {
       // console.log("Este correo está registrado con Google, ingresa por este medio por favor.");
    }else{
        const generateTokenPass = await fetch(`${API_URL}/api/users/generateTokenPss`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                email: email
            })
        });

        if (!generateTokenPass.ok) {
            // Maneja error si la respuesta no es exitosa
            throw new Error(`Error en la petición: ${generateTokenPass.status}`);
        }
    }
    setTimeout(() => {
      setIsLoading(false);
      setIsEmailSent(true);
    }, 2000);
  };

  const handleBackToLogin = () => {
    // Aquí podrías redirigir al login
    window.location.href = "/login";
  };

  const handleResendEmail = () => {
    setIsEmailSent(false);
    setEmail('');
  };

  if (isEmailSent) {
    return (
      <div className="password-recovery-container">
        <div className="card_recu">
          <div className="success-content">
            <div className="success-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20,6 9,17 4,12"></polyline>
              </svg>
            </div>
            
            <h2 className="success-title">¡Correo Enviado!</h2>
            
            <p className="success-description">
              Hemos enviado un enlace de recuperación a <strong>{email}</strong>. 
              Revisa tu bandeja de entrada y carpeta de spam.
            </p>
            
            <div className="button-group">
              <button
                onClick={handleBackToLogin}
                className="btn btn-primary"
              >
                Volver al Login
              </button>
              
              <button
                onClick={handleResendEmail}
                className="btn btn-secondary"
              >
                Enviar otro correo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="password-recovery-container">
      <div className="card">
        {/* Header */}
        <div className="header-recu">
          <div className="header-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
          </div>
          <h1 className="header-title">Recuperar Contraseña</h1>
          <p className="header-description">
            Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group-recu">
            <label htmlFor="email" className="form-label-recu">
              Correo Electrónico
            </label>
            <div className="input-container-recu">
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`form-input-recu ${error ? 'error' : ''}`}
                placeholder="tu@ejemplo.com"
                disabled={isLoading}
              />
              <div className="input-icon-recu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </div>
            </div>
            {error && (
              <div className="error-message">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            onClick={handleSubmit}
            className={`btn btn-primary submit-btn ${isLoading ? 'loading' : ''}`}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Enviando...
              </>
            ) : (
              'Enviar Enlace de Recuperación'
            )}
          </button>
        </form>

        {/* Back to login */}
        <div className="back-to-login">
          <button
            onClick={handleBackToLogin}
            className="back-link"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12,19 5,12 12,5"></polyline>
            </svg>
            Volver al Login
          </button>
        </div>
      </div>

      {/* Additional info */}
      <div className="additional-info">
        <p>¿No recibiste el correo? Revisa tu carpeta de spam o contacta soporte</p>
      </div>
    </div>
  );
};

export default PasswordRecovery;