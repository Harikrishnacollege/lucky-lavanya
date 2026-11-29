import mongoose,{Schema} from 'mongoose';
const AttemptSchema=new Schema({testId:{type:Schema.Types.ObjectId,ref:'Test'},studentId:{type:Schema.Types.ObjectId,ref:'User'},guestId:String,startedAt:Date,deadline:Date,submittedAt:Date,status:String,answers:Schema.Types.Mixed,totalScore:Number,maxScore:Number,percentage:Number,subjectScores:Schema.Types.Mixed,evaluation:Schema.Types.Mixed},{timestamps:true});
export default mongoose.models.Attempt||mongoose.model('Attempt',AttemptSchema);
