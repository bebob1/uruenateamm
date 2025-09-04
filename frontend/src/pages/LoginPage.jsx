import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import { Googlebtn } from '../components/Icons';
import { useLocation } from 'react-router-dom';
import { API_URL } from '../config/config';


const LoginPage = () => {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [isLoading, setIsLoading] = useState(false);
const location = useLocation();
const [redirectMessage, setRedirectMessage] = useState("");
const [errorMessage, setErrorMessage] = useState("");


useEffect(() => {
  const params = new URLSearchParams(location.search);
  const reason = params.get("redirectReason");

  if (reason === "carrito") {
    setRedirectMessage("Debes iniciar sesión para agregar productos al carrito y poder realizar tu compra.");
  }
}, [location]);


  const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  setErrorMessage(""); // limpia errores anteriores

  try {
    const response = await fetch(`${API_URL}/api/users/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("token", data.token);
      window.location.href = "/";
    } else {
      setErrorMessage(data.error || "Error al iniciar sesión.");
    }
  } catch (error) {
    console.error("Error:", error);
    setErrorMessage("Error de conexión con el servidor.");
  } finally {
    setIsLoading(false);
  }
};


  const handleGoogleLogin = () => {
    //window.location.href = "https://uruenateam.com/api/users/auth/google";
    window.location.href = `${API_URL}/api/users/auth/google`;
  };

  const handleRegisterClick = () => {
    // Navegar a página de registro
    window.location.href = "/Registro"; // o usar tu router
  };

    const handleRecovery = () => {
    // Navegar a página de recuperacion 
    window.location.href = "/Recuperar"; // o usar tu router
  };
  return (
    <div className="login-container">
      {/* Background effect */}
      <div className="login-background-effect"></div>
      
      <div className="login-card">
        {/* Header 
        <div className="login-header">
          <div className="login-logo">
            <span className="login-logo-text">UT</span>
          </div>
          <h1 className="login-title">URUENA TEAM</h1>
          <p className="login-subtitle">TRANSFORMANDO MENTES Y CUERPOS</p>
        </div>*/}
        {redirectMessage && (
          <div className="login-warning">
            {redirectMessage}
          </div>
        )}

{errorMessage && (
  <div className="login-error">
    {errorMessage}
  </div>
)}

        {/* Form */}
        <div className="login-form">
          <div className="login-input-group">
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              required
              disabled={isLoading}
            />
          </div>

          <div className="login-input-group">
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            onClick={handleSubmit}
            className="login-primary-button"
            disabled={isLoading || !email || !password}
          >
            {isLoading ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </div>



        {/* Divider */}
        <div className="login-divider">
          <div className="login-divider-line"></div>
          <span className="login-divider-text">o continúa con</span>
          <div className="login-divider-line"></div>
        </div>

        {/* Google Login */}
        <Link
          onClick={handleGoogleLogin}
          className="login-google-button"
          disabled={isLoading}>
           <Googlebtn/> Continuar con Google
        </Link>

        {/* Footer */}
        <div className="login-footer">
          <span className="login-footer-text">¿olvidaste tu contraseña? </span>
          <button 
            onClick={handleRecovery}
            className="login-link-button"
            disabled={isLoading}
          >
            Recuperar
          </button>
          <br />
          <span className="login-footer-text">¿No tienes cuenta? </span>
          <button 
            onClick={handleRegisterClick}
            className="login-link-button"
            disabled={isLoading}
          >
            Regístrate aquí
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
