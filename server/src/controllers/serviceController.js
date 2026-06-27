import Service from '../models/Service.js';

export const getServices = async (req, res) => {
  const services = await Service.find({ isActive: true }).sort({ name: 1 });
  res.json(services);
};
