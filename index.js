const express = require("express")
const dotenv = require("dotenv")
const mongoose = require("mongoose")
const app = express()
const vendorRoutes = require("./routes/vendorRoute")
const bodyparser = require("body-parser")
const frimRoutes = require("./routes/firmRoutes")
const productRoutes = require("./routes/productRoutes")
const path = require("path")
const cors = require("cors")

dotenv.config()
app.use(cors())
const PORT = process.env.PORT || 5500


app.use(bodyparser.json())
app.use("/vendor",vendorRoutes)
app.use("/firm",frimRoutes)
app.use("/product",productRoutes)
app.use("/uploads",express.static('uploads'))

app.use("/",(req,res)=>{
    res.send("<h1>Hii Welcome!</h1>")
})

mongoose.connect(process.env.MONGO_URI).then(()=>
app.listen(PORT,()=>{
    console.log(`connected : ${PORT}`)
    console.log("MongoDB connected!")
})
)
.catch((error)=>{
    console.log("Error occured while connecting!",error)
})

