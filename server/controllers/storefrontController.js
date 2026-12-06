import Business from "../models/Business.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { hasPremiumAccess } from "../utils/subscriptionAccess.js";

const requireBusiness = async (userId) => Business.findOne({ ownerId: userId });

// GET /api/storefront/manage/access — protected; tells the signed-in owner whether
// they can manage a storefront without exposing subscription internals.
export const getStorefrontAccess = async (req, res) => {
  try {
    const business = await requireBusiness(req.user._id);
    if (!business) {
      return res.status(404).json({
        success: false,
        message: "No business found for this account",
      });
    }

    const premium = await hasPremiumAccess({
      businessId: business._id,
      userEmail: req.user.email,
    });

    res.json({
      success: true,
      premium,
      storefrontEnabled: premium ? business.storefrontEnabled : false,
      slug: premium ? business.slug : null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/storefront/manage/toggle — protected; Premium owners control visibility.
export const toggleStorefront = async (req, res) => {
  try {
    const business = await requireBusiness(req.user._id);
    if (!business) {
      return res.status(404).json({
        success: false,
        message: "No business found for this account",
      });
    }

    const premium = await hasPremiumAccess({
      businessId: business._id,
      userEmail: req.user.email,
    });
    if (!premium) {
      return res.status(403).json({
        success: false,
        code: "PREMIUM_REQUIRED",
        message: "Storefront is available to Premium workspaces.",
      });
    }

    if (typeof req.body?.enabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Provide a valid storefront enabled status.",
      });
    }

    business.storefrontEnabled = req.body.enabled;
    await business.save();
    res.json({ success: true, business });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/storefront/:slug — public, but only active Premium storefronts
// that the owner has explicitly switched on are visible to visitors.
export const getStorefront = async (req, res) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug }).select(
      "ownerId name slug logo slogan description category phone whatsappNumber email address city state storefrontEnabled",
    );

    if (!business || !business.storefrontEnabled) {
      return res.status(404).json({
        success: false,
        message: "This storefront is not available",
      });
    }

    const owner = await User.findById(business.ownerId).select("email").lean();
    const premium = await hasPremiumAccess({
      businessId: business._id,
      userEmail: owner?.email,
    });

    if (!premium) {
      return res.status(404).json({
        success: false,
        message: "This storefront is not available",
      });
    }

    const products = await Product.find({ businessId: business._id }).select(
      "name price quantity category image",
    );
    const publicBusiness = business.toObject();
    delete publicBusiness.ownerId;

    res.json({ success: true, business: publicBusiness, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
