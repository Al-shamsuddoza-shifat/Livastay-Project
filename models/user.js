const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const profileImgDefaultUrl =
  "https://images.unsplash.com/photo-1740252117012-bb53ad05e370?q=80&w=580&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
  profileImg: {
    type: String,
    default: profileImgDefaultUrl,
  },
  createdAt: {
    type: Date,
    default: Date.now(),
  },
});

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);
