const express = require("express");
const router = express.Router();

router.get("/",(req, res)=>{
    res.send("GET from users");
});

router.get("/:id",(req, res)=>{
    res.send("GET from users id");
});

router.post("/",(req, res)=>{
    res.send("POST from users");
});

router.delete("/:id",(req, res)=>{
    res.send("this is delete users route");
});

module.exports = router;