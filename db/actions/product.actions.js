import { connectDatabase } from "../connection.db.js";
import Product from "../schemas/product.schema.js";
import Category from "../schemas/category.schema.js"

export const findAll = async () =>{
    try{
        await connectDatabase()
        const res = await Product.find()
        const products = JSON.parse(JSON.stringify(res))
        console.log("Productos encontrados:", products)
        return products
    }catch(error){
        console.log(error)
    }
}
 

export const productByCategory = async (categoryName) =>{
    try{
        await connectDatabase();
        const category = await Category.findOne({ _id : categoryName})

        if(!category){
            throw new Error(`Categoría con nombre ${categoryName} no encontrada`);
        }

        const populateProduct = await Product.find({category: category._id}).populate('category')

        console.log('Productos encontrados:', populateProduct);
        return JSON.parse(JSON.stringify(populateProduct));

    }catch(error){
        console.log(error)
    }
}