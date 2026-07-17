import ContactInfo from "../models/ContactInfo.js";

// @desc    Get site settings singleton
// @route   GET /api/settings
// @access  Public
export const getSettings = async (req, res) => {
  try {
    let settings = await ContactInfo.findOne({});
    if (!settings) {
      // Create default settings if none exists
      settings = await ContactInfo.create({
        shopName: "Shanvik Enterprises",
        phone: "+91 90000 00000",
        whatsapp: "+91 90000 00000",
        email: "contact@shanvikenterprises.in",
        address: "Shop No. 1, Main Road, Your City, India",
        hours: "Mon–Sat, 9:00 AM – 8:00 PM",
        instagram: "https://instagram.com/",
        facebook: "https://facebook.com/",
        youtube: "https://youtube.com/",
        map_embed_url: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.0!2d77.5946!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sYour+Shop!5e0!3m2!1sen!2sin!4v1700000000000",
      });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update/Upsert site settings
// @route   POST /api/settings or PUT /api/settings
// @access  Private/Admin
export const updateSettings = async (req, res) => {
  const {
    shopName,
    phone,
    whatsapp,
    email,
    address,
    hours,
    instagram,
    facebook,
    youtube,
    map_embed_url,
  } = req.body;

  try {
    let settings = await ContactInfo.findOne({});
    if (!settings) {
      settings = new ContactInfo({});
    }

    settings.shopName = shopName !== undefined ? shopName : settings.shopName;
    settings.phone = phone !== undefined ? phone : settings.phone;
    settings.whatsapp = whatsapp !== undefined ? whatsapp : settings.whatsapp;
    settings.email = email !== undefined ? email : settings.email;
    settings.address = address !== undefined ? address : settings.address;
    settings.hours = hours !== undefined ? hours : settings.hours;
    settings.instagram = instagram !== undefined ? instagram : settings.instagram;
    settings.facebook = facebook !== undefined ? facebook : settings.facebook;
    settings.youtube = youtube !== undefined ? youtube : settings.youtube;
    
    if (map_embed_url !== undefined) {
      let cleanUrl = map_embed_url;
      if (map_embed_url && map_embed_url.includes('src="')) {
        const match = map_embed_url.match(/src="([^"]+)"/);
        if (match && match[1]) {
          cleanUrl = match[1];
        }
      }
      settings.map_embed_url = cleanUrl;
    }

    const updatedSettings = await settings.save();
    res.json(updatedSettings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
