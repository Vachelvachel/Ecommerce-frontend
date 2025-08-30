import React, { useState, useEffect } from 'react';
import { Box, Container, Paper, TextField, Button, Typography } from '@mui/material';

export default function Product() {
  const paperStyle = { padding: '20px', margin: '20px auto', maxWidth: 400 };

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

const fetchProducts = async () => {
  try {
    const token = localStorage.getItem('jwtToken');
    if (!token) throw new Error('Not logged in');
    const resp = await fetch('http://localhost:8080/product/getAll', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`HTTP ${resp.status} ${resp.statusText} - ${text || 'no body'}`);
    }
    const ct = resp.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await resp.json() : [];
    setProducts(data);
  } catch (err) {
    console.error("Failed to load products:", err);
  }
};

useEffect(() => {
  fetchProducts();
}, []);

  const handleAddProduct = async() => {
    if (!name || !price) return;

    const newProduct = {
      name,
      price
    };

    const response = await fetch('http://localhost:8080/product/add', {
      method: 'POST',
      // headers: { 'Content-Type': 'application/json',
      //   'Authorization': 'Basic ' + btoa('admin:admin')
      //  },
      body: JSON.stringify(newProduct),
    }).then(()=> {
      console.log('New product added: '+newProduct)
    })

    setProducts([...products, newProduct]);
    setName('');
    setPrice('');
  };

  const handleDeleteProduct = async (id) => {
    try {
      await fetch(`http://localhost:8080/product/delete/${id}`, {
        method: 'DELETE',
        // headers: {
        //   'Authorization': 'Basic ' + btoa('admin:admin')
        // }
      });
      fetchProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.price.toString().includes(searchTerm)
  );

  return (
    <Container>
      {/* Adding product lists */}
      <Paper elevation={3} sx={paperStyle}>
        <Typography variant="h5" color="primary" gutterBottom>
          <u>Add Product</u>
        </Typography>

        <Box
          component="form"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            mt: 2,
          }}
          noValidate
          autoComplete="off"
        >
          <TextField
            label="Product Name"
            variant="outlined"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Product Price"
            variant="outlined"
            fullWidth
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <Button variant="contained" color="secondary" onClick={handleAddProduct}>
            Add Product
          </Button>
        </Box>
      </Paper>

      {/* product list*/}
      <Typography variant="h5" sx={{ mt: 3 }}>
        Product List
      </Typography>

      <TextField
        label="Search Products"
        variant="outlined"
        fullWidth
        sx={{ mb: 2 }}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <Paper elevation={3} sx={paperStyle}>
        {products.length === 0 ? (
          <Typography variant="body1" color="text.secondary">
            No products added yet.
          </Typography>
        ) : (
          filteredProducts.map((product) => (
            <Paper
              key={product.id}
              elevation={6}
              sx={{ margin: '10px', padding: '15px', textAlign: 'left' }}
            >
              <strong>Id:</strong> {product.id}
              <br />
              <strong>Name:</strong> {product.name}
              <br />
              <strong>Price:</strong> ${product.price}
            </Paper>
          ))
        )}
      </Paper>
    </Container>
  );
}

