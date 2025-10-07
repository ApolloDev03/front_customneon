import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductDetails } from "../../store/productSlice";
import { addToCart } from "../../store/cartSlice";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "swiper/css/a11y";
import { Navigation, Pagination, Scrollbar, A11y } from "swiper/modules";
import ShippingBox from "../ShippingBox";
import Testimonial from "../Testimonial";
import Swal from "sweetalert2";
import { MDBAccordion, MDBAccordionItem } from "mdb-react-ui-kit";
import "mdb-react-ui-kit/dist/css/mdb.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Helmet } from "react-helmet";

const Productdetail = () => {
  const [nav1, setNav1] = useState(null);
  const [nav2, setNav2] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const mainSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    fade: true,
    beforeChange: (current, next) => setCurrentSlide(next),
    asNavFor: nav2,
  };

  const thumbnailSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    focusOnSelect: true,
    centerMode: true,
    centerPadding: "0",
    asNavFor: nav1,
  };

  const [openIndex, setOpenIndex] = useState(null); // Tracks the currently open FAQ item

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index); // Toggle FAQ item
  };

  const [formData, setFormData] = useState({
    pID: "",
    fullName: "",
    phoneNumber: "",
    email: "",
    upload: null,
    specialInstructions: "",
    captcha: "",
  });

  const { id } = useParams();
  const dispatch = useDispatch();
  const productDetails = useSelector((state) => state.product.productDetails);
  const relatedProducts = useSelector((state) => state.product.relatedProducts);
  const optionGroupList = useSelector((state) => state.product.optionGroupList);
  const MiniFaq = useSelector((state) => state.product.MiniFaq);
  console.log("MINI FAQ START", MiniFaq);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});
  const [selectedOptions, setSelectedOptions] = useState({});
  const [dynamicPrice, setDynamicPrice] = useState(0);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const navigate = useNavigate();

  const proDetailRef = useRef(null);
  const handleShow = () => setShowModal(true);
  const handleClose = () => setShowModal(false);

  const productDetailsStatus = useSelector(
    (state) => state.product.productDetailsStatus
  );

  useEffect(() => {
    dispatch(fetchProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (productDetails) {
      setFormData((prevData) => ({
        ...prevData,
        pID: productDetails.pID,
      }));
    }
  }, [productDetails]);

  useEffect(() => {
    if (productDetails) {
      setDynamicPrice(parseFloat(productDetails.pPrice) || 0);
    }
  }, [productDetails]);

  const handleOptionChange = (optGrpID, optID, optName, optPriceDiff) => {
    setSelectedOptions((prevSelectedOptions) => ({
      ...prevSelectedOptions,
      [optGrpID]: { optID, optName, optPriceDiff },
    }));
  };

  useEffect(() => {
    const totalPrice = Object.values(selectedOptions).reduce(
      (acc, { optPriceDiff }) => acc + parseFloat(optPriceDiff || 0),
      parseFloat(productDetails?.pPrice || 0)
    );
    setDynamicPrice(totalPrice.toFixed(2));
  }, [selectedOptions, productDetails]);

  const addToCartHandler = () => {
    const selectedOptionsArray = Object.values(selectedOptions);
    const price = parseFloat(dynamicPrice);
    if (isNaN(price)) {
      console.error("Invalid dynamic price:", dynamicPrice);
      return;
    }
    const updatedProductDetails = {
      ...productDetails,
      selectedOptions: selectedOptionsArray,
      dynamicPrice: price,
    };
    dispatch(addToCart(updatedProductDetails));

    // SweetAlert2 notification
    Swal.fire({
      imageUrl: "/images/cart.gif",
      imageWidth: 300,
      imageHeight: 300,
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
      const cartAnimationElement = document.querySelector(
        ".swal-container-custom"
      );
      if (cartAnimationElement) {
        cartAnimationElement.style.animation = "none";
        cartAnimationElement.style.display = "none";
      }

      navigate("/cart-page");
      setAnimateProduct(null);
    }, 1000);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (proDetailRef.current) {
        const proDetailBottom =
          proDetailRef.current.getBoundingClientRect().bottom;
        const viewportHeight = window.innerHeight;

        if (proDetailBottom < viewportHeight) {
          setIsPopupVisible(true);
        } else {
          setIsPopupVisible(false);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (productDetailsStatus === "failed") {
    return (
      <div>
        Error loading product details:{" "}
        {productDetails?.error || "Unknown error"}
      </div>
    );
  }

  const scrollToSectionA = () => {
    if (proDetailRef.current) {
      proDetailRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const renderOptionGroup = (option) => {
    const { optType, optionList, optGrpID, optGrpName } = option;

    switch (Math.abs(optType)) {
      case 1: // Radio buttons
        return (
          <div key={optGrpID}>
            <label>{optGrpName}</label>
            {optionList.map((opt) => (
              <div key={opt.optID}>
                <input
                  type="radio"
                  id={opt.optID}
                  name={`option_${optGrpID}`}
                  value={opt.optID}
                  onChange={() =>
                    handleOptionChange(
                      optGrpID,
                      opt.optID,
                      opt.optName,
                      opt.optPriceDiff
                    )
                  }
                />
                <label htmlFor={opt.optID}>
                  {opt.optName}
                  <span>
                    {" "}
                    {opt.optPriceDiff > 0 ? ` (+${opt.optPriceDiff})` : ""}
                  </span>
                </label>
              </div>
            ))}
          </div>
        );
      case 2: // Select options
        return (
          <div key={optGrpID}>
            <label>{optGrpName}</label>
            <select
              name={`option_${optGrpID}`}
              onChange={(e) =>
                handleOptionChange(
                  optGrpID,
                  e.target.value,
                  e.target.options[e.target.selectedIndex].text,
                  e.target.options[e.target.selectedIndex].dataset.price
                )
              }
            >
              {optionList.map((opt) => (
                <option
                  key={opt.optID}
                  value={opt.optID}
                  data-price={opt.optPriceDiff}
                >
                  {opt.optName}
                  <span>
                    {opt.optPriceDiff > 0 ? ` (+${opt.optPriceDiff})` : ""}
                  </span>
                </option>
              ))}
            </select>
          </div>
        );
      case 3: // Textbox
        return (
          <div key={optGrpID}>
            <label htmlFor={`option_${optGrpID}`}>{optGrpName}</label>
            <input
              type="text"
              id={`option_${optGrpID}`}
              name={`option_${optGrpID}`}
              onChange={(e) =>
                handleOptionChange(optGrpID, e.target.value, e.target.value, 0)
              }
            />
          </div>
        );
      default:
        return null;
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full Name is required.";
    }
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone Number is required.";
    } else if (!/^\d{10}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Phone Number must be 10 digits.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid.";
    }

    // File validation (Only allow JPG, PNG, GIF)
    if (!formData.upload) {
      newErrors.upload = "File is required.";
    } else {
      const allowedFormats = ["image/jpeg", "image/png", "image/gif"];
      if (!allowedFormats.includes(formData.upload.type)) {
        newErrors.upload = "Only JPG, PNG, and GIF files are allowed.";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      window.scrollTo(0, 0);
      return false;
    }

    return true;
  };

  const handleChange = (e) => {
    const { name, value, type, files, checked } = e.target;

    if (type === "file") {
      const file = files[0];
      if (file) {
        const allowedFormats = ["image/jpeg", "image/png", "image/gif"];

        if (!allowedFormats.includes(file.type)) {
          setErrors((prevErrors) => ({
            ...prevErrors,
            upload: "Only JPG, PNG, and GIF files are allowed.",
          }));

          setFormData((prevData) => ({
            ...prevData,
            [name]: null, // Reset file state when an invalid file is selected
          }));
          return;
        } else {
          setErrors((prevErrors) => ({
            ...prevErrors,
            upload: "", // Clear error when a valid file is selected
          }));
        }

        setFormData((prevData) => ({
          ...prevData,
          [name]: file,
        }));
      }
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (value.trim()) {
      setErrors((prevErrors) => {
        const { [name]: _, ...rest } = prevErrors;
        return rest;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const dataToSend = new FormData();
    dataToSend.append("pID", formData.pID);
    dataToSend.append("strName", formData.fullName);
    dataToSend.append("strEmail", formData.email);
    dataToSend.append("iMobile", formData.phoneNumber);
    dataToSend.append("specialInstructions", formData.specialInstructions);
    if (formData.upload) {
      dataToSend.append("image", formData.upload);
    }

    fetch("https://apolloinfotech.in/everythingneon/api/submit_your_idea", {
      method: "POST",
      body: dataToSend,
    })
      .then((response) => response.json())
      .then((data) => {
        setLoading(false);
        if (data.status === 1) {
          alert("Your design has been submitted successfully!");
          setFormData({
            pID: "",
            fullName: "",
            phoneNumber: "",
            email: "",
            upload: "",
            specialInstructions: "",
            captcha: "",
          });
          loadCaptchaEnginge(6);
          setErrors({});
        } else {
          alert("Failed to submit your design. Please try again.");
        }
      })
      .catch((error) => {
        setLoading(false);
        console.error("Error submitting form:", error);
        alert("An error occurred while submitting the form. Please try again.");
      });
  };

  const reloadCaptcha = () => {
    loadCaptchaEnginge(4); // Reloads the captcha
  };

  return (
    <>
      <Helmet>
        <title>
          {productDetails?.pName
            ? `${productDetails.pName} - Custom Neon Sign - LED Neon Sign`
            : "Custom Neon Sign - LED Neon Sign"}
        </title>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
          name="description"
          content={
            productDetails?.pDescription
              ? productDetails.pDescription
              : "Buy custom neon signs and LED neon products."
          }
        />
        <link rel="icon" href="/images/cn logo.png" type="image/png" />
        {/* You can add more meta tags like OG tags, Twitter cards here */}
      </Helmet>
      <nav data-mdb-navbar-init className="navbar navbar-expand-lg bg-main">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb posi-rel">
              <li className="breadcrumb-item">
                <Link to="/">Shop</Link>
              </li>

              {productDetails.sectionName && (
                <>
                  <li className="breadcrumb-item">
                    <img src="/images/breadcrumb.png" alt="breadcrumb arrow" />
                  </li>
                  <li className="breadcrumb-item">
                    <Link to={`/shop/${productDetails.sectionSlug}`}>
                      {productDetails.sectionName}
                    </Link>
                  </li>
                </>
              )}

              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="breadcrumb arrow" />
              </li>

              <li className="breadcrumb-item text-white">
                {productDetails.pName}
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap" id="top">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="product-images-slider">
                {productDetails?.images?.length ? (
                  <>
                    {/* Main Slider with Magnifier Effect for Images and Video Support */}
                    <Slider
                      {...mainSettings}
                      ref={(slider) => setNav1(slider)}
                      className="mb-3"
                    >
                      {productDetails.images.map((media, index) => (
                        <div key={index} className="relative img-ssf">
                          {media.endsWith(".mp4") ? (
                            <video
                              autoPlay
                              muted
                              controls
                              width="100%"
                              height="auto"
                              preload="none"
                              poster="https://www.adobe.com/express/learn/blog/media_18ccce814b3fb4291386b42799b971e7373989207.png?width=750&format=png"
                            >
                              <source src={media} type="video/mp4" />
                              Your browser does not support the video tag.
                            </video>
                          ) : (
                            <ReactImageMagnify
                              {...{
                                smallImage: {
                                  alt: `Product ${index + 1}`,
                                  src: media,
                                  width: 500,
                                  height: 200,
                                },
                                largeImage: {
                                  src: media,
                                  width: 1800, // Increased for better magnification
                                  height: 1800,
                                },
                                isHintEnabled: true, // Show hint before zoom
                                enlargedImageContainerDimensions: {
                                  width: "250%", // Increase width to prevent cropping
                                  height: "100%",
                                },
                                enlargedImageContainerStyle: {
                                  left: "50%", // Shift left to avoid cutting
                                  transform: "translateX(-25%)", // Center properly
                                  backgroundColor: "white",
                                  overflow: "visible", // Prevent cropping
                                },
                              }}
                            />
                          )}
                        </div>
                      ))}
                    </Slider>

                    {/* Thumbnail Slider with Image and Video Icons */}
                    <Slider
                      {...thumbnailSettings}
                      ref={(slider) => setNav2(slider)}
                      className="thumbnail-slider"
                    >
                      {productDetails.images.map((media, index) => (
                        <div
                          key={index}
                          className={`h-30 max-width-content cursor-pointer p-1 ${
                            currentSlide === index
                              ? "border-2 border-blue-500"
                              : "border"
                          } relative`}
                        >
                          {media.endsWith(".mp4") ? (
                            <div className="relative">
                              <video
                                width="100%"
                                className="object-cover sssdf"
                                preload="none"
                                poster="https://www.adobe.com/express/learn/blog/media_18ccce814b3fb4291386b42799b971e7373989207.png?width=750&format=png"
                              >
                                <source src={media} type="video/mp4" />
                              </video>
                              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
                                <span className="text-white text-2xl">
                                  &#9658;
                                </span>
                              </div>
                            </div>
                          ) : (
                            <img
                              src={media}
                              alt={`Thumbnail ${index + 1}`}
                              className="w-full ssfssgdg object-contain"
                            />
                          )}
                        </div>
                      ))}
                    </Slider>
                  </>
                ) : (
                  <p>
                    <img
                      src="/images/No_Image_Available.jpg"
                      className="w-100"
                      alt={productDetails.pName || "No Image Available"}
                    />
                  </p>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div className="main-img">
                {productDetails ? (
                  <div key={productDetails.pID} className="pt-3">
                    <div className="product-head">{productDetails.pName}</div>
                    <div className="product-detail-price d-flex gap-3">
                      <p>
                        <span className="rs-symbol">₹</span>
                        {productDetails.pPrice}
                      </p>
                      <p>
                        <strike>
                          <span className="rs-symbol">₹</span>
                          {productDetails.pListPrice}
                        </strike>
                      </p>
                    </div>

                    <div className="measurement">
                      {productDetails.Udf2 && (
                        <>
                          <p className="new-tageline-head">Size</p>
                          <div>{productDetails.Udf2}</div>
                        </>
                      )}
                    </div>

                    <div className="mesurement">
                      {/* <p>Colors</p> */}
                      <div>{productDetails.Udf3}</div>
                    </div>

                    {optionGroupList && optionGroupList.length > 0 && (
                      <div className="mes-lab">
                        {optionGroupList.map((option) =>
                          renderOptionGroup(option)
                        )}
                      </div>
                    )}

                    <div className="mt-2 d-flex justify-between">
                      <button
                        className="add-cart-btn"
                        onClick={addToCartHandler}
                      >
                        Add To Cart <span className="rs-symbol">₹</span>
                        {dynamicPrice}
                      </button>
                      <button className="add-cart-btn" onClick={handleShow}>
                        Customize
                      </button>
                    </div>

                    <div className="mt-4">
                      <MDBAccordion flush initialActive={1}>
                        <MDBAccordionItem
                          collapseId={1}
                          headerTitle="Product Descriptions"
                          open // This keeps the first item open by default
                        >
                          {productDetails.pDescription ||
                            "No Description Available"}
                        </MDBAccordionItem>
                        <MDBAccordionItem
                          collapseId={2}
                          headerTitle="Product Details"
                        >
                          <div
                            dangerouslySetInnerHTML={{
                              __html:
                                productDetails.pLongdescription ||
                                "No Description Available",
                            }}
                          />
                        </MDBAccordionItem>
                        <MDBAccordionItem
                          collapseId={3}
                          headerTitle="Shipping And Returns"
                        >
                          {productDetails.Shipping_Return_Policies}
                        </MDBAccordionItem>

                        <MDBAccordionItem collapseId={4} headerTitle="Faq">
                          {MiniFaq && MiniFaq.length > 0 ? (
                            MiniFaq.map((data, index) => (
                              <div key={data.pID || index} className="faq-item">
                                <div
                                  className="faq-question"
                                  onClick={() => toggleFaq(index)}
                                  style={{
                                    cursor: "pointer",
                                    fontWeight: "bold",
                                  }}
                                >
                                  {index + 1}. {data.strQuestion}
                                  <span style={{ float: "right" }}>
                                    {openIndex === index ? "-" : "+"}
                                  </span>
                                </div>
                                {openIndex === index && (
                                  <div className="faq-answer">
                                    <p>{data.strAnswer}</p>
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div style={{ minHeight: "50px" }}></div>
                          )}
                        </MDBAccordionItem>
                      </MDBAccordion>
                    </div>
                  </div>
                ) : (
                  <p>No product details available</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {showModal && (
        <div className="custom-modal">
          <div className="custom-modal-content">
            <span className="custom-modal-close" onClick={handleClose}>
              &times;
            </span>
            <div className="custom-modal-body text-center">
              <div>
                <img
                  style={{ width: "250px", margin: "0 auto" }}
                  src={
                    productDetails.FirstImage
                      ? productDetails.FirstImage
                      : "/images/No_Image_Available.jpg"
                  }
                  className="img-fluid"
                  alt={productDetails.pName || "No Image Available"}
                />
              </div>

              <div>
                <h5 className="mb-0 mt-2">{productDetails?.pName}</h5>
                <p>{productDetails.pID}</p>
              </div>

              <form className="row cust-form p-0" onSubmit={handleSubmit}>
                <input type="hidden" name="pID" value={formData.pID} />

                <div className="col-lg-6">
                  <div>
                    <p className="mb-0 text-start">
                      <label htmlFor="fullName">Full Name</label>
                    </p>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="Enter Your Name"
                      value={formData.fullName}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.fullName && (
                      <p className="error">{errors.fullName}</p>
                    )}
                  </div>
                </div>
                <div className="col-lg-6">
                  <div>
                    <p className="mb-0 text-start">
                      <label htmlFor="phoneNumber">Phone Number</label>
                    </p>
                    <input
                      type="tel"
                      id="phoneNumber"
                      name="phoneNumber"
                      placeholder="Enter Your Phone Number"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      maxLength="10"
                    />
                    {errors.phoneNumber && (
                      <p className="error">{errors.phoneNumber}</p>
                    )}
                  </div>
                </div>
                <div className="col-lg-6">
                  <div>
                    <p className="mb-0 text-start">
                      <label htmlFor="email">Email</label>
                    </p>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter Your Email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.email && <p className="error">{errors.email}</p>}
                  </div>
                </div>

                <div className="col-lg-6">
                  <div>
                    <p className="mb-0 text-start">
                      <label htmlFor="upload">
                        Logo/Design/Idea/Image Upload Here
                      </label>
                    </p>
                    <input
                      type="file"
                      id="upload"
                      name="upload"
                      accept="image/jpeg, image/png, image/gif" // Restrict file selection
                      onChange={handleChange}
                    />
                    {errors.upload && (
                      <p className="text-danger">{errors.upload}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-12">
                  <div>
                    <p className="mb-0 text-start">
                      <label htmlFor="signText">
                        What do you want to customize?
                      </label>
                    </p>
                    <textarea
                      id="signText"
                      name="signText"
                      value={formData.signText}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    ></textarea>
                    {errors.signText && (
                      <p className="error">{errors.signText}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-12">
                  <div className="text-center">
                    <button
                      type="submit"
                      className="sm-none text-white bg-main-btn hover:bg-darkblue-800 focus:ring-4 focus:ring-orange-300 font-medium rounded-lg text-sm px-4 lg:px-5 py-2 lg:py-2.5 mr-2 focus:outline-none"
                    >
                      {loading
                        ? "Loading..."
                        : "Click Here To Submit Your customization"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .custom-modal {
          display: flex;
          justify-content: center;
          align-items: center;
          position: fixed;
          z-index: 1000;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          overflow: auto;
          background-color: rgb(0, 0, 0);
          background-color: rgba(0, 0, 0, 0.4);
        }

        .custom-modal-content {
          background-color: #fefefe;
          margin: 15% auto;
          padding: 20px;
          border: 1px solid #888;
          width: 80%;
          max-width: 700px;
          position: relative;
          border-radius: 8px;
        }

        .custom-modal-close {
          color: #aaa;
          float: right;
          font-size: 28px;
          font-weight: bold;
          cursor: pointer;
          position: absolute;
          right: 15px;
          top: 15px;
        }

        .custom-modal-close:hover,
        .custom-modal-close:focus {
          color: black;
          text-decoration: none;
          cursor: pointer;
        }

        .custom-modal-body {
          text-align: center;
        }

        .custom-modal-body img {
          max-width: 100%;
          height: auto;
        }
        .cust-form div {
          margin: 5px 0px;
        }
        .cust-pop-img {
          width: 50%;
          margin: 0 auto;
          height: 150px !important;
          object-fit: contain;
        }
      `}</style>

      {isPopupVisible && (
        <section className="product-popup">
          <div className="container">
            <div className="row justify-between align-items-center">
              <div className="col-12 col-md-6 col-lg-5">
                {productDetails ? (
                  <div key={productDetails.pID} className="pop-img">
                    <div className="d-flex gap-4 align-items-center">
                      <img
                        src={
                          productDetails.FirstImage
                            ? productDetails.FirstImage
                            : "/images/No_Image_Available.jpg"
                        }
                        className="w-100"
                        alt={productDetails.pName || "No Image Available"}
                      />
                      <div className="pop-txt">
                        <p className="mb-0">{productDetails.pName}</p>
                        <p className="mb-0">
                          <span className="rs-symbol">₹</span>
                          {productDetails.pPrice}
                        </p>
                        <button
                          onClick={addToCartHandler}
                          className="text-white pc-btn"
                        >
                          Add Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p>No product details available</p>
                )}
              </div>
              <div className="col-12 col-md-6 col-lg-5 sm-none">
                <div className="text-end pbig-btn">
                  <button onClick={addToCartHandler} className="cartpop-btn">
                    Add Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section ref={proDetailRef}>
        <ShippingBox />
      </section>
      <Testimonial />

      <section className="section-gap">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-12 sm-mb-15">
              <h2 className="main-head text-center">Related Products</h2>
              <Swiper
                className="newslider"
                modules={[Navigation, Pagination, Scrollbar, A11y]}
                spaceBetween={20}
                slidesPerView={2}
                navigation
                loop={true}
                breakpoints={{
                  320: {
                    slidesPerView: 1,
                    spaceBetween: 10,
                  },
                  480: {
                    slidesPerView: 2,
                    spaceBetween: 20,
                  },
                  768: {
                    slidesPerView: 3,
                    spaceBetween: 30,
                  },
                  1024: {
                    slidesPerView: 4,
                    spaceBetween: 30,
                  },
                }}
              >
                {relatedProducts.map((data) => (
                  <SwiperSlide key={data.pID} className="pt-3">
                    <Link to={`/productdetail/${data.pID}`}>
                      <img src={data.FirstImage} alt={data.pName} />
                    </Link>
                    <div className="products bg-white">
                      <p className="mt-2 mb-0 text-center">
                        <Link
                          className="text-black"
                          to={`/productdetail/${data.pID}`}
                        >
                          {data.pName}
                        </Link>
                      </p>
                      <p className="text-center card-text">
                        <span className="rs-symbol">₹</span>
                        {data.pPrice}
                      </p>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Productdetail;
