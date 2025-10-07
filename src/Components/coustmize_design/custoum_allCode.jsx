import React, { useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../product/App.css";
import bulboffImg from "/images/idea (1).png";
import bulbonImg from "/images/idea.png";
import { apiUrl } from "../../config";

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

  const [inputValue, setInputValue] = useState("");
  const [selectedFont, setSelectedFont] = useState("serif"); // Default font
  const [selectedColor, setSelectedColor] = useState("rgb(250, 200, 72)"); // Default color
  const [price, setPrice] = useState(0); // Initial price
  const [isOn, setIsOn] = useState(true); // On/Off state
  const [position, setPosition] = useState({ x: 100, y: 100 }); // Initial position of text
  const [imagePosition, setImagePosition] = useState({ x: 150, y: 150 }); // Initial position of image
  const [isDragging, setIsDragging] = useState(false); // Drag state for text
  const [isImageDragging, setIsImageDragging] = useState(false); // Drag state for image
  const [fontsGrouped, setFontsGrouped] = useState([]); // Store fetched fonts

  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);

  // For the images popup
  const [showImagePopup, setShowImagePopup] = useState(false);
  const [imagesFromApi, setImagesFromApi] = useState([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);

  useEffect(() => {
    // Set the initial position to the center of the parent element
    const container = document.querySelector(".main-image-container");
    if (container) {
      const containerRect = container.getBoundingClientRect();
      const centerX = containerRect.width / 2;
      const centerY = containerRect.height / 2;
      setPosition({ x: centerX, y: centerY });
      setImagePosition({ x: centerX + 50, y: centerY + 10 });
    }
  }, []);

  const images2 = [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ73JXK-xIL_OPWReLHsg5eMMx-zmWqTyOnXA&s",
    "https://i.fbcd.co/products/resized/resized-750-500/563d0201e4359c2e890569e254ea14790eb370b71d08b6de5052511cc0352313.jpg",
    "https://cdn-icons-png.flaticon.com/512/535/535239.png",
  ];

  // Function to fetch images from API
  const fetchImagesFromApi = async () => {
    try {
      const response = await fetch("https://customneon.in/admin/api/element", {
        method: "POST", // Change to POST
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}), // Add required payload if needed
      });

      const data = await response.json();
      if (data.success) {
        setImagesFromApi(data); // Store the fetched images
        console.log(data, "IMAGES APIS FROM");
      }
    } catch (error) {
      console.error("Error fetching images:", error);
    }
  };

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

  const handlerInput = (event) => {
    setInputValue(event.target.value);
  };

  const handleFontSelect = (font) => {
    setSelectedFont(font.fontName);
    setPrice(font.iFontGroupPrice); // Set price based on font selection
  };

  // Fetch fonts and other data
  useEffect(() => {
    fetchFonts();
    fetchImagesFromApi(); // Fetch images on component mount
  }, []);

  const fetchFonts = async () => {
    try {
      const response = await fetch(`${apiUrl}/font_list`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          param1: "value1",
          param2: "value2",
        }),
      });

      const data = await response.json();

      if (data.status === 1) {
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

  const handleColorSelect = (color) => {
    setSelectedColor(`#${color.colorCode}`); // Set the selected color with proper format
  };

  return (
    <>
      <section className="section-gap">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <div
                className="main-image-container posi-rel"
                style={{ position: "relative" }}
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
                <p
                  className="cusoum-txt"
                  style={{
                    fontFamily: selectedFont,
                    color: isOn ? selectedColor : "white",
                    textShadow: isOn
                      ? generateTextShadow(selectedColor)
                      : "none",
                    position: "absolute",
                    left: `${position.x}px`,
                    top: `${position.y}px`,
                    cursor: "move",
                    transform: "translate(-50%, 0%)",
                  }}
                  onMouseDown={handleMouseDown}
                >
                  {inputValue ? inputValue : "Hi"}
                </p>

                {/* Render the selected image next to the text */}
                {selectedImageUrl && (
                  <img
                    className="new"
                    src={selectedImageUrl}
                    alt="selected"
                    style={{
                      position: "absolute",
                      left: `${imagePosition.x}px`,
                      top: `${imagePosition.y}px`,
                      width: "50px",
                      height: "50px",
                      cursor: "move",
                    }}
                    onMouseDown={handleImageMouseDown}
                  />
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
                <div className="image-popup">
                  <div className="popup-content">
                    <button onClick={() => setShowImagePopup(false)}>
                      Close
                    </button>
                    <div className="image-grid">
                      {imagesFromApi.map((category) => (
                        <div>{category.image_url}</div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="col-lg-5">
              <div>
                <div className="product-head">Custom LED Neon Sign</div>
                <div>
                  <textarea
                    className="cust-input w-100"
                    placeholder="Custom Text"
                    onChange={handlerInput}
                    value={inputValue}
                  ></textarea>
                </div>

                <div className="font-head mt-3">Select font</div>
                <div className="row">
                  {Object.values(fontsGrouped).map((group, groupIndex) => (
                    <React.Fragment key={groupIndex}>
                      {group.map((font, fontIndex) => (
                        <div className="col-4 col-lg-4" key={fontIndex}>
                          <input
                            type="button"
                            className="font-family"
                            value={font.fontName}
                            style={{ cursor: "pointer" }}
                            onClick={() => handleFontSelect(font)}
                          />
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>

                <div className="font-head mt-3">Select Color</div>
                <div className="row">
                  <div id="color" className="d-flex flex-wrap gap-1">
                    {colors.length === 0 ? (
                      <p className="text-danger">No colors found.</p>
                    ) : (
                      colors.map((color) => {
                        // Function to determine whether the text should be dark or light
                        const getContrastColor = (hexColor) => {
                          // Convert hex to RGB
                          const r = parseInt(hexColor.slice(0, 2), 16);
                          const g = parseInt(hexColor.slice(2, 4), 16);
                          const b = parseInt(hexColor.slice(4, 6), 16);
                          // Calculate brightness
                          const brightness =
                            (r * 299 + g * 587 + b * 114) / 1000;
                          // Return white for dark backgrounds and black for light backgrounds
                          return brightness > 125 ? "#000" : "#fff";
                        };

                        const contrastColor = getContrastColor(color.colorCode);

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
                              border: "1px solid #151515",
                              cursor: "pointer",
                              position: "relative",
                              width: "35px", // Set size for the color box
                              height: "35px",
                              borderRadius: "50%",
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
                              onChange={() => handleColorSelect(color)} // Update color selection
                              style={{
                                display: "none", // Hide the checkbox itself
                              }}
                            />
                            {formData.color.includes(color.id.toString()) && (
                              <span
                                style={{
                                  position: "absolute",
                                  color: contrastColor, // Use contrast color dynamically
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

                <div>
                  <div className="font-head mt-3">Choose Size</div>
                  <select name="" id="">
                    <option value="0">Select Size</option>
                    <option value="1">Small Length: "24" $100</option>
                    <option value="1">Large Length: "29" $200</option>
                  </select>
                </div>

                <div>
                  <div className="font-head mt-3">Add Flashing?</div>
                  <select name="" id="">
                    <option value="0">Select Flashing</option>
                    <option value="1">No Thanks</option>
                    <option value="1">Yes (+ ₹50)</option>
                  </select>
                </div>

                <div className="new-fs-18 mt-3">
                  <p className="mb-1">
                    <input type="radio" /> Indoor
                  </p>
                  <p>
                    <input type="radio" /> Outdoor + ₹49
                  </p>
                </div>

                <div className="font-head mt-3">Total Price: ₹{price}</div>

                <div class="ct-btns w-100">
                  <a class="codepen-button w-100">
                    <span class="span">
                      <p class="p">Add To Cart</p>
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
