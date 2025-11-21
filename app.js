const express = require('express');
const mongoose = require('mongoose');
const config = require('./config');
const jwt = require('./jwt')
const User = require('./user');

const { Access_Token,Refresh_Token } = config;
const bcrypt = require('bcrypt');

const generateAccessToken = (user) =>
    jwt.sign({id:user.id}, Access_Token, {expriesIn :'1m'});

const generaterefreshToken = (user)=>
    jwt.sign({id:user.id}, Refresh_Token, {expriesIn : '7d'})



const app = express();
app.use(express.json());

app.get('/',async(req,res)=>{
    let data = await User.find();
    console.log(data);
    res.send(data);
});

app.post('/register',async(req,res)=>{
    const {email, username, password} = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
        email,
        username,
        password: hashed
    })
    res.json({message : 'User Registered Successfully'});
});

app.post('/login',async(req,res)=>{
    const {email, password} = req.body;
    const user = await User.findOne({email});
    if(!user) return
    res.json(400).json({message : 'User Not Found'});

    const valid = await
    bcrypt.compare(password, user.password);

    if(!valid) return 
    res.status(400).json({message : 'Invalid Password'});

    const accessToken = generateAccessToken(user);
    const refreshToken = generaterefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();
    res.json({accessToken, resfreshToken});
});



app.post('/refresh-token',async(req,res)=>{
   const { token} = req.body;
   if(!token) return
   res.status(401).json({message : 'Token Not Provided'});
   const existingUser = await User.findOne({refreshToken : token});
   if(!existingUser) return
   res.status(403).json({message : 'Invalid Refresh Token'});
   jwt.verify(token, Refresh_Token, async(err, userData) =>{
    if(err) return
    res.status(403).json({message : 'Invalid Refresh Token'});
    const accessToken = generateAccessToken(existingUser);
    res.json({accessToken});

   })
});

const PORT = 3000;

app.listen(3000,()=>{
    console.log(`Server is running on port ${PORT}`);
});
