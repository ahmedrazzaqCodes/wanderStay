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

//Index Route
app.get(
  "/listings",
  wrapAsync(async (req, res) => {
    const alllistings = await listing.find({});
    res.render("listings/index.ejs", { alllistings });
  }),
);

//New Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

//Show Route
app.get(
  "/listings/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listings = await listing.findById(id).populate("reviews");
    res.render("listings/show.ejs", { listing: listings });
  }),
);

//Create Route
app.post(
  "/listings",
  listingValidation,
  wrapAsync(async (req, res, next) => {
    const newListing = new listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
  }),
);

//Edit Route
app.get(
  "/listings/:id/edit",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listings = await listing.findById(id);
    res.render("listings/edit.ejs", { listing: listings });
  }),
);

//Update Route
app.put(
  "/listings/:id",
  listingValidation,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await listing.findByIdAndUpdate(id, { ...req.body.listing });
    res.redirect(`/listings/${id}`);
  }),
);

//Delete Route
app.delete(
  "/listings/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const deletedListing = await listing.findByIdAndDelete(id);
    console.log("One listing is deleted from DB");
    console.log(deletedListing);
    res.redirect("/listings");
  }),
);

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
