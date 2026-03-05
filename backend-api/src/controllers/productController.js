const Product = require("../models/Product");

exports.createProduct = async (req, res) => {
  try {
    const { name, price, stock } = req.body;
    const image = req.file?.path; // Cloudinary image URL

    const product = await Product.create({
      name,
      price,
      stock: stock || 0,
      seller: req.user._id,
      image,
    });

    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? { name: { $regex: req.query.keyword, $options: "i" } }
      : {};

    const minPrice = req.query.minPrice ? { price: { $gte: req.query.minPrice } } : {};
    const maxPrice = req.query.maxPrice ? { price: { $lte: req.query.maxPrice } } : {};

    const products = await Product.find({
      ...keyword,
      ...minPrice,
      ...maxPrice,
    }).populate("seller", "name email");

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { name, price } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    product.name = name || product.name;
    product.price = price || product.price;
    if (req.file?.path) product.image = req.file.path;

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};