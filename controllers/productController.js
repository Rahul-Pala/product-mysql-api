const productModel = require("../models/productModel");

// Product validation
const isValidProduct = ({ name, price, stock, description, image }) => {
  return (
    typeof name === "string" &&
    name.trim().length > 0 &&
    name.trim().length <= 100 &&
    typeof price === "number" &&
    Number.isFinite(price) &&
    price >= 0 &&
    price <= 99999999.99 &&
    Number.isInteger(stock) &&
    stock >= 0 &&
    stock <= 2147483647 &&
    (description === undefined ||
      description === null ||
      (typeof description === "string" && description.length <= 2000)) &&
    (image === undefined ||
      image === null ||
      (typeof image === "string" && image.length <= 500))
  );
};

// GET - All products
const getProducts = async (req, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const search = req.query.search ?? "";

    const sortBy = req.query.sortBy ?? "id";
    const order = req.query.order ?? "asc";

    const categoryId =
      req.query.categoryId !== undefined ? Number(req.query.categoryId) : null;

    const allowedSortFields = ["id", "name", "price", "stock"];
    const allowedOrders = ["asc", "desc"];

    if (!allowedSortFields.includes(sortBy) || !allowedOrders.includes(order)) {
      return res.status(400).json({
        message: "Invalid sorting options",
      });
    }

    const minPrice =
      req.query.minPrice !== undefined ? Number(req.query.minPrice) : null;

    const maxPrice =
      req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : null;

    if (
      (minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      (minPrice !== null && maxPrice !== null && minPrice > maxPrice)
    ) {
      return res.status(400).json({
        message: "Invalid price range",
      });
    }

    if (typeof search !== "string" || search.length > 100) {
      return res.status(400).json({
        message: "Invalid search value",
      });
    }

    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit",
      });
    }

    const offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
      return res.status(400).json({
        message: "Invalid offset",
      });
    }

    if (
      categoryId !== null &&
      (!Number.isSafeInteger(categoryId) || categoryId <= 0)
    ) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const products = await productModel.getAllProducts(
      limit,
      offset,
      search.trim(),
      minPrice,
      maxPrice,
      sortBy,
      order,
      categoryId,
    );

    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error.message);

    res.status(500).json({
      error: "Unable to retrieve products",
    });
  }
};

// GET - Single product
const getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await productModel.getProductById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product:", error.message);

    res.status(500).json({
      error: "Unable to retrieve product",
    });
  }
};

// POST - Add product
const addProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      stock,
      description = null,
      image = null,
    } = req.body ?? {};

    if (
      !isValidProduct({
        name,
        price,
        stock,
        description,
        image,
      })
    ) {
      return res.status(400).json({
        error: "Enter valid product details",
      });
    }

    const id = await productModel.createProduct(
      name.trim(),
      price,
      stock,
      description,
      image,
    );

    res.status(201).json({
      message: "Product added successfully",
      id,
    });
  } catch (error) {
    console.error("Error adding product:", error.message);

    res.status(500).json({
      error: "Unable to add product",
    });
  }
};

// PUT - Edit product
const editProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const { name, price, stock, description, image } = req.body ?? {};

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !isValidProduct({
        name,
        price,
        stock,
        description,
        image,
      })
    ) {
      return res.status(400).json({
        error: "Enter valid product details",
      });
    }

    const affectedRows = await productModel.updateProduct(
      id,
      name.trim(),
      price,
      stock,
      description,
      image,
    );

    if (affectedRows === 0) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    res.json({
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error("Error updating product:", error.message);

    res.status(500).json({
      error: "Unable to update product",
    });
  }
};

// DELETE - Remove product
const removeProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid product ID",
      });
    }

    const affectedRows = await productModel.deleteProduct(id);

    if (affectedRows === 0) {
      return res.status(404).json({
        error: "Product not found",
      });
    }

    res.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting product:", error.message);

    res.status(500).json({
      error: "Unable to delete product",
    });
  }
};

module.exports = {
  getProducts,
  addProduct,
  editProduct,
  removeProduct,
  getProductById,
};
