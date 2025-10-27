import { connectDatabase } from "../db/connection.db.js";
import { Router } from "express";
import {readFile, writeFile} from 'fs/promises'
import bcrypt from 'bcryptjs'
import { createUser, validateUser, updateUser, updateUserPoints } from "../db/actions/user.actions.js";
import User from "../db/schemas/user.schema.js";
import { sign, verify, decode } from "../utils/middleware.js";
import jwt from 'jsonwebtoken'
import upload from "../middlewares/multer.js";
import Sale from "../db/schemas/sale.schema.js";
import mongoose from "mongoose"; // 🔹 IMPORT NECESARIO
import 'dotenv/config' // 🚨 IMPORTA dotenv si quieres usar process.env aquí
// Añade esta importación si no la tienes
import { OAuth2Client } from 'google-auth-library';
// Tu ID de cliente de Google
const CLIENT_ID = '523598240139-c1q8eond8fgfavv75d2vvmhj764dl16h.apps.googleusercontent.com';
const client = new OAuth2Client(CLIENT_ID);


const router = Router()



router.post('/newUser', async (req,res) =>{
    try{
        await connectDatabase()
        const { firstName, lastName, email, password, address, phone } = req.body

        const hashedPass = bcrypt.hashSync(password, 8)
        const points = 0;
        // Verificar si el correo ya está registrado
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        const newUser = {
            "firstName": firstName,
            "lastName": lastName,
            "email": email,
            "password": hashedPass,
            "address": address,
            "phone": phone,
            "points": points
      
        }
        const result = await createUser({firstName, lastName, email, password: hashedPass, address, phone, points: points})

        res.status(201).json({
            message: 'Usuario creado exitosamente',
            user: {
                id: newUser._id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email,
                addres: newUser.address,
                phone: newUser.phone,
                points: newUser.points
            },
        });
    }catch(error){
        res.status(500).json({ error: 'Error en el servidor: ' + error.message });
    }
})

//CARGAR UNA NUEVA VENTA EN VENTAS.JSON
router.post('/newSale', async (req, res) => {
    try {
        const userId = req.body.userId;
        const date = req.body.date;
        const total = req.body.total;
        const email = req.body.email;
        const products = req.body.products;
        const totalPoints = req.body.totalPoints;
        const token = req.body.token;
        const verificado = await verify(token);

        if (verificado) {
            const newSale = await createSale({ userId, date, total, email, products, totalPoints });

            if (newSale && newSale._id) {
                // Actualizar los puntos del usuario después de crear la venta
                const updateResult = await updateUserPoints(userId, totalPoints);

                if (updateResult.success) {
                    res.status(200).json({ success: true, sale: newSale, pointsUpdated: true });
                } else {
                    // Considera si quieres revertir la venta en caso de fallo al actualizar puntos
                    res.status(200).json({ success: true, sale: newSale, pointsUpdated: false, message: updateResult.message });
                }
            } else {
                res.status(500).json({ success: false, message: "Error al registrar la venta." });
            }
        } else {
            res.status(401).json({ success: false, message: "Token inválido." });
        }
    } catch (error) {
        console.error("Error en la ruta /newSale:", error.message);
        res.status(400).json({ success: false, message: error.message });
    }
});


//Validación de usuarios
//Validación de usuarios
router.post('/validation', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await validateUser(email)
        if (!result) {
            return res.status(404).send({ status: false, message: 'Usuario no encontrado' });
        }

        const controlPass = bcrypt.compareSync(password, result.password)

        const results = {
            "id": result._id,
            "firstName": result.firstName,
            "lastName": result.lastName,
            "email": result.email,
            "address": result.address,
            "phone": result.phone,
            "points": result.points, // 🚩 Se agregó "points" aquí
            "profileImage": result.profileImage,
            "rol": result.rol,
        }

        if (controlPass) {
            const token = await sign(results)
            const decodificado = await decode(token)
            res.status(200).json({ "decode": decodificado, "token": token });
        } else {
            res.status(401).json({ error: 'Contraseña incorrecta' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error en el servidor: ' + error.message });
    }
})


router.post('/decode', async (req, res) => {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token no proporcionado' });
    }

    try {
      const decoded = await jwt.verify(token, process.env.JWT_SECRET);
      res.json(decoded); // Devuelve los datos decodificados
    } catch (error) {
      console.error(error);
      return res.status(401).json({ error: 'Token inválido' });
    }
  });


//Update de los datos del usuario

