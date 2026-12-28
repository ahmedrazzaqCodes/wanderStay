const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const expressError = require("./utils/expressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const reviewListing = require("./models/reviews.js");

const listings = require("./routes/listings.js");

const mongo_url = "mongodb://127.0.0.1:27017/WanderStay";
main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });
async function main() {
  await mongoose.connect(mongo_url);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsmate);
app.use(express.static(path.join(__dirname, "/public")));

//validation schema(middleware)
const listingValidation = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new expressError(400, errMsg);
  } else {
    next();
  }
};

const reviewValidation = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new expressError(400, errMsg);
  } else {
    next();
  }
};

app.get("/", (req, res) => {
  res.redirect("/listings");
});


app.use("/listings", listings);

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
}))

app.all("/{*splat}", (req, res, next) => {
  next(new expressError(404, "Page not found !"));
});

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("Error.ejs", { message });
});

app.listen(8080, () => {
  console.log("server is listening on port 8080");
});
