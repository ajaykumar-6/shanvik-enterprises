import Offer from "../models/Offer.js";

// @desc    Get all offers
// @route   GET /api/offers
// @access  Public
export const getOffers = async (req, res) => {
  try {
    const offers = await Offer.find({}).sort({ featured: -1, created_at: -1 });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single offer by ID
// @route   GET /api/offers/:id
// @access  Public
export const getOfferById = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (offer) {
      res.json(offer);
    } else {
      res.status(404).json({ message: "Offer not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create offer
// @route   POST /api/offers
// @access  Private/Admin
export const createOffer = async (req, res) => {
  const { title, description, percentage, expiry, featured } = req.body;

  try {
    const offer = await Offer.create({
      title,
      description: description || null,
      percentage: percentage !== undefined ? percentage : null,
      expiry: expiry || null,
      featured: featured || false,
    });

    res.status(201).json(offer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update offer
// @route   PUT /api/offers/:id
// @access  Private/Admin
export const updateOffer = async (req, res) => {
  const { title, description, percentage, expiry, featured } = req.body;

  try {
    const offer = await Offer.findById(req.params.id);

    if (offer) {
      offer.title = title ?? offer.title;
      offer.description = description !== undefined ? description : offer.description;
      offer.percentage = percentage !== undefined ? percentage : offer.percentage;
      offer.expiry = expiry !== undefined ? expiry : offer.expiry;
      offer.featured = featured !== undefined ? featured : offer.featured;

      const updatedOffer = await offer.save();
      res.json(updatedOffer);
    } else {
      res.status(404).json({ message: "Offer not found" });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete offer
// @route   DELETE /api/offers/:id
// @access  Private/Admin
export const deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (offer) {
      await Offer.deleteOne({ _id: req.params.id });
      res.json({ message: "Offer removed" });
    } else {
      res.status(404).json({ message: "Offer not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
