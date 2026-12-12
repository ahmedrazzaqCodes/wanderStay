const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing = require("./models/listing.js");
const path = require("path");



const mongo_url = "mongodb://127.0.0.1:27017/WanderStay"
main()
.then(()=>{
    console.log("connected to DB");
})
.catch((err)=>{
    console.log(err);
});
async function main(){
    await mongoose.connect(mongo_url);
};

app.set("view engine" ,"ejs");
app.set("views" ,path.join(__dirname,"views"));
app.use(express.urlencoded({extended : true}));


app.get( "/" ,(req,res)=>{
    res.redirect("/listings");
});


//Index Route
app.get("/listings" , async (req,res)=>{
    const alllistings = await listing.find({});
    res.render("listings/index.ejs", {alllistings});
});


//Show Route
app.get("/listings/:id" ,async(req,res)=>{
    let {id} = req.params;
    const listings = await listing.findById(id);
    res.render("listings/show.ejs", {listing : listings});
});
// app.get("/testlisting" ,async(req,res)=>{
//     let sampleListing = new listing({
//         title : "my new villa",
//         description : "by the beach",
//         price: 1250,
//         location : "hyderabad",
//         country : "india",
//     });
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("successful code!");
// });

app.listen(8080,()=>{
    console.log("server is listening on port 8080");
});
