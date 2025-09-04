import React, { useEffect, useState } from "react"; // Removed useLayoutEffect
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../config/config";
import { useAuth } from '../context/AuthContext';

const Checkout = ({ cartItems }) => {
const [userData, setUserData] = useState(null);
const [documentType, setDocumentType] = useState("CC");
const [documentNumber, setDocumentNumber] = useState("");
const [phone, setPhone] = useState("");
const [errors, setErrors] = useState({});
const [isLoading, setIsLoading] = useState(true);
const [editingAddress, setEditingAddress] = useState(false);

  // Dirección separada
const [country, setCountry] = useState("");
const [city, setCity] = useState("");
const [neighborhood, setNeighborhood] = useState("");
const [mainAddress, setMainAddress] = useState("");
const [extraDirections, setExtraDirections] = useState("");
const [fullAddress, setFullAddress] = useState(""); // Texto concatenado
const [apiKey, setApiKey] = useState(null); // 🔑 API key de Bold
const [isFormValid, setIsFormValid] = useState(false);
const [isConfirmed, setIsConfirmed] = useState(false);
const [isButtonDisabled, setIsButtonDisabled] = useState(false);
const [timeLeft, setTimeLeft] = useState(180); // tiempo en segundos (3 minutos)
const [timeLeftp, setTimeLeftp] = useState(600);
const [showNoStockModal, setShowNoStockModal] = useState(false);
const [sendfree, setSendFree] = useState(null);
const [send, setSend] = useState(null);
const navigate = useNavigate();
const { userId } = useAuth();
const [username, setUsername] = useState("");

  // Helper para formatear precios
const formatPrice = (price) => `$${price.toLocaleString("es-CO")}`;

    useEffect(() => {
        // Simulación de llamada API para obtener valores
        async function fetchConfig() {
        try {
            const response = await fetch('/api/site-config'); // tu endpoint real
            const data = await response.json();
            setSendFree(data.Send_free);
            setSend(data.Send);
        } catch (error) {
            console.error('Error al cargar configuración:', error);
        }
        }

        fetchConfig();
    }, []);

  // Cálculos de subtotal, envío y total
const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
);
const shipping = subtotal > sendfree ? 0 : send;
const total = subtotal + shipping;

    useEffect(() => {
        const timer1 = setInterval(() => {
        setTimeLeftp(prev => {
            if (prev <= 1) {
            clearInterval(timer1);
            window.location.href = "/Ordenes";
            return 0;
            }
            return prev - 1;
        });
        }, 1000);

        // Limpiar el intervalo al desmontar el componente
        return () => clearInterval(timer1);
    }, []);

    useEffect(() => {
        let timer;
        if (isFormValid) {
        timer = setInterval(() => {
            setTimeLeft((prev) => {
            if (prev <= 1) {
                clearInterval(timer);
                window.location.href = "/Ordenes";
                return 0;
            }
            return prev - 1;
            });
        }, 1000);
        } else {
        setTimeLeft(180); // resetear si no está confirmado
        }

        return () => clearInterval(timer);
    }, [isFormValid]);

      // Función para mostrar tiempo en formato MM:SS
    const formatTime = (seconds) => {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    };

  // Carga de datos del usuario y API Key al montar el componente
    useEffect(() => {
        const fetchUserData = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_URL}/api/users/profile`, {
            headers: { Authorization: `Bearer ${token}` },
            });

            const data = await response.json();
            if (response.ok) {
            setUserData(data.data);
            setPhone(data.data?.Phone || "");
            if (data.data?.Address) {
                setFullAddress(data.data.Address);
            }
            }
        } catch (err) {
            console.error("Error al obtener datos del usuario", err);
        } finally {
            setIsLoading(false);
        }
        };

        fetchUserData();
    }, []); // Se ejecuta una sola vez al montar el componente

     // Efecto para solicitar la configuración de Bold y cargar el script
    useEffect(() => {
        if (!isFormValid) {
            setIsConfirmed(false);
            setIsButtonDisabled(false);
        }
        const valid = validate();
        setIsFormValid(valid);
    }, [documentNumber, phone, country, city, neighborhood, mainAddress, fullAddress, editingAddress, isFormValid]);

    const removeBoldScript = () => {
        const existingScript = document.getElementById("bold-script");
        if (existingScript) {
            existingScript.remove();
        }
        const boldContainer = document.getElementById("bold-container");
        if (boldContainer) {
            boldContainer.innerHTML = ""; // Limpia contenido previo (por seguridad)
        }
    };

    const loadBoldScriptWithAttributes = async () => {
    try {
        if (document.getElementById("bold-script")) {
       //     console.log("El script de Bold ya está cargado.");
            return; // Si el script ya está presente, no hacer nada
        }

        const token = localStorage.getItem("token");
        const response = await fetch(`${API_URL}/api/bold/config`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                amount: total,
                currency: "COP",
            }),
        });

        const result = await response.json();
        if (!result.success) {
            throw new Error("No se pudo obtener configuración Bold");
        }

        const { orderId, hash, apiKey } = result.data;
      //  console.log("orderid:", orderId, "apikey:", apiKey, "hash:", hash);

        const address = editingAddress
            ? `${country}, ${city}, ${neighborhood ? neighborhood + ", " : ""}${mainAddress}${extraDirections ? " (" + extraDirections + ")" : ""}`
            : fullAddress;

        // Verifica si la dirección no está vacía
        if (!address || address.trim() === "") {
            alert("❌ La dirección no es válida.");
            return;  // Detiene la ejecución si la dirección no es válida
        }

        const cartResponse = await fetch(`${API_URL}/api/cart/id/${userId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        if (!cartResponse.ok) {
            // Maneja error si la respuesta no es exitosa
            throw new Error(`Error en la petición: ${cartResponse.status}`);
        }

        const dataCartResponse = await cartResponse.json(); // extraemos el JSON
        //console.log(dataCartResponse); // Aquí verás { success: true, cartId: ... } o lo que devuelva tu API

        // Ahora puedes acceder al cartId:
        const cartId = dataCartResponse.cartId;
        //console.log("Datos:", orderId, userId, address, total, cartId);

        const cartValidationItems = await fetch(`${API_URL}/api/cart/items/${cartId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        if (!cartValidationItems.ok) {
            throw new Error(`Error en la petición: ${cartValidationItems.status}`);
        }

        const dataCartValidationItems = await cartValidationItems.json();

        // Función para validar el stock
        const validateStock = async () => {
            try {
                const stockValidationPromises = dataCartValidationItems.map(async (item) => {
                    const response = await fetch(`${API_URL}/api/orders/lessStockDetail`, {
                        method: "POST", // Cambié GET por POST, porque estás enviando un body
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            Product_Detail_id: item.Product_Detail_id,
                            Quantity: item.Quantity,
                        }),
                    });

                    if (!response.ok) {
                        throw new Error(`Error en la validación de stock para el producto ${item.Product_Detail_id}`);
                    }

                    const result = await response.json();
                    return result; // Devolvemos el resultado
                });

                // Esperar que todas las promesas se resuelvan
                const results = await Promise.all(stockValidationPromises);

                // Verificamos si todos los resultados son exitosos
                const isStockValid = results.every(result => result.success);

                return isStockValid; // Devuelve true si todo es válido, de lo contrario false
            } catch (error) {
                console.error("Error al validar el stock:", error);
                return false; // En caso de error, consideramos que no hay stock válido
            }
        }

        // Validamos el stock antes de continuar
        const isStockValid = await validateStock();

        if (isStockValid) {
            // Si el stock es válido, creamos la orden
            const createOrder = await fetch(`${API_URL}/api/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    orderId: orderId,
                    userId: userId,
                    address: address,
                    amount: total,
                    cartId: cartId
                })
            });

            const createOrderResult = await createOrder.json();
            if (!createOrderResult.success) {
                throw new Error("No se pudo crear la orden");
            } else {
               // console.log("Orden creada correctamente");
            }

            const createOrderDetail = await fetch(`${API_URL}/api/orders/detail`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    orderId: orderId,
                    cartId: cartId
                })
            });

            if (!createOrderDetail.ok) {
                throw new Error(`Error en la petición: ${createOrderDetail.status}`);
            } else {
                const cartState = await fetch(`${API_URL}/api/cart/updateState`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        Id: cartId,
                        state: "No visible"
                    })
                });

                if (!cartState.ok) {
                    throw new Error(`Error en la petición: ${cartState.status}`);
                }
            }

            // Agregar el script de pago de Bold
            const script = document.createElement("script");
            script.id = "bold-script";
            script.src = "https://checkout.bold.co/library/boldPaymentButton.js";
            script.async = true;
            script.setAttribute("data-bold-button", "");
            script.setAttribute("data-order-id", orderId);
            script.setAttribute("data-currency", "COP");
            script.setAttribute("data-amount", total);
            script.setAttribute("data-api-key", apiKey);
            script.setAttribute("data-integrity-signature", hash);
            script.setAttribute("data-redirection-url", `https://uruenateam.com/Orders`);
            script.setAttribute("data-description", "Compra en ecommerce uruenateam");

            const boldContainer = document.getElementById("bold-container");
            if (boldContainer) {
                boldContainer.appendChild(script);
            }
        } else {
          //  console.log("❌ El stock no es válido, no se puede crear la orden.");
            const cartState = await fetch(`${API_URL}/api/cart/updateState`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        Id: cartId,
                        state: "No visible"
                    })
                });
            setShowNoStockModal(true);
            setTimeout(() => {
                window.location.href = "/Ordenes";
            }, 6000); // espera 6 segundos antes de redirigir
        }

    } catch (error) {
        console.error("❌ Error cargando script de Bold:", error);
    }
};

