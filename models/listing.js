const mongoose = require("mongoose");
const Schema = mongoose.Schema; // bar bar mongoose.Schema na likhar jonno Schema veriable use kora hoice.
const Review = require("./review.js");
//create 1st schema
const listingSchema = new Schema({
  title: {
    type: String,
    require,
  },
  description: String,
  image:{
    url: String,
    filename: String
  },
  price: Number,
  location: String,
  country: String,
  // পরিবর্তনগুলি যেখানে করা হয়েছে (১/৩)
    category: {
        type: String,
        enum: ['Trending', 'Rooms', 'Iconic Cities', 'Mountain', 'Castel', 'Amazing Pool', 'Camping', 'Arctic','Others'],
    },
// পরিবর্তন শেষ
  reviews: [{
    type: Schema.Types.ObjectId,
    ref:"Review"
  }],
  owner: {
    type: Schema.Types.ObjectId,
    ref : "User"
  }
});

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
})
//create listing model.
const Listing = mongoose.model("Listing", listingSchema);
//export in app.js.
module.exports = Listing;

