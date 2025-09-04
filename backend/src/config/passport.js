const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/userModel');
const { BASE_URL } = require('../config/config');

// Configuración de Google OAuth
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    //callbackURL: "https://uruenateam.com/api/users/auth/google/callback"
    callbackURL: `${BASE_URL}/api/users/auth/google/callback`
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails[0].value;
        const name = profile.displayName;

        // Buscar usuario por email
        let dbUser = await User.getByEmail(email);

        // Si no existe, crear uno nuevo
        if (!dbUser) {
            dbUser = await User.createGoogleUser({
                name,
                email,
                password: null,
                phone: '',
                address: '',
                login: 'GOOGLE'
            });
        }

        // 🔄 Normalización (funcione siempre, venga de DB o inserción)
        const user = {
            id: dbUser.Id || dbUser.id,
            name: dbUser.Name || dbUser.name || name,
            email: dbUser.Email || dbUser.email || email,
            login: dbUser.login || 'GOOGLE'
        };

        console.log('✅ Usuario final normalizado:', user);
        return done(null, user);
    } catch (err) {
        console.error('❌ Error en GoogleStrategy:', err);
        return done(err, null);
    }
}));

// Serializa el ID en minúscula
passport.serializeUser((user, done) => {
    console.log('Serializando usuario:', user);

    if (!user || !user.id) {
        console.error('❌ Error: user.id es inválido o indefinido');
        return done(new Error('Usuario inválido al serializar'), null);
    }

    done(null, user.id);
});

// Recupera el usuario desde la base de datos
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.getById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

module.exports = passport;
