import React, { useEffect } from "react";
import useSeo from "./seo/useseo.jsx";
import oneIMG from "/images/1st.svg";
import twoIMG from "/images/2.svg";
import ThreeIMG from "/images/3.svg";
import fourIMG from "/images/4.svg";
import fiveIMG from "/images/5.svg";
import sixIMG from "/images/6.svg";
import sevenIMG from "/images/7.svg";
import EightIMG from "/images/8.svg";
import HOmeTestimonial from "./home_testimonial.jsx";
import BestSeller from "./best_seller/best_seller.jsx";
import HomeCatagory from "./home_catagory.jsx";
import Home_product from "./home_product.jsx";
import HomeSlider from "./home_slider.jsx";

import AOS from "aos";
import "aos/dist/aos.css";

function home() {
  useSeo("/home");

  useEffect(() => {
    AOS.init({
      duration: 1500, // global duration if not set per element
      easing: "ease-in-out", // global easing function
      once: true,
    });
  }, []);

  // For serach box
  return (
    <>
      <HomeSlider />
      <section>
        <HomeCatagory />
      </section>
      <section>
        <Home_product />
      </section>

      <section className="section-gap">
        <div className="container">
          <div className="row">
            <h2 class="homeabout-head text-center mb-5">Why custom Neon?</h2>
            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-left"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={oneIMG} alt="" />
                </div>
                <div>
                  Two year <br /> warranty
                </div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-left"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={twoIMG} alt="" />
                </div>
                <div>
                  Free + Fast <br /> shipping
                </div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-left"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={ThreeIMG} alt="" />
                </div>
                <div>
                  Premium <br /> Service
                </div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-left"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={fourIMG} alt="" />
                </div>
                <div>Power-efficient</div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-right"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={fiveIMG} alt="" />
                </div>
                <div>
                  World-class <br /> craftsmanship
                </div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-right"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={sixIMG} alt="" />
                </div>
                <div>
                  Easy <br /> customizations
                </div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-right"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={sevenIMG} alt="" />
                </div>
                <div>
                  100% customer <br /> satisfaction rate
                </div>
              </div>
            </div>

            <div
              className="col-12 col-sm-6 col-md-6 col-lg-3"
              data-aos="zoom-in-right"
              data-aos-duration={900}
            >
              <div className="our-box">
                <div className="pl-20">
                  <img src={EightIMG} alt="" />
                </div>
                <div>
                  2 Min <br /> Installation
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <BestSeller />
      </section>
      <section>
        <HOmeTestimonial />
      </section>
    </>
  );
}

export default home;
