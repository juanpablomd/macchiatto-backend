import { Router } from "express";
import { allCategory } from "../db/actions/category.actions.js";

const router = Router();

router.get('/all', async (req, res) => {
    try {
        const result = await allCategory(); // Obtiene las categorías desde MongoDB
        res.status(200).json({ status: true, data: result }); // Respuesta exitosa
    } catch (error) {
        console.error("Error en la ruta /category/all:", error);
        res.status(500).json({ status: false, message: "Error al obtener las categorías" }); // Manejo de errores
    }
});


//Agregar categoria

//Eliminar categoria
export default router;