import React, { useState, useEffect, useMemo, useRef } from "react";
import Swal from "sweetalert2";
import {
  MDBCard,
  MDBCardBody,
  MDBCardText,
  MDBCardImage,
  MDBRipple,
} from "mdb-react-ui-kit";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import AOS from "aos";
import "aos/dist/aos.css";
import CustoumDesignBox from "./product_custoum_design.jsx";
import { useDispatch } from "react-redux";
import { addToCart } from "../../store/cartSlice.jsx";

function Products() {
  const { sectionSlug } = useParams();
  const dispatch = useDispatch();

  // -------------------- State --------------------
  const [displayedProducts, setDisplayedProducts] = useState([]); // products (normalized with __thumb)
  const [sectionName, setSectionName] = useState("");
  const [page, setPage] = useState(0); // start at 0
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false); // unified loading flag
  const [sortOrder, setSortOrder] = useState("az");
  const [animateProduct, setAnimateProduct] = useState(null);
  const [error, setError] = useState("");

  // -------------------- Refs --------------------
  const loaderRef = useRef(null);
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);

  const LIMIT = 16;
  const PLACEHOLDER_IMG = "/images/no-image-placeholder.png";

  // -------------------- Helpers --------------------
  const getProductId = (p) =>
    p?.productID ?? p?.pID ?? p?.id ?? String(p?.id ?? p?.productID ?? p?.pID);

  // Pick a thumbnail directly from product_list response
  const extractThumb = (p) => {
    const cands = [
      p?.imageUrl,
      p?.image_url,
      p?.image,
      p?.pImage,
      Array.isArray(p?.pImages) ? p.pImages[0] : undefined,
      Array.isArray(p?.images) ? p.images[0] : undefined,
      p?.thumbnail,
      p?.thumb,
      p?.photo,
    ].filter(Boolean);
    return cands[0] || PLACEHOLDER_IMG;
  };

  // -------------------- AOS --------------------
  useEffect(() => {
    AOS.init({ duration: 1500, easing: "ease-in-out" });
  }, []);

  // Track unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset when section changes
  useEffect(() => {
    setDisplayedProducts([]);
    setSectionName("");
    setError("");
    setHasMore(true);
    setPage(0); // back to 0 so first fetch uses page:0
  }, [sectionSlug]);

  // -------------------- Fetch a page of products (ONLY product_list) --------------------
  useEffect(() => {
    if (!hasMore || loadingRef.current) return;

    const controller = new AbortController();

    const fetchPage = async () => {
      try {
        // 0-based paging: offset = page * LIMIT; first page=0
        const offset = page * LIMIT;

        const { data } = await axios.post(
          "https://customneon.in/admin/api/product_list",
          {
            sectionSlug: sectionSlug || "",
            pName: "",
            page, // 0,1,2,...
            limit: LIMIT,
            offset, // 0,16,32,...
          },
          { signal: controller.signal }
        );

        // alert(page);
        if (Number(page) >= 1) {
          // alert("hello");
          console.log("LOADER SHOULD SHOW");
          loadingRef.current = true;
          setLoading(true);
        }
        if (Number(page) !== 1) {
          console.log("LOADER SHOULD SHOW");
          loadingRef.current = true;
          setLoading(true);
        }

        const rawList = Array.isArray(data?.List) ? data.List : [];
        if (!mountedRef.current) return;

        if (page === 1 && rawList.length === 1) {
          setDisplayedProducts([]);
          setError("No products available");
          setHasMore(false);
          return;
        }

        // Normalize: attach __thumb & __id
        const normalized = rawList.map((p) => ({
          ...p,
          __thumb: extractThumb(p),
          __id: getProductId(p),
        }));

        setDisplayedProducts((prev) =>
          page === 0 ? normalized : [...prev, ...normalized]
        );

        if (!sectionName && rawList.length > 0) {
          setSectionName(rawList[0]?.sectionName || "Products");
        }

        setHasMore(rawList.length === LIMIT);
      } catch (err) {
        if (!axios.isCancel(err) && mountedRef.current) {
          setError(err?.response?.data?.message || "Failed to fetch products.");
          setHasMore(false);
        }
      } finally {
        if (mountedRef.current) {
          // setLoading(false);
          loadingRef.current = false;
        }
      }
    };

    fetchPage();
    return () => controller.abort();
    // NOTE: don't include sectionName in deps to avoid double-fetch
  }, [page, sectionSlug, hasMore]);

  // -------------------- Small effects --------------------
  useEffect(() => {
    if (!animateProduct) return;
    const t = setTimeout(() => setAnimateProduct(null), 800);
    return () => clearTimeout(t);
  }, [animateProduct]);

  // Infinite scroll observer
  useEffect(() => {
    if (!loaderRef.current) return;
    const el = loaderRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting;
        if (isVisible && hasMore && !loadingRef.current) {
          setPage((prev) => prev + 1); // 0 -> 1 -> 2...
        }
      },
      { root: null, threshold: 0, rootMargin: "400px" }
    );

    observer.observe(el);
    return () => observer.unobserve(el);
  }, [hasMore]);

  // -------------------- Sorting --------------------
  const sortedDisplayedProducts = useMemo(() => {
    const arr = [...displayedProducts];
    return arr.sort((a, b) => {
      switch (sortOrder) {
        case "az":
          return (a.pName || "").localeCompare(b.pName || "");
        case "za":
          return (b.pName || "").localeCompare(a.pName || "");
        case "priceAsc":
          return (Number(a.pPrice) || 0) - (Number(b.pPrice) || 0);
        case "priceDesc":
          return (Number(b.pPrice) || 0) - (Number(a.pPrice) || 0);
        default:
          return 0;
      }
    });
  }, [displayedProducts, sortOrder]);

  // -------------------- UI Actions --------------------
  // const handleAddToCart = (product) => {
  //   const id = product?.__id ?? getProductId(product);
  //   setAnimateProduct(id);
  //   Swal.fire({
  //     imageUrl: "/images/cart.gif",
  //     imageWidth: 500,
  //     imageHeight: 500,
  //     imageAlt: "Cart Animation",
  //     background: "transparent",
  //     timer: 2200,
  //     showConfirmButton: false,
  //   });
  // };
  const handleAddToCart = (product) => {
    const id = product?.__id ?? getProductId(product);

    // build a full product object for the cart
    const cartItem = {
      productID: product?.productID ?? id,
      pID: product?.pID ?? id,
      pName: product?.pName || "Unnamed Product",
      pPrice: product?.pPrice || 0,
      dynamicPrice: product?.pPrice || 0, // or custom logic if dynamic
      quantity: 1,
      selectedOptions: product?.selectedOptions || null,
      FirstImage:
        Array.isArray(product?.images) && product.images.length > 0
          ? product.images[0]
          : product?.__thumb || "/images/no-image-placeholder.png",
      images: product?.images || [product?.__thumb],
      pDescription: product?.pDescription || "",
      pLongdescription: product?.pLongdescription || "",
      pListPrice: product?.pListPrice || "",
      pWeight: product?.pWeight || "",
      sectionName: product?.sectionName || "",
      sectionSlug: product?.sectionSlug || "",
    };

    // ✅ Dispatch Redux action
    dispatch(addToCart(cartItem));

    // 🎉 Success animation
    setAnimateProduct(id);
    Swal.fire({
      imageUrl: "/images/cart.gif",
      imageWidth: 500,
      imageHeight: 500,
      imageAlt: "Cart Animation",
      background: "transparent",
      timer: 2200,
      showConfirmButton: false,
    });
  };

  // -------------------- Empty / error state --------------------
  if (error && displayedProducts.length === 0) {
    return (
      <div className="col-12 text-center mt-5 mb-5">
        <img
          className="mx-auto"
          width={300}
          style={{ mixBlendMode: "darken" }}
          src="/images/vector-illustration-about-concept-no-items-found-no-results-found_675567-6604.avif"
          alt="No products found"
        />
        <h2 className="no-product-av">{error}</h2>
      </div>
    );
  }

  // -------------------- Render --------------------

  console.log(page > 1, "truejsbdsufhesu");
  return (
    <>
      <nav className="navbar navbar-expand-lg bg-main section-banner">
        <div className="container justify-content-center">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb justify-content-center posi-rel">
              <li className="breadcrumb-item">
                <Link to="/">Shop</Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="Breadcrumb" />
              </li>
              <li className="breadcrumb-item">
                <Link to="#">{sectionName || "Products"}</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          {/* Sorting control */}
          <div className="d-flex justify-content-end mb-3">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="form-select"
              style={{ maxWidth: 220 }}
            >
              <option value="az">Name: A → Z</option>
              <option value="za">Name: Z → A</option>
              <option value="priceAsc">Price: Low → High</option>
              <option value="priceDesc">Price: High → Low</option>
            </select>
          </div>

          <div className="row">
            {sortedDisplayedProducts.length > 0 ? (
              sortedDisplayedProducts.map((product, index) => {
                const id = product?.__id ?? getProductId(product);
                const thumb = product?.__thumb || PLACEHOLDER_IMG;
                const name = product?.pName || "Unnamed Product";
                const price = product?.pPrice ?? "—";

                return (
                  <React.Fragment key={id ?? `${name}-${index}`}>
                    <div className="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                      <MDBCard className="text-center adjust-card pb-3">
                        <MDBRipple
                          rippleColor="light"
                          rippleTag="div"
                          className={`bg-image hover-overlay pro-img ${
                            animateProduct === id ? "animate-plus" : ""
                          }`}
                        >
                          <Link to={`/productdetail/${id}`}>
                            <MDBCardImage
                              src={thumb}
                              alt={name}
                              onLoad={() => setAnimateProduct(id)} // animate when list image loads
                            />
                          </Link>
                        </MDBRipple>

                        <MDBCardBody className="p-0 d-flex flex-column">
                          <div className="mt-2">
                            <Link
                              className="product-text text-center d-inline-block px-2"
                              to={`/productdetail/${id}`}
                              title={name}
                            >
                              {name}
                            </Link>
                          </div>

                          <div className="d-flex justify-content-center pt-2">
                            <MDBCardText className="mb-2">
                              <span className="rs-symbol">₹</span>
                              {price}
                            </MDBCardText>
                          </div>

                          <div className="">
                            <button
                              type="button"
                              className="codepen-button"
                              onClick={() => handleAddToCart(product)}
                            >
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
                            </button>
                          </div>
                        </MDBCardBody>
                      </MDBCard>
                    </div>

                    {index === 3 && (
                      <div className="col-12 mt-5">
                        <section className="custom-section mb-5">
                          <CustoumDesignBox />
                        </section>
                      </div>
                    )}
                  </React.Fragment>
                );
              })
            ) : !loading && page != 1 ? (
              <div className="col-12 text-center">No products available</div>
            ) : null}
          </div>

          {/* Show bottom loader only on subsequent pages */}
          {loading && (
            <div className="custom-loader-container">
              <div className="custom-loader"></div>
              <span className="visually-hidden">Loading...</span>
            </div>
          )}

          {/* Invisible trigger for infinite scroll */}
          <div ref={loaderRef} style={{ height: 1 }} />
        </div>
      </section>
    </>
  );
}

export default Products;
