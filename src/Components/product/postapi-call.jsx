import React, { useEffect, useState } from "react";
import axios from "axios";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.post(
          "https://apolloinfotech.in/everythingneon/api/product_list",
          {
            pSection: "",
            pName: "Bar Neon Sign",
          }
        );
        const data = response.data;
        if (data.status === 1) {
          setProducts(data.List);
        } else {
          throw new Error(data.message);
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h1>Product List</h1>
      <ul>
        {products.map((product) => (
          <li key={product.pID}>
            <div>
              <img src={product.LargeImage} alt="" />
            </div>
            <h2>{product.pName}</h2>
            <p>Price: ${product.pPrice}</p>
            {/* Add more product details here as needed */}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductList;
