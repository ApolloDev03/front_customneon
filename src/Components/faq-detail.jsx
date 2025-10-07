import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function FaqDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { faq_detail } = location.state || {};
  useEffect(() => {
    if (!faq_detail || Object.keys(faq_detail).length === 0) {
      navigate("/faq");
    }
  }, [faq_detail, navigate]);

  console.log("hello faq detail", faq_detail);

  const Faq_cat_name = localStorage.getItem("categoryName") || "Category";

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
              <li className="breadcrumb-item">
                <Link to="/faq">FAQs</Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="" />
              </li>
              <li className="breadcrumb-item">
                <Link to={`/faq-list/${faq_detail.faq_cat_slug || ""}`}>
                  {faq_detail.Faq_cat_name}
                </Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="" />
              </li>
              <li className="breadcrumb-item text-white" aria-current="page">
                {faq_detail.faq_question}
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          <div className="row justify-center">
            <div className="col-lg-10">
              <div className="faq-box">
                <div className="faq-question">{faq_detail.faq_question}</div>
                <div
                  className="faq-answer"
                  dangerouslySetInnerHTML={{ __html: faq_detail.faq_answer }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default FaqDetail;
