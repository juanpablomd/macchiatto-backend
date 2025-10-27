import mongoose from "mongoose";

const {Schema,models,model, ObjectId} = mongoose;

const rolSchema = new Schema ({
    name:{type:String, required:true}
})
 
const Rol = models.Rol || model('rol', rolSchema)

export default Rol