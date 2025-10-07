import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { apiUrl } from "../config";

function privacy_policy() {
  const [policy, setPolicy] = useState([]);
  const contentID = 3;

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
                Privacy Policy
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          {policy.map((data) => (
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

export default privacy_policy;
