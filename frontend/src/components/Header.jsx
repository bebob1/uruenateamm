import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search, ShoppingCart, User, ChevronDown } from './Icons';

const Header = ({ isMenuOpen, setIsMenuOpen, searchTerm, setSearchTerm, cartItems, isLoggedIn, onLogout, userRole }) => {
  const location = useLocation();
  const pages = ['inicio', 'productos', 'Ordenes']; 
  if (userRole === 'admin') {
    pages.push('Gestion');
  } 
  
  const getPath = (page) => (page === 'inicio' ? '/' : `/${page}`);
  
  // Estado y ref para el dropdown
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Estado para el modal de confirmación
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
    setIsDropdownOpen(false);
  };

  const confirmLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };
//  console.log("Header rendered with userRole:", userRole);

  return (
    <>
      <header className="header">
        <div className="main-header">
          <div className="container">
            <div className="header-content">
              <div className="logo-section">
                <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <div className="logo">
                  <div className="logo-icon">
                    <img src="/images/logo-1_192.png" alt="UT" width="50" />
                  </div>
                  <div className="logo-text">
                    <h1>URUENA TEAM</h1>
                  </div>
                </div>
              </div>

              <nav className="main-nav">
                {pages.map((page) => (
                  <Link
                    key={page}
                    to={getPath(page)}
                    className={`nav-link ${location.pathname === getPath(page) ? 'active' : ''}`}
                  >
                    {page.charAt(0).toUpperCase() + page.slice(1)}
                  </Link>
                ))}
              </nav>
              
              <div className="header-actions">
                {isLoggedIn ? (
                  <div className="profile-dropdown" ref={dropdownRef}>
                    <button
                      className="profile-btn"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                      <User size={20} />
                      <ChevronDown size={16} className={`chevron ${isDropdownOpen ? 'rotate' : ''}`} />
                    </button>
                    
                    {isDropdownOpen && (
                      <div className="dropdown-menu">
                        <Link
                          to="/Perfil"
                          className="dropdown-item"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          <User size={16} />
                          <span>Mi Perfil</span>
                        </Link>
                        <button
                          className="dropdown-item logout-btn"
                          onClick={handleLogoutClick}
                        >
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="login-status"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#e5e7eb',
                      fontWeight: 'bold',
                      textDecoration: 'none',
                    }}
                  >
                    <span>Iniciar sesión</span>
                  </Link>
                )}

                <Link to="/cart" className="cart-btn">
                  <ShoppingCart size={20} />
                  {cartItems.length > 0 && (
                    <span className="cart-badge">
                      {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {isMenuOpen && (
          <div className="mobile-menu">
            <nav className="mobile-nav">
              {pages.map((page) => (
                <Link
                  key={page}
                  to={getPath(page)}
                  className="mobile-nav-link"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {page.charAt(0).toUpperCase() + page.slice(1)}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Modal de confirmación de logout */}
      {showLogoutModal && (
        <div className="modal-overlay">
          <div className="modal-sesion">
            <div className="modal-header">
              <h3>Confirmar cierre de sesión</h3>
            </div>
            <div className="modal-body">
              <p>¿Estás seguro de que deseas cerrar sesión?</p>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-cancel" 
                onClick={cancelLogout}
              >
                Cancelar
              </button>
              <button 
                className="btn-confirm" 
                onClick={confirmLogout}
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;