import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useLocation, Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  MDBCard,
  MDBCardBody,
  MDBCardText,
  MDBCardImage,
  MDBRipple,
} from "mdb-react-ui-kit";
import { addToCart } from "../../store/cartSlice";
import { fetchProductsBySearch } from "../../store/productSlice";
// import {img1} from "../../../public/images"
function ProductSearch() {
  const dispatch = useDispatch();
  const { sectionSlug } = useParams();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const searchTerm = searchParams.get("searchTerm") || "";

  const { products, productStatus, error } = useSelector(
    (state) => state.product
  );
  

  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("az");
  const [animateProduct, setAnimateProduct] = useState(null);
  const [visibleProductsCount, setVisibleProductsCount] = useState(20); // Initially show 20 products
  const [loading, setLoading] = useState(false); // State to manage loading spinner
  const viewMoreButtonRef = useRef(null); // Reference to the "View More" button

  useEffect(() => {
    dispatch(fetchProductsBySearch({ sectionSlug, pName: searchTerm }));
    setCurrentPage(1);
  }, [sectionSlug, searchTerm, dispatch]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          handleViewMore();
        }
      },
      {
        root: null, // viewport
        rootMargin: "0px",
        threshold: 1.0, // Trigger when 100% of the button is visible
      }
    );

    if (viewMoreButtonRef.current) {
      observer.observe(viewMoreButtonRef.current);
    }

    return () => {
      if (viewMoreButtonRef.current) {
        observer.unobserve(viewMoreButtonRef.current);
      }
    };
  }, [visibleProductsCount, products]); // Re-run effect when visibleProductsCount or products change

  const handleAddToCart = (product) => {
    setAnimateProduct(product.pID);
    const price = parseFloat(product.pPrice) || 0;
    const updatedProduct = { ...product, dynamicPrice: price };
    dispatch(addToCart({ ...updatedProduct, quantity: 1 }));

    Swal.fire({
      imageUrl: "/images/cart.gif",
      imageWidth: 500,
      imageHeight: 500,
      imageAlt: "Cart Animation",
      background: "transparent",
      confirmButtonColor: "#3085d6",
      timer: 2200,
      showConfirmButton: false,
      customClass: {
        title: "swal-title-custom",
        container: "swal-container-custom",
        popup: "swal-transparent-background",
      },
    });
    setTimeout(() => {
      setAnimateProduct(null);
    }, 1000);
  };

  const handleSortChange = (event) => {
    setSortOrder(event.target.value);
  };

  const sortedProducts = useMemo(() => {
    if (!products) return [];

    return [...products].sort((a, b) => {
      switch (sortOrder) {
        case "az":
          return a.pName.localeCompare(b.pName);
        case "za":
          return b.pName.localeCompare(a.pName);
        case "priceAsc":
          return a.pPrice - b.pPrice;
        case "priceDesc":
          return b.pPrice - a.pPrice;
        default:
          return 0;
      }
    });
  }, [products, sortOrder]);
  
  
  if (productStatus === "loading") {
    return (
      <div className="text-center  loader">
        <img
          src='../../../images/photofunky2.gif'
          alt=""
          className="mx-auto"
          width="250"
        />
      </div>
    );
  }
  
  

  if (productStatus === "failed") {
    return <div>{error}</div>; // Display the error message
  }


  const handleViewMore = () => {
    if (loading) return; // Prevent multiple clicks while loading
    setLoading(true); // Show loader

    // Simulate a 1-2 second delay before loading more products
    setTimeout(() => {
      setVisibleProductsCount((prevCount) => prevCount + 20); // Load 20 more products
      setLoading(false); // Hide loader
    }, 1500); // 1.5 seconds delay
  };

  const currentProducts = sortedProducts.slice(0, visibleProductsCount);

  return (
    <>
      <nav data-mdb-navbar-init className="navbar navbar-expand-lg bg-main">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/">Shop</Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="" />
              </li>
              <li className="breadcrumb-item">
                <Link to="#">{sectionSlug}</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>
      <section className="section-gap">
        <div className="container">
          <div className="row justify-between align-items-center mb-3">
            <div className="col-12 col-md-6 col-lg-4">
              <div>
                <h3 className="all-pro-head mb-0">
                  Total {(products || []).length} Available
                </h3>
              </div>
            </div>
            <div className="col-12 col-md-6 col-lg-4 text-end">
              <select
                className="short-sel"
                name="sortOrder"
                id="sortOrder"
                value={sortOrder}
                onChange={handleSortChange}
              >
                <option value="az">A-Z</option>
                <option value="za">Z-A</option>
                <option value="priceAsc">Price: Low To High</option>
                <option value="priceDesc">Price: High To Low</option>
              </select>
            </div>
          </div>
          <div className="row">
            {products.length === 0 && productStatus === "succeeded" ? (
              <div className="col-12">No products available</div>
            ) : (
              currentProducts.map((product) => (
                <div
                  className="col-12 col-sm-6 col-md-4 col-lg-3"
                  key={product.pID || product.id}
                >
                  <MDBCard className="text-center">
                    <MDBRipple
                      rippleColor="light"
                      rippleTag="div"
                      className={`bg-image hover-overlay pro-img ${
                        animateProduct === product.pID ? "animate" : ""
                      }`}
                    >
                      <Link to={`/productdetail/${product.pID}`}>
                        <MDBCardImage
                          src={product.FirstImage}
                          alt={product.pName}
                        />
                      </Link>
                    </MDBRipple>
                    <MDBCardBody className="p-0">
                      <div className="mt-2">
                        <Link
                          className="product-text text-center"
                          to={`/productdetail/${product.pID}`}
                        >
                          {product.pName}
                        </Link>
                      </div>

                      <div className="d-flex justify-center pt-2">
                        <MDBCardText>
                          <span className="rs-symbol">₹</span>
                          {product.pPrice}
                        </MDBCardText>
                      </div>
                      
                      <div
                        className="ct-btns"
                        onClick={() => handleAddToCart(product)}
                      >
                        <a className="codepen-button">
                          <span className="span">
                            <p className="p">Add To Cart</p>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="1em"
                              viewBox="0 0 576 512"
                              fill="#000"
                              className="cart"
                            >
                              <path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
                            </svg>
                          </span>
                        </a>
                      </div>
                    </MDBCardBody>
                  </MDBCard>
                </div>
              ))
            )}
          </div>
          <ul className="pagination justify-content-center">
            {products.length >= 15 && (
              <div className="row">
                <div className="col-12">
                  <nav>
                    <ul className="pagination justify-content-center">
                      {visibleProductsCount < sortedProducts.length && (
                        <div className="text-center mt-3">
                          <button
                            ref={viewMoreButtonRef}
                            onClick={handleViewMore}
                            disabled={loading}
                          >
                            {loading ? (
                              <div className="custom-loader">
                                <span className="visually-hidden">
                                  Loading...
                                </span>
                              </div>
                            ) : (
                              "View More"
                            )}
                          </button>
                        </div>
                      )}
                    </ul>
                  </nav>
                </div>
              </div>
            )}
          </ul>
        </div>
      </section>
    </>
  );
}

export default ProductSearch;
