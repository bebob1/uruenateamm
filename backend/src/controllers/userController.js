const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const UserModel = require('../models/userModel');
const generateToken = require('../utils/generateToken');
const { BASE_URL } = require('../config/config');
const { exec } = require('child_process');
const generateTokenPass= require('../utils/tokenPass')

// ✅ Funciones auxiliares declaradas primero
const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Validaciones básicas
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'Todos los campos son requeridos.' });
    }

    const existingUser = await UserModel.getByEmail(email);
    if (existingUser) {
      return res.status(409).json({ email: 'Este email ya está registrado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    //registro sin bycript
    //const hashedPassword = password;
    

    const fullName = `${firstName} ${lastName}`;
    const newUser = {
      Name: fullName,
      Email: email,
      Password: hashedPassword,
      Tipe: 'client',
      login: 'Registro'
    };

    const created = await UserModel.create(newUser);
    res.status(201).json({ message: 'Usuario creado con éxito', data: created });

  } catch (error) {
    console.error('Error en registerUser:', error);
    res.status(500).json({ message: 'Error al registrar el usuario' });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await UserModel.getByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    if (user.login === 'GOOGLE') {
      return res.status(403).json({
        error: 'Este correo está vinculado a Google. Inicia sesión con Google.',
      });
    }

    // login sin bycript
    //const isPasswordValid = password === user.Password; 
    const isPasswordValid = await bcrypt.compare(password, user.Password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    const token = generateToken(user);
    return res.json({ token });

  } catch (err) {
    console.error('Error en loginUser:', err);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

const googleCallback = async (req, res) => {
  const user = req.user;

  if (!user) {
    return res.redirect(`${BASE_URL}/login?error=not_logged_in`);
  }

  // Asegúrate de que los nombres coincidan con generateToken
  const formattedUser = {
    Id: user.id || user.Id, // por si viene como id minúscula
    Name: user.name || user.Name,
    Email: user.email || user.Email,
    login: 'GOOGLE'
  };

  const token = generateToken(formattedUser);
  res.redirect(`${BASE_URL}?token=${token}`);
};


// ✅ Objeto UserController exportado con todas las funciones
const UserController = {
  getAllUsers: async (req, res) => {
    try {
      const users = await UserModel.getAll();
      res.json({ success: true, data: users });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getUserById: async (req, res) => {
    try {
      const { id } = req.params;
      const user = await UserModel.getById(id);

      if (!user) {
        return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
      }

      res.json({ success: true, data: user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getUserByEmail: async (req, res) => {
    try {
      const { email } = req.body;  // Acceder al correo desde el cuerpo de la solicitud
      if (!email) {
        return res.status(400).json({ success: false, message: 'El correo es requerido' });
      }

      const user = await UserModel.getByEmail(email);
      if (!user) {
        return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
      }

      res.json({ success: true, data: user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createUser: async (req, res) => {
    try {
      const { Name, Email, Phone, Address, Password, Tipe } = req.body;

      if (!Name || !Email || !Password) {
        return res.status(400).json({
          success: false,
          message: 'Nombre, email y contraseña son requeridos'
        });
      }

      const newUser = await UserModel.create({ Name, Email, Phone, Address, Password, Tipe });

      res.status(201).json({
        success: true,
        message: 'Usuario creado exitosamente',
        data: newUser
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const { Name, Email, Phone, Address, Password, Tipe } = req.body;

      const updated = await UserModel.update(id, {
        Name, Email, Phone, Address, Password, Tipe
      });

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Usuario actualizado exitosamente'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await UserModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getLoggedUser: async (req, res) => {
  try {
    const userId = req.userId; // Este ID lo puso el middleware en el request
    const user = await UserModel.getById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
},

updateLoggedUser: async (req, res) => {
  try {
    const userId = req.userId;
    const { Name, Phone, Address } = req.body;

    const updated = await UserModel.update(userId, {
      Name: Name,
      Phone: Phone,
      Address: Address
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, message: 'Perfil actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
},

  verifyToken: async (req, res) => {
    const { token } = req.params; // Capturamos el token de la URL
    
    try {
      // Verificamos si el token existe y si está asociado a un email
      const email = await UserModel.verifyToken(token);  // Verifica el token y obtiene el email

      // Si el token no es válido o no existe en la base de datos
      if (!email) {
        return res.status(400).json({ success: false, message: 'Token inválido o expirado' });
      }

      // Si el token es válido, retornamos el email y permitimos al usuario continuar con el restablecimiento de contraseña
      res.json({
        success: true,
        message: 'Token válido. Puedes restablecer tu contraseña.',
        email,  // Pasamos el email a la respuesta si lo necesitas
      });

    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  
// Función para enviar el correo utilizando el comando `echo | mail`
  sendResetPasswordEmail: async (email, token) => {
    const resetLink = `https://uruenateam.com/ResetPassword`;
    // Contenido del correo
    const emailContent = `
      Recupera tu contraseña

      Haz clic en el siguiente enlace para restablecer tu contraseña en uruenateam.com ${resetLink}.
      
      deberás ingresar el siguiente código: ${token}.

      Este enlace expirará en 1 hora.
      `;

    // Comando para enviar el correo
    const command = `echo "${emailContent}" | /usr/bin/mail -s "Recuperación de Contraseña" ${email}`;

    // Ejecutamos el comando
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error al enviar el correo: ${error.message}`);
        return;
      }

      if (stderr) {
        console.error(`stderr: ${stderr}`);
        return;
      }

      console.log(`Correo enviado exitosamente: ${stdout}`);
    });
  },
  
generatePasswordResetToken: async (req, res) => {
  try {
    const { email } = req.body;

    // Verificar si el usuario existe
    const user = await UserModel.getByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    let token;
    let isTokenUnique = false;

    // Bucle para asegurarse de que el token no esté asignado a otro usuario
    while (!isTokenUnique) {
      token = generateTokenPass.generateResetPasswordCode();

      const existingEmail = await UserModel.verifyToken(token);
      if (!existingEmail) {
        isTokenUnique = true;
      } else {
        console.log(`Token duplicado detectado (${token}), generando uno nuevo...`);
      }
    }

    // Setear el token en la base de datos
    const setToken = await UserModel.setTokenPss(email, token);
    if (!setToken) {
      console.error("No se pudo setear el token.");
      return res.status(500).json({ success: false, message: 'Error al guardar el token en la base de datos' });
    }

    console.log("Token único generado y seteado correctamente");

    // Enviar el correo de recuperación de contraseña
    await UserController.sendResetPasswordEmail(email, token);

    res.json({
      success: true,
      message: 'Token generado y correo enviado con éxito',
      token,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
},

  updatePassword: async (req, res) => {
    const { email, newPassword } = req.body; 

    if (!newPassword) {
      return res.status(400).json({ success: false, message: 'La nueva contraseña es obligatoria' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    try {
      // Llamamos al método updatePass del modelo para actualizar la contraseña
      const success = await UserModel.updatePass(email, hashedPassword);

      if (success) {
        return res.status(200).json({ success: true, message: 'Contraseña actualizada con éxito' });
      } else {
        return res.status(400).json({ success: false, message: 'No se pudo actualizar la contraseña' });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: 'Error al actualizar la contraseña' });
    }
  },

  getPhone: async (req, res) => {
    const { id } = req.params;  // Extraemos el 'id' de los parámetros de la URL
    
    if (!id || isNaN(id)) {
      // Si el id no es válido, respondemos con un error 400 (Bad Request)
      return res.status(400).json({ message: 'ID no válido.' });
    }

    try {
      // Llamamos al modelo para obtener el teléfono
      const phone = await UserModel.getPhone(Number(id));

      if (phone) {
        // Si se encuentra el teléfono, lo devolvemos con un código 200 (OK)
        return res.status(200).json({ phone });
      } else {
        // Si no se encuentra el teléfono o el usuario, respondemos con 404 (Not Found)
        return res.status(404).json({ message: 'Usuario no encontrado o no tiene teléfono registrado.' });
      }
    } catch (error) {
      // Si ocurre un error en la consulta, respondemos con 500 (Internal Server Error)
      console.error(error);  // Es recomendable loguear el error para depuración
      return res.status(500).json({ message: 'Hubo un error al obtener el teléfono. Intenta más tarde.' });
    }
  },

// Función para actualizar el teléfono de un usuario
updatePhone : async (req, res) => {
  const { id, phone } = req.body;  // Suponiendo que el ID y el teléfono vienen en el cuerpo de la petición

  if (!id || !phone) {
    return res.status(400).json({ message: 'ID y teléfono son requeridos.' });
  }

  try {
    const updatedPhone = await UserModel.setPhone(id, phone);

    if (updatedPhone) {
      return res.status(200).json({
        message: 'Teléfono actualizado correctamente.',
        phone: updatedPhone
      });
    } else {
      return res.status(404).json({ message: 'Usuario no encontrado o teléfono ya actualizado.' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: `Error: ${error.message}` });
  }
},

  loginUser,
  registerUser,
  googleCallback
};

module.exports = UserController;