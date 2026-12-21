const Vendor = require("../models/Vendor")
const jwt = require("jsonwebtoken")
const dotenv = require('dotenv')
dotenv.config();

const secretkey = process.env.SECRET_KEY

const verifyToken = async(req,res,next)=>{
    const token = req.headers.token    // key value pair - key is token , value: actual token

    if(!token){
        return res.status(401).json({error:"Token is needed"})
    }
    try{
            const decoded = jwt.verify(token,secretkey)             //we get original id in decoded. 
            const vendor = await Vendor.findById(decoded.vendorId)     // after decoding we get decoded = { vendorId:"original id"}

            if(!vendor){
                return res.status(404).json({error:"vendor not found"})
            }
            req.vendorId = vendor._id

            next();
    }
    catch(error){
        console.error(error);
        return res.status(500).json({error:"Invalid token"})
    }

}
module.exports = verifyToken