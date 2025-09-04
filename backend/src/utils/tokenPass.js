const generateResetPasswordCode = () => {
    const randomCode = Math.floor(100000 + Math.random() * 900000); // Genera un número aleatorio de 6 dígitos
    return randomCode.toString(); // Lo devolvemos como string
};

module.exports = {
    generateResetPasswordCode,
};
