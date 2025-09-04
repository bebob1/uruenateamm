import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import './Styles/base.css';
import './Styles/components/reseñas.css';
import './Styles/pages/login.css';
import './Styles/pages/register.css';

import './Styles/pages/orderspage.css';
import './Styles/pages/gestion.css';
import './Styles/pages/Resetpass.css';
import './Styles/pages/recuperar.css';
import './Styles/pages/productdetail.css';
import './Styles/App.css';
import './Styles/pages/checkout.css';
import ErrorBoundary from './ErrorBoundary';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import ProductsPage from './pages/ProductsPage';
import OrderProducts from './pages/OrderProducts';
import NotFound from './pages/NotFound';
import GestionAdm from './pages/GestionAdm';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import About from './pages/About';
import LoginPage from "./pages/LoginPage";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Reset from "./pages/ResetPassword";
import Recuperar from "./pages/RecuPass";
import Checkout from "./pages/Checkout";
import axios from "axios"; // si usas axios, o fetch si no
import { ShoppingCart, Star, User } from "./components/Icons";
import { isAuthenticated } from "./utils/auth";
import { API_URL } from "../src/config/config";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "./context/AuthContext";




const App = () => {
  const [cartItems, setCartItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { userId } = useAuth();
  const [userRole, setUserRole] = useState(null);

  //Actualizar el carrito
  const fetchCartFromBackend = async () => {
    const token = localStorage.getItem("token");
    if (!token || !userId) return;

    try {
      const response = await fetch(`${API_URL}/api/cart/user/${userId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
     // console.log("📦 Carrito recargado:", data);

      if (data.success && Array.isArray(data.data)) {
        const items = data.data.map((item) => ({
          id: item.Id,
          name: item.ProductName,
          image: item.Image_url || "/placeholder.jpg",
          price: parseFloat(item.Unite_price || 0),
          quantity: item.Quantity,
          selectedSize: item.SizeName,
          selectedFlavor: item.FlavorName,
        }));
        setCartItems(items);
      }
    } catch (err) {
      console.error("❌ Error al recargar carrito:", err);
    }
  };

  // Fetch de productos desde el backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        //const res = await fetch('https://uruenateam.com/api/products');
        const res = await fetch(`${API_URL}/api/products`);
        const json = await res.json();

        if (json.success && Array.isArray(json.data)) {
          const mappedProducts = json.data.map((product) => ({
            id: product.ProductId,
            name: product.ProductName,
            price: parseFloat(product.Price_discount || product.Price || 0),
            image: product.Image_url || "/placeholder.jpg",
            inStock: product.Stock > 0,
            rating: parseFloat(product.averageRating || 0),
            reviews: product.totalReviews || 0,
            category: product.Category_id || "uncategorized",
            ...product, // conservar datos originales
          }));

          setProducts(mappedProducts);
        } else {
          console.error("Respuesta inválida desde la API de productos", json);
        }
      } catch (err) {
        console.error("Error al obtener productos:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        //const res = await axios.get('https://uruenateam.com/api/categories');
        const res = await axios.get(`${API_URL}/api/categories`);
        if (res.data.success && Array.isArray(res.data.data)) {
          const mappedCategories = res.data.data.map((cat) => ({
            id: cat.Id, // backend usa "Id" con mayúscula
            name: cat.Name, // backend usa "Name"
            slug: cat.Slug, // para usar en URLs si quieres
            description: cat.Description,
          }));
          setCategories(mappedCategories);
        } else {
          console.error("Respuesta inválida de categorías", res.data);
        }
      } catch (err) {
        console.error("Error al obtener categorías:", err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    // Validar si está logueado o no
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);
      window.history.replaceState({}, document.title, "/");
    }

    if (isAuthenticated()) {
     // console.log("✅ Usuario logueado");
      setIsLoggedIn(true);
    } else {
     //console.log("❌ Usuario NO logueado");
      setIsLoggedIn(false);
    }
  }, []);

 useEffect(() => {
  const checkRole = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users/${userId}`);
      const json = await response.json();
     // console.log("Datos del rol:", json.data.Tipe);

      if (json.success && json.data && json.data.Tipe) {
        setUserRole(json.data.Tipe); // 👈 Aquí estás guardando "admin", por ejemplo
      } else {
        console.warn("No se encontró el rol en la respuesta.");
      }
    } catch (e) {
      console.error("Error obteniendo el rol del usuario:", e);
    }
  };

  checkRole();
}, [userId]);

  const addToCart = async (product) => {
    const isLoggedIn = isAuthenticated();

    if (!isLoggedIn) {
      const loginUrl = `/login?redirectReason=carrito`;
      window.location.href = loginUrl;
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const decoded = jwtDecode(token);
      const userId = decoded.id || decoded.userId;

      const response = await fetch(`${API_URL}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          productId: product.id,
          sizeId: product.selectedSize || null,
          flavorId: product.selectedFlavor || null,
          quantity: 1,
          price: product.price,
        }),
      });

      const result = await response.json();
      if (!result.success) {
        console.error("❌ Error al agregar producto:", result.message);
        return;
      }
    } catch (err) {
      console.error("❌ Error al agregar al carrito:", err);
    }

    await fetchCartFromBackend();
  };

  // Actualizar cantidad de un producto
  const updateCartQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );

    // ✅ Llamada al backend para guardar cambio
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API_URL}/api/cart/update/${productId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity: newQuantity }),
    })
      .then((res) => res.json())
      .then(async (data) => {
        if (!data.success) {
          console.error("❌ No se pudo actualizar en backend:", data.message);
        } else {
          // ✅ Refrescar carrito desde backend
          await fetchCartFromBackend();
        }
      })
      .catch((err) => {
        console.error("❌ Error al actualizar en backend:", err);
      });
  };

  // Remover producto del carrito
  const removeFromCart = async (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== productId)
    );

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/cart/delete/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();
      if (!result.success) {
        console.error("❌ Error al eliminar del backend:", result.message);
      } else {
        await fetchCartFromBackend(); // opcional si quieres recargar
      }
    } catch (err) {
      console.error("❌ Error al eliminar producto del backend:", err);
    }
  };

  // Vaciar carrito completo
  const clearCart = () => {
    setCartItems([]);
  };

  // Obtener cantidad total de productos en el carrito
  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  // Obtener total del carrito
  const getCartTotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  useEffect(() => {
    if (!isLoggedIn || !userId) return;

   // console.log("📦 userId listo:", userId);

    fetch(`${API_URL}/api/cart/user/${userId}`, {
      method: "GET", // asegúrate que sea POST porque así está en tu router
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (res) => {
       // console.log("🔁 Status:", res.status);
       // console.log("🧾 Content-Type:", res.headers.get("Content-Type"));
        const text = await res.text();
       // console.log("📄 Respuesta cruda del backend:", text);

        try {
          const data = JSON.parse(text);
        //  console.log("✅ JSON parseado correctamente:", data);

          if (data.success && Array.isArray(data.data)) {
            const items = data.data.map((item) => ({
              id: item.Id,
              name: item.ProductName,
              image: item.Image_url || "/placeholder.jpg",
              price: parseFloat(item.Unite_price || 0),
              quantity: item.Quantity,
              selectedSize: item.SizeName,
              selectedFlavor: item.FlavorName,
            }));

           // console.log("🛒 Carrito cargado:", items);
            setCartItems(items);
          }
        } catch (e) {
          console.error("❌ Error al parsear JSON:", e);
        }
      })
      .catch((err) => {
        console.error("❌ Error general al hacer fetch:", err);
      });
  }, [isLoggedIn, userId]);

  const filteredProducts = products.filter((product) => {
    const matchCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const FeaturedProducts = () => (
    <>
      <HeroSection />
      <div className="featured-products">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title-P">
              PRODUCTOS <span className="title-gold">DESTACADOS</span>
            </h2>
          </div>
          <div className="products-grid">
            {products.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
              />
            ))}
          </div>
          <div className="hero-buttons">
            <Link to="/productos" className="btn-primary">
              VER PRODUCTOS
            </Link>
          </div>
        </div>
      </div>

      <div className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">
                <ShoppingCart size={24} />
              </div>
              <h3>Envío Gratis</h3>
              <p>En compras superiores a $100.000</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <Star size={24} />
              </div>
              <h3>Calidad Premium</h3>
              <p>Productos certificados y garantizados</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <User size={24} />
              </div>
              <h3>Asesoría Experta</h3>
              <p>Soporte personalizado 24/7</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
  const location = useLocation();

  return (
    <div className="app">
      {!["/login", "/Registro","/Recuperar","/ResetPassword"].includes(location.pathname) && (
        <Header
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
          cartItems={cartItems}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          isLoggedIn={isLoggedIn}
          userRole={userRole}
        />
      )}

      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<FeaturedProducts />} />
          <Route
            path="/productos"
            element={
              <ProductsPage
                categories={categories}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                addToCart={addToCart}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <Cart
                cartItems={cartItems}
                updateCartQuantity={updateCartQuantity}
                removeFromCart={removeFromCart}
                clearCart={clearCart}
              />
            }
          />
          <Route
            path="/product/:id"
            element={<ProductDetail addToCart={addToCart} />}
          />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/Perfil" element={<Profile />} />
          <Route path="/Ordenes" element={<OrderProducts />} />
          {/*<Route path="/Quienes somos" element={<About />} />*/}
          <Route path="/Registro" element={<Register />} />
          {userRole === "admin" && (
  <Route path="/Gestion" element={<GestionAdm />} />
)}
          <Route path="/Recuperar" element={<Recuperar />} />
          <Route path="/ResetPassword" element={<Reset />} />
          <Route 
            path="/checkout" 
            element={
              <Checkout 
                cartItems={cartItems} 
              />
            } 
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
      {!["/login", "/Registro","/Recuperar","/ResetPassword"].includes(location.pathname) && <Footer />}
    </div>
  );
};

export default App;
