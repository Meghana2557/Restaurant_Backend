const Product = require("../models/Product")
const multer = require("multer")
const Firm = require("../models/Firm")
const path = require("path")

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "./uploads");
    },

    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage
});

const addProduct = async(req,res)=>{
    try {
            const {productName,price,category,bestseller,description} = req.body
            const image = req.file ? req.file.filename:undefined

            const firmId = req.params.firmId
        

                console.log("Received Firm ID:", firmId);

const firm = await Firm.findById(firmId);

console.log("Found Firm:", firm);

            if(!firm){
                return res.status(404).json({message:"NO such firm exists"})
            }

            const product = new Product({productName,price,category,bestseller,description,image,firm:firm._id})
            const savedproduct = await product.save();

             firm.product.push(savedproduct)
            await firm.save()
          
            res.status(200).json(savedproduct)

    } catch (error) {
         console.error(error)
        return res.status(500).json({message:"internal server error"})
    
    }
}


const getproductbyFirm = async(req,res)=>{
    try {
        const firmId = req.params.firmId;
        const firm = await Firm.findById(firmId);

        if(!firm){
            return res.status(400).json({error:"NO firm found!"})
        }

        const rest_name = firm.firmName
        const products = await Product.find({firm:firmId})
        res.status(200).json({restaurant_Name:rest_name,products})

    } catch (error) {
        console.error(error)
        return res.status(500).json({message:"internal server error"})
    
    }
}


const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.productId;

        // 1. Find the product first
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                error: "No products found"
            });
        }

        // 2. Remove product ID from Firm's product array
        await Firm.findByIdAndUpdate(
            product.firm,
            {
                $pull: { product: product._id }
            }
        );

        // 3. Delete product from Product collection
        await Product.findByIdAndDelete(productId);

        return res.status(200).json({
            message: "Product deleted successfully",
            deletedProduct: product
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


module.exports = {addProduct: [upload.single('image'),addProduct],getproductbyFirm,deleteProduct};