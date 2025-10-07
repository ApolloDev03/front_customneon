import React, { useEffect, useRef } from "react";
import { Navigation, Pagination, Scrollbar, A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import { Link, NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getCartTotal } from "../store/cartSlice";
import { fetchCategories, fetchTopCategories } from "../store/productSlice";

function HomeCategory() {
  const { cart } = useSelector((state) => state.allcart);
  const categoryStatus = useSelector((state) => state.product.categoryStatus);
  const categories = useSelector((state) => state.product.categories);
  const topCategories = useSelector((state) => state.product.topCategories);
  console.log("Products Categories", categories);
  console.log("Top Categories", topCategories);
  const dispatch = useDispatch();
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  useEffect(() => {
    if (categoryStatus === "idle") {
      dispatch(fetchCategories());
      dispatch(fetchTopCategories());
    }
  }, [categoryStatus, dispatch]);

  useEffect(() => {
    dispatch(getCartTotal());
  }, [cart, dispatch]);

 
  const swiperRef = useRef(null);

  useEffect(() => {
    if (
      swiperRef.current &&
      prevRef.current &&
      nextRef.current &&
      swiperRef.current.params
    ) {
      swiperRef.current.params.navigation.prevEl = prevRef.current;
      swiperRef.current.params.navigation.nextEl = nextRef.current;

      swiperRef.current.navigation.destroy(); // clean existing
      swiperRef.current.navigation.init(); // re-init
      swiperRef.current.navigation.update(); // apply updates
    }
  }, [swiperRef.current, prevRef.current, nextRef.current]);

  return (
    <section className="section-gap">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-12 sm-mb-15">
            <h2 className="main-head headd   text-center">
              Our Top Categories
            </h2>
            <div className="row position-relative">
              <button ref={prevRef} className="prev-btn">
                <i className="fas fa-chevron-left"></i>
              </button>
              <button ref={nextRef} className="next-btn">
                <i className="fas fa-chevron-right"></i>
              </button>
              <Swiper
                onSwiper={(swiper) => (swiperRef.current = swiper)}
                className="newslider"
                modules={[Navigation, Pagination, Scrollbar, A11y]}
                spaceBetween={20}
                slidesPerView={2}
                loop={true}
                navigation={{
                  prevEl: prevRef.current,
                  nextEl: nextRef.current,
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
                {topCategories.length > 0 ? (
                  topCategories.slice(-50).map((category) => (
                    <SwiperSlide key={category.sectionID} className="pt-3">
                      <div className="posi-rel">
                        <Link to={`/shop/${category.sectionSlug}`}>
                          <img
                            className="category-img"
                            src={category.sectionImage || "default-image.jpg"}
                            alt={category.sectionName || "No Image Available"}
                          />
                        </Link>
                        <div className="posi-ab">
                          <div className="d-flex align-middle justify-between w-100">
                            <div className="category-head">
                              <NavLink
                                className="text-white"
                                to={`/shop/${category.sectionSlug}`}
                              >
                                {category.sectionName}
                              </NavLink>
                            </div>
                            <div className="catagory-arrow">
                              <i className="fas fa-chevron-right"></i>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  ))
                ) : (
                  <div className="no-products text-center">
                    No categories available
                  </div>
                )}
              </Swiper>
            </div>

            <div className="containers">
              <a href="#" className="button type--C">
                <div className="button__line"></div>
                <div className="button__line"></div>
                <span className="button__text">VIEW ALL</span>
                <div className="button__drow1"></div>
                <div className="button__drow2"></div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeCategory;
