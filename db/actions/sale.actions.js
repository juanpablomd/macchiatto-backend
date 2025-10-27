import { connectDatabase } from "../connection.db.js";
import Sale from "../schemas/sale.schema.js";
import Product from "../schemas/product.schema.js"

//Todas las ventas
export const findAll = async () =>{
    try{
      await connectDatabase()
      const res = await Sale.find()
      const sales =  JSON.parse(JSON.stringify(res))
      console.log("Ventas encontradas:", sales)
      return sales
    }catch(error){
        console.log(error)
    }
}

// Crear una nueva venta
export const createSale = async({userId,date,total,email,products,totalPoints}) =>{
  try {
      await connectDatabase()

      console.log("Datos recibidos para la venta:", { userId, date, total, email, products, totalPoints });

      // Crear el producto con la referencia a la categoría
      const sale = await Sale.create({ userId, date, total, email, products, totalPoints });
      console.log("Venta registrada exitosamente:", sale);
      
      return JSON.parse(JSON.stringify(sale));
  } catch (error) {
      console.error("Error al registrar la venta:", error.message);
  }
  
  }