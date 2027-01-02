const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");
const expressError = require("./utils/expressError.js");
const listings = require("./routes/listings.js");
const reviews = require("./routes/review.js");
const session = require("express-session");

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


const sessionOptions = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        sameSite: "lax"
    }
};

app.use(session(sessionOptions));

app.get("/", (req, res) => {
  res.redirect("/listings");
});


app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);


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
