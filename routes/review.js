const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const expressError = require("../utils/expressError.js");
const { reviewSchema } = require("../schema.js");
const reviewListing = require("../models/reviews.js");
const listing = require("../models/listing.js");


//reviews validation middleware
const reviewValidation = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new expressError(400, errMsg);
  } else {
    next();
  }
};

//post review route
router.post("/", reviewValidation, wrapAsync( async (req, res) => {
  let listings = await listing.findById(req.params.id);
  let newReview = new reviewListing(req.body.review);

  listings.reviews.push(newReview);

  await newReview.save();
  await listings.save();
  console.log("review was added!");
  res.redirect(`/listings/${listings._id}`);
}));

//delete review route
router.delete("/:reviewId", wrapAsync(async(req, res)=>{
  let {id, reviewId} = req.params;
  await listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
  await reviewListing.findByIdAndDelete(reviewId);
  res.redirect(`/listings/${id}`)
}));

module.exports = router;