router.put('/updateUser/:id', async (req, res) => {
    try {
        await connectDatabase();
        const { id } = req.params;
        const { firstName, lastName, email, password, address, phone } = req.body;
        console.log('ID recibido en el backend:', id); // <--- AGREGAR ESTO

        // Verificar si el usuario existe
        const existingUser = await User.findById(id);
        if (!existingUser) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Crear objeto de actualización
        const updatedUser = {
            firstName: firstName || existingUser.firstName,
            lastName: lastName || existingUser.lastName,
            email: email || existingUser.email,
            address: address || existingUser.address,
            phone: phone || existingUser.phone,
        };

        // Si se proporciona una nueva contraseña, actualizarla
        if (password) {
            updatedUser.password = bcrypt.hashSync(password, 8);
        }

        // Actualizar usuario
        const result = await User.findByIdAndUpdate(id, updatedUser, { new: true });


        // 💡 PASO CLAVE 1: Crear el payload del nuevo token con los datos ACTUALES
        const jwtPayload = {
            id: result._id,
            firstName: result.firstName,
            lastName: result.lastName,
            email: result.email,
            address: result.address,
            phone: result.phone,
            profileImage: result.profileImage,
            points: result.points, // ASEGÚRATE DE INCLUIR LOS PUNTOS
        };


        // 💡 PASO CLAVE 2: Generar el nuevo token y decodificarlo para el frontend
        const newToken = await sign(jwtPayload);
        const decodedUser = await decode(newToken);

        res.status(200).json({
    message: 'Usuario actualizado exitosamente',
    token: newToken, // <--- ¡DEBES DEVOLVER ESTO!
    user: decodedUser, // <--- Esto tiene todos los campos, incluyendo los puntos
        });
    } catch (error) {
        res.status(500).json({ error: 'Error en el servidor: ' + error.message });
    }
});


router.post("/usuarios/:id/foto", upload.single("profileImage"), async (req, res) => {
    try {
        await connectDatabase();
        const { id } = req.params;
        const rutaImagen = req.file ? req.file.path : null;

        if (!rutaImagen) {
            return res.status(400).json({ error: "No se subió ninguna imagen" });
        }

        const usuarioActualizado = await User.findByIdAndUpdate(
            id,
            { profileImage: rutaImagen },
            { new: true }
        ).select('-password'); // Asegúrate de NO devolver la contraseña

        if (!usuarioActualizado) {
            return res.status(404).json({ error: "Usuario no encontrado" });
        }
        
        // 💡 PASO CLAVE: Crear el payload del nuevo token con la imagen actualizada
        const jwtPayload = {
            id: usuarioActualizado._id,
            firstName: usuarioActualizado.firstName,
            lastName: usuarioActualizado.lastName,
            email: usuarioActualizado.email,
            address: usuarioActualizado.address,
            phone: usuarioActualizado.phone,
            profileImage: usuarioActualizado.profileImage, // ¡Ruta de imagen actualizada!
            points: usuarioActualizado.points, 
        };

        // 💡 PASO CLAVE: Generar el nuevo token y decodificarlo para el frontend
        const newToken = await sign(jwtPayload);
        const decodedUser = await decode(newToken);


        res.status(200).json({
            mensaje: "Imagen de perfil actualizada",
            usuario: decodedUser, // Enviamos el usuario decodificado (sin password)
            token: newToken // ¡DEVOLVEMOS EL NUEVO TOKEN!
        });

    } catch (error) {
        console.error("Error al subir la imagen:", error);
        res.status(500).json({ error: "Error al subir la imagen" });
    }
});


router.patch('/update-points', async (req, res) => {
    try {
        const userId = req.body.userId;
        const pointsToAdd = req.body.pointsToAdd;
        const token = req.headers.authorization?.split(' ')[1]; // Obtener el token del header

        if (!token) {
            return res.status(401).json({ success: false, message: 'Token no proporcionado.' });
        }

        const verificado = await verify(token);

        if (verificado) {
            const result = await updateUserPoints(userId, pointsToAdd); 


            // 💡 PASO CLAVE 1: Buscar el usuario CON los puntos ACTUALIZADOS
            const updatedUser = await User.findById(userId).select('-password');

            // Si la búsqueda es exitosa:
            const jwtPayload = {
                id: updatedUser._id,
                firstName: updatedUser.firstName,
                // ... incluir todos los campos necesarios del usuario
                points: updatedUser.points, // El nuevo valor de puntos
            };
            
            // 💡 PASO CLAVE 2: Generar el nuevo token
            const newToken = await sign(jwtPayload);
            const decodedUser = await decode(newToken);


            res.status(200).json({ 
                success: true, 
                message: 'Puntos actualizados.',
                token: newToken, // <-- ¡ENVIAR EL NUEVO TOKEN!
                user: decodedUser,
            });

            
        } else {
            res.status(401).json({ success: false, message: 'Token inválido.' });
        }
    } catch (error) {
        console.error("Error en la ruta /update-points:", error.message);
        res.status(400).json({ success: false, message: error.message });
    }
});



