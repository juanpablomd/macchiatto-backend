import mongoose from "mongoose";

const { Schema, models, model } = mongoose;

const UserSchema = new Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {
        type: String,
        // La contraseña es obligatoria solo si el usuario no se registró con Google
        required: function() {
            return !this.google; 
        }
    },
    address: { 
        type: String
        // El campo 'address' ya no es obligatorio
    },
    phone: { 
        type: Number
        // El campo 'phone' ya no es obligatorio
    },
    points: { type: Number, default: 0 },
    profileImage: { type: String, default: '/uploads/newuserph.jpg' },
    rol: { type: String, enum: ['admin', 'cliente'], default: 'cliente' },
    google: { // Nuevo campo para identificar a los usuarios de Google
        type: Boolean,
        default: false
    }
});

const User = models.users || model('user', UserSchema);

export default User;