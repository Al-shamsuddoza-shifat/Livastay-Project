const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js")

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
//main function call for connect mongoose.
main()
  .then(() => {
    console.log("connceted to DB"); //using then catch for error handeling.
  })
  .catch((err) => {
    console.log(err);
  });
//connect with mongoose function
async function main() {
  await mongoose.connect(MONGO_URL);
}

//arow function for initialize data.
const initDB = async () => {
  await Listing.deleteMany({}); //delete old data
  initData.data=initData.data.map((obj)=>({...obj,owner : "69246ca1a6fc2863a01b3750"}))
    await Listing.insertMany(initData.data); //insert new data
    console.log("data was initialize");
}

initDB();

