const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema ({
    title : {
        type : String,
        required : true,
    },
    description : String,
   image: {
    filename: String,
    url: {
        type: String,
        default: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
        set: (v) =>
            v === ""
                ? "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"
                : v,
    },
},
    price : Number,
    location : String,
    country : String,
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
});


const listing = mongoose.model("listing" , listingSchema);
module.exports = listing; 