var db=require('../config/connection')
var collection=require('../config/collections')
const {ObjectId}=require('mongodb')

module.exports={
    addProduct:(product,callback)=>{
        console.log(product);
        db.get().collection(collection.PRODUCT_COLLECTION).insertOne(product).then((data)=>{
            callback(data.insertedId)

        })
        
        

    },
    getAllProducts:()=>{
        return new Promise(async(resolve,reject)=>{
            let product=await db.get().collection(collection.PRODUCT_COLLECTION).find().toArray()
            resolve(product)
        })
    },
    deleteProductById:(productId)=>{
        return new Promise((resolve,reject)=>{
            console.log(productId);
            console.log(new ObjectId(productId));

            db.get().collection(collection.PRODUCT_COLLECTION).deleteOne({_id:new ObjectId(productId)}).then((response)=>{
                resolve(response)
            })
        })
    },
    getProductsDetail: (proId) => {
    return new Promise((resolve, reject) => {
        db.get()
          .collection(collection.PRODUCT_COLLECTION)
          .findOne({ _id: new ObjectId(proId) })
          .then((product) => {
              resolve(product);
          })
          .catch((err) => reject(err));
    });
},
    updateProduct:(proId,proDetails)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.PRODUCT_COLLECTION).updateOne({_id:new ObjectId(proId)},{$set:{
                name:proDetails.name,
                category:proDetails.category,
                price:proDetails.price,
                description:proDetails.description
            }}).then((response)=>{
                resolve(response)
            })
        })
    },
    getAllUsers: ()=>{
        return new Promise((resolve,reject)=>{
          let users=  db.get().collection(collection.USER_COLLECTION).find().toArray()
          resolve(users)

        })
    },
    getAllOrders: ()=>{
        return new Promise((resolve,reject)=>{
            let orders=db.get().collection(collection.ORDER_COLLECTION).find().toArray();
            resolve(orders)
        })
    }
}