const Vendor = require("../models/Vendor")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const dotenv = require("dotenv")
dotenv.config()

const  secretkey = process.env.SECRET_KEY

const vendorRegister = async(req,res)=>{
    const {name,email,password} = req.body

    try{
        const vendorEmail = await Vendor.findOne({email})
        if(vendorEmail){
            return res.status(400).json("Email already exists!")
    }
        const hashedPassword = await bcrypt.hash(password,10)
        const newVendor = new Vendor({
            name,email,password:hashedPassword
        })
        await newVendor.save();

        res.status(201).json(newVendor)
}
catch(error){
    console.log("error:",error)
    res.status(500).json({error:"Internal server error"})
}
}


const vendorLogin = async(req,res)=>{
    const {email,password} = req.body
    try{
        const vendor = await Vendor.findOne({email})
        if(!vendor || !(await bcrypt.compare(password,vendor.password))){
            return res.status(401).json({error:"invalid username or password"})
        }

        const token = jwt.sign({vendorId:vendor._id},secretkey,{expiresIn:"1h"})
        const vendorId = vendor._id;

        res.status(200).json({success:"Login successful",token,vendorId})
        console.log("token",token)

    }catch(error){
         console.log("error:",error)
    res.status(500).json({error:"Internal server error"})
    }
}


const getallVendors = async(req,res)=>{
    try{
        const vendors = await Vendor.find().populate('firm')
        res.json({vendors})
    }
    catch(error){
        console.error(error)
        res.status(500).json("server error occured")
    }
}



const getSingleRecord = async(req,res)=>{
    const vendorId = req.params.id
    try{
        const vendor = await Vendor.findById(vendorId).populate("firm")
        
        if(!vendor){
            return res.status(404).json({message:"No vendor found!"})
        }
        const vendorFirmId = vendor.firm[0]._id
        console.log(vendorFirmId)
        res.status(200).json({vendorId,vendorFirmId,vendor})
    }
    catch(error){
        console.error(error)
        res.status(500).json("server error occured")
    }
}


module.exports = {vendorRegister,vendorLogin,getallVendors,getSingleRecord}