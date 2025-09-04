const jwt = require('jsonwebtoken');

const generateToken = (user) => {
    return jwt.sign({
        id: user.Id,            
        name: user.Name,
        email: user.Email,
        login: user.login,
        tipe: user.Tipe
    }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
};

module.exports = generateToken;
