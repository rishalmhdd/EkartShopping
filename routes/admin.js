var express = require('express');
var router = express.Router();
var productHelper = require('./../helpers/product-helpers');

// ================= Dashboard & Products =================

// Dashboard (View All Products)
router.get('/', (req, res) => {
  productHelper.getAllProducts().then((products) => {
    res.render('admin/view-products', { products, admin: true });
  });
});

// Add Product Page
router.get('/add-product', (req, res) => {
  res.render('admin/add-product');
});

// Add Product POST
router.post('/add-product', (req, res) => {
  let product = req.body;
  let image = req.files ? req.files.image : null;

  productHelper.addProduct(product, (id) => {
    if (image) {
      image.mv('./public/product-images/' + id + '.jpg', (err, done) => {
        if (!err) {
          res.redirect("/admin");
        } else {
          console.log(err);
        }
      });
    } else {
      res.redirect("/admin");
    }
  });
});

// Delete Product
router.get('/delete-product/:id', (req, res) => {
  let productId = req.params.id;
  productHelper.deleteProductById(productId).then(() => {
    res.redirect('/admin');
  });
});

// Edit Product Page
router.get('/edit-product/:id', async (req, res) => {
  let product = await productHelper.getProductsDetail(req.params.id);
  res.render('admin/edit-product', { product });
});

// Edit Product POST
router.post('/edit-product/:id', (req, res) => {
  let id = req.params.id;

  productHelper.updateProduct(id, req.body).then(() => {
    if (req.files && req.files.image) {
      let image = req.files.image;
      image.mv('./public/product-images/' + id + '.jpg', (err) => {
        if (err) {
          console.log("Image upload error:", err);
          return res.status(500).send("Image upload failed");
        }
        res.redirect('/admin');
      });
    } else {
      res.redirect('/admin');
    }
  });
});

// View All Users
router.get('/users', async (req, res) => {
  let users = await productHelper.getAllUsers();
  res.render('admin/view-users', { admin: true, users });
});

// View All Orders
router.get('/orders', async (req, res) => {
  let orders = await productHelper.getAllOrders();
  res.render('admin/view-orders', { admin: true, orders });
});

module.exports = router;
