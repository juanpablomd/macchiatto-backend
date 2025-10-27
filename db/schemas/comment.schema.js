import mongoose from "mongoose";

const {Schema,models,model, ObjectId} = mongoose;

const commentSchema = new Schema ({
    comment:{type: String, required:true},
    date:{type:String, required:true},
    userId: {type: mongoose.Schema.Types.ObjectId, ref:"user", required: true},
})

const Comment = models.comment || model('comment', commentSchema)

export default Comment