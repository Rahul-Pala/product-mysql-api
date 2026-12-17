const db = require("../db");

// GET - All products
const getAllProducts = async (
  limit = 10,
  offset = 0,
  search = "",
  minPrice = null,
  maxPrice = null,
  sortBy = "id",
  order = "asc",
  categoryId = null,
) => {
  const allowedSortFields = ["id", "name", "price", "stock"];
  const allowedOrders = ["asc", "desc"];

  if (!allowedSortFields.includes(sortBy) || !allowedOrders.includes(order)) {
    throw new Error("Invalid sorting options");
  }

  let sql = `
    SELECT p.*, c.name AS category_name
    FROM products AS p
    LEFT JOIN categories AS c
    ON p.category_id = c.id
    WHERE p.name LIKE ?
  `;

  const params = [`%${search}%`];

  if (minPrice !== null) {
    sql += " AND p.price >= ?";
    params.push(minPrice);
  }

  if (maxPrice !== null) {
    sql += " AND p.price <= ?";
    params.push(maxPrice);
  }

  if (categoryId !== null) {
    sql += " AND p.category_id = ?";
    params.push(categoryId);
  }

  sql += ` ORDER BY p.${sortBy} ${order}`;

  if (sortBy !== "id") {
    sql += ", p.id ASC";
  }

  const safeLimit = Number(limit);
  const safeOffset = Number(offset);

  if (
    !Number.isSafeInteger(safeLimit) ||
    safeLimit < 1 ||
    safeLimit > 100 ||
    !Number.isSafeInteger(safeOffset) ||
    safeOffset < 0
  ) {
    throw new Error("Invalid pagination parameters");
  }

  sql += ` LIMIT ${safeLimit} OFFSET ${safeOffset}`;

  const [rows] = await db.execute(sql, params);

  return rows;
};

// GET - Single product
const getProductById = async (id) => {
  const [rows] = await db.execute("SELECT * FROM products WHERE id = ?", [id]);

  return rows[0];
};

// POST - Create product
const createProduct = async (
  name,
  price,
  stock,
  description = null,
  image = null,
) => {
  const [result] = await db.execute(
    `INSERT INTO products
    (name, price, stock, description, image)
    VALUES (?, ?, ?, ?, ?)`,
    [name, price, stock, description, image],
  );

  return result.insertId;
};

// PUT - Update product
const updateProduct = async (id, name, price, stock, description, image) => {
  let sql = `
    UPDATE products
    SET name = ?, price = ?, stock = ?
  `;

  const params = [name, price, stock];

  if (description !== undefined) {
    sql += ", description = ?";
    params.push(description);
  }

  if (image !== undefined) {
    sql += ", image = ?";
    params.push(image);
  }

  sql += " WHERE id = ?";
  params.push(id);

  const [result] = await db.execute(sql, params);

  return result.affectedRows;
};

// DELETE - Delete product
const deleteProduct = async (id) => {
  const [result] = await db.execute("DELETE FROM products WHERE id = ?", [id]);

  return result.affectedRows;
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
