const db = require('../config/db');

const UserModel = {
  getAll: async () => {
    try {
      const [result] = await db.query('SELECT * FROM User');
      return result;
    } catch (error) {
      throw new Error(`Error al obtener usuarios: ${error.message}`);
    }
  },

  getById: async (id) => {
    try {
      const [result] = await db.query('SELECT * FROM User WHERE Id = ?', [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener usuario: ${error.message}`);
    }
  },

  getNameById: async(id) => {
    try{
      const [result] = await db.query('SELECT Name FROM User WHERE Id = ?', [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener el nombre del usuario por id: ${error.message}`);
    }
  },

  getByEmail: async (email) => {
    try {
      const [result] = await db.query('SELECT * FROM User WHERE LOWER(Email) = LOWER(?)', [email]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener usuario por email: ${error.message}`);
    }
  },

createGoogleUser: async (data) => {
        const { name, email, password, phone, address,login } = data;
        const [result] = await db.query(
            'INSERT INTO User (Name, Email, Password, Phone, Address, login) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, password, phone, address, login]
        );
        return { id: result.insertId, ...data };
    },

create: async (userData) => {
  const { Name, Email, Phone, Address, Password, Tipe, Login } = userData;
  try {
    const [result] = await db.query(
      'INSERT INTO User (Name, Email, Phone, Address, Password, Tipe, login) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [Name, Email, Phone, Address, Password, Tipe || 'client', Login || 'Registro']
    );
    return { id: result.insertId, Name, Email, Phone, Address, Tipe, Login: Login || 'Registro' };
  } catch (error) {
    throw new Error(`Error al crear usuario: ${error.message}`);
  }
},

update: async (id, userData) => {
  const fields = [];
  const values = [];

  for (const [key, value] of Object.entries(userData)) {
    fields.push(`${key} = ?`);
    values.push(value);
  }

  const query = `UPDATE User SET ${fields.join(', ')} WHERE Id = ?`;
  values.push(id);

  try {
    const [result] = await db.query(query, values);
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Error al actualizar usuario: ${error.message}`);
  }
},

  delete: async (id) => {
    try {
      const [result] = await db.query('DELETE FROM User WHERE Id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar usuario: ${error.message}`);
    }
  },

  updatePass: async (email, newpass) => {
    try{
      const [result] = await db.query('UPDATE User SET Password = ? WHERE Email = ?', [newpass, email]);
      return result.affectedRows > 0;
    }catch(error){
      throw new Error(`Error al actualizar contraseña: ${error.message}`);
    }
  },

  setTokenPss: async (email, TokenPss) => {
    try{
      const [result] = await db.query('UPDATE User SET TokenPss = ? WHERE Email = ?', [TokenPss, email]);
    return result.affectedRows > 0;
    }catch(error){
      throw new Error(`Error al setear el token: ${error.message}`);
    }
  },

    verifyToken: async (TokenPss) => {
    try {
      const [result] = await db.query('SELECT EMAIL FROM User WHERE TokenPss = ?', [TokenPss]);

      if (result.length > 0) {
        // Si el token se encuentra, devolver el email
        return result[0].EMAIL;  // Devuelve el email
      } else {
        // Si no se encuentra el token
        return null;
      }
    } catch (error) {
      throw new Error(`Error al encontrar el token: ${error.message}`);
    }
  },

    getPhone: async (Id) => {
    try {
      const [result] = await db.query('SELECT Phone FROM User WHERE Id = ?', [Id]);

      if (result.length > 0) {
        return result[0].Phone;
      } else {
        // Si no se encuentra el token
        return null;
      }
    } catch (error) {
      throw new Error(`Error al encontrar el phone: ${error.message}`);
    }
  },

  setPhone: async (Id, Phone) => {
  try {
    // Ejecutamos la consulta SQL para actualizar el teléfono
    const [result] = await db.query('UPDATE User SET Phone = ? WHERE Id = ?', [Phone, Id]);

    // Comprobamos cuántas filas fueron afectadas
    if (result.affectedRows > 0) {
      return Phone;  // Devolvemos el nuevo teléfono
    } else {
      // Si no se actualizó ninguna fila
      return null;
    }
  } catch (error) {
    throw new Error(`Error al actualizar el teléfono: ${error.message}`);
  }
}
};

module.exports = UserModel;
