import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "../config";

function Refund_Return() {
  const [shipping, setShipping] = useState([]);
  const contentID = 7;

  useEffect(() => {
    const fetchShipping = async () => {
      try {
        const res = await axios.post(`${apiUrl}/pages_content`, { contentID });
        console.log(res.data.List);
        setShipping(res.data.List);
      } catch (error) {
        console.error("Error fetching page content:", error);
      }
    };

    fetchShipping();
  }, [contentID]);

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
                Refund & Return
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          {shipping.map((data) => (
            <div key={data.contentID}>
              {/* <h2>{data.contentName}</h2> */}
              <div
                className="list-li"
                dangerouslySetInnerHTML={{ __html: data.contentData }}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default Refund_Return;
