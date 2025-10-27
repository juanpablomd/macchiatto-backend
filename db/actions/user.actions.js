import { connectDatabase } from "../connection.db.js";
import User from "../schemas/user.schema.js"

export const createUser = async ({firstName, lastName, email, password, address, phone, points}) =>{
    try{
        await connectDatabase()
        const res = await User.create({firstName, lastName, email, password, address, phone, points})
        return JSON.parse(JSON.stringify(res))
    }
    catch(error){
        console.error(error)
    }
}

export const validateUser = async(email) =>{
    try {
        await connectDatabase()
        const res = await User.findOne({email: email})

        return JSON.parse(JSON.stringify(res))

    } catch (error) {
        console.log(error)
    }
    
    
}

export const updateUser = async (id, updatedFields) => {
    try {
        await connectDatabase();

        // Actualizar el usuario en la base de datos
        const updatedUser = await User.findByIdAndUpdate(id, updatedFields, { new: true });

        // Si no se encuentra el usuario, devolver null
        if (!updatedUser) {
            return null;
        }

        // Devolver el usuario actualizado como un objeto plano
        return JSON.parse(JSON.stringify(updatedUser));
    } catch (error) {
        console.error('Error al actualizar el usuario:', error);
        throw new Error('Error al actualizar el usuario');
    }
};


export const updateUserPoints = async (userId, pointsToAdd) => {
    try {
        await connectDatabase();
        const updatedUser = await User.findOneAndUpdate(
            { _id: userId }, // Busca por el _id del usuario
            { $inc: { points: pointsToAdd } }, // Incrementa el campo 'points'
            { new: true } // Devuelve el documento modificado
        );

        if (!updatedUser) {
            console.log(`Usuario con ID ${userId} no encontrado.`);
            return { success: false, message: `Usuario con ID ${userId} no encontrado.` };
        }

        console.log(`Puntos del usuario ${userId} actualizados. Nuevos puntos: ${updatedUser.points}`);
        return { success: true, user: JSON.parse(JSON.stringify(updatedUser)) };

    } catch (error) {
        console.error("Error al actualizar los puntos del usuario:", error.message);
        return { success: false, message: "Error al actualizar los puntos del usuario.", error: error.message };
    }
};