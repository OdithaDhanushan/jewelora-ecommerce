const express = require("express");
const router = express.Router();
const User = require("../Models/UserModel");

//get all users
const getAllUsers = async (req, res, next) => {

    let Users;
    //get all users
    try{
        Users = await User.find();
    }catch (err){
        console.log(err);
    }
    //users not found
    if (!Users){
        return res.status(404).json({message:"user not found"});
    }
    //display all users
    return res.status(200).json({Users});
};

//data insert
const addUsers = async (req, res, next) => {
    const { name, address, email, contact } = req.body;

    if (!name || !address || !email || !contact) {
        return res.status(400).json({ message: "All fields are required" });
    }

    let user;
    try {
        user = new User({ name, address, email, contact });
        await user.save();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error inserting user", error: err.message });
    }
    return res.status(201).json({ user });
};
// get by ID
const getById = async (req, res, next) => {
    
    const id = req.params.id;
    
    let Users;

    try{
        Users = await User.findById(id);
    }catch (err){
        console.log(err);
    }
    //not available users 
    if (!Users){
        return res.status(404).json({message: "user not available"});
    }
    return res.status(200).json({Users});
};
//update user details
const updateUser = async (req, res, next) => {
    const id = req.params.id;
    const { name, address, email, contact } = req.body;

    console.log("Update request for ID:", id);
    console.log("Request body:", req.body);

    let user;

    try {
        user = await User.findByIdAndUpdate(
            id,
            { name, address, email, contact },
            { new: true }
        );
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error" });
    }
    if (!user) {
        return res.status(404).json({ message: "unable to update user details" });
    }
    return res.status(200).json({ user });
};
//delete user details
const deleteUser = async (req, res, next) => {
    
    const id = req.params.id;

    let Users;

    try{
        Users = await User.findByIdAndDelete(id)
    }catch (err){
        console.log(err);
    }
    if (!Users){
        return res.status(404).json({message: "unable to delete user details"});
    }
    return res.status(200).json({Users});
};

// http://localhost:3000/Users


// Registration
exports.register = async (req, res) => {
    const { firstName, lastName, email, password, phone } = req.body;
    if (!firstName || !lastName || !email || !password || !phone) {
        return res.status(400).json({ message: "All fields required" });
    }
    try {
        const existing = await User.findOne({ email });
        if (existing) return res.status(409).json({ message: "Email already exists" });
        const hash = await bcrypt.hash(password, 10);
        const user = new User({ firstName, lastName, email, password: hash, phone });
        await user.save();
        return res.status(201).json({ user });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Login (JWT)
exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: "Invalid credentials" });
        const token = jwt.sign({ id: user._id, email: user.email }, "your_jwt_secret", { expiresIn: "1d" });
        return res.status(200).json({ token, user });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Edit profile
exports.editProfile = async (req, res) => {
    const id = req.params.id;
    const updates = req.body;
    try {
        const user = await User.findByIdAndUpdate(id, updates, { new: true });
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.status(200).json({ user });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Password reset (token-based, simplified)
exports.resetPassword = async (req, res) => {
    const { email, newPassword } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        return res.status(200).json({ message: "Password reset successful" });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Dashboard
exports.getDashboard = async (req, res) => {
    const id = req.params.id;
    try {
        const user = await User.findById(id).select('-password');
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.status(200).json({ user });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Purchase history
exports.getPurchaseHistory = async (req, res) => {
    const id = req.params.id;
    try {
        const user = await User.findById(id).populate('purchaseHistory');
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.status(200).json({ history: user.purchaseHistory });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Addresses
exports.getAddresses = async (req, res) => {
    const id = req.params.id;
    try {
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.status(200).json({ addresses: user.addresses });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
exports.addAddress = async (req, res) => {
    const id = req.params.id;
    const address = req.body;
    try {
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });
        user.addresses.push(address);
        await user.save();
        return res.status(201).json({ addresses: user.addresses });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// Wishlist
exports.getWishlist = async (req, res) => {
    const id = req.params.id;
    try {
        const user = await User.findById(id).populate('wishlist');
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.status(200).json({ wishlist: user.wishlist });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
exports.addToWishlist = async (req, res) => {
    const id = req.params.id;
    const { productId } = req.body;
    try {
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });
        user.wishlist.push(productId);
        await user.save();
        return res.status(201).json({ wishlist: user.wishlist });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
exports.removeFromWishlist = async (req, res) => {
    const id = req.params.id;
    const itemId = req.params.itemId;
    try {
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "User not found" });
        user.wishlist = user.wishlist.filter(item => item.toString() !== itemId);
        await user.save();
        return res.status(200).json({ wishlist: user.wishlist });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

exports.getAllUsers = getAllUsers;
exports.addUsers = addUsers;
exports.getById = getById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;