const updatePhone = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    console.error("No hay token en localStorage");
    return false;
  }

  // Normalizar el número (quitar espacios, +57, guiones, etc.)
  const phoneNormalized = (phone || "").replace(/\D/g, "");

  if (!phoneNormalized) {
    console.error("Phone vacío después de normalizar");
    return false;
  }

  try {
    const response = await fetch(`${API_URL}/api/users/phone`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`, // <-- importante
      },
      body: JSON.stringify({
        id: userId,
        phone: phoneNormalized, // o 'Phone': phoneNormalized si tu API lo requiere
      }),
    });

    const data = await response.json();
    if (response.ok) {
    //  console.log("Teléfono actualizado correctamente:", data);
      // guardar número normalizado en el state por consistencia
      setPhone(phoneNormalized);
      return true;
    } else {
      console.error("Error al actualizar teléfono:", data);
      return false;
    }
  } catch (error) {
    console.error("Error en updatePhone:", error);
    return false;
  }
};
        const validate = () => {
            const newErrors = {};

            if (!documentNumber) {
                newErrors.documentNumber = "El número de documento es obligatorio.";
            } else if (!/^\d+$/.test(documentNumber.trim())) {
                newErrors.documentNumber = "Solo se permiten números (0-9).";
            }

            if (!phone || !/^\d{10}$/.test(phone)) {
                newErrors.phone = "Ingresa un número de teléfono válido.";
            }

            if (editingAddress) {
                if (!country.trim()) newErrors.country = "El país es obligatorio.";
                if (!city.trim()) newErrors.city = "La ciudad es obligatoria.";
                if (!mainAddress.trim())
                    newErrors.mainAddress = "La dirección principal es obligatoria.";
            } else if (!fullAddress.trim()) {
                newErrors.fullAddress = "La dirección es obligatoria.";
            }

            setErrors(newErrors);
            return Object.keys(newErrors).length === 0;
        };

    if (isLoading) {
        return (
        <div className="checkout-loading">
            <div className="loading-spinner"></div>
            <p>Cargando información...</p>
        </div>
        );
    }

    return (
        <div className="checkout-container">
            {showNoStockModal && (
                <>
                    <div className="modal-overlay" />
                    <div className="modal-content">
                    <strong>❌ Lo sentimos</strong>
                    <p>No tenemos stock de ese producto.</p>
                    <p>Serás redirigido en unos segundos...</p>
                    </div>
                </>
                )}
        <div className="checkout-header">
            <h1 className="checkout-title">Finalizar Pedido</h1>
            <p className="checkout-subtitle">Tiempo restante: {formatTime(timeLeftp)}</p>
        </div>

        <div className="checkout-content">
            {/* Columna izquierda - Datos y productos */}
            <div className="checkout-main">
            {/* Información del usuario */}
            <div className="checkout-section">
                <div className="section-header">
                <h2 className="subti">Datos del comprador</h2>
                </div>
                <div className="user-info-grid">
                <div className="user-info-item">
                    <strong>Nombre:</strong> {userData?.Name}
                </div>
                <div className="user-info-item">
                    <strong>Correo:</strong> {userData?.Email}
                </div>
                </div>

                {/* Celular */}
                <div className="form-row">
                <div className="form-group">
                    <label htmlFor="phone">Celular *</label>
                    <input
                    id="phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Número de celular"
                    className={errors.phone ? "error" : ""}
                    />
                    {errors.phone && (
                    <span className="error-message">{errors.phone}</span>
                    )}
                </div>
                </div>

                {/* Documento */}
                <div className="form-row">
                <div className="form-group half-width">
                    <label htmlFor="documentType">Tipo de documento *</label>
                    <select
                    id="documentType"
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    >
                    <option value="CC">Cédula de ciudadanía</option>
                    <option value="TI">Tarjeta de identidad</option>
                    <option value="CE">Cédula de extranjería</option>
                    <option value="NIT">NIT</option>
                    </select>
                </div>
                <div className="form-group half-width">
                    <label htmlFor="documentNumber">Número de documento *</label>
                    <input
                    id="documentNumber"
                    type="text"
                    value={documentNumber}
                    onChange={(e) => setDocumentNumber(e.target.value)}
                    placeholder="Ej: 1234567890"
                    className={errors.documentNumber ? "error" : ""}
                    />
                    {errors.documentNumber && (
                    <span className="error-message">{errors.documentNumber}</span>
                    )}
                </div>
                </div>

                {/* Dirección */}
                {!editingAddress ? (
                    <div className="form-row">
                        <div className="form-group">
                            <label>Dirección de envío *</label>
                            <div className="saved-address">
                                {fullAddress ? (
                                    <>
                                        <p>{fullAddress}</p>
                                        <button
                                            type="button"
                                            className="edit-btn"
                                            onClick={() => setEditingAddress(true)} // Editar dirección
                                        >
                                            Editar dirección
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <p className="user-info-item">No hay dirección guardada.</p>
                                        <button
                                            type="button"
                                            className="confirm-btn"
                                            onClick={() => setEditingAddress(true)} // Agregar dirección
                                        >
                                            Agregar dirección
                                        </button>
                                    </>
                                )}
                            </div>
                            {errors.fullAddress && (
                                <span className="error-message">{errors.fullAddress}</span>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Si el usuario está editando la dirección */}
                        <div className="form-row">
                            <div className="form-group">
                                <label>País *</label>
                                <input
                                    type="text"
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    className={errors.country ? "error" : ""}
                                />
                                {errors.country && (
                                    <span className="error-message">{errors.country}</span>
                                )}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Ciudad *</label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className={errors.city ? "error" : ""}
                                />
                                {errors.city && (
                                    <span className="error-message">{errors.city}</span>
                                )}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Barrio (opcional)</label>
                                <input
                                    type="text"
                                    value={neighborhood}
                                    onChange={(e) => setNeighborhood(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Dirección principal *</label>
                                <input
                                    type="text"
                                    value={mainAddress}
                                    onChange={(e) => setMainAddress(e.target.value)}
                                    className={errors.mainAddress ? "error" : ""}
                                />
                                {errors.mainAddress && (
                                    <span className="error-message">{errors.mainAddress}</span>
                                )}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Indicaciones adicionales (opcional)</label>
                                <textarea
                                    value={extraDirections}
                                    onChange={(e) => setExtraDirections(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Botón de "Guardar Dirección" */}
                        <div className="form-row">
                            <div className="form-group">
                                <button
                                    type="button"
                                    className="save-btn" // Estilo del botón
                                    onClick={() => {
                                        const formattedAddress = `${country}, ${city}, ${neighborhood ? neighborhood + ", " : ""}${mainAddress}${extraDirections ? " (" + extraDirections + ")" : ""}`;
                                        if (isFormValid){
                                            setFullAddress(formattedAddress); 
                                            setEditingAddress(false);  
                                        }      
                                    }}
                                >
                                    Guardar Dirección
                                </button>
                            </div>
                        </div>

                        {/* Botón de cancelar si el usuario no quiere guardar */}
                        <div className="form-row">
                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => setEditingAddress(false)} // Cancelar edición
                            >
                                Cancelar
                            </button>
                        </div>
                    </>
                )}

                            {/* Botón de "Confirmar datos" */}
                                <button
                                type="button"
                                className="confirm-btn"
                                onClick={() => {
                                    if (isFormValid) {
                                        setIsConfirmed(true); // Bloqueamos la edición
                                        setIsButtonDisabled(true);
                                    }
                                    loadBoldScriptWithAttributes();
                                    updatePhone();
                    
                                }}
                                disabled={isButtonDisabled || !isFormValid} // Deshabilitar si el formulario no es válido
                            >
                                Confirmar Datos
                            </button>
            </div>

            {/* Productos */}
            <div className="checkout-section">
                <div className="section-header">
                <h2 className="subti">
                    Revisar productos ({cartItems.length} artículos)
                </h2>
                </div>
                <div className="products-list">
                {cartItems.map((item) => (
                    <div key={item.id} className="product-item">
                    <div className="product-image">
                        <img src={item.image} alt={item.name} />
                    </div>
                    <div className="product-details">
                        <h4 className="product-name">{item.name}</h4>
                        <div className="product-specs">
                        <span className="spec">Tamaño: {item.selectedSize}</span>
                        <span className="spec">Sabor: {item.selectedFlavor}</span>
                        </div>
                        <div className="product-quantity">
                        Cantidad: <strong>{item.quantity}</strong>
                        </div>
                    </div>
                    <div className="product-price">
                        <span className="price">
                        {formatPrice(item.price * item.quantity)}
                        </span>
                    </div>
                    </div>
                ))}
                </div>
            </div>
            </div>

            {/* Columna derecha - Resumen del pedido */}
            <div className="checkout-sidebar">
            <div className="order-summary">
                <h3 className="sub-subti">Resumen del pedido</h3>
                <div className="summary-line">
                <span>Subtotal ({cartItems.length} artículos):</span>
                <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="summary-line">
                <span>Envío:</span>
                <span className={shipping === 0 ? "free-shipping" : ""}>
                    {shipping === 0 ? "GRATIS" : formatPrice(shipping)}
                </span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-total">
                <span className="sub-subti">Total a pagar:</span>
                <span className="total-amount">{formatPrice(total)}</span>
                </div>

                 {/* Contador justo arriba del botón de bold */}
                {isConfirmed && (
                    <p className="countdown-message" style={{ marginBottom: "1rem", color: "#dac75cff" }}>
                    Si todo está correcto, presiona el botón de Bold para pagar antes de: <strong>{formatTime(timeLeft)}</strong>
                    </p>
                )}

                {/* ✅ Botón de Bold */}
                    <div className="bold-payment-button-container">
                    <p className="bold-loading-message">
                        {isFormValid && isConfirmed
                        ? "Asegúrate de presionar el botón de pago antes de que el tiempo se acabe."
                        : "Por favor completa todos los campos requeridos y confirma los datos para habilitar el pago."}
                    </p>

                    <div
                        id="bold-container"
                        style={{ display: isFormValid && isConfirmed ? "block" : "none" }}
                    />
                    </div>
                <div className="security-info">
                    <div className="security-icon">🔒</div>
                    <span>Tu información está protegida</span>
                    </div>
                </div>
                <div className="back-to-cart">
                    <Link to="/cart">← Volver al carrito</Link>
                </div>
                </div>
            </div>
            </div>        
        );
    };

    export default Checkout;