router.get('/purchase-history', async (req, res) => {
    try {
        await connectDatabase();

        // Obtener token del header
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ success: false, message: 'Token no proporcionado.' });

        // Decodificar token para obtener el ID del usuario
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({ success: false, message: 'Token inválido.' });
        }

        const userIdFromToken = decoded.id;
        if (!userIdFromToken) return res.status(400).json({ success: false, message: 'ID de usuario no encontrado en token.' });

        const userObjectId = new mongoose.Types.ObjectId(userIdFromToken);

        // Buscar ventas y popular la info de productos
        const purchases = await Sale.find({ userId: userObjectId })
            .sort({ date: -1 })
            .populate('products.productId', 'name price'); // 🔹 Trae solo name y price del producto

        // Formatear respuesta para frontend
        const formatted = purchases.map(sale => ({
            date: sale.date,
            total: sale.total,
            products: sale.products.map(p => ({
                name: p.productId.name,
                price: p.productId.price,
                quantity: p.quantity
            }))
        }));

        res.status(200).json({
            success: true,
            count: formatted.length,
            purchases: formatted
        });

    } catch (error) {
        console.error("Error en /purchase-history:", error);
        res.status(500).json({ success: false, message: error.message });
    }
});


//Filtrado por fechas

// Filtrado por fechas
router.get('/purchase-filter', async (req, res) => {
    try {
        await connectDatabase();

        // 1. Verificar token
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ success: false, message: 'Token no proporcionado.' });

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({ success: false, message: 'Token inválido.' });
        }

        const userId = decoded.id;
        if (!userId) return res.status(400).json({ success: false, message: 'ID de usuario no encontrado en token.' });

        // 2. Fechas de query (como string)
        const { start, end } = req.query;
        let dateQuery = {};

        if (start) {
            dateQuery.$gte = start; // string mayor o igual
        }

        if (end) {
            dateQuery.$lte = end; // string menor o igual
        }

        // 3. Construir query
        const query = { userId: new mongoose.Types.ObjectId(userId) };
        if (start || end) query.date = dateQuery;

        // 4. Buscar ventas
        const purchases = await Sale.find(query)
            .sort({ date: -1 }) // ordena por string
            .populate('products.productId', 'name price');

        // 5. Formatear respuesta
        const formatted = purchases.map(sale => ({
            date: sale.date,
            total: sale.total,
            products: sale.products.map(p => ({
                name: p.productId?.name,
                price: p.productId?.price,
                quantity: p.quantity
            }))
        }));

        res.status(200).json({
            success: true,
            count: formatted.length,
            purchases: formatted
        });

    } catch (error) {
        console.error("Error en /purchase-filter:", error);
        res.status(500).json({ success: false, message: error.message });
    }
});


// LOGIN GOOGLE
// LOGIN GOOGLE
router.post('/google', async (req, res) => {
    // Se establece el header antes de la lógica de verificación
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    try {
        await connectDatabase();
        const { idToken } = req.body; // Cambiamos de tokenId a idToken para mayor claridad
        if (!idToken) {
            return res.status(400).json({ success: false, message: 'ID Token is missing' });
        }

        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: CLIENT_ID,
        });
        const payload = ticket.getPayload();

        // Obtener datos del payload de Google
        const { email, given_name, family_name, picture } = payload;

        let user = await User.findOne({ email });

        if (!user) {
            // Si el usuario no existe, lo creamos
            user = await User.create({
                firstName: given_name,
                lastName: family_name,
                email: email,
                password: null, 
                google: true, 
                profileImage: picture, 
                points: 0, 
                // ✨ IMPORTANTE: Al crear, address y phone quedan en null/undefined
            });
        }
        
        // El objeto 'user' AHORA contiene los datos de la BD,
        // ¡incluyendo 'address' y 'phone' si fueron actualizados previamente!

        // Generamos nuestro propio JWT con los datos del usuario de nuestra DB
        const jwtPayload = {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            profileImage: user.profileImage,
            points: user.points, 
            // 🚨 ¡AGREGA ESTOS CAMPOS FALTANTES!
            address: user.address, 
            phone: user.phone 
        };

        const token = await sign(jwtPayload);
        const decoded = await decode(token);

        res.status(200).json({
            success: true,
            token: token,
            user: decoded // El usuario decodificado
            
        });

    } catch (error) {
        console.error('Error en /google:', error);
        res.status(400).json({ success: false, message: 'Google login failed', error: error.message });
    }
});







export default router;
