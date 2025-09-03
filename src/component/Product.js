import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Container, 
  Paper, 
  TextField, 
  Button, 
  Typography,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Grid,
  Pagination,
  InputAdornment,
  IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

export default function Product() {
  const paperStyle = { padding: '20px', margin: '20px auto', maxWidth: 1200 };

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

const fetchProducts = React.useCallback(async () => {
  try {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      console.error('Not logged in');
      return;
    }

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
    setProducts(data.map(product => ({
      ...product,
      image: product.image || 'https://via.placeholder.com/150'
    })));
  } catch (err) {
    console.error("Failed to load products:", err);
  }
}, []);

useEffect(() => {
  fetchProducts();
}, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    console.log('handleAddProduct triggered');
    if (!name || !price) {
      console.error('Name or price is missing');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No JWT token found');
      window.location.href = '/';
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('price', price);
    formData.append('description', description);
    if (image) {
      formData.append('image', image);
    }

    // Log FormData entries
    console.log('FormData entries:');
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    try {
      console.log('Sending request to backend...');
      const response = await fetch('http://localhost:8080/product/add', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      console.log('Response status:', response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Backend error:', errorText);
        throw new Error(`Failed to add product: ${errorText}`);
      }

      const result = await response.json();
      console.log('Product added successfully:', result);
      fetchProducts(); // Refresh the product list
    } catch (err) {
      console.error('Network or request error:', err);
      alert('Failed to add product. Check console for details.');
    }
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
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <TextField
            label="Product Description"
            variant="outlined"
            fullWidth
            multiline
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
          <Button variant="contained" color="secondary" onClick={handleAddProduct}>
            Add Product
          </Button>
          <Button variant="contained" color="error" onClick={() => {
            localStorage.removeItem('jwtToken');
            window.location.reload();
          }} sx={{ mt: 2 }}>
            Logout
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
            <Card key={product.id} sx={{ maxWidth: 345, margin: '10px' }}>
              <CardMedia
                component="img"
                height="140"
                image={product.image || 'https://via.placeholder.com/150'}
                alt={product.name}
              />
              <CardContent>
                <Typography gutterBottom variant="h5" component="div">
                  {product.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {product.description}
                </Typography>
                <Typography variant="h6" color="text.primary">
                  ${product.price}
                </Typography>
              </CardContent>
              <CardActions>
                <Button size="small" color="error" onClick={() => handleDeleteProduct(product.id)}>
                  Delete
                </Button>
              </CardActions>
            </Card>
          ))
        )}
      </Paper>
    </Container>
  );
}

