import React, { useEffect, useState } from "react";
import axios from "axios";
import { apiUrl } from "../config"; // Update path to your config
import { useParams } from "react-router-dom";

const Test = () => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { sectionSlug } = useParams();
  const limit = 40;

  const fetchProducts = async (pageNumber) => {
    try {
      setLoading(true);
      setError("");

      const offset = (pageNumber - 1) * limit;

      const response = await axios.post(`${apiUrl}/product_list`, {
        sectionSlug: sectionSlug || "",
        pName: "",
        page: pageNumber,
        limit,
        offset,
      });

      const productList = response.data?.List || [];

      if (pageNumber === 1) {
        setProducts(productList); // fresh list on first load
      } else {
        setProducts((prev) => [...prev, ...productList]); // append for next pages
      }

      // Check if more pages are available
      setHasNextPage(productList.length === limit);
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  // Initial load or when sectionSlug changes
  useEffect(() => {
    setProducts([]);
    setPage(1);
    fetchProducts(1);
  }, [sectionSlug]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage);
  };
  return (
    <div className="container">
      {products.map((product, idx) => (
        <div key={idx}>
          {idx}
          {product.pName}
        </div>
      ))}

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && hasNextPage && (
        <button onClick={handleLoadMore}>View More</button>
      )}
    </div>
  );
};

export default Test;
