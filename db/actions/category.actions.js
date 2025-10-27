import { connectDatabase } from "../connection.db.js"
import Category from "../schemas/category.schema.js"


export const allCategory = async () =>{
    try{
        await connectDatabase()
        const res = await Category.find()
        const categories = JSON.parse(JSON.stringify(res));
        console.log("Categorías encontradas:", categories); // Agrega este log
        return categories;
        //return JSON.parse(JSON.stringify(res))
    }catch(error){
        console.log(error)
    }
}