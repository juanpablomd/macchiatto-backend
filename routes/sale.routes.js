import { Router } from 'express'
import { findAll } from '../db/actions/sale.actions.js';
import { verify } from "../utils/middleware.js";
import { createSale } from '../db/actions/sale.actions.js';


import { updateUserPoints } from '../db/actions/user.actions.js'; // 🔹 Importa la acción de puntos
import { sign, decode } from "../utils/middleware.js"; // 🔹 Importa tus funciones de token
import User from '../db/schemas/user.schema.js'; // 🔹 Importa tu esquema de usuario

const router = Router()

//Obtener todas las ventas
router.get('/all', async (req,res) =>{
    try {
        const result = await findAll() 
       if(result)
        {
         res.status(200).json(result)
         console.log(result)
       }
       else{
          res.status(400).json('No hay ventas disponibles')
       }
    } catch (error) {
       res.status(500).json('Error en el servidor: ' + error.message);
    }
})


//CARGAR UNA NUEVA VENTA EN VENTAS.JSON
/*router.post('/newSale', async (req,res) =>{

   try {
      const userId = req.body.userId
      const date =  req.body.date
      const total = req.body.total
      const email = req.body.email
      const products = req.body.products
      const totalPoints = req.body.totalPoints
      const token = req.body.token
      const verificado = await verify(token)


      if (verificado) {
       const newSale = await createSale({ userId, date, total, email, products, totalPoints });
       res.status(200).json({ success: true, sale: newSale });
      } 
      else {
         res.status(200).json({ success: false, message: "Token inválido" });
      }
   } catch (error) {
      res.status(400).json(error);
   }
})*/

// CARGAR UNA NUEVA VENTA Y ACTUALIZAR PUNTOS
router.post('/newSale', async (req, res) => {
    try {
        const { userId, date, total, email, products, totalPoints, token } = req.body;
        const verificado = await verify(token);

        if (verificado) {
            // 1. Crear la venta
            const newSale = await createSale({ userId, date, total, email, products, totalPoints });
            
            // 2. 🚨 ACTUALIZAR LOS PUNTOS DEL USUARIO
            await updateUserPoints(userId, totalPoints); 

            // 3. 🔑 BUSCAR EL USUARIO CON PUNTOS FRESCOS
            // Usamos .select('-password') para no exponer la contraseña.
            const updatedUser = await User.findById(userId).select('-password'); 

            if (!updatedUser) {
                 return res.status(404).json({ success: false, message: "Usuario no encontrado tras la venta." });
            }

            // 4. 🔑 CREAR EL NUEVO PAYLOAD JWT (Debe ser completo)
            const jwtPayload = {
                id: updatedUser._id,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                email: updatedUser.email,
                address: updatedUser.address, // Asegúrate de incluir todos los campos que guardas en el token
                phone: updatedUser.phone,
                profileImage: updatedUser.profileImage,
                points: updatedUser.points, // ¡El valor actualizado!
            };
            
            // 5. 🔑 GENERAR EL NUEVO TOKEN
            const newToken = await sign(jwtPayload);
            const decodedUser = await decode(newToken); // Opcional, pero útil

            // 6. DEVOLVER LA RESPUESTA CON EL NUEVO TOKEN
            res.status(200).json({ 
                success: true, 
                sale: newSale,
                token: newToken, // 🏆 ESTO ES LO QUE NECESITA TU FRONTEND
                user: decodedUser,
                message: "Venta registrada y puntos actualizados."
            });
        } else {
            res.status(401).json({ success: false, message: "Token inválido." });
        }
    } catch (error) {
        console.error("Error en /newSale:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});








//Eliminar una venta


//Update de una venta


export default router;