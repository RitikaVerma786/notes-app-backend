const mongoose = require("mongoose");
const fs = require('fs');
const User = require("../models/User");
const path = require('path');
const bcrypt = require("bcrypt");

const getUserInfo = async (req, res) => {
  try {
    console.log("*******user Info request recieved ******");
    const { id } = req.user;
    console.log("userId==>", id);
    const userInfo = await User.findById(id);
    if (!userInfo) {  
      return res.status(404).json({
        message: "User not found!",
      });
    }
    const info = { 
      firstName: userInfo?.firstName,
      lastName: userInfo?.lastName,
      email: userInfo?.email,
      profilePic:userInfo?.profilePic
    };

    res.json({
      userInfo: info
    });
    }
     catch(err) {
    res.json({
      message: err,
    });
  }
}

const userProfile = async (req,res)=>{
  try{
    const {id} = req.user;
    const user = await User.findById(id);
    if(req.file && user){
      const oldImage = user.profilePic;
      if(oldImage){
        console.log("oldImage....")
        const oldPath =  path.join(__dirname,"../uploads",oldImage);
        console.log("oldPath===>",oldPath)
        if(fs.existsSync(oldPath)){
          console.log('file deleted..');
          fs.unlinkSync(oldPath);
        }
      }
    }
    console.log("user PRofile request",req.body)
    const profilePic =  req.file ? req.file.filename : null;
    console.log("profile photo inside user profile ==>",profilePic)

     const userInfo = await User.findByIdAndUpdate(id,{profilePic},{new:true});
    console.log(user);
    if(!user){
      return res.status(404).json({
        message:"User not found"
      });
    }
    res.json({
      userProfile:userInfo.profilePic
    })
  }catch(err){    
    res.json({
      message:err
    })
  }
}

const updateUserInfo = async (req, res) => {
  try {
    const { id } = req.user;
    const { firstName, lastName, email } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser._id.toString() !== id) {
      return res.status(400).json({ message: "Email is already taken by another account" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { firstName, lastName, email },
      { new: true }
    );

    res.json({
      message: "Profile updated successfully!",
      userInfo: {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        profilePic: updatedUser.profilePic
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "An error occurred" });
  }
};

const changePassword = async (req, res) => {
  try {
    const { id } = req.user;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect current password" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password updated successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "An error occurred" });
  }
};

module.exports = { getUserInfo, userProfile, updateUserInfo, changePassword };
