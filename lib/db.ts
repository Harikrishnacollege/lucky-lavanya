import mongoose from 'mongoose';
const uri=process.env.MONGODB_URI;
export async function connectDB(){if(!uri)throw new Error('MONGODB_URI is missing');if(mongoose.connection.readyState===1)return mongoose.connection;return mongoose.connect(uri,{bufferCommands:false}).then(m=>m.connection)}
