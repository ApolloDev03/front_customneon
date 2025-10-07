import React, { useEffect, useState, useRef } from "react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";
import axios from "axios";
import { apiUrl } from "../config";

function Testimonial() {
  const [testimonials, setTestimonials] = useState([]);
  const sliderRef = useRef(null);

  useEffect(() => {
    axios
      .post(`${apiUrl}/review_rating`)
      .then((response) => {
        if (response.data.status === 1) {
          setTestimonials(response.data.List);
        }
      })
      .catch((error) => console.error("Error fetching testimonials:", error));
  }, []);

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 3,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true,
          dots: true,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          initialSlide: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <section className="bg-darkblue pad-20 section-gap">
      <div className="container-fluid">
        <div className="row align-items-center">
          <div className="col-lg-3">
            <div className="md-scr">
              <h2 className="homeabout-head text-white">
                2000+ Product Review
              </h2>
              <button className="review-btn">Read All Reviews</button>
            </div>
          </div>
          <div className="col-lg-9 position-relative">
            {/* Next and Prev buttons */}
            <button
              className="prev-btn"
              onClick={() => sliderRef.current.slickPrev()}
            >
              ❮
            </button>
            <button
              className="next-btn"
              onClick={() => sliderRef.current.slickNext()}
            >
              ❯
            </button>

            <Slider ref={sliderRef} {...settings}>
              {testimonials.map((testimonial) => (
                <div className="testimonial-card" key={testimonial.Rating_id}>
                  <div className="rating-slider">
                    <img src={testimonial.Image_url} alt="" />
                  </div>
                  <div className="star-icons">
                    <ul className="star">
                      {[
                        ...Array(
                          Math.floor(Number(testimonial.Rating_point) / 2)
                        ),
                      ].map((_, index) => (
                        <li key={index}>
                          <i className="fa-solid fa-star"></i>
                        </li>
                      ))}
                      {Number(testimonial.Rating_point) % 2 !== 0 && (
                        <li>
                          <i className="fa-solid fa-star-half"></i>
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className="testimonial-head">{testimonial.Heading}</div>
                  <div className="testimonial-txt mb-3">
                    {testimonial.Comments}
                  </div>
                  <div className="client-name">{testimonial.Posted_by}</div>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </div>

      {/* Styling for the buttons */}
      <style>{`
        .prev-btn, .next-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255, 255, 255, 0.7);
          border: none;
          color: #333;
          font-size: 24px;
          padding: 10px;
          cursor: pointer;
          z-index: 10;
          border-radius: 50%;
          transition: 0.3s;
        }
        .prev-btn:hover, .next-btn:hover {
          // background: #fff;
        }
        .prev-btn {
          left: 0px;
    background: #1c1c4f;
    color: white;
    height: 50px;
    width: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
        }
        .next-btn {
          right: 0px;
          
    background: #1c1c4f;
    color: white;
    height: 50px;
    width: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
        }
      `}</style>
    </section>
  );
}

export default Testimonial;
