import Product from "../models/Product.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { featured, limit, category_id } = req.query;

    let query = {};
    if (featured === "true") {
      query.featured = true;
    }
    if (category_id) {
      query.category_id = category_id;
    }

    let apiQuery = Product.find(query)
      .populate("category_id", "name slug")
      .sort({ created_at: -1 });

    if (limit) {
      apiQuery = apiQuery.limit(parseInt(limit));
    }

    const products = await apiQuery;
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category_id", "name slug");
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res) => {
  const {
    name,
    brand,
    category_id,
    description,
    mrp,
    offer_price,
    offer_enabled,
    in_stock,
    featured,
    images,
  } = req.body;

  try {
    const product = await Product.create({
      name,
      brand,
      category_id: category_id || null,
      description,
      mrp,
      offer_price,
      offer_enabled,
      in_stock,
      featured,
      images: images || [],
    });

    const populatedProduct = await Product.findById(product._id).populate("category_id", "name slug");
    res.status(201).json(populatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res) => {
  const {
    name,
    brand,
    category_id,
    description,
    mrp,
    offer_price,
    offer_enabled,
    in_stock,
    featured,
    images,
  } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name ?? product.name;
      product.brand = brand !== undefined ? brand : product.brand;
      product.category_id = category_id !== undefined ? (category_id || null) : product.category_id;
      product.description = description !== undefined ? description : product.description;
      product.mrp = mrp !== undefined ? mrp : product.mrp;
      product.offer_price = offer_price !== undefined ? offer_price : product.offer_price;
      product.offer_enabled = offer_enabled !== undefined ? offer_enabled : product.offer_enabled;
      product.in_stock = in_stock !== undefined ? in_stock : product.in_stock;
      product.featured = featured !== undefined ? featured : product.featured;
      product.images = images !== undefined ? images : product.images;

      const updatedProduct = await product.save();
      const populatedProduct = await Product.findById(updatedProduct._id).populate("category_id", "name slug");
      res.json(populatedProduct);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.deleteOne({ _id: req.params.id });
      res.json({ message: "Product removed" });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload image to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "shanvik_enterprises",
    });

    // Delete temporary local file
    fs.unlinkSync(req.file.path);

    res.json({
      url: result.secure_url,
    });
  } catch (error) {
    // Attempt to cleanup local file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: error.message });
  }
};
