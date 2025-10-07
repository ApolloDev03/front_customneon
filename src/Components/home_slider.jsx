import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import axios from "axios";

function HomeSlider() {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    axios
      .post("https://customneon.in/admin/api/Headerbanner_list")
      .then((response) => {
        if (response.data.status) {
          setBanners(response.data.data);
        }
      })
      .catch((error) => console.error("Error fetching banners:", error));
  }, []);

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
  };

  return (
    <div className="slider-container" style={{ margin: "0", padding: "0" }}>
      <Slider {...settings}>
        {banners.map((banner) => (
          <div key={banner.id}>
            <img
              className="main-slider img-fluid"
              src={banner.imageurl}
              alt={`Banner ${banner.id}`}
              style={{
                width: "100%",
                margin: "0",
                padding: "0",
                display: "block",
                border: "none",
                height: "900px",
              }}
            />
          </div>
        ))}
      </Slider>
    </div>
  );
}

export default HomeSlider;
