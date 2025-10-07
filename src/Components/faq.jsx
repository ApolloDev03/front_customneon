import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import axios from "axios";
import { apiUrl } from "../config";

function Faq() {
  const [List, setList] = useState([]);
  const [filteredFaq, setFilteredFaq] = useState([]);
  const [prorityCatlist, setProrityCatlist] = useState([]);
  const [faqList, setFaqList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch FAQ data on component mount
  useEffect(() => {
    axios
      .post(`${apiUrl}/Faq`)
      .then((res) => {
        setList(res.data.List || []); // Load all FAQ data
        setFilteredFaq([]); // Initially set filteredFaq to an empty array
        setProrityCatlist(res.data.FaqPriorityCategoryList || []); // Load priority categories
        setFaqList(res.data.FaqList || []);
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to load FAQs. Please try again later.");
        setLoading(false);
      });
  }, []);

  // Handle search input
  const handleSearch = (event) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);

    if (term.trim() !== "") {
      // Filter FAQ data
      const faqResults = List.filter(
        (faq) =>
          faq.faq_question.toLowerCase().includes(term) ||
          faq.Faq_cat_name.toLowerCase().includes(term) ||
          (faq.faq_answer && faq.faq_answer.toLowerCase().includes(term))
      );

      // Filter priority category data
      const priorityResults = prorityCatlist.flatMap((category) =>
        category.List && Array.isArray(category.List)
          ? category.List.filter((faq) =>
              faq.faq_question.toLowerCase().includes(term)
            ).map((faq) => ({
              ...faq,
              faq_cat_name: category.CategoryName,
              faq_cat_slug: category.faq_cat_slug,
            }))
          : []
      );

      const faqListResults = faqList.flatMap((category) =>
        category.faqList && Array.isArray(category.faqList)
          ? category.faqList
              .filter((faq) => faq.faq_question.toLowerCase().includes(term))
              .map((faq) => ({
                ...faq,
                faq_cat_name: category.CategoryName,
                faq_cat_slug: category.faq_cat_slug,
              }))
          : []
      );

      // Combine results into one list
      const combinedResults = [
        ...faqResults,
        ...priorityResults,
        ...faqListResults,
      ];

      // Update filteredFaq with combined results
      setFilteredFaq(combinedResults);
    } else {
      // If no search term, reset filteredFaq to an empty list
      setFilteredFaq([]);
    }
  };

 

  const truncateText = (text, length) => {
    // Ensure text is not null or undefined
    if (!text) return ""; // Return an empty string if text is null or undefined

    return text.length > length ? text.substring(0, length) + "..." : text;
  };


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
                <Link to="#">FAQs</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="faq-bg">
        <div className="container">
          <div className="row justify-center">
            <div className="col-lg-10">
              <div className="inp-faq">
                <input
                  placeholder="Search FAQs..."
                  type="text"
                  value={searchTerm}
                  onChange={handleSearch}
                />
                <button className="faq-mag">
                  <i className="fa fa-search"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section - Only Show When Search Results Exist */}
      {searchTerm.trim() !== "" && (
        <section className="section-gap">
          <div className="container">
            {/* <h2 className="main-head text-center mb-4">FAQs</h2> */}
            {loading ? (
              <p>Loading...</p>
            ) : error ? (
              <p className="alert alert-danger text-center" role="alert">
                {error}
              </p>
            ) : filteredFaq.length === 0 ? (
              <p className="text-center">No FAQs found. Try searching!</p>
            ) : (
              <div className="row justify-center">
                <div className="col-lg-10">
                  <div className="row">
                    {filteredFaq.map(
                      ({
                        faq_id,
                        faq_question,
                        faq_answer,
                        faq_cat_slug,
                        Faq_cat_name,
                      }) => (
                        <div className="col-lg-6" key={faq_id}>
                          <NavLink
                            to={`/faq-detail/${faq_cat_slug}`}
                            state={{
                              faq_detail: {
                                faq_id,
                                faq_question,
                                faq_answer,
                                faq_cat_slug,
                                Faq_cat_name,
                              },
                            }}
                          >
                            <div className="faq-box">
                              <div className="faq-question">{faq_question}</div>
                              <div
                                className="faq-answer"
                                style={{ cursor: "pointer", color: "blue" }}
                                dangerouslySetInnerHTML={{
                                  __html: truncateText(faq_answer, 50),
                                }}
                              ></div>
                            </div>
                          </NavLink>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {faqList.length > 0 && (
        <section className="section-gap">
          <div className="container">
            <h2 className="main-head text-center mb-4">FAQs</h2>
            <div className="row justify-center">
              <div className="col-lg-10">
                <div className="row">
                  {faqList.map((faq) => (
                    <div className="col-lg-6" key={faq.faq_id}>
                      <NavLink
                        to={`/faq-detail/${faq.faq_cat_slug}`}
                        state={{
                          faq_detail: {
                            faq_id: faq.faq_id,
                            faq_question: faq.faq_question,
                            faq_answer: faq.faq_answer,
                            faq_cat_slug: faq.faq_cat_slug,
                            Faq_cat_name: faq.Faq_cat_name,
                          },
                        }}
                      >
                        <div className="faq-box">
                          <div className="faq-question">{faq.faq_question}</div>
                          <div
                            className="faq-answer"
                            style={{ cursor: "pointer", color: "blue" }}
                            dangerouslySetInnerHTML={{
                              __html: truncateText(faq.faq_answer, 50),
                            }}
                          ></div>
                        </div>
                      </NavLink>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Priority FAQ Categories Section - Always Visible */}
      {prorityCatlist.length > 0 && (
        <section className="section-gap">
          <div className="container">
            <h3 className="main-head text-center mb-4">
              Priority FAQ Categories
            </h3>
            <div className="row justify-center">
              <div className="col-lg-10">
                <div className="row">
                  {prorityCatlist.map((category) => (
                    <div className="col-lg-4" key={category.CategoryID}>
                      <NavLink
                        to={`/faq-list/${category.faq_cat_slug}`}
                        state={{
                          faq_category: {
                            CategoryID: category.CategoryID,
                            CategoryName: category.CategoryName,
                          },
                        }}
                      >
                        <div className="faq-box">
                          <img
                            src={category.Image_url || "default-image.jpg"}
                            alt={category.CategoryName}
                          />
                          <div className="faq-name text-center mt-2">
                            {category.CategoryName}
                          </div>
                        </div>
                      </NavLink>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export default Faq;
