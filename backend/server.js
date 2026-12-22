import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {moods, recipes} from './recipes.js';

const app = express();
const {MONGO_URI, JWT_SECRET, CLIENT_ORIGIN='http://localhost:5173', PORT=5000} = process.env;
if (!MONGO_URI || !JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith('replace_this')) {
  console.error('Set MONGO_URI and a random JWT_SECRET (32+ characters) in backend/.env.');
  process.exit(1);
}
app.use(helmet());
app.use(cors({origin:CLIENT_ORIGIN}));
app.use(express.json({limit:'32kb'}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:50,standardHeaders:true,legacyHeaders:false,message:{message:'Too many attempts. Try again later.'}}));

const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,maxLength:80},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true,maxLength:254},
  passwordHash:{type:String,required:true,select:false}
},{timestamps:true});
const recipeSchema = new mongoose.Schema({
  slug:{type:String,required:true,unique:true},
  name:String,moods:[String],cuisine:String,diet:String,time:Number,price:Number,
  description:String,ingredients:[String],steps:[String],emoji:String
},{timestamps:true});
recipeSchema.index({moods:1});
recipeSchema.index({name:'text',description:'text',cuisine:'text',ingredients:'text'});
const orderSchema = new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  items:[{recipe:{type:mongoose.Schema.Types.ObjectId,ref:'Recipe'},name:String,price:Number,quantity:Number}],
  total:{type:Number,required:true},
  status:{type:String,default:'Placed'}
},{timestamps:true});
orderSchema.index({user:1,createdAt:-1});
const User=mongoose.model('User',userSchema);
const Recipe=mongoose.model('Recipe',recipeSchema);
const Order=mongoose.model('Order',orderSchema);

const route = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const publicUser = ({_id,name,email}) => ({id:_id,name,email});
const tokenFor = user => jwt.sign({sub:String(user._id)},JWT_SECRET,{expiresIn:'8h',algorithm:'HS256'});
const validEmail = email => typeof email==='string' && email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
function auth(req,res,next){
  const [scheme,token] = (req.headers.authorization || '').split(' ');
  if(scheme!=='Bearer'||!token) return res.status(401).json({message:'Please sign in.'});
  try {
    const claims=jwt.verify(token,JWT_SECRET,{algorithms:['HS256']});
    if(!mongoose.isValidObjectId(claims.sub)) throw Error('Invalid user');
    req.userId=claims.sub; next();
  } catch {res.status(401).json({message:'Session expired or invalid. Please sign in again.'});}
}

app.get('/api/health',(_req,res)=>res.json({status:'ok',database:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.get('/api/moods',(_req,res)=>res.json(moods));
app.post('/api/auth/register',route(async(req,res)=>{
  const {name,email,password}=req.body || {};
  if(typeof name!=='string'||!name.trim()||name.trim().length>80||!validEmail(email)||typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72)
    return res.status(400).json({message:'Enter a name, valid email and password of at least 8 characters (max 72 bytes).'});
  const normalized=email.trim().toLowerCase();
  if(await User.exists({email:normalized})) return res.status(409).json({message:'Email already registered.'});
  const user=await User.create({name:name.trim(),email:normalized,passwordHash:await bcrypt.hash(password,12)});
  res.status(201).json({user:publicUser(user),token:tokenFor(user)});
}));
app.post('/api/auth/login',route(async(req,res)=>{
  const {email,password}=req.body || {};
  if(!validEmail(email)||typeof password!=='string'||Buffer.byteLength(password)>72) return res.status(400).json({message:'Enter valid credentials.'});
  const user=await User.findOne({email:email.trim().toLowerCase()}).select('+passwordHash');
  if(!user||!(await bcrypt.compare(password,user.passwordHash))) return res.status(401).json({message:'Incorrect email or password.'});
  res.json({user:publicUser(user),token:tokenFor(user)});
}));
app.get('/api/recipes',route(async(req,res)=>{
  const {mood='',search='',diet=''}=req.query;
  if(typeof mood!=='string'||typeof search!=='string'||typeof diet!=='string'||search.length>100||
    (mood&&!moods.some(m=>m.name===mood))||(diet&&!['Vegetarian','Non-vegetarian'].includes(diet)))
    return res.status(400).json({message:'Invalid filter.'});
  const filter={};
  if(mood) filter.moods=mood;
  if(diet) filter.diet=diet;
  if(search.trim()) filter.$text={$search:search.trim()};
  const results=await Recipe.find(filter).sort({name:1}).limit(100).lean();
  res.json(results);
}));
app.get('/api/recipes/:id',route(async(req,res)=>{
  if(!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({message:'Invalid recipe ID.'});
  const recipe=await Recipe.findById(req.params.id).lean();
  if(!recipe) return res.status(404).json({message:'Recipe not found.'});
  res.json(recipe);
}));
app.post('/api/orders',auth,route(async(req,res)=>{
  const items=req.body?.items;
  if(!Array.isArray(items)||!items.length||items.length>25||items.some(i=>!i||!mongoose.isValidObjectId(i.recipeId)||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>10))
    return res.status(400).json({message:'Invalid cart.'});
  if(new Set(items.map(i=>String(i.recipeId))).size!==items.length) return res.status(400).json({message:'Duplicate cart items.'});
  const found=await Recipe.find({_id:{$in:items.map(i=>i.recipeId)}}).lean();
  if(found.length!==items.length) return res.status(400).json({message:'An item is no longer available.'});
  const orderItems=items.map(i=>{
    const r=found.find(r=>String(r._id)===String(i.recipeId));
    return {recipe:r._id,name:r.name,price:r.price,quantity:i.quantity};
  });
  const total=orderItems.reduce((sum,i)=>sum+i.price*i.quantity,0);
  const order=await Order.create({user:req.userId,items:orderItems,total});
  res.status(201).json(order);
}));
app.get('/api/orders',auth,route(async(req,res)=>{
  res.json(await Order.find({user:req.userId}).sort({createdAt:-1}).limit(100).lean());
}));
app.use((_req,res)=>res.status(404).json({message:'Endpoint not found.'}));
app.use((err,_req,res,_next)=>{
  if(err.code===11000) return res.status(409).json({message:'This record already exists.'});
  if(err.name==='ValidationError'||err.type==='entity.parse.failed') return res.status(400).json({message:'Invalid data.'});
  console.error(err.message);
  res.status(500).json({message:'Server error. Please try again.'});
});
async function start(){
  await mongoose.connect(MONGO_URI,{serverSelectionTimeoutMS:10000});
  await Promise.all([User.init(),Recipe.init(),Order.init()]);
  await Recipe.bulkWrite(recipes.map(recipe=>({updateOne:{filter:{slug:recipe.slug},update:{$setOnInsert:recipe},upsert:true}})));
  app.listen(PORT,()=>console.log('MoodBite API running at http://localhost:'+PORT));
}
start().catch(err=>{console.error('Startup failed:',err.message);process.exit(1);});
