import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const HeroSection = () => {
  // Array de imágenes para el carrusel
  const images = [
    {
      src: "images/info/info1.jpg",
      alt: "informacion 1"
    },
    {
      src: "images/info/info2.jpg",
      alt: "informacion 2"
    },
    {
      src: "images/info/info3.jpg",
      alt: "informacion 3"
    },
    {
      src: "images/info/info4.jpg",
      alt: "informacion 4"
    },
    {
      src: "images/info/info5.jpg",
      alt: "informacion 5"
    },
    {
      src: "images/info/info6.jpg",
      alt: "informacion 6"
    }
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-play del carrusel
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000); // Cambia cada 4 segundos

    return () => clearInterval(interval);
  }, [isAutoPlaying, images.length]);

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const goToPrevImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  return (
    <section className="hero">
      <div className="container">
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-titles">
              <h1 className="hero-title">
                <span className="title-white">TRANSFORMANDO</span><br />
                <span className="title-gold">MENTES Y CUERPOS</span>
              </h1>
              <p className="hero-description">
                Los mejores suplementos y equipamiento deportivo para alcanzar tus metas de fitness y transformación física.
              </p>
            </div>

            <div className="hero-buttons">
              <a href="/productos" className="btn-primary">
                VER CATÁLOGO
              </a>
              <a href="https://www.instagram.com/uruenateam/" className="btn-secondary">
                CONOCE MÁS
              </a>
            </div>
          </div>

          <div className="hero-image">
            <div 
              className="carousel-container"
              onMouseEnter={() => setIsAutoPlaying(false)}
              onMouseLeave={() => setIsAutoPlaying(true)}
            >
              {/* Imagen principal */}
              <div className="carousel-image-container">
                <img
                  src={images[currentImageIndex].src}
                  alt={images[currentImageIndex].alt}
                  className="carousel-image"
                />
                
                {/* Overlay con gradiente */}
                <div className="carousel-overlay"></div>
              </div>

              {/* Botones de navegación */}
              <button 
                onClick={goToPrevImage}
                className="carousel-btn carousel-btn-prev"
                aria-label="Imagen anterior"
              >
                <ChevronLeft size={24} />
              </button>
              
              <button 
                onClick={goToNextImage}
                className="carousel-btn carousel-btn-next"
                aria-label="Siguiente imagen"
              >
                <ChevronRight size={24} />
              </button>

              {/* Indicadores */}
              <div className="carousel-indicators">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToImage(index)}
                    className={`carousel-indicator ${
                      index === currentImageIndex ? 'active' : ''
                    }`}
                    aria-label={`Ir a imagen ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;