const Offer = require('../Models/OfferModel');
const { calculateSubtotalLkr } = require('../Utils/PricingUtils');

// Create new offer
const createOffer = async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      type,
      metal,
      karat,
      gems,
      ringSize,
      bangleSize,
      chainLength,
      quantity,
      notes,
    } = req.body;

    // Validation
    if (!customerName || !email || !phone) {
      return res.status(400).json({ 
        success: false,
        message: 'Missing customer information' 
      });
    }
    if (!type || !metal) {
      return res.status(400).json({ 
        success: false,
        message: 'Missing jewelry selection' 
      });
    }
    if (metal === 'gold' && !karat) {
      return res.status(400).json({ 
        success: false,
        message: 'Karat is required for gold' 
      });
    }

    // Calculate pricing
    const subtotalLkr = calculateSubtotalLkr({ 
      type, metal, karat, gems, quantity 
    });

    // Create offer
    const offer = new Offer({
      customerName,
      email,
      phone,
      type,
      metal,
      karat: metal === 'gold' ? karat : null,
      gems: Array.isArray(gems) ? gems : [],
      ringSize: ringSize || null,
      bangleSize: bangleSize || null,
      chainLength: chainLength || null,
      quantity: quantity || 1,
      notes: notes || '',
      subtotalLkr,
      status: 'new',
    });

    const savedOffer = await offer.save();
    
    res.status(201).json({
      success: true,
      message: "Offer created successfully",
      data: { offer: savedOffer }
    });
  } catch (error) {
    console.error('Error creating offer:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error' 
    });
  }
};

// Get all offers with optional status filter
const getAllOffers = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const offers = await Offer.find(filter).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: { offers }
    });
  } catch (error) {
    console.error('Error fetching offers:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error' 
    });
  }
};

// Update offer status
const updateOfferStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ 
        success: false,
        message: 'Missing status' 
      });
    }
    
    const validStatuses = ['new', 'approved', 'rejected', 'ongoing', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid status' 
      });
    }

    const updatedOffer = await Offer.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    );
    
    if (!updatedOffer) {
      return res.status(404).json({ 
        success: false,
        message: 'Offer not found' 
      });
    }
    
    res.json({
      success: true,
      message: "Offer status updated",
      data: { offer: updatedOffer }
    });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error' 
    });
  }
};

// Update offer details
const updateOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    
    const updatedOffer = await Offer.findByIdAndUpdate(
      id,
      { $set: { notes: notes ?? '' } },
      { new: true }
    );
    
    if (!updatedOffer) {
      return res.status(404).json({ 
        success: false,
        message: 'Offer not found' 
      });
    }
    
    res.json({
      success: true,
      message: "Offer updated successfully",
      data: { offer: updatedOffer }
    });
  } catch (error) {
    console.error('Error updating offer:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error' 
    });
  }
};

// Delete offer
const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedOffer = await Offer.findByIdAndDelete(id);
    
    if (!deletedOffer) {
      return res.status(404).json({ 
        success: false,
        message: 'Offer not found' 
      });
    }
    
    res.json({
      success: true,
      message: "Offer deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting offer:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  createOffer,
  getAllOffers,
  updateOfferStatus,
  updateOffer,
  deleteOffer
};
