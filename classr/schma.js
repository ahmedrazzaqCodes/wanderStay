const express = require("express");
const app = express();
const user = require("./routes/user.js");

app.get("/", (req,res)=>{
    res.send("it's root page");
});


app.use("/users",user)

app.listen(8000,()=>{
    console.log("app is listening at port 8000");
});