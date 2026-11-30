import mongoose,{Schema} from 'mongoose';
const QuestionSchema=new Schema({
  subject:String,
  chapter:String,
  topic:String,
  difficulty:String,
  type:String,
  statement:String,
  statements:Schema.Types.Mixed,
  options:Schema.Types.Mixed,
  correctAnswer:Schema.Types.Mixed,
  correctAnswerText:String,
  explanation:String,
  marks:Schema.Types.Mixed,
  negative:Number,
  answerStatus:String,
  factCheckStatus:String,
  factCheckNote:String,
  source:Schema.Types.Mixed,
  sourceQuestionNumber:Number,
  transcriptionConfidence:String,
  transcriptionNote:String,
  diagramData:Schema.Types.Mixed,
  diagramImageRequired:Boolean,
  images:Schema.Types.Mixed,
  teacherId:Schema.Types.ObjectId
},{timestamps:true});
export default mongoose.models.Question||mongoose.model('Question',QuestionSchema);
