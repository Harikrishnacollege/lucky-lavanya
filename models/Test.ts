import mongoose,{Schema} from 'mongoose';
const TestSchema=new Schema({title:String,description:String,testType:String,difficulty:String,subjects:[String],duration:Number,totalMarks:Number,instructions:String,questionIds:[Schema.Types.ObjectId],publicationStatus:String,scheduledStart:Date,scheduledEnd:Date,allowGuest:Boolean,maxAttempts:Number,allowRetakes:Boolean,shuffleQuestions:Boolean,shuffleOptions:Boolean,showSolutions:Boolean,resultsVisibility:String,teacherId:Schema.Types.ObjectId},{timestamps:true});
export default mongoose.models.Test||mongoose.model('Test',TestSchema);
