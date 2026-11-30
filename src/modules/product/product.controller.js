import { Product } from "../../../db/index.js";
import { ApiFeature } from "../../utils/apiFeatures.js";
import { AppError } from "../../utils/appError.js";
import { messages } from "../../utils/constant/messages.js";

// Add Product
export const addProduct = async (req, res, next) => {
  const {
    name,
    description,
    unitPrice,
    unitsPerBox,
    boxesInStock,
    retailPrice,
  } = req.body;

  const formattedName = name?.trim().toLowerCase();

  const productExist = await Product.findOne({
    name: formattedName,
  });

  if (productExist) {
    return next(
      new AppError(messages.product.alreadyExist, 409)
    );
  }

  const boxPrice =
    unitPrice * unitsPerBox;

  const totalUnits =
    boxesInStock * unitsPerBox;

  const stock = totalUnits;

  const product = new Product({
    name: formattedName,
    description,
    unitPrice,
    unitsPerBox,
    boxesInStock,
    stock,
    boxPrice,
    totalUnits,
    retailPrice,
  });

  const createdProduct =
    await product.save();

  if (!createdProduct) {
    return next(
      new AppError(messages.product.failToCreate, 500)
    );
  }

  return res.status(201).json({
    success: true,
    message: messages.product.created,
    data: createdProduct,
  });
};


// Update Product
export const updateProduct = async (req, res, next) => {
  const { productId } = req.params;

  const {
    name,
    description,
    unitPrice,
    unitsPerBox,
    stock,
    retailPrice,
  } = req.body;

  // check product exists
  const product =
    await Product.findById(productId);

  if (!product) {
    return next(
      new AppError(messages.product.notExist, 404)
    );
  }

  // format name
  const formattedName =
    name?.trim().toLowerCase();

  // check duplicate name
  if (
    formattedName &&
    formattedName !== product.name
  ) {
    const nameExist =
      await Product.findOne({
        name: formattedName,
      });

    if (nameExist) {
      return next(
        new AppError(messages.product.nameTaken, 409)
      );
    }
  }

  // final values
  const finalUnitPrice =
    unitPrice ?? product.unitPrice;

  const finalUnitsPerBox =
    unitsPerBox ?? product.unitsPerBox;

  const finalStock =
    stock ?? product.stock;

  // calculations
  const boxPrice =
    finalUnitPrice * finalUnitsPerBox;

  const finalBoxesInStock =
    Math.floor(finalStock / (finalUnitsPerBox || 1));

  const totalUnits =
    finalStock;

  // update fields
  product.name =
    formattedName ?? product.name;

  product.description =
    description ?? product.description;

  product.unitPrice =
    finalUnitPrice;

  product.unitsPerBox =
    finalUnitsPerBox;

  product.boxesInStock =
    finalBoxesInStock;

  product.stock =
    finalStock;

  product.boxPrice =
    boxPrice;

  product.totalUnits =
    totalUnits;

  product.retailPrice =
    retailPrice ?? product.retailPrice;

  // save
  const updatedProduct =
    await product.save();

  if (!updatedProduct) {
    return next(
      new AppError(messages.product.failToUpdate, 500)
    );
  }

  return res.status(200).json({
    success: true,
    message: messages.product.updated,
    data: updatedProduct,
  });
};


// Update Product Stock
export const updateProductStock = async (req, res, next) => {
  const { productId } = req.params;
  const { quantity, operation } = req.body;

  const product = await Product.findById(productId);

  if (!product) {
    return next(
      new AppError(messages.product.notExist, 404)
    );
  }

  if (operation === "ADD") {
    product.stock += quantity;
  }

  if (operation === "REMOVE") {
    if (product.stock < quantity) {
      return next(
        new AppError(messages.product.outOfStock, 400)
      );
    }

    product.stock -= quantity;
  }

  product.totalUnits = product.stock;
  product.boxesInStock = Math.floor(
    product.stock / (product.unitsPerBox || 1)
  );

  const updatedProduct = await product.save();

  return res.status(200).json({
    success: true,
    message: "Stock updated successfully",
    data: updatedProduct,
  });
};


// Get All Products
export const getAllProducts = async (req, res, next) => {
  const { name, minPrice, maxPrice } = req.query;

  const filter = {};

  if (name) {
    filter.name = { $regex: name, $options: "i" };
  }

  if (minPrice || maxPrice) {
    filter.unitPrice = {};
    if (minPrice) filter.unitPrice.$gte = Number(minPrice);
    if (maxPrice) filter.unitPrice.$lte = Number(maxPrice);
  }

  const apiFeature = new ApiFeature(Product.find(filter), req.query)
    .pagination()
    .sort()
    .select();

  const products = await apiFeature.mongooseQuery;

  if (!products || products.length === 0) {
    let noMatchMessage = messages.product.failToFetch;

    if (name) {
      noMatchMessage = messages.product.noNameMatch(name);
    } else if (minPrice || maxPrice) {
      noMatchMessage = messages.product.noPriceMatch;
    }

    return next(new AppError(noMatchMessage, 404));
  }

  return res.status(200).json({
    success: true,
    message: messages.product.fetchedSuccessfully,
    count: products.length,
    data: products,
  });
};

// Get Product By Id
export const getProductById = async (req, res, next) => {
  const { productId } = req.params;

  const product = await Product.findById(productId);

  if (!product) {
    return next(new AppError(messages.product.notExist, 404));
  }

  return res.status(200).json({
    success: true,
    message: messages.product.fetchedSuccessfully,
    data: product,
  });
};

// Delete Product By Id
export const deleteProductById = async (req, res, next) => {
  const { productId } = req.params;

  const product =
    await Product.findById(productId);

  if (!product) {
    return next(
      new AppError(
        messages.product.notExist,
        404
      )
    );
  }

  await product.deleteOne();

  return res.status(200).json({
    success: true,
    message: messages.product.deleted,
  });
};