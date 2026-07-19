import { Cafe, Criteria, SubCriteria, AlternativeValue } from '../models/index.js';

// --- CAFE CRUD ---
export const getCafes = async (req, res) => {
  try {
    const cafes = await Cafe.findAll();
    return res.status(200).json({ success: true, cafes });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCafe = async (req, res) => {
  try {
    const { name, location, description, image_url, contact, facilities } = req.body;
    const cafe = await Cafe.create({ name, location, description, image_url, contact, facilities });
    return res.status(201).json({ success: true, cafe });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCafe = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, description, image_url, contact, facilities } = req.body;
    const cafe = await Cafe.findByPk(id);
    if (!cafe) return res.status(404).json({ success: false, message: 'Cafe not found' });
    
    await cafe.update({ name, location, description, image_url, contact, facilities });
    return res.status(200).json({ success: true, cafe });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCafe = async (req, res) => {
  try {
    const { id } = req.params;
    const cafe = await Cafe.findByPk(id);
    if (!cafe) return res.status(404).json({ success: false, message: 'Cafe not found' });
    
    await cafe.destroy();
    return res.status(200).json({ success: true, message: 'Cafe deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- CRITERIA CRUD ---
export const getCriteria = async (req, res) => {
  try {
    const criteria = await Criteria.findAll({
      include: [{ model: SubCriteria, as: 'subCriteria' }]
    });
    return res.status(200).json({ success: true, criteria });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCriteria = async (req, res) => {
  try {
    const { code, name, type, weight } = req.body;
    const criteria = await Criteria.create({ code, name, type, weight });
    return res.status(201).json({ success: true, criteria });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCriteria = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, name, type, weight } = req.body;
    const criteria = await Criteria.findByPk(id);
    if (!criteria) return res.status(404).json({ success: false, message: 'Criteria not found' });
    
    await criteria.update({ code, name, type, weight });
    return res.status(200).json({ success: true, criteria });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCriteria = async (req, res) => {
  try {
    const { id } = req.params;
    const criteria = await Criteria.findByPk(id);
    if (!criteria) return res.status(404).json({ success: false, message: 'Criteria not found' });
    
    await criteria.destroy();
    return res.status(200).json({ success: true, message: 'Criteria deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- SUBCRITERIA CRUD ---
export const createSubCriteria = async (req, res) => {
  try {
    const { criteria_id, name, value, description } = req.body;
    const subCriteria = await SubCriteria.create({ criteria_id, name, value, description });
    return res.status(201).json({ success: true, subCriteria });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSubCriteria = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, value, description } = req.body;
    const subCriteria = await SubCriteria.findByPk(id);
    if (!subCriteria) return res.status(404).json({ success: false, message: 'SubCriteria not found' });
    
    await subCriteria.update({ name, value, description });
    return res.status(200).json({ success: true, subCriteria });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSubCriteria = async (req, res) => {
  try {
    const { id } = req.params;
    const subCriteria = await SubCriteria.findByPk(id);
    if (!subCriteria) return res.status(404).json({ success: false, message: 'SubCriteria not found' });
    
    await subCriteria.destroy();
    return res.status(200).json({ success: true, message: 'SubCriteria deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- ALTERNATIVE VALUES ---
export const getAlternativeValues = async (req, res) => {
  try {
    const values = await AlternativeValue.findAll();
    return res.status(200).json({ success: true, values });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const saveAlternativeValues = async (req, res) => {
  try {
    const { cafeId, values } = req.body; // values: [{ criteriaId: 1, value: 4 }, ...]
    
    if (!cafeId || !values || !Array.isArray(values)) {
      return res.status(400).json({ success: false, message: 'Invalid data format. cafeId and values array are required.' });
    }

    const promises = values.map(item => {
      return AlternativeValue.upsert({
        cafe_id: cafeId,
        criteria_id: item.criteriaId,
        value: item.value
      });
    });

    await Promise.all(promises);

    return res.status(200).json({ success: true, message: 'Alternative values saved successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
