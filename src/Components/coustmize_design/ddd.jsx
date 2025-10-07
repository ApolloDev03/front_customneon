import React, { useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../product/App.css";
import bulboffImg from "/images/idea (1).png";
import bulbonImg from "/images/idea.png";
import { Link, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";

const App = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    signType: "",
    signSize: "",
    signText: "",
    color: [],
    font: "",
    promoCode: "",
    upload: null,
    specialInstructions: "",
  });

  const [selectedColor, setSelectedColor] = useState("rgb(250, 200, 72)"); // Default color
  const [isOn, setIsOn] = useState(true); // On/Off state
  const [position, setPosition] = useState({ x: 100, y: 100 }); // Initial position of text
  const [imagePosition, setImagePosition] = useState({ x: 150, y: 150 }); // Initial position of image
  const [isDragging, setIsDragging] = useState(false); // Drag state for text
  const [isImageDragging, setIsImageDragging] = useState(false); // Drag state for image
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);

  const [showFontModal, setShowFontModal] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);

  // For the images popup
  const [showImagePopup, setShowImagePopup] = useState(false);
  const [imagesFromApi, setImagesFromApi] = useState([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);

  const [fontsGrouped, setFontsGrouped] = useState({});
  const [selectedFont, setSelectedFont] = useState(null);
  const [fontMappings, setFontMappings] = useState([]);
  const [fontData, setFontData] = useState(null);
  const [selectedSize, setSelectedSize] = useState("small");
  const [price, setPrice] = useState(99);
  const [inputValue, setInputValue] = useState("");
  const [backingData, setBackingData] = useState(null);
  const [selectedImagePrice, setSelectedImagePrice] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedBackingStyle, setSelectedBackingStyle] = useState(null);
  const [indoorOutdoor, setIndoorOutdoor] = useState("");
  const [flashingOption, setFlashingOption] = useState("");
  const [wordLimit, setWordLimit] = useState(null);
  const textRef = useRef(null);
  const apiUrl = "https://customneon.in/admin/api";

  useEffect(() => {
    // Set the initial position to the center of the parent element
    const container = document.querySelector(".main-image-container");
    if (container) {
      const containerRect = container.getBoundingClientRect();
      const centerX = containerRect.width / 2;
      const centerY = containerRect.height / 2;
      setPosition({ x: 310, y: 150 });
      setImagePosition({ x: centerX + 50, y: centerY + 10 });
    }
  }, []);



  // Function to fetch images from API

  const toggleOnOff = () => {
    setIsOn(!isOn);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsImageDragging(false);
  };

  const handleMouseMove = (e) => {
    const container = document.querySelector(".main-image-container");
    const containerRect = container.getBoundingClientRect();
    const x = e.clientX - containerRect.left;
    const y = e.clientY - containerRect.top;

    if (isDragging) {
      setPosition({
        x: Math.max(0, Math.min(x, containerRect.width)),
        y: Math.max(0, Math.min(y, containerRect.height)),
      });
    }

    if (isImageDragging) {
      setImagePosition({
        x: Math.max(0, Math.min(x, containerRect.width)),
        y: Math.max(0, Math.min(y, containerRect.height)),
      });
    }
  };

  const handleImageMouseDown = (e) => {
    setIsImageDragging(true);
  };

  // Fetch fonts and other data
  useEffect(() => {
    fetchFonts();
    fetchImagesFromApi(); // Fetch images on component mount
  }, []);

  const images = [
    "/images/background1.jpg",
    "/images/background2.jpg",
    "/images/background3.jpg",
  ];

  const sliderRef = useRef(null);

  const mainSliderSettings = {
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
  };

  const thumbSliderSettings = {
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    focusOnSelect: true,
  };

  const generateTextShadow = (color) => {
    const color1 = color; // Inner base color
    const color2 = color.replace(
      /(\d+)\)/,
      (_, num) => `${Math.min(255, parseInt(num) + 27)})` // Slightly brighter color for the glow
    );

    return `
        ${color1} 0px 0px 2px, 
        ${color1} 0px 0px 5px, 
        ${color1} 0px 0px 10px, 
        ${color2} 0px 0px 20px, 
        ${color2} 0px 0px 30px, 
        ${color2} 0px 0px 40px, 
        ${color2} 0px 0px 55px, 
        ${color2} 0px 0px 65px, 
        ${color2} 0px 0px 75px, 
        ${color2} 0px 0px 95px, 
        ${color2} 0px 0px 120px
    `;
  };

  useEffect(() => {
    fetch(`${apiUrl}/submitYourIdeaListData`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === 1) {
          setSizes(data.SizeList);
          setColors(data.ColorList);
          setLoading(false);
        } else {
          console.error("Failed to fetch sizes and colors");
        }
      })
      .catch((error) => {
        console.error("Error fetching sizes and colors:", error);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value, type, files, checked } = e.target;
    if (name === "color") {
      setFormData((prevData) => {
        const updatedColors = checked
          ? [...prevData.color, value]
          : prevData.color.filter((color) => color !== value);
        return { ...prevData, [name]: updatedColors };
      });
    } else if (name === "phoneNumber") {
      const numericValue = value.replace(/\D/g, "");
      setFormData((prevData) => ({
        ...prevData,
        [name]: numericValue,
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: type === "file" ? files[0] : value,
      }));
    }
  };

  const handleColorSelect = (color) => {
    setSelectedColor(`#${color.colorCode}`); // Set the selected color with proper format
  };

  const getContrastColor = (hexColor) => {
    const r = parseInt(hexColor.slice(0, 2), 16);
    const g = parseInt(hexColor.slice(2, 4), 16);
    const b = parseInt(hexColor.slice(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 125 ? "#000" : "#fff";
  };

  const fetchImagesFromApi = async () => {
    try {
      const response = await fetch("https://customneon.in/admin/api/element", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const data = await response.json();
      if (data.status === 1) {
        setImagesFromApi(data.data); // Set the imagesFromApi state to the data array
        console.log(data, "IMAGES APIS FROM");
      } else {
        console.error("Failed to fetch images:", data.message);
      }
    } catch (error) {
      console.error("Error fetching images:", error);
    }
  };

  const handleImageSelect = (image) => {
    if (image.image_url) {
      setSelectedImage(image); // Store the entire image object
      setSelectedImageUrl(image.image_url);
      setShowImagePopup(false);

      let price = 0;
      if (selectedSize === "small") {
        price = parseFloat(image.smallprice) || 0;
      } else if (selectedSize === "medium") {
        price = parseFloat(image.Mediumprice) || 0;
      } else if (selectedSize === "large") {
        price = parseFloat(image.largeprice) || 0;
      }

      setSelectedImagePrice(price);
    } else {
      console.error("Image URL not found in API response:", image);
    }
  };

  useEffect(() => {
    if (selectedImageUrl && selectedImage) {
      let price = 0;

      if (selectedSize === "small") {
        price = parseFloat(selectedImage.smallprice) || 0;
      } else if (selectedSize === "medium") {
        price = parseFloat(selectedImage.Mediumprice) || 0;
      } else if (selectedSize === "large") {
        price = parseFloat(selectedImage.largeprice) || 0;
      }

      setSelectedImagePrice(price);
    }
  }, [selectedSize, selectedImage]); // Runs when size or selected image changes

  const fetchFonts = async () => {
    try {
      const response = await fetch(`${apiUrl}/font_list`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ param1: "value1", param2: "value2" }),
      });

      const data = await response.json();
      if (data.status === 1) {
        const groupedFonts = data.List.reduce((groups, font) => {
          const groupId = font.iFontGroupId;
          if (!groups[groupId]) groups[groupId] = [];
          groups[groupId].push(font);
          return groups;
        }, {});

        setFontsGrouped(groupedFonts);

        // Select first font by default
        const firstFont = Object.values(groupedFonts)?.[0]?.[0];
        if (firstFont) {
          setSelectedFont(firstFont.fontName);
          fetchFontDetails(firstFont.iFontGroupId);
        }
      } else {
        console.error("Failed to fetch fonts:", data.message);
      }
    } catch (error) {
      console.error("Error fetching fonts:", error);
    }
  };

  useEffect(() => {
    fetchFonts();
  }, []);

  // Fetch Font Group Details
  const fetchFontDetails = async (fontGroupId) => {
    try {
      const response = await fetch(`${apiUrl}/fontGroups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fontGroupid: fontGroupId.toString() }),
      });

      const data = await response.json();
      if (data.status === 1) {
        setFontData(data.data);
        setFontMappings(data.data.fontMappings);
        setPrice(data.data.fontGroup.iFontGroupPrice || 99);
      } else {
        console.error("Failed to fetch font details:", data.message);
      }
    } catch (error) {
      console.error("Error fetching font details:", error);
    }
  };

  // Handle Font Selection
  const handleFontSelect = (font) => {
    setSelectedFont(font.fontName);
    fetchFontDetails(font.iFontGroupId);
  };

  // Handle Size Selection
  const handleSizeChange = (event) => {
    setSelectedSize(event.target.value);
  };

  // Handle Text Input Change
  const handleInputChange = (event) => {
    const value = event.target.value;

    if (!wordLimit || value.length <= wordLimit) {
      setInputValue(value);
    }
  };

  // Fetch Backing Styles
  const fetchBackingData = async () => {
    try {
      const response = await fetch(
        "https://customneon.in/admin/api/backingstyle",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );

      const data = await response.json();
      setBackingData(data);

      // Extract word_length_limit dynamically from API response
      if (data.customSections && data.customSections.length > 0) {
        setWordLimit(data.customSections[0].word_length_limit);
      }
    } catch (error) {
      console.error("Error fetching backing styles:", error);
    }
  };

  useEffect(() => {
    fetchBackingData();
  }, []);

  useEffect(() => {
    fetchBackingData();
  }, []);

  // Price Calculation
  const calculatePrice = () => {
    if (!fontData || !backingData) return;

    const fontGroupPrice = fontData.fontGroup.iFontGroupPrice;
    const pricePerKg =
      parseFloat(backingData.customSections[0]?.price_per_kg) || 0;
    const indoorOutdoorPrice =
      parseFloat(backingData.customSections[0]?.[indoorOutdoor]) || 0;
    const flashingPrice =
      parseFloat(backingData.customSections[0]?.[flashingOption]) || 0;
    const backingStylePrice = selectedBackingStyle
      ? parseFloat(selectedBackingStyle.price) || 0
      : 0;

    if (!inputValue) {
      setPrice(
        (
          fontGroupPrice +
          indoorOutdoorPrice +
          flashingPrice +
          backingStylePrice +
          selectedImagePrice
        ).toFixed(2)
      );
      return;
    }

    let total =
      fontGroupPrice +
      indoorOutdoorPrice +
      flashingPrice +
      backingStylePrice +
      selectedImagePrice;
    let calculatedPrice = 0;

    for (let char of inputValue) {
      const fontMapping = fontData.fontMappings.find(
        (mapping) => mapping.strCharactor === char
      );
      if (fontMapping) {
        let height = 0,
          width = 0,
          length = 0;

        if (selectedSize === "small") {
          height = parseFloat(fontMapping.strSmallHeight) || 0;
          width = parseFloat(fontMapping.strSmallwidth) || 0;
          length = parseFloat(fontMapping.strSamllMeterLength) || 0;
        } else if (selectedSize === "medium") {
          height = parseFloat(fontMapping.strMediumHeight) || 0;
          width = parseFloat(fontMapping.strMediumwidth) || 0;
          length = parseFloat(fontMapping.strMediumMeterLength) || 0;
        } else if (selectedSize === "large") {
          height = parseFloat(fontMapping.strLargeHeight) || 0;
          width = parseFloat(fontMapping.strLargewidth) || 0;
          length = parseFloat(fontMapping.strLargeMeterLength) || 0;
        }

        const volume = (height * width * length) / 166;
        calculatedPrice += volume * pricePerKg;
      }
    }

    total += calculatedPrice;
    setPrice(total.toFixed(2));
  };

  useEffect(() => {
    calculatePrice();
  }, [
    selectedSize,
    inputValue,
    fontData,
    backingData,
    indoorOutdoor,
    flashingOption,
    selectedBackingStyle,
    selectedImagePrice,
    // Add this dependency
  ]);

  const navigate = useNavigate();

  const handleProceed = async () => {
    if (textRef.current) {
      await document.fonts.ready; // Ensure fonts are fully loaded

      const canvas = await html2canvas(textRef.current, {
        useCORS: true, // Allow external fonts
        backgroundColor: null, // Keep transparency
        scale: 1, // High resolution
        removeContainer: true, // Fix clipping issue
      });

      const imageData = canvas.toDataURL("image/png");

      const selectedDetails = {
        image: imageData, // Attach captured image
        selectedFont: selectedFont || "",
        selectedSize: selectedSize || "",
        inputText: inputValue || "",
        selectedBackingStyle: selectedBackingStyle || null,
        indoorOutdoor: indoorOutdoor || "",
        flashingOption: flashingOption || "",
        calculatedPrice: price || 0,
        selectedColor: selectedColor || "",
      };

      navigate("/CustoumCheckout", { state: selectedDetails });
    }
  };

  return (
    <>
      <section className="section-gap">
        <div className="container">
          <div className="row">
            <div className="col-lg-7 ps-sticky">
              <div className="ps-sticky">
                <div className="abs-price-btn">
                  <div className="font-head">Total Price: ₹{price}</div>
                </div>
                <div
                  className="main-image-container "
                  // style={{ position: "relative" }}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  <Slider ref={sliderRef} {...mainSliderSettings}>
                    {images.map((image, index) => (
                      <div key={index}>
                        <img
                          src={image}
                          alt={`product-${index}`}
                          style={{ width: "100%" }}
                        />
                      </div>
                    ))}
                  </Slider>
                  <div
                    ref={textRef}
                    style={{
                      position: "absolute",
                      left: `${position.x}px`,
                      top: `${position.y}px`,
                      transform: "translate(-50%, 0%)",
                      padding: "20px", // Ensures content is not clipped
                      background: "transparent", // Keep it clear
                      display: "inline-block",
                      width: "100%", // Adjusts based on text width
                      height: "150px", // Adjusts dynamically based on content
                      whiteSpace: "nowrap", // Prevents line breaks if text is too long
                    }}
                  >
                    <p
                      className="cusoum-txt"
                      style={{
                        fontFamily: selectedFont,
                        color: isOn ? selectedColor : "white",
                        textShadow: isOn
                          ? generateTextShadow(selectedColor)
                          : "none",
                        cursor: "move",
                        fontSize: selectedSize,
                        textAlign: "center",
                        whiteSpace: "nowrap", // Ensures text remains in one line
                        margin: 0, // Prevent unwanted spacing
                        padding: 10, // Prevent cut-off at edges
                      }}
                      onMouseDown={handleMouseDown}
                    >
                      {inputValue ? inputValue : "Hi"}
                    </p>
                  </div>

                  {/* Render the selected image next to the text */}
                  {selectedImageUrl && (
                    <div
                      style={{
                        position: "absolute",
                        left: `${imagePosition.x}px`,
                        top: `${imagePosition.y}px`,
                        width: "50px",
                        height: "50px",
                        cursor: "move",
                        transform: "translate(-50%, 0%)",
                      }}
                    >
                      {/* Selected Image */}
                      <img
                        className="new"
                        src={selectedImageUrl}
                        alt="selected"
                        style={{
                          width: "100%",
                          height: "100%",
                        }}
                        onMouseDown={handleImageMouseDown}
                      />

                      {/* Delete Button */}
                      <button
                        style={{
                          position: "absolute",
                          top: "-10px",
                          right: "-10px",
                          background: "red",
                          color: "white",
                          border: "none",
                          borderRadius: "50%",
                          width: "20px",
                          height: "20px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent event propagation when clicking delete
                          setSelectedImage(null);
                          setSelectedImageUrl(null);
                          setSelectedImagePrice(0);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="container mt-3">
                    <div className="on-off-container">
                      <div
                        className={`icon-wrapper ${isOn ? "on" : "off"}`}
                        onClick={toggleOnOff}
                      >
                        {isOn ? (
                          <img src={bulboffImg} alt="" />
                        ) : (
                          <img src={bulbonImg} alt="" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="thumbnail-slider-container ps-rel">
                  <Slider {...thumbSliderSettings}>
                    {images.map((image, index) => (
                      <div
                        key={index}
                        onClick={() => sliderRef.current.slickGoTo(index)}
                      >
                        <img
                          src={image}
                          alt={`thumbnail-${index}`}
                          style={{ cursor: "pointer", padding: "10px" }}
                        />
                      </div>
                    ))}
                  </Slider>
                  <button
                    className="abs-btn"
                    onClick={() => setShowImagePopup(true)}
                  >
                    <i class="fa-solid fa-gear mx-2"></i>
                    Select Element
                  </button>
                </div>

                {/* Image Selection Popup */}
                {showImagePopup && (
                  <div className="popup-overlay">
                    <div className="popup-content">
                      <button
                        className="close-button"
                        onClick={() => setShowImagePopup(false)}
                      >
                        ✖
                      </button>
                      <h2>Select an Image</h2>
                      <div className="image-grid">
                        {imagesFromApi.map((category) => {
                          let displayPrice = 0;

                          // Select price based on selectedSize
                          if (selectedSize === "small") {
                            displayPrice = parseFloat(category.smallprice) || 0;
                          } else if (selectedSize === "medium") {
                            displayPrice =
                              parseFloat(category.Mediumprice) || 0;
                          } else if (selectedSize === "large") {
                            displayPrice = parseFloat(category.largeprice) || 0;
                          }

                          return (
                            <div
                              key={category.id}
                              onClick={() =>
                                handleImageSelect(category, displayPrice)
                              }
                              className="image-item"
                            >
                              <img
                                src={category.image_url.replace(/\t/g, "")}
                                alt={category.name}
                                className="popup-image"
                              />
                              <p className="image-name mb-0">{category.name}</p>
                              <p className="image-price">
                                Price: ₹{displayPrice}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="col-lg-5">
              <div className="">
                <div class="font-head mt-3 d-flex justify-content-center txt-cust-new">
                  <div>Custom LED Neon Sign</div>
                </div>
                {/* <div className="product-head mb-3">Custom LED Neon Sign</div> */}
                <div>
                  <textarea
                    className="cust-input w-100"
                    placeholder="Custom Text"
                    onChange={handleInputChange}
                    value={inputValue}
                    disabled={wordLimit === null} // Disable until API response is received
                  ></textarea>
                </div>

                <div className="container">
                  <div className="row p-0 mt-2">
                    <div className="col-lg-6">
                      {/* <div className="font-head mt-3">Select font</div> */}
                      <div className="row">
                        <div className="p-0">
                          {/* Button to Open Modal */}
                          <button
                            className="cust-n-btn"
                            onClick={() => setShowFontModal(true)}
                          >
                            Select Font
                          </button>

                          {/* Modal */}
                          {showFontModal && (
                            <div className="modal-overlay">
                              <div className="modal-content">
                                <button
                                  className="close-btn"
                                  onClick={() => setShowFontModal(false)}
                                >
                                  ✖
                                </button>
                                <h3>Select a Font</h3>
                                <div className="row">
                                  {Object.values(fontsGrouped).map(
                                    (group, groupIndex) => (
                                      <React.Fragment key={groupIndex}>
                                        {group.map((font, fontIndex) => (
                                          <div
                                            className="col-4 col-lg-4"
                                            key={fontIndex}
                                          >
                                            <input
                                              type="button"
                                              className={`font-family ${
                                                selectedFont === font.fontName
                                                  ? "selected"
                                                  : ""
                                              }`}
                                              value={font.fontName}
                                              style={{
                                                cursor: "pointer",
                                                backgroundColor:
                                                  selectedFont === font.fontName
                                                    ? "#007bff"
                                                    : "#fff",
                                                color:
                                                  selectedFont === font.fontName
                                                    ? "#fff"
                                                    : "#000",
                                                border: "1px solid #ccc",
                                                padding: "5px 10px",
                                                borderRadius: "5px",
                                              }}
                                              onClick={() => {
                                                handleFontSelect(font),
                                                  setShowFontModal(false);
                                              }}
                                            />
                                          </div>
                                        ))}
                                      </React.Fragment>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* <div className="font-head mt-3">Select Color</div> */}
                    </div>
                    <div className="col-lg-6">
                      <div className="row text-end">
                        <div className="p-0">
                          {/* Button to Open Modal */}
                          <button
                            className="cust-n-btn"
                            onClick={() => setShowColorModal(true)}
                          >
                            Select Color
                          </button>
                          {/* Modal for color */}
                          {showColorModal && (
                            <div className="modal-overlay">
                              <div className="modal-content">
                                <button
                                  className="close-btn"
                                  onClick={() => setShowColorModal(false)}
                                >
                                  ✖
                                </button>
                                <h3>Select a Color</h3>
                                <div
                                  id="color"
                                  className="d-flex flex-wrap gap-1"
                                >
                                  {colors.length === 0 ? (
                                    <p className="text-danger">
                                      No colors found.
                                    </p>
                                  ) : (
                                    colors.map((color) => {
                                      const contrastColor = getContrastColor(
                                        color.colorCode
                                      );

                                      return (
                                        <label
                                          key={color.id}
                                          className="d-flex align-items-center form-check"
                                          htmlFor={`color-${color.id}`}
                                          style={{
                                            backgroundColor: `#${color.colorCode}`,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            margin: "10px",
                                            padding: "10px",
                                            border: "1px solid lightgray",
                                            cursor: "pointer",
                                            position: "relative",
                                            width: "30px",
                                            height: "30px",
                                            borderRadius: "4px",
                                            boxShadow:
                                              "rgba(149, 157, 165, 0.2) 0px 8px 24px",
                                          }}
                                        >
                                          <input
                                            type="checkbox"
                                            id={`color-${color.id}`}
                                            name="color"
                                            value={color.id}
                                            checked={formData.color.includes(
                                              color.id.toString()
                                            )}
                                            onChange={() => {
                                              handleColorSelect(color);
                                              setShowColorModal(false);
                                            }}
                                            style={{ display: "none" }}
                                          />

                                          {formData.color.includes(
                                            color.id.toString()
                                          ) && (
                                            <span
                                              style={{
                                                position: "absolute",
                                                color: contrastColor,
                                                fontSize: "24px",
                                              }}
                                            >
                                              ✔
                                            </span>
                                          )}
                                        </label>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Styles for Modal */}
                          <style jsx>{`
                            .modal-overlay {
                              position: fixed;
                              top: 0;
                              left: 0;
                              width: 100%;
                              height: 100%;
                              background: rgba(0, 0, 0, 0.5);
                              display: flex;
                              align-items: center;
                              justify-content: center;
                              z-index: 1000;
                            }

                            .modal-content {
                              background: white;
                              padding: 20px;
                              border-radius: 8px;
                              width: 60%;
                              max-width: 500px;
                              text-align: center;
                              position: relative;
                            }

                            .close-btn {
                              position: absolute;
                              top: 10px;
                              right: 15px;
                              background: none;
                              border: none;
                              font-size: 20px;
                              cursor: pointer;
                            }
                          `}</style>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 bg-w">
                  <div style={{ display: "flex", gap: "10px" }}>
                    {["small", "medium", "large"].map((size) => (
                      <label
                        key={size}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "8px 12px",
                          border: `2px solid ${
                            selectedSize === size ? "#007bff" : "#ccc"
                          }`,
                          borderRadius: "8px",
                          cursor: "pointer",
                          transition: "all 0.3s ease-in-out",
                          backgroundColor:
                            selectedSize === size ? "#007bff" : "white",
                          color: selectedSize === size ? "white" : "black",
                          fontWeight: selectedSize === size ? "bold" : "normal",
                        }}
                      >
                        <input
                          type="radio"
                          name="size"
                          value={size}
                          checked={selectedSize === size}
                          onChange={handleSizeChange}
                          style={{ display: "none" }}
                        />
                        {size.charAt(0).toUpperCase() + size.slice(1)}
                      </label>
                    ))}
                  </div>

                  {backingData?.customSections &&
                    backingData.customSections.length > 0 && (
                      <>
                        {/* Indoor/Outdoor Selection */}
                        <div style={{ marginBottom: "15px" }}>
                          <p
                            style={{ marginBottom: "5px", fontWeight: "bold" }}
                          >
                            Select Indoor/Outdoor:
                          </p>
                          {["indoor_price", "outdoor_price"].map((type) => (
                            <label
                              key={type}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "8px 12px",
                                border: `2px solid ${
                                  indoorOutdoor === type ? "#007bff" : "#ccc"
                                }`,
                                borderRadius: "8px",
                                cursor: "pointer",
                                marginRight: "10px",
                                transition: "all 0.3s ease-in-out",
                                backgroundColor:
                                  indoorOutdoor === type ? "#007bff" : "white",
                                color:
                                  indoorOutdoor === type ? "white" : "black",
                                fontWeight:
                                  indoorOutdoor === type ? "bold" : "normal",
                              }}
                            >
                              <input
                                type="radio"
                                name="indoorOutdoor"
                                value={type}
                                checked={indoorOutdoor === type}
                                onChange={(e) =>
                                  setIndoorOutdoor(e.target.value)
                                }
                                style={{ display: "none" }}
                              />
                              {type === "indoor_price"
                                ? `Indoor - ₹${backingData.customSections[0].indoor_price}`
                                : `Outdoor - ₹${backingData.customSections[0].outdoor_price}`}
                            </label>
                          ))}
                        </div>

                        {/* Flashing Selection */}
                        <div>
                          <p
                            style={{ marginBottom: "5px", fontWeight: "bold" }}
                          >
                            Select Flashing:
                          </p>
                          {["with_flashing", "without_flashing"].map((type) => (
                            <label
                              key={type}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "8px 12px",
                                border: `2px solid ${
                                  flashingOption === type ? "#007bff" : "#ccc"
                                }`,
                                borderRadius: "8px",
                                cursor: "pointer",
                                marginRight: "10px",
                                transition: "all 0.3s ease-in-out",
                                backgroundColor:
                                  flashingOption === type ? "#007bff" : "white",
                                color:
                                  flashingOption === type ? "white" : "black",
                                fontWeight:
                                  flashingOption === type ? "bold" : "normal",
                              }}
                            >
                              <input
                                type="radio"
                                name="flashingOption"
                                value={type}
                                checked={flashingOption === type}
                                onChange={(e) =>
                                  setFlashingOption(e.target.value)
                                }
                                style={{ display: "none" }}
                              />
                              {type === "with_flashing"
                                ? `With Flashing - ₹${backingData.customSections[0].with_flashing}`
                                : `Without Flashing - ₹${backingData.customSections[0].without_flashing}`}
                            </label>
                          ))}
                        </div>
                      </>
                    )}

                  <div class="font-head mt-3 d-flex justify-content-center txt-cust-new">
                    <div>Select Backing Style</div>
                  </div>
                  {backingData && backingData.backingStyles.length > 0 && (
                    <div className="d-flex">
                      {backingData.backingStyles.map((style) => (
                        <div
                          key={style.BackingStyles_id}
                          onClick={() => setSelectedBackingStyle(style)}
                          style={{
                            border:
                              selectedBackingStyle?.BackingStyles_id ===
                              style.BackingStyles_id
                                ? "2px solid blue"
                                : "1px solid #ccc",
                            margin: "10px",
                            padding: "10px",
                            cursor: "pointer",
                            textAlign: "center",
                            background:
                              selectedBackingStyle?.BackingStyles_id ===
                              style.BackingStyles_id
                                ? "#e0f0ff"
                                : "#fff",
                            boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                            borderRadius: "8px",
                            width: "150px",
                          }}
                          className="size-box flash-img"
                        >
                          <div>
                            {style.image && style.image.length > 0 && (
                              <img
                                src={style.image[0]}
                                alt={style.style_name}
                                style={{ width: "100%", height: "100px" }}
                              />
                            )}
                          </div>
                          <strong>
                            <p className="mb-0">{style.style_name}</p>
                            <p>
                              <span>₹</span>
                              {style.price}
                            </p>
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div class="ct-btns w-100">
                  <a onClick={handleProceed} class="codepen-button w-100">
                    <span class="span">
                      <p class="p">Process To Checkout</p>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="1em"
                        viewBox="0 0 576 512"
                        fill="#000"
                        class="cart"
                      >
                        <path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"></path>
                      </svg>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

// Sample next and previous arrow components
function SampleNextArrow(props) {
  const { onClick } = props;
  return <div className="arrow next" onClick={onClick}></div>;
}

function SamplePrevArrow(props) {
  const { onClick } = props;
  return <div className="arrow prev" onClick={onClick}></div>;
}

export default App;
