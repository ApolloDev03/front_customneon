import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { apiUrl } from "../config";

function Gallery() {
  const [gallery, setGallery] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .post(`${apiUrl}/gallery`)
      .then((res) => {
        if (res.data.List.length > 0) {
          setGallery(res.data.List);
        } else {
          setError("No gallery data found.");
        }
      })
      .catch((err) => {
        setError("Error fetching gallery data.");
      });
  }, []);

  const openLightbox = (index) => {
    setPhotoIndex(index);
    setIsOpen(true);
  };

  return (
    <>
      <nav data-mdb-navbar-init className="navbar navbar-expand-lg bg-main">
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
                <Link to="#">Our Creations</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          <div className="row">
            {error ? (
              <div class="alert alert-danger text-center" role="alert">
                {error}
              </div>
            ) : gallery.length > 0 ? (
              gallery.map((data, index) => (
                <div className="col-lg-4" key={data.id}>
                  <div className="img-gallery">
                    <img
                      src={data.Image_url}
                      alt={data.name || "Gallery Image"}
                      onClick={() => openLightbox(index)}
                      style={{ cursor: "pointer" }}
                      height={416}
                      width={416}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div>Loading....</div>
            )}
          </div>
        </div>
      </section>

      {isOpen && (
        <Lightbox
          slides={gallery.map((data) => ({ src: data.Image_url }))}
          open={isOpen}
          index={photoIndex}
          close={() => setIsOpen(false)}
          onNext={() => setPhotoIndex((photoIndex + 1) % gallery.length)}
          onPrev={() =>
            setPhotoIndex((photoIndex + gallery.length - 1) % gallery.length)
          }
        />
      )}
    </>
  );
}

export default Gallery;
