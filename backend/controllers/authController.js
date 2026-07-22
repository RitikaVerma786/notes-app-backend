const fs = require('fs');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const secretKey = process.env.JWT_SECRET_KEY;
const User = require('../models/User');

const signup = async (req, res) => {
  try{
  const {email,password,firstName,lastName} = req.body;
  console.log("sign up data ==>",email,password,firstName,lastName)
  if(!email || !password){
    return res.status(400).json({
      message:"Email and password are required"
    })
  }

    const existingUser = await User.findOne({email}); // returns promise..
    if(existingUser){

     return res.status(400).json({
        message:"User already exists . Please Login"
      })
    }
    const hashedPassword = await hashPass(password);
    console.log("hash pass...",hashedPassword)
   const user = await User.create({ firstName,lastName,email,password: hashedPassword})
  //  console.log(user)
   res.json({
     user,
     message:"User signup successfully"})
  }
  catch(err){
    console.error("Signup error:", err);
    res.status(500).json({
      message: err.message || "An error occurred during signup."
    });
  }
  //let users = [];   //to parse ans store json data from users.json file

  // fs.readFile("users.json",  async (err, data) => {
  //   if (err) {
  //     console.log("File read error");
  //   } else {
  //     users = data.toString() ? JSON.parse(data) : [];
  //     console.log("users==", users);
  //   }

  //    users.push({email:email,password:await hashPass(password)}); //push signup data came from post api

  //   fs.writeFile("users.json", JSON.stringify(users), (err) => {
  //     if (err) {
  //       return res.status(500).json({
  //         message: "error saving user",
  //       });
  //     }
  //     res.json({
  //       message: "User signed up succesfully",
  //     });
  //   });
  // });
}

const hashPass = async (password)=>{
   const hashedPassword = await  bcrypt.hash(password,10);
   console.log(hashedPassword)
   return hashedPassword;
}

const login = async (req, res) => {
  try{
  if (!req.body) {
    console.log("body is empty in login");
    return;
  }
    const { email, password } = req.body;
    console.log(req.body)
    const user = await User.findOne({email});

    if(!user){
     return res.status(404).json({
        message:"user not found"
      })
    }

    const isMatch = await bcrypt.compare(password,user.password);
    if(!isMatch){
     return res.status(404).json({
        message:"Invalid email or password!"
      })
    }
    const userInfo = {firstName:user.firstName,lastName:user.lastName,email:user.email}
    const token = await jwt.sign({id:user.id,email:email},secretKey,{expiresIn:"1h"})
    console.log("inside login user id...",user.id)
    res.json({
      message:"user login successfully",
      token:token,
      userInfo: userInfo  
      
    })

  }catch(err){
    console.error("Login error:", err);
    return res.status(500).json({
      message: err.message || "An error occurred during login."
    });
  }
}

module.exports = {signup, login};