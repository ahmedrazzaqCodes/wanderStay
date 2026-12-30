const express = require("express");
const router = express.Router();
const listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const expressError = require("../utils/expressError.js");
const { listingSchema, reviewSchema } = require("../schema.js");
const cookieparser = require('cookie-parser');

router.use(cookieparser());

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

//Index Route
router.get(
  "/",
  wrapAsync(async (req, res) => {
    res.cookies("adabb", "aslkm");
    const alllistings = await listing.find({});
    res.render("listings/index.ejs", { alllistings });
  }),
);

//New Route
router.get("/new", (req, res) => {
  res.render("listings/new.ejs");
});

//Show Route
router.get(
  "/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listings = await listing.findById(id).populate("reviews");
    res.render("listings/show.ejs", { listing: listings });
  }),
);

//Create Route
router.post(
  "/",
  listingValidation,
  wrapAsync(async (req, res, next) => {
    const newListing = new listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
  }),
);

//Edit Route
router.get(
  "/:id/edit",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listings = await listing.findById(id);
    res.render("listings/edit.ejs", { listing: listings });
  }),
);

//Update Route
router.put(
  "/:id",
  listingValidation,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await listing.findByIdAndUpdate(id, { ...req.body.listing });
    res.redirect(`/listings/${id}`);
  }),
);

//Delete Route
router.delete(
  "/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const deletedListing = await listing.findByIdAndDelete(id);
    console.log("One listing is deleted from DB");
    console.log(deletedListing);
    res.redirect("/listings");
  }),
);

module.exports = router;