import React, { useEffect, useState } from "react";
import axios from "axios";
import { apiUrl } from "../config";
import { Link } from "react-router-dom";

function terms_condition() {
  const [terms, setTerms] = useState([]);
  const contentID = 6;

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const res = await axios.post(`${apiUrl}/pages_content`, { contentID });
        console.log(res.data.List);
        setTerms(res.data.List);
      } catch (error) {
        console.error("Error fetching page content:", error);
      }
    };

    fetchTerms();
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
                Terms and Conditions
              </li>
            </ol>
          </nav>
        </div>
      </nav>
      <section className="section-gap">
        <div className="container">
          {terms.map((data) => (
            <div key={data.contentID}>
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

export default terms_condition;
