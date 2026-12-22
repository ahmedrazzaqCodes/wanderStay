const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");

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

app.get("/", (req, res) => {
  res.redirect("/listings");
});

//Index Route
app.get("/listings", async (req, res) => {
  const alllistings = await listing.find({});
  res.render("listings/index.ejs", { alllistings });
});

//New Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

//Show Route
app.get("/listings/:id", async (req, res) => {
  let { id } = req.params;
  const listings = await listing.findById(id);
  res.render("listings/show.ejs", { listing: listings });
});

//Create Route  
app.post("/listings", async (req, res) => {
  const newListing = new listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
  console.log("New listing is added");
  console.log(newListing);
});

//Edit Route
app.get("/listings/:id/edit", async (req, res) => {
  let { id } = req.params;
  const listings = await listing.findById(id);
  res.render("listings/edit.ejs", { listing: listings });
});

//Update Route
app.put("/listings/:id", async (req, res) => {
  let { id } = req.params;
  await listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
});

//Delete Route
app.delete("/listings/:id", async (req, res) => {
  let { id } = req.params;
  const deletedListing = await listing.findByIdAndDelete(id);
  console.log("One listing is deleted from DB");
  console.log(deletedListing);
  res.redirect("/listings");
});

app.listen(8080, () => {
  console.log("server is listening on port 8080");
});
