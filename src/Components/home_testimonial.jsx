import React, { useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import { FaStarHalfAlt } from "react-icons/fa";
import axios from "axios";
import { apiUrl } from "../config"; // Assuming apiUrl is defined in your config

const TestimonialSlider = () => {
  const [testimonials, setTestimonials] = useState([]);
  const sliderRef = useRef(null);

  useEffect(() => {
    axios
      .post(`${apiUrl}/review_rating`)
      .then((response) => {
        if (response.data.status === 1 && response.data.List?.length) {
          const apiTestimonials = response.data.List.map((item, index) => ({
            id: index, // Use index as a fallback key
            name: item.Posted_by,
            review: item.Comments,
            rating: Math.floor(Number(item.Rating_point) / 2), // Convert to 5-star scale
            halfStar: Number(item.Rating_point) % 2 !== 0, // Determine half-star
            image:
              item.Image_url ||
              "https://www.shareicon.net/data/256x256/2016/05/26/771203_man_512x512.png", // Placeholder image
          }));
          setTestimonials(apiTestimonials);
        }
      })
      .catch((error) => {
        console.error("Error fetching testimonials:", error);
      });
  }, []);

  const settings = {
    dots: true,
    infinite: testimonials.length > 3,
    speed: 500,
    slidesToShow: Math.min(3, testimonials.length),
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: Math.min(2, testimonials.length) },
      },
      { breakpoint: 768, settings: { slidesToShow: 3 } },
      { breakpoint: 480, settings: { slidesToShow: 1, dots: false } },
    ],
  };

  return (
    <section className="bg-darkblue pad-20 section-gap">
      <div className="container-fluid">
        <div className="row items-center">
          <div className="col-lg-3  ">
            <div className="md-scr  flex flex-col justify-center items-center">
              <h2 className="homeabout-head text-white text-center">
                2000+ Product Reviews
              </h2>
              <button className="review-btn ">Read All Reviews</button>
            </div>
          </div>
          <div className="col-lg-9 position-relative">
            <button
              type="button"
              className="prev-btn"
              onClick={() => sliderRef.current.slickPrev()}
            >
              <i class="fas fa-chevron-left"></i>
            </button>
            <button
              type="button"
              className="next-btn"
              onClick={() => sliderRef.current.slickNext()}
            >
              <i class="fas fa-chevron-right"></i>
            </button>

            <Slider ref={sliderRef} {...settings}>
              {testimonials.map((testimonial) => (
                <div className="testimonial-card" key={testimonial.id}>
                  <div className="rating-slider">
                    <img src={testimonial.image} alt={testimonial.name} />
                  </div>
                  <div className="star-icons">
                    <ul className="star">
                      {testimonial.halfStar && (
                        <li>
                          <FaStarHalfAlt />
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className="testimonial-txt mb-3">
                    {testimonial.review}
                  </div>
                  <div className="client-name">{testimonial.name}</div>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </div>

      <style>{`
        .prev-btn, .next-btn {
            position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: #1c1c4f;
    color: white;
    height: 50px;
    width: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    font-size: 18px;
    cursor: pointer;
    z-index: 10;
    border-radius: 50%;
    transition: 0.3s;
        }
        .prev-btn:hover, .next-btn:hover {
          background: #292971;
        }
        .prev-btn { left: 0px; }
        .next-btn { right: 0px; }
      `}</style>
    </section>
  );
};

export default TestimonialSlider;
