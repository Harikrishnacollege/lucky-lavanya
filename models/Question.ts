import mongoose,{Schema} from 'mongoose';
const QuestionSchema=new Schema({subject:String,chapter:String,topic:String,difficulty:String,type:String,statement:String,options:[String],correctAnswer:Schema.Types.Mixed,explanation:String,marks:Number,negative:Number,teacherId:Schema.Types.ObjectId},{timestamps:true});
export default mongoose.models.Question||mongoose.model('Question',QuestionSchema);
