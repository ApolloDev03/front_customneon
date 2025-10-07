import React, { useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import axios from "axios";
import { Link } from "react-router-dom";
import { apiUrl } from "../config";
import Slider from "react-slick";

function HomeProduct() {
  const [seller, setSeller] = useState([]);
  const sliderRef = useRef(null);
  useEffect(() => {
    axios
      .post(`${apiUrl}/best_seller`)
      .then((res) => {
        setSeller(res.data.List || []); // Handle missing List gracefully
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  // Check if there are no products
  if (seller.length === 0) {
    return (
      <div className="text-center py-5">
        <h2>No products found</h2>
        <p>We couldn't find any products. Please check back later.</p>
      </div>
    );
  }
  const settings = {
    dots: true,
    infinite: seller.length > 3,
    speed: 500,
    slidesToShow: Math.min(4, seller.length),
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: Math.min(4, seller.length) },
      },
      { breakpoint: 768, settings: { slidesToShow: 3 } },
      { breakpoint: 480, settings: { slidesToShow: 1, dots: false } },
    ],
  };
  return (
    <section className="section-gap my-1">
      <div className="container ">
        <div className="row align-items-center">
          <div className="col-lg-12 sm-mb-15">
            <h2 className="main-head headd text-center">Neon Sign Products</h2>
            <p className="text-center">
              these are selling like exceptionally fast!
            </p>
            <div className="row position-relative">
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
                {seller.map((data) => (
                  <div
                    className="col-12 col-sm-6 col-md-6 col-lg-3"
                    key={data.pID}
                  >
                    <div className="home-card">
                      <Link to={`/productdetail/${data.pID}`}>
                        <img
                          className="home-imgsd"
                          src={data.FirstImage}
                          alt={data.pName}
                        />
                      </Link>
                      <div className="product-name">
                        <Link to={`/productdetail/${data.pID}`}>
                          {data.pName}
                        </Link>
                      </div>
                      <div className="product-price card-text">
                        <span className="rs-symbol">₹</span>
                        {data.pPrice}
                      </div>

                      <div className="text-center"></div>
                      <div>
                        <Link to={`/productdetail/${data.pID}`}>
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
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </Slider>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeProduct;
