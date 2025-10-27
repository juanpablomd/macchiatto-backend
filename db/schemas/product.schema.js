import mongoose from "mongoose";

const {Schema, models, model} = mongoose

const ProductSchema = new Schema (
    {
    name:{type: String, required: true},
    quantity:{type: Number, required: true},
    category:{type: mongoose.Schema.Types.ObjectId, ref:"category", required: true},
    stock:{type: Number, required: true},
    price:{type: Number, required: true},
    description:{type: String, required:true},
    image:{type:String, required:true},
    points:{type: Number, required:true},
    available:{type:Boolean, required:true}
},
{ collection: "product" } // Especifica el nombre de la colección
);

const Product = models.Product || model('product', ProductSchema)

export default Product;