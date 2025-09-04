const jwt = require("jsonwebtoken");
const CartModel = require('../models/cartModel');
const CartDetailModel = require('../models/cartDetailModel');
const ProductDetailModel = require('../models/productDetailModel');
const { use } = require("react");

const CartController = {
    addToCart: async (req, res) => {
    try {
        console.log("🛒 Solicitud recibida:", req.body);

        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            console.warn("❌ No se recibió token");
            return res.status(401).json({ success: false, message: 'No autorizado (sin token)' });
        }

        const decoded = jwt.decode(token);
        const userId = decoded?.id || decoded?.userId;
        console.log("✅ ID del usuario decodificado:", userId);

        const { productId, sizeId, flavorId, quantity } = req.body;

        // Validamos tamaño y sabor para que no causen error si son null o NaN
        const parsedSizeId = sizeId && !isNaN(parseInt(sizeId, 10)) ? parseInt(sizeId, 10) : null;
        const parsedFlavorId = flavorId && !isNaN(parseInt(flavorId, 10)) ? parseInt(flavorId, 10) : null;

        console.log("🔍 Buscando ProductDetail con:", { productId, parsedSizeId, parsedFlavorId });

        if (!productId || !quantity) {
            console.warn("⚠️ Faltan campos obligatorios");
            return res.status(400).json({ success: false, message: 'Faltan datos' });
        }

        // Modificamos la búsqueda para manejar el caso de null o NaN en el tamaño o sabor
        const detail = await ProductDetailModel.getDetailByComposite(productId, parsedSizeId, parsedFlavorId);
        console.log("📦 Detalle del producto encontrado:", detail);

        if (!detail || !detail.Id) {
            console.warn("❌ Detalle del producto no encontrado");
            return res.status(404).json({ success: false, message: 'Detalle de producto no encontrado' });
        }

        const productDetailId = detail.Id;
        const unitPrice = detail.Price_discount || detail.Price || 0;
        console.log("💰 Precio unitario:", unitPrice);

        let cart = await CartModel.getByUserId(userId);
        console.log("🛒 Carrito encontrado:", cart);

        // Verificamos si el carrito no existe o si su estado es "No visible"
        if (!cart || cart.state === "No visible") {
            console.log("🛠️ Carrito no existe o está marcado como 'No visible', creando nuevo...");
            cart = await CartModel.create({ userId, sessionId: null });
            console.log("✅ Carrito creado:", cart);
        } else {
            console.log("Carrito válido encontrado:", cart);
        }

        const existingItem = await CartDetailModel.getItem(cart.Id, productDetailId);

        if (existingItem) {
            const newQuantity = existingItem.Quantity + quantity;
            console.log(`🔁 Producto ya en carrito. Actualizando cantidad a ${newQuantity}`);
            await CartDetailModel.updateQuantity(existingItem.Id, newQuantity);
        } else {
            console.log("📥 Insertando nuevo producto en Cart_Detail con:", {
                cartId: cart.Id,
                productDetailId,
                quantity,
                unitPrice
            });

            const insertedId = await CartDetailModel.addItem({
                cartId: cart.Id,
                productDetailId,
                quantity,
                unitPrice
            });

            console.log("✅ Producto insertado en cart_detail, ID:", insertedId);
        }

        return res.status(200).json({ success: true, message: 'Producto agregado al carrito' });

    } catch (err) {
        console.error("❌ Error inesperado en addToCart:", err);
        return res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
},

    getCartByUser: async (req, res) => {
        try {
        const userId = req.params.userId;
        console.log("📥 Petición recibida en /api/cart/user/:userId");
        console.log("🧠 userId recibido:", userId);

        if (!userId) {
            console.warn("❌ No se proporcionó userId");
            return res.status(400).json({ success: false, message: 'Falta userId' });
        }

        const cart = await CartModel.getByUserId(userId);
        console.log("🛒 Carrito encontrado:", cart);

        if (!cart || cart.state === "No visible") {
            console.log("🪹 No hay carrito asociado a este usuario o esta marcado como No visible");
            return res.status(200).json({ success: true, data: [] });
        }

        const cartDetails = await CartDetailModel.getByCartId(cart.Id);
        console.log("📦 Detalles del carrito encontrados:", cartDetails);

        return res.status(200).json({
            success: true,
            data: cartDetails
        });
        } catch (error) {
        console.error("❌ Error en getCartByUser:", error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener carrito',
            error: error.message
        });
        }
    },

    updateQuantity: async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (!itemId || !quantity || quantity < 1) {
        return res.status(400).json({ success: false, message: 'Datos inválidos' });
        }

        await CartDetailModel.updateQuantity(itemId, quantity);

        return res.status(200).json({ success: true, message: 'Cantidad actualizada' });
    } catch (err) {
        console.error("❌ Error en updateQuantity:", err);
        return res.status(500).json({ success: false, message: 'Error al actualizar cantidad' });
    }
},

    deleteItem: async (req, res) => {
        try {
            const itemId = req.params.itemId;
            await CartDetailModel.removeItem(itemId);
            res.status(200).json({ success: true, message: 'Producto eliminado del carrito' });
        } catch (err) {
            console.error("❌ Error al eliminar item del carrito:", err);
            res.status(500).json({ success: false, message: 'Error interno al eliminar item' });
        }
    },

    
    getCartIdByUser: async (req, res) => {
        try {
            const userId = req.params.userId;
            if (!userId) {
                console.warn("❌ No se proporcionó userId");
                return res.status(400).json({ success: false, message: 'Falta userId' });
            }
            const cart = await CartModel.getCartIdByUserId(userId);
            if (!cart) {
                console.log("🪹 No hay carrito asociado a este usuario");
                return res.status(200).json({ success: true, data: [] });
            }

            const { Id } = cart;

            return res.status(200).json({
                success: true,
                cartId: Id
            });
        }catch (error) {
        console.error("❌ Error en getCartIdByUser:", error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener el id del carrito',
            error: error.message
        });
        }
    },

    
  // Actualizar estado de orden
    updateState: async (req, res) => {
        try {
        const { Id, state } = req.body;

        const validStates = ['Visible','No visible'];
        if (!validStates.includes(state)) {
            return res.status(400).json({
            success: false,
            message: 'Estado inválido'
            });
        }

        const updated = await CartModel.updateState(Id, state);

        if (!updated) {
            return res.status(404).json({
            success: false,
            message: 'Carrito no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Estado del carrito actualizado exitosamente'
        });
        } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
        }
    },

    getIdProductQuantity: async (req, res) => {
        try {
            const { cartId } = req.body;
            
            // Obtener los detalles del carrito usando el modelo
            const cartDetails = await CartDetailModel.getItemsByCart(cartId);
            console.log("📦 Detalles del carrito encontrados:", cartDetails);

            // Aquí, si quieres solo los Product_Detail_id y Quantity en una lista:
            const productDetails = cartDetails.map(item => ({
                ProductId: item.Product_Detail_id,  // Asegúrate de que el nombre del campo sea correcto
                Quantity: item.Quantity
            }));

            // Responder con el formato adecuado
            return res.status(200).json({
                success: true,
                ProductDetails: productDetails
            });

        } catch (error) {
            console.error("Error al obtener los detalles del carrito:", error);
            return res.status(500).json({
                success: false,
                message: "Error al obtener los detalles del carrito"
            });
        }
    },

    getCartItems: async (req, res) => {
        try {
            const cartId = req.params.cartId;

            if (!cartId) {
            return res.status(400).json({ error: 'Cart ID is required' });
            }

            const items = await CartDetailModel.getItemsByCart(cartId);

            res.status(200).json(items);
        } catch (error) {
            console.error('Error getting cart items:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

};

module.exports = CartController;
