import React, { useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../product/App.css";
import bulboffImg from "/images/idea (1).png";
import bulbonImg from "/images/idea.png";
import { Link, useNavigate } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import html2canvas from "html2canvas";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import downarrow from "../../../public/images/down-arrow.png";
import DeviceDetector from "device-detector-js";
const COLORS = [
  { name: "Warm White", rgba: "rgba(255, 255, 224, 1)" },
  { name: "White", rgba: "rgba(225, 227, 230, 1)" },
  { name: "Lemon Yellow", rgba: "rgba(255, 255, 102, 1)" },
  { name: "Golden Yellow", rgba: "rgba(255, 223, 0, 1)" },
  { name: "Orange", rgba: "rgba(255, 165, 0, 1)" },
  { name: "Light Red", rgba: "rgba(255, 102, 102, 1)" },
  { name: "Red", rgba: "rgba(255, 0, 0, 1)" },
  { name: "Pink", rgba: "rgba(255, 192, 203, 1)" },
  { name: "Cotton Candy", rgba: "rgba(255, 182, 193, 1)" },
  { name: "Deep Pink", rgba: "rgba(255, 20, 147, 1)" },
  { name: "Purple", rgba: "rgba(128, 0, 128, 1)" },
  { name: "Deep Blue", rgba: "rgba(0, 0, 139, 1)" },
  { name: "Electric Blue", rgba: "rgba(125, 249, 255, 1)" },
  { name: "Ice Blue", rgba: "rgba(173, 216, 230, 1)" },
  { name: "Tropical Blue", rgba: "rgba(0, 206, 209, 1)" },
  { name: "Mint", rgba: "rgba(152, 255, 152, 1)" },
  { name: "Green", rgba: "rgba(0, 255, 0, 1)" },
  { name: "Deep Green", rgba: "rgba(0, 100, 0, 1)" },
];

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
  const sliderRef = useRef(null);
  const [selectedColor1, setSelectedColor1] = useState(COLORS[0]);
  const [isOn, setIsOn] = useState(true); // On/Off state
  const [position, setPosition] = useState({ x: 100, y: 100 }); // Initial position of text
  const [imagePosition, setImagePosition] = useState({ x: 150, y: 150 }); // Initial position of image
  const [isDragging, setIsDragging] = useState(false); // Drag state for text
  const [isImageDragging, setIsImageDragging] = useState(false); // Drag state for image
  const [fontOpen, setFontOpen] = useState(false);
  const [fontfFaily, setFontFamily] = useState("Pacífico");
  // For the images popup
  const [showImagePopup, setShowImagePopup] = useState(false);
  const [imagesFromApi, setImagesFromApi] = useState([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const [selectedFont, setSelectedFont] = useState(null);
  const [fontData, setFontData] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");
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
  const [autoColor, setAutoColor] = useState(COLORS[0].rgba);
  const [selectedColor, setSelectedColor] = useState(COLORS[0].rgba);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef();
  const [colors, setColors] = useState([]);
  const [fontsGrouped, setFontsGrouped] = useState([]);

  const mainSliderSettings = {
    arrows: false,
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    swipe: false,
    draggable: false,
    fade: true,
  };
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

  // Handle color selection
  const handleColorClick = (color) => {
    setSelectedColor(color.colorCode); // Set text color manually
  };

  const images2 = [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ73JXK-xIL_OPWReLHsg5eMMx-zmWqTyOnXA&s",
    "https://i.fbcd.co/products/resized/resized-750-500/563d0201e4359c2e890569e254ea14790eb370b71d08b6de5052511cc0352313.jpg",
    "https://cdn-icons-png.flaticon.com/512/535/535239.png",
  ];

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

    if (!container) return;

    const containerRect = container.getBoundingClientRect();

    const mouseX = e.clientX - containerRect.left;
    const mouseY = e.clientY - containerRect.top;

    if (isDragging) {
      const textEl = document.querySelector(".draggable-text");
      const textRect = textEl?.getBoundingClientRect();

      const textWidth = textRect?.width || 100;
      const textHeight = textRect?.height || 50;

      const maxX = containerRect.width - textWidth;
      const maxY = containerRect.height - textHeight;

      const clampedX = Math.max(50, Math.min(mouseX, maxX));
      const clampedY = Math.max(20, Math.min(mouseY, maxY));

      setPosition({ x: clampedX, y: clampedY });
    }

    if (isImageDragging) {
      const imageEl = document.querySelector(".draggable-image");
      const imageRect = imageEl?.getBoundingClientRect();

      const imageWidth = imageRect?.width || 50;
      const imageHeight = imageRect?.height || 50;

      const maxX = containerRect.width - imageWidth;
      const maxY = containerRect.height - imageHeight;

      const clampedX = Math.max(50, Math.min(mouseX, maxX));
      const clampedY = Math.max(20, Math.min(mouseY, maxY));

      setImagePosition({ x: clampedX, y: clampedY });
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
          // setLoading(false);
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
      if (selectedSize === "S") {
        price = parseFloat(image.smallprice) || 0;
      } else if (selectedSize === "M") {
        price = parseFloat(image.Mediumprice) || 0;
      } else if (selectedSize === "L") {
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

      if (selectedSize === "S") {
        price = parseFloat(selectedImage.smallprice) || 0;
      } else if (selectedSize === "M") {
        price = parseFloat(selectedImage.Mediumprice) || 0;
      } else if (selectedSize === "L") {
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
        // setFontMappings(data.data.fontMappings);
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

  const handleInputChange1 = (e) => {
    const text = e.target.value;
    setInputValue(text);
    setDisplayText(text); // Update the displayed text on image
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

        if (selectedSize === "S") {
          height = parseFloat(fontMapping.strSmallHeight) || 0;
          width = parseFloat(fontMapping.strSmallwidth) || 0;
          length = parseFloat(fontMapping.strSamllMeterLength) || 0;
        } else if (selectedSize === "M") {
          height = parseFloat(fontMapping.strMediumHeight) || 0;
          width = parseFloat(fontMapping.strMediumwidth) || 0;
          length = parseFloat(fontMapping.strMediumMeterLength) || 0;
        } else if (selectedSize === "L") {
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
    if (!inputValue.trim()) {
      toast.error("Please enter text before proceeding!", {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
      });
      return;
    }

    if (textRef.current) {
      await document.fonts.ready;

      const canvas = await html2canvas(textRef.current, {
        useCORS: true,
        backgroundColor: null,
        scale: 1,
        removeContainer: true,
      });

      const imageData = canvas.toDataURL("image/png");

      const selectedDetails = {
        image: imageData,
        selectedFont: selectedFont || "",
        selectedSize: selectedSize || "",
        inputText: inputValue || "",
        selectedBackingStyle: selectedBackingStyle || null,
        indoorOutdoor: indoorOutdoor || "",
        flashingOption: flashingOption || "",
        calculatedPrice: price || 0,
        selectedColor1: selectedColor1 || "",
        selectedImage: selectedImageUrl || "",
      };

      // Save selected details in localStorage before navigating
      localStorage.setItem("selectedDetails", JSON.stringify(selectedDetails));

      navigate("/custom-checkout", { state: selectedDetails });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFontSelect1 = (font) => {
    setSelectedFont(font.fontFamily);
    setIsOpen(false);
  };

  useEffect(() => {
    const deviceDetector = new DeviceDetector();
    const device = deviceDetector.parse(navigator.userAgent);
    console.log(device.device?.type, "device========");
    const requestData = {
      deviceName: device.device?.type || "Unknown",
      ip_address: "", // Will be fetched dynamically
      browser: device.client?.name || "Unknown",
    };

    // Fetch IP address
    fetch("https://api64.ipify.org?format=json")
      .then((res) => res.json())
      .then((ipData) => {
        requestData.ip_address = ipData.ip;

        // Send the request with device and browser info
        fetch(`${apiUrl}/submitYourIdeaListData`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestData),
        })
          .then((response) => response.json())
          .then((data) => {
            if (data.status === 1) {
              setColors(data.ColorList);
            } else {
              console.error("Failed to fetch sizes and colors");
            }
          })
          .catch((error) => {
            console.error("Error fetching sizes and colors:", error);
          });
      })
      .catch((error) => {
        console.error("Error fetching IP address:", error);
      });
  }, []);

  useEffect(() => {
    // Fetch fonts with a POST request
    const fetchFonts = async () => {
      try {
        const response = await fetch(`${apiUrl}/font_list`, {
          method: "POST", // Change to POST
          headers: {
            "Content-Type": "application/json", // Specify the content type
          },
          body: JSON.stringify({
            // Add any required data to be sent in the POST request body
            param1: "value1",
            param2: "value2",
            // You can add any other parameters your API expects
          }),
        });

        const data = await response.json();

        if (data.status === 1) {
          // Group fonts by their group ID
          const groupedFonts = data.List.reduce((groups, font) => {
            const groupId = font.iFontGroupId;
            if (!groups[groupId]) {
              groups[groupId] = [];
            }
            groups[groupId].push(font);
            return groups;
          }, {});

          setFontsGrouped(groupedFonts);
        } else {
          console.error("Failed to fetch fonts:", data.message);
        }
      } catch (error) {
        console.error("Error fetching fonts:", error);
      }
    };

    fetchFonts();
  }, []);

  const NextArrow = ({ onClick }) => (
    <button
      className="absolute right-0 top-1/2 -translate-y-1/2   rounded-full  p-2 z-10"
      onClick={onClick}
    >
      <FaChevronRight style={{ color: "#211951" }} />
    </button>
  );

  const PrevArrow = ({ onClick }) => (
    <button
      className="absolute left-0 top-1/2 -translate-y-1/2   rounded-full  p-2 z-10"
      onClick={onClick}
    >
      <FaChevronLeft style={{ color: "#211951" }} />
    </button>
  );

  const colorSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: Math.min(6, colors.length),
    slidesToScroll: 1,
    arrows: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: Math.min(5, colors.length),
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: Math.min(4, colors.length),
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: Math.min(3, colors.length),
        },
      },
    ],
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg bg-main">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="" />
              </li>
              <li className="breadcrumb-item text-white" aria-current="page">
                Design Your Own
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container custoum-row p-3">
          <div className="row">
            <div className="col-lg-6 ps-sticky">
              <div className="ps-sticky">
                <div className="abs-price-btn">
                  <div className="font-head">
                    Total Price: <span className="rs-symbol">₹</span>
                    {price}
                  </div>
                </div>
                <div
                  className="main-image-container "
                  style={{ position: "relative", overflow: "hidden" }}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  <Slider
                    ref={sliderRef}
                    {...mainSliderSettings}
                    style={{ width: "100%" }}
                  >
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
                    className="smcust-txt"
                    style={{
                      position: "absolute",
                      left: `${position.x}px`,
                      top: `${position.y}px`,
                      transform: "translate(-50%, -20%)",
                      padding: "20px",
                      background: "transparent",
                      display: "inline-block",
                      width: "100%",
                      minHeight: "300px", // Auto adjusts for small text
                      height: "auto",
                      whiteSpace: "pre-wrap", // Preserves line breaks
                      wordBreak: "break-word", // Ensures long words wrap properly
                      textAlign: "center",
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
                        whiteSpace: "pre-wrap", // This ensures text wraps properly
                        margin: 0,
                        padding: 10,
                      }}
                      onMouseDown={handleMouseDown}
                    >
                      {inputValue
                        ? inputValue.split("\n").map((line, index) => (
                            <React.Fragment key={index}>
                              {line} <br />
                            </React.Fragment>
                          ))
                        : "Hi"}
                    </p>
                  </div>

                  {selectedImageUrl && (
                    <div
                      style={{
                        position: "absolute",
                        left: `${imagePosition.x}px`,
                        top: `${imagePosition.y}px`,
                        // right:`${imagePosition.x-50}px`,
                        // bottom:`${imagePosition.y-70}px`,
                        width: "50px",
                        height: "50px",
                        cursor: "move",
                        transform: "translate(-50%, -30%)",
                      }}
                    >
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

                <div className="text-center">
                  <div
                    style={{
                      overflowY: "auto",
                      gap: "1rem",
                      paddingBottom: "10px",
                      background: "rgba(0, 0, 0, 0.5)",
                      justifyContent: "center",
                      position: "absolute",
                      bottom: "20%",
                      left: "4%",
                    }}
                    className="px-[10px]"
                  >
                    {images.map((image, index) => (
                      <div
                        key={index}
                        onClick={() => sliderRef.current.slickGoTo(index)}
                        style={{
                          flex: "0 0 auto",
                          cursor: "pointer",
                          marginTop: "10px",
                        }}
                      >
                        <img
                          src={image}
                          alt={`thumbnail-${index}`}
                          style={{
                            width: "80px",
                            height: "auto",
                            borderRadius: "8px",
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    className="abs-btn"
                    onClick={() => setShowImagePopup(true)}
                  >
                    <i class="fa-solid fa-gear mx-1"></i>
                    Element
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
                      <h2>Select an element</h2>
                      <div className="image-grid">
                        {imagesFromApi.map((category) => {
                          let displayPrice = 0;

                          // Select price based on selectedSize
                          if (selectedSize === "S") {
                            displayPrice = parseFloat(category.smallprice) || 0;
                          } else if (selectedSize === "M") {
                            displayPrice =
                              parseFloat(category.Mediumprice) || 0;
                          } else if (selectedSize === "L") {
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
            <div className="col-lg-6">
              <div className="">
                <div className="relative w-100">
                  <textarea
                    className="cust-input w-100 pr-12" // extra padding for letter counter
                    placeholder="Custom Text"
                    onChange={handleInputChange}
                    value={inputValue}
                    disabled={wordLimit === null}
                  ></textarea>

                  <div className="absolute bottom-2 right-3 text-xs text-gray-500 pointer-events-none">
                    Letters: {inputValue.length}
                  </div>
                </div>

                <div className="container">
                  <div className="row p-0 mt-2">
                    <div className="row">
                      <div className="p-0">
                        <h2 className="main-head">Choose Font</h2>
                        <div>
                          <button
                            onClick={() => setFontOpen(!fontOpen)}
                            style={{
                              fontSize: "24px",
                              marginBottom: "16px",
                              border: "1px solid #ccc",
                              padding: "10px 16px",
                              borderRadius: "8px",
                              backgroundColor: "#f9f9f9",
                            }}
                            className=" flex items-center justify-between"
                          >
                            <span
                              className="flex-1 text-left"
                              style={{ fontFamily: selectedFont }}
                            >
                              {fontfFaily}
                            </span>
                            <img
                              src={downarrow}
                              alt="▼"
                              className="w-5 h-5 ml-2"
                            />
                          </button>

                          {/* Font Selection Grid */}
                          {fontOpen && (
                            <div
                              style={{
                                margin: "20px 0",
                              }}
                              className="grid col-span-2 md:grid-cols-3 gap-[12px]"
                            >
                              {Object.values(fontsGrouped).map(
                                (group, groupIndex) => (
                                  <React.Fragment key={groupIndex}>
                                    {group.map((font, fontIndex) => (
                                      <div className="" key={fontIndex}>
                                        <input
                                          type="button"
                                          className="font-family"
                                          onChange={handleChange}
                                          value={font.fontName}
                                          style={{
                                            cursor: "pointer",
                                            fontFamily: font.fontName,
                                          }}
                                          onClick={() => handleFontSelect(font)} // Update the font
                                        />
                                      </div>
                                    ))}
                                  </React.Fragment>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      <h2 className="main-head">Choose Color</h2>
                      <div className="w-full overflow-x-auto">
                        <div className="color-options flex space-x-4 py-2">
                          <div style={{ maxWidth: "100%", overflowX: "auto" }}>
                            <Slider
                              {...colorSliderSettings}
                              className="color-slider slick-custom"
                            >
                              {colors.map((color, index) => (
                                <div key={index} className="px-2">
                                  <div className="flex flex-col items-center">
                                    <button
                                      className={`w-8 h-8 rounded-full p-[2px] transition-all duration-200 ${
                                        selectedColor === color.colorCode
                                          ? "scale-110"
                                          : ""
                                      }`}
                                      onClick={() => handleColorClick(color)}
                                      title={color.title}
                                      style={{
                                        background: `linear-gradient(115deg, #628fbc, hsl(0,93%,73%), #f032a7, #329af0, #f032a7)`,
                                      }}
                                    >
                                      <div
                                        className="w-full h-full rounded-full"
                                        style={{
                                          backgroundColor: color.colorCode,
                                        }}
                                      />
                                    </button>

                                    <span className="text-xs mt-1">
                                      {color.title}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </Slider>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-w">
                  <div className="d-flex">
                    <div
                      className="bs-cst"
                      style={{ display: "flex", gap: "10px" }}
                    >
                      <div className="cust-nn-bx">
                        <div class="font-head mt-0 txt-cust-new">
                          <div>Select Size</div>
                        </div>
                        <div className="d-flex gap-1">
                          {["S", "M", "L"].map((size) => (
                            <label
                              key={size}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "8px 12px",
                                cursor: "pointer",
                                borderRadius: "6px",
                                border: "1px solid #211951",
                                transition: "all 0.3s ease-in-out",
                                backgroundColor:
                                  selectedSize === size ? "#211951" : "white",
                                color:
                                  selectedSize === size ? "white" : "black",
                                fontWeight:
                                  selectedSize === size ? "bold" : "normal",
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
                      </div>
                    </div>

                    <div className="cust-nn-bx">
                      {backingData?.customSections &&
                        backingData.customSections.length > 0 && (
                          <>
                            {/* Indoor/Outdoor Selection */}
                            <div
                              className="bs-cst"
                              style={{ marginBottom: "5px" }}
                            >
                              <div class="font-head mt-0  txt-cust-new ">
                                <div>Select Position</div>
                              </div>

                              <label
                                className="rs-symbol2"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  padding: "8px 12px",
                                  borderRadius: "6px",
                                  border: "1px solid #211951",
                                  cursor: "pointer",
                                  transition: "all 0.3s ease-in-out",
                                  backgroundColor:
                                    indoorOutdoor === "outdoor_price"
                                      ? "#211951"
                                      : "white",
                                  color:
                                    indoorOutdoor === "outdoor_price"
                                      ? "white"
                                      : "black",
                                  fontWeight:
                                    indoorOutdoor === "outdoor_price"
                                      ? "bold"
                                      : "normal",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={indoorOutdoor === "outdoor_price"}
                                  onChange={() =>
                                    setIndoorOutdoor(
                                      indoorOutdoor === "outdoor_price"
                                        ? ""
                                        : "outdoor_price"
                                    )
                                  }
                                  style={{ display: "none" }}
                                />
                                Outdoor - ₹
                                {backingData.customSections[0].outdoor_price}
                              </label>
                            </div>
                          </>
                        )}
                    </div>
                    {backingData?.customSections &&
                      backingData.customSections.length > 0 && (
                        <>
                          {/* Flashing Selection */}
                          <div
                            className="bs-cst cust-nn-bx"
                            style={{ marginBottom: "5px" }}
                          >
                            <div class="font-head m-0   txt-cust-new">
                              <div> Select Flashing</div>
                            </div>
                            <div className="sm-flex">
                              <label
                                className="rs-symbol2"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  padding: "8px 12px",
                                  borderRadius: "6px",
                                  border: "1px solid #211951",
                                  cursor: "pointer",
                                  marginRight: "10px",
                                  transition: "all 0.3s ease-in-out",
                                  backgroundColor:
                                    flashingOption === "with_flashing"
                                      ? "#211951"
                                      : "white",
                                  color:
                                    flashingOption === "with_flashing"
                                      ? "white"
                                      : "black",
                                  fontWeight:
                                    flashingOption === "with_flashing"
                                      ? "bold"
                                      : "normal",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  name="flashingOption"
                                  checked={flashingOption === "with_flashing"}
                                  onChange={(e) =>
                                    setFlashingOption(
                                      e.target.checked ? "with_flashing" : ""
                                    )
                                  }
                                  style={{ display: "none" }}
                                />
                                With Flashing - ₹
                                {backingData.customSections[0].with_flashing}
                              </label>
                            </div>
                          </div>
                        </>
                      )}
                  </div>

                  {backingData && backingData.backingStyles.length > 0 && (
                    <>
                      <div className="cust-nn-bx">
                        <div class="font-head  d-flex   txt-cust-new">
                          <div>Select Backing Style</div>
                        </div>
                        <div className="d-flex sm-around">
                          {backingData.backingStyles.map((style) => (
                            <div
                              key={style.BackingStyles_id}
                              onClick={() => setSelectedBackingStyle(style)}
                              style={{
                                border:
                                  selectedBackingStyle?.BackingStyles_id ===
                                  style.BackingStyles_id
                                    ? "2px solid #211951"
                                    : "1px solid #ccc",
                                margin: "10px",
                                padding: "10px",
                                cursor: "pointer",
                                textAlign: "center",
                                background:
                                  selectedBackingStyle?.BackingStyles_id ===
                                  style.BackingStyles_id
                                    ? "#fff"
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
                                {parseFloat(style.price) > 0 && (
                                  <p className="mb-0">
                                    <span className="rs-symbol">₹</span>
                                    {style.price}
                                  </p>
                                )}
                              </strong>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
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

export default App;
