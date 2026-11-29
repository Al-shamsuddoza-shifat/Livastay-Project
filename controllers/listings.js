const Listing = require("../models/listing")

// controllers/listings.js

// controllers/listings.js

module.exports.index = async (req, res) => {
  let search = req.query.search ? req.query.search.trim() : "";
  const category = req.query.category;

  // 🔴 [পরিবর্তন ১]: Pagination এর জন্য পেজ নম্বর এবং লিমিট সেট করা
  let page = parseInt(req.query.page) || 1; // বর্তমান পেজ (ডিফল্ট ১)
  let limit = 15; // প্রতি পেজে যতটি listing দেখাতে চান
  let skip = (page - 1) * limit;

  let filter = {};

  const isCategoryFilterUsed = !!category;
  const isSearchFilterUsed = search.length > 0;

  if (isCategoryFilterUsed) {
    filter.category = category;
  }

  if (isSearchFilterUsed) {
    filter.title = { $regex: search, $options: "i" };
  }

  // 🔴 [পরিবর্তন ২]: ফিল্টার অনুযায়ী মোট কতটি ডাটা আছে তা গণনা করা
  let count = await Listing.countDocuments(filter);

  if (count === 0 && isCategoryFilterUsed && !isSearchFilterUsed) {
    filter = {};
    count = await Listing.countDocuments(filter);
  }

  // 🔴 [পরিবর্তন ৩]: skip() এবং limit() ব্যবহার করে ডাটা তুলে আনা
  let allListings = await Listing.find(filter).skip(skip).limit(limit);

  let totalPages = Math.ceil(count / limit);

  // 🔴 [পরিবর্তন ৪]: EJS-এ currentPage, totalPages এবং category পাস করা
  res.render("listings/index.ejs", {
    allListings,
    search,
    category,
    currentPage: page,
    totalPages,
  });
};




module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params; //id extract kortese req.params theke
  const listing = await Listing.findById(id).populate({ path: "reviews", populate: {path:"author"} }).populate("owner");
  if (!listing) {
     req.flash("error", "Listing you requested for does not exist");
    res.redirect("/listings"); 
  }
  res.render("listings/show.ejs", { listing });
}

module.exports.createListing = async (req, res) => {

  let url = req.file.path;
  let filename = req.file.filename

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  await newListing.save();
  req.flash("success", "New Listing Created");
    res.redirect("/listings"); 
}

module.exports.renderEditForm = async (req, res) => {
  
  let { id } = req.params;
  const listing = await Listing.findById(id);
   if (!listing) {
     req.flash("error", "Listing you requested for does not exist");
    res.redirect("/listings"); 
  }
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_150")
  res.render("listings/edit.ejs", { listing,originalImageUrl });
}

module.exports.updateListing = async (req, res) => {
   if (!req.body.listing) {
    throw new ExpressError(400, "some error occord");
  }
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }); //listing diconstract
  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename
    listing.image = { url, filename };
    await listing.save();
  }
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
}

module.exports.distroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Listing Deleted");
  res.redirect("/listings"); 
}