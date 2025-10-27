import { Router } from "express";
import {readFile, writeFile} from 'fs/promises'
import { findAll } from "../db/actions/product.actions.js";
import { productByCategory } from "../db/actions/product.actions.js";

//const file = await readFile('./data/product.json', 'utf-8')

let productData = [];
try {
  const file = await readFile('./data/product.json', 'utf-8');
  productData = JSON.parse(file);
} catch (error) {
  console.error("Error al leer el archivo JSON:", error);
}

const router = Router() 

router.get('/all', async (req,res) =>{
    try {
        const result = await findAll() 
       if(result)
        {
         res.status(200).json(result)
         console.log(result)
       }
       else{
          res.status(400).json('No hay productos en venta')
       }
    } catch (error) {
       res.status(500).json('Error en el servidor: ' + error.message);
    }
})


// Ruta para obtener un producto por ID
router.get('/products/byId/:id', (req, res) => {
  const id = parseInt(req.params.id); // Convierte el ID a número
  try {
    const result = productData.find(e => e.id === id); // Busca el producto por ID
    if (result) {
      res.status(200).json(result); // Si se encuentra, devuelve el producto
    } else {
      res.status(404).json(`${id} no se encuentra`); // Si no se encuentra, devuelve un error 404
    }
  } catch (error) {
    res.status(500).json("Error al buscar"); // Si hay un error, devuelve un error 500
  }
});


//Producto por categoria
router.post('/productsByCategory', async (req,res) =>{
  try{
    const categoryName = req.body._id
    const result = await productByCategory(categoryName)
    console.log(result)

    if(result){
      res.status(200).json(result);
    }
    else{
      res.status(200).json([]); // Devuelve un arreglo vacío si no hay productos
    }
  }catch(error){
    res.status(500).json("Error al buscar"); // Si hay un error, devuelve un error 500
  }
});


//Nuevo producto

//Eliminar producto

//Actualizar producto

export default router;