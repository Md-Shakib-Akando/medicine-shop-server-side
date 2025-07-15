
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
app.use(cors());
app.use(express.json());







const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.2w1crbt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const db = client.db('Medicine-shop-server')
        const userCollection = db.collection('users')
        const medicineCollection = db.collection('medicine')
        const categoryCollection = db.collection('categories');
        const advertisementCollection = db.collection('banner');
        const cartCollection = db.collection('cats');


        app.get('/users', async (req, res) => {
            const result = await userCollection.find().toArray()
            res.send(result)
        })

        app.get('/users/role/:email', async (req, res) => {
            const email = req.params.email;
            const user = await userCollection.findOne({ userEmail: email });
            if (!user) {
                return res.status(404).send({ message: 'User not found' });
            }
            res.send({ userRole: user.userRole || 'user' });
        });

        app.get('/medicines', async (req, res) => {

            const result = await medicineCollection.find().toArray()
            res.send(result)
        })

        app.get('/categories', async (req, res) => {
            const categories = await categoryCollection.find().toArray();
            res.send(categories);
        });

        app.get('/medicines/category/:name', async (req, res) => {
            const categoryName = req.params.name;
            const result = await medicineCollection.find({ category: categoryName }).toArray();
            res.send(result);
        });

        app.get('/medicines/latest', async (req, res) => {
            try {
                const medicines = await medicineCollection
                    .find()
                    .sort({ createdAt: -1 })
                    .limit(8)
                    .toArray();
                res.send(medicines);
            } catch (error) {
                res.status(500).send({ message: 'Server Error' });
            }
        });

        app.get('/advertisements', async (req, res) => {
            const result = await advertisementCollection.find().toArray();
            res.send(result);
        });

        app.get('/advertisements/seller/:email', async (req, res) => {
            const email = req.params.email;
            const result = await advertisementCollection.find({ sellerEmail: email }).toArray();
            res.send(result);
        });
        app.get('/advertisements/approved', async (req, res) => {
            const result = await advertisementCollection.find({ status: true }).toArray();
            res.send(result);
        });
        app.get('/cart', async (req, res) => {
            const result = await cartCollection.find().toArray();
            res.send(result);
        });
        app.get('/cart/:email', async (req, res) => {
            const email = req.params.email;
            const result = await cartCollection.find({ userEmail: email }).toArray()
            res.send(result)
        });

        app.delete('/advertisements/:id', async (req, res) => {
            const id = req.params.id
            const result = await advertisementCollection.deleteOne({ _id: new ObjectId(id) })
            res.send(result)
        })

        app.delete('/medicines/:id', async (req, res) => {
            const id = req.params.id
            const result = await medicineCollection.deleteOne({ _id: new ObjectId(id) })
            res.send(result)
        })
        app.delete('/categories/:id', async (req, res) => {
            const id = req.params.id
            const result = await categoryCollection.deleteOne({ _id: new ObjectId(id) })
            res.send(result)
        })

        app.delete('/cart/clear/:email', async (req, res) => {
            const email = req.params.email;
            const result = await cartCollection.deleteMany({ userEmail: email });
            res.send(result);
        });

        app.delete('/cart/:id', async (req, res) => {
            const id = req.params.id;
            const result = await cartCollection.deleteOne({ _id: new ObjectId(id) });
            res.send(result);
        });




        app.post('/medicines', async (req, res) => {
            const newMedicine = req.body
            newMedicine.createdAt = new Date();
            const result = await medicineCollection.insertOne(newMedicine)
            res.send(result)
        })



        app.post('/categories', async (req, res) => {
            const category = req.body;

            if (!category.name || !category.image) {
                return res.status(400).json({ message: 'Category name and image are required.' });
            }

            const result = await categoryCollection.insertOne(category);
            res.send(result);
        });

        app.post('/users', async (req, res) => {
            const usersBody = req.body

            const query = { userEmail: usersBody.userEmail }
            const existingUser = await userCollection.findOne(query)
            if (existingUser) {
                return res.send({ message: 'user already exists', insertedId: null })
            }

            const result = await userCollection.insertOne(usersBody)
            res.send(result)
        })

        app.post('/advertisements', async (req, res) => {
            const addData = req.body;

            const result = await advertisementCollection.insertOne(addData);
            res.send(result);
        });

        app.post('/cart', async (req, res) => {
            const cartItem = req.body;
            const existingItem = await cartCollection.findOne({
                userEmail: cartItem.userEmail,
                medicineId: cartItem.medicineId
            });

            if (existingItem) {
                return res.send({ exists: true, message: 'Already in cart' });
            }

            const result = await cartCollection.insertOne(cartItem);
            res.send(result);
        });


        app.patch('/advertisements/:id', async (req, res) => {
            const id = req.params.id;
            const { status } = req.body;

            const result = await advertisementCollection.updateOne(
                { _id: new ObjectId(id) },
                { $set: { status } }
            );
            res.send(result);
        });

        app.put('/medicines/:id', async (req, res) => {
            const { id } = req.params;
            const updatedMedicine = req.body;

            const result = await medicineCollection.updateOne(
                { _id: new ObjectId(id) },
                {
                    $set: {
                        itemName: updatedMedicine.itemName,
                        genericName: updatedMedicine.genericName,
                        description: updatedMedicine.description,
                        category: updatedMedicine.category,
                        company: updatedMedicine.company,
                        massUnit: updatedMedicine.massUnit,
                        price: updatedMedicine.price,
                        discount: updatedMedicine.discount,
                        image: updatedMedicine.image,
                    }
                }
            );

            res.send(result);
        });


        app.put('/users/:id/role', async (req, res) => {
            const { id } = req.params;
            const { role } = req.body;

            if (!['user', 'seller'].includes(role)) {
                return res.status(400).json({ message: 'Invalid role' });
            }

            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: {
                    userRole: role
                }
            };

            const result = await userCollection.updateOne(filter, updateDoc);
            if (result.modifiedCount === 0) {
                return res.status(404).json({ message: 'User not found or role already set' });
            }

            res.json({ message: 'Role updated successfully' });
        });

        app.patch('/users/:email', async (req, res) => {
            const email = req.params.email;
            const { userName, userphoto } = req.body;

            const result = await userCollection.updateOne(
                { userEmail: email },
                {
                    $set: {
                        userName,
                        userphoto
                    }
                }
            );

            res.send(result);
        });

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Server is running...');
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
