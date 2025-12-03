const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

//combain 3rd api route - index route & 6th route create route with router.route

router
  .route("/")
  .get(wrapAsync(listingController.index)) //3rd api route - index route
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
  ); //6th route create route

//5th route create new route (4th er opor karon /listing/new ei new k id mone korbe niche likle)
router.get("/new", isLoggedIn, listingController.renderNewForm);

//4th route show route & 8th api route update route & 9th route delete route
router
  .route("/:id")
  .get(wrapAsync(listingController.showListing)) //4th
  .put(   
    isLoggedIn,
    isOwner,
     upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  ) //8th
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.distroyListing)); //9th

// 7th roure edit route
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

module.exports = router;
