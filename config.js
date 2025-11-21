const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('./config');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/mydatabase')
.then(()=>{
    console.log("MongoDB Connected");
})
.catch((err)=>{
    console.log(err);
})
