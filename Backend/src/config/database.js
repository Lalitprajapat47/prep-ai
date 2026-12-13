const mongoose = require('mongoose')

async function connectToDb(){
   try{
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI
    if (!uri) throw new Error('Set MONGODB_URI in Backend/.env')
    await mongoose.connect(uri)
    console.log("connected To DB")
   }catch (err){
    throw err
   } 
}

module.exports = connectToDb
