import React, { useEffect, useRef, useState } from "react";
import { Navigation, Pagination, Scrollbar, A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import axios from "axios";
import { Link } from "react-router-dom";
import { apiUrl } from "../../config";

function BestSeller() {
  const [seller, setSeller] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  useEffect(() => {
    axios
      .post(`${apiUrl}/best_seller`)
      .then((res) => {
        setSeller(res.data.List || []); // Ensure List is always an array
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <section className="section-gap">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-12 sm-mb-15">
              <h2 className="main-head headd text-center">Our Bestsellers</h2>
              <p className="text-center mb-5">
                These are selling exceptionally fast!
              </p>

              {loading ? (
                <p className="text-center">Loading...</p>
              ) : error ? (
                <p className="text-center">No products found.</p>
              ) : seller.length === 0 ? (
                <p className="text-center">No products found.</p>
              ) : (
                <div className="row position-relative">
                  <button ref={prevRef} className="prev-btn">
                    <i className="fas fa-chevron-left"></i>
                  </button>
                  <button ref={nextRef} className="next-btn">
                    <i className="fas fa-chevron-right"></i>
                  </button>

                  <Swiper
                    className="newslider"
                    modules={[Navigation, Pagination, Scrollbar, A11y]}
                    spaceBetween={20}
                    slidesPerView={4}
                    loop={true}
                    navigation={{
                      prevEl: prevRef.current,
                      nextEl: nextRef.current,
                    }}
                    onBeforeInit={(swiper) => {
                      swiper.params.navigation.prevEl = prevRef.current;
                      swiper.params.navigation.nextEl = nextRef.current;
                    }}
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
                    }}
                  >
                    {seller.map((data) => (
                      <SwiperSlide
                        key={data.pID}
                        className="bg-white pb-[10px]"
                      >
                        <Link to={`/productdetail/${data.pID}`}>
                          <img src={data.FirstImage} alt={data.pName} />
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
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default BestSeller;
