import React, { useEffect, useState } from "react";
import aboutImg3 from "/images/about3.avif";
import { Link } from "react-router-dom";
import ShippingBox from "../Components/ShippingBox";
import useSeo from "./seo/useseo.jsx";
import axios from "axios";
import { apiUrl } from "../config.js";

function about() {
  const [policy, setPolicy] = useState([]);
  const contentID = 10;

  useEffect(() => {
    const fetchPolicy = async () => {
      try {
        const res = await axios.post(`${apiUrl}/pages_content`, { contentID });
        console.log(res.data.List);
        setPolicy(res.data.List);
      } catch (error) {
        console.error("Error fetching page content:", error);
      }
    };

    fetchPolicy();
  }, [contentID]);
  useSeo("/about");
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
                About Us
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div>
                <img className="bor-16" src={aboutImg3} alt="" />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="pad-20">
                {policy.map((data) => (
                  <div key={data.contentID}>
                    <div
                      className="list-li"
                      dangerouslySetInnerHTML={{ __html: data.contentData }}
                    />
                  </div>
                ))}

                <div className="d-flex pt-3">
                  <button className="add-cart-btn  mx-1">Shop Now</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ShippingBox />
    </>
  );
}

export default about;
