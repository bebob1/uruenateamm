import React from 'react';
import { Link } from 'react-router-dom';
import { InstagramBtn} from './Icons';

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-content">
        <div className="footer-section">
          <div className="footer-logo">
            <div className="logo-icon">
              <img src="images/logo-1_192.png" alt="UT" width="50" />
            </div>
            <div className="logo-text">
              <h3>URUENA TEAM</h3>
              <p>Transformando mentes y cuerpos</p>
            </div>
          </div>
          <p className="footer-description">
            Tu aliado en la transformación física y mental.
          </p>
        </div>

        <div className="footer-section">
          <h4>Soporte</h4>
          <ul>
            <li><Link to="/Perfil">Tu perfil</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Redes Sociales</h4>
          <ul>
            <li>
              <a href="https://www.instagram.com/uruenateam/">
                <p className="sr-text">
                  <InstagramBtn size={20} /> Instragram
                </p>
              </a>
            </li>
            
          </ul>
        </div>


        <div className="footer-section">
          <h4>Contacto</h4>
          <ul>
            <li>info@uruenateam.com</li>
            <li>+57 300 6751901</li>
            <li>Ibagué, Tolima</li>
          </ul>
          
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2025 Uruena Team. Todos los derechos reservados.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
