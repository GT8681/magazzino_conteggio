const Product = require('../models/Product');

const getAllProducts = async (queryFilters) => {
  const { category, search } = queryFilters;
  let query = {};

  if (category) query.category = category;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } }
    ];
  }

  return await Product.find(query).sort({ name: 1 });
};

const getLowStock = async () => {
  return await Product.find({
    $expr: { $lte: ["$quantity", "$minStock"] }
  });
};

// Normalizzazione dei dati in ingresso per unit e category

const UNIT_MAP = {
  pz: 'pz',
  lt: 'lt',
  litri: 'lt',
  tanica: 'Tanica',
  flacone: 'Flacone',
  scatola: 'scatola',
  conf: 'scatola',
  rotolo: 'rotolo',
};

const CATEGORY_MAP = {
  detergenti: 'Detergenti',
  attrezzature: 'Attrezzature',
  'dischi e pad': 'Dischi e Pad',
  'dischi/pad': 'Dischi e Pad',
  consumabili: 'Consumabili',
  dpi: 'DPI',
  altro: 'Altro',
  varie: 'Altro',
};

const createNewProduct = async (productData) => {
  const cleanedData = { ...productData };
  
// Normalizza sku se presente, altrimenti lascia che il modello usi default / validazione
  if (!cleanedData.sku || !String(cleanedData.sku).trim()) {
    delete cleanedData.sku;
  } else {
    cleanedData.sku = String(cleanedData.sku).trim();
  }

  // Normalizza category se presente, altrimenti lascia che il modello usi default / validazione
  if (typeof cleanedData.category === 'string') {
    const trimmedCat = cleanedData.category.trim();
    if (!trimmedCat) {
      delete cleanedData.category;
    } else {
      cleanedData.category = CATEGORY_MAP[trimmedCat.toLowerCase()] || trimmedCat;
    }
  }

  // Normalizza unit se presente
  if (typeof cleanedData.unit === 'string') {
    const trimmedUnit = cleanedData.unit.trim();
    if (!trimmedUnit) {
      delete cleanedData.unit;
    } else {
      cleanedData.unit = UNIT_MAP[trimmedUnit.toLowerCase()] || trimmedUnit;
    }
  }

  const newProduct = new Product(cleanedData);
  return await newProduct.save();
};



const updateExistingProduct = async (id, updateData) => {
  const updated = await Product.findByIdAndUpdate(id, updateData, { 
    new: true, 
    runValidators: true 
  });
  if (!updated) throw new Error("Prodotto non trovato");
  return updated;
};

const deleteExistingProduct = async (id) => {
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) throw new Error("Prodotto non trovato");
  return deleted;
};

module.exports = {
  getAllProducts,
  getLowStock,
  createNewProduct,
  updateExistingProduct,
  deleteExistingProduct
};
