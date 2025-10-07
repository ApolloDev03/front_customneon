import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiUrl } from "../config";

function FaqList() {
  const [faqlist, setFaqList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const { faq_cat_slug } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await axios.post(`${apiUrl}/Faq`, {});

        console.log("API response:", response.data);

        const faqs = response.data.List || [];

        // Filter FAQs based on the category slug
        const filteredFaqList = faqs.filter(
          (faq) => faq.faq_cat_slug === faq_cat_slug
        );

        // Get the category name based on the category slug
        const category = faqs.find((faq) => faq.faq_cat_slug === faq_cat_slug);
        if (category) {
          setCategoryName(category.Faq_cat_name); // Set the category name dynamically
        }

        setFaqList(filteredFaqList);
      } catch (err) {
        console.error("Failed to load FAQs:", err);
        setError("Failed to load FAQs.");
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, [faq_cat_slug]);

  // Updated truncateText function to handle null/undefined
  const truncateText = (text, length) => {
    if (!text) return ""; // Return empty string if text is null/undefined
    return text.length > length ? text.substring(0, length) + "..." : text;
  };

  const handleAnswerClick = (faq_detail) => {
    navigate(`/faq-detail/${faq_detail.faq_cat_slug}`, {
      state: {
        faq_detail,
        faq_cat_slug: faq_detail.faq_cat_slug,
        Faq_cat_name: categoryName,
      },
    });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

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
              <li className="breadcrumb-item text-white" aria-current="page">
                {categoryName || "Category"}
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          <div className="row justify-center">
            <div className="col-lg-10">
              <div className="row">
                {faqlist && faqlist.length > 0 ? (
                  faqlist.map((data) => (
                    <div
                      className="col-lg-6"
                      key={data.faq_id}
                      onClick={() => handleAnswerClick(data)}
                    >
                      <div className="faq-box">
                        <div className="faq-question">{data.faq_question}</div>
                        <div
                          className="faq-answer"
                          style={{ cursor: "pointer", color: "blue" }}
                          dangerouslySetInnerHTML={{
                            __html: truncateText(data.faq_answer, 50),
                          }}
                        ></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-12">
                    <div className="alert alert-info">
                      No FAQs available for this category.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default FaqList;
