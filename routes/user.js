var express = require('express');
var router = express.Router();
var productHelper=require('./../helpers/product-helpers')
const userHelper=require('../helpers/user-helpers')

const verifyLogin = (req, res, next) => {
  if (req.session.user && req.session.user.loggedIn) {
    next();
  } else {
    res.redirect('/login');
  }
};




/* GET home page. */
router.get('/', async function (req, res, next) {
  let user = req.session.user
  let cartCount = null
  if(req.session.user){
    cartCount = await userHelper.getCartCount(req.session.user._id)

  }
    

  productHelper.getAllProducts().then((products) => {
    console.log(products)

    res.render('user/view-products', { products, user, cartCount })
  })
})

router.get('/login', (req,res)=>{
  if (req.session.user){
    res.redirect('/')
  }else{
    res.render('user/login',{"loginErr":req.session.userloginErr})
    req.session.userloginErr=false
  }
  
})
router.get('/signup', (req,res)=>{
  res.render('user/signup')
})
router.post('/signup', (req,res)=>{
  userHelper.doSignup(req.body).then((response)=>{
    console.log(req.body);
    req.session.user=response
    req.session.user.loggedIn=true
    res.redirect('/')

  })
  

})
router.post('/login',(req,res)=>{
  userHelper.doLogin(req.body).then((response)=>{
    console.log("Login Response:", response)
    if(response.status){
      req.session.user=response.user
      req.session.user.loggedIn=true
     
      res.redirect('/')

    }else{
      req.session.userloginErr="Invaild username or passsword"
      res.redirect('/login')
    }
  })

})
router.get('/logout',(req,res)=>{
  req.session.user=null
  // req.session.userLoggedIn=false
  res.redirect('/')
})
router.get('/cart',verifyLogin,async(req,res)=>{
  let products=await userHelper.getCartProducts(req.session.user._id)
  let totalValue=0
  if (productHelper.length>0){
    totalValue= await userHelper.getTotalAmount(req.session.user._id)
  }
  console.log(products);
  let user=req.session.user._id
  res.render('user/cart',{products,user:req.session.user,totalValue})
})

router.get('/add-to-cart/:id',(req,res)=>{
  console.log('api call');
  
  userHelper.addToCart(req.params.id,req.session.user._id).then(()=>{
     res.json({status:true})
  })

})

router.post('/change-product-quantity',(req,res,next)=>{
  userHelper.changeProductQuantity(req.body).then(async(response)=>{
     response.total=await userHelper.getTotalAmount(req.body.user)
    res.json(response)

  })

})
router.get('/place-order',verifyLogin,async(req,res)=>{
  let total=await userHelper.getTotalAmount(req.session.user._id)

  res.render('user/place-order',{total,user:req.session.user})
  
})
router.post('/place-order', async (req, res) => {
  let products = await userHelper.getCartProductList(req.body.userId)
  let totalPrice = await userHelper.getTotalAmount(req.body.userId)

  userHelper.placeOrder(req.body, products, totalPrice).then((orderId) => {
    if (req.body['payment-method'] === 'COD') {
      // ✅ For COD, just redirect success
      res.json({ codSuccess: true })
    } else {
      // ✅ For ONLINE, create Razorpay order
      userHelper.generateRazorpay(orderId, totalPrice * 100).then((response) => {
        res.json(response)
      })
    }
  })
})
router.get('/order-success',(req,res)=>{
  res.render('user/order-success',{user:req.session.user})
})
router.get('/orders', async(req,res)=>{
  let order=await userHelper.getUserOrders(req.session.user._id)
  res.render('user/orders',{user:req.session.user,order})
})
router.get('/view-order-product/:id', async (req,res)=>{
  let products = await userHelper.getOrderProducts(req.params.id)
  res.render('user/view-order-product', {user:req.session.user, products})
})

router.post('/verify-payment',(req,res)=>{
  console.log(req.body);
  userHelper.changePaymentStatus(req.body['order[reciept]]']).then(()=>{
    res.json({status:true})
  }).catch((err)=>{
  console.log(err);
  res.json({status:false,errMsg:''})
  
})
  
})



module.exports = router;
