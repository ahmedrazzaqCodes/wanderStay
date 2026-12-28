const express = require("express");
const app = express();


//Review
//post review route
app.post("/listings/:id/reviews", reviewValidation, wrapAsync( async (req, res) => {
  let listings = await listing.findById(req.params.id);
  let newReview = new reviewListing(req.body.review);

  listings.reviews.push(newReview);

  await newReview.save();
  await listings.save();
  console.log("review was added!");
  res.redirect(`/listings/${listings._id}`);
}));

//delete review route
app.delete("/listings/:id/reviews/:reviewId", wrapAsync(async(req, res)=>{
  let {id, reviewId} = req.params;
  await listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
  await reviewListing.findByIdAndDelete(reviewId);
  res.redirect(`/listings/${id}`)
}));