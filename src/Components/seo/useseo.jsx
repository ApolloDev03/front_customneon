import { useEffect } from "react";
import fetchSeoData from "./seo";

const useSeo = (pagePath) => {
  useEffect(() => {
    const setSeoTags = async () => {
      const seoData = await fetchSeoData(pagePath);
      if (seoData) {
        document.title = seoData.metaTitle;

        const createMetaTag = (name, content) => {
          let element = document.querySelector(`meta[name="${name}"]`);
          if (!element) {
            element = document.createElement("meta");
            element.name = name;
            document.head.appendChild(element);
          }
          element.setAttribute("content", stripHtml(content));
        };

        createMetaTag("description", seoData.metaDescription);
        createMetaTag("keywords", seoData.metaKeyword);

        // Remove existing dynamic head content
        const existingDynamicHead = document.querySelector("#dynamic-head");
        if (existingDynamicHead) {
          existingDynamicHead.remove();
        }

        // Add new dynamic head content
        const dynamicHeadElement = document.createElement("div");
        dynamicHeadElement.id = "dynamic-head";
        dynamicHeadElement.innerHTML = seoData.head;
        document.head.appendChild(dynamicHeadElement);
      }
    };

    setSeoTags();
  }, [pagePath]);

  // Function to strip HTML tags and trim whitespace
  const stripHtml = (html) => {
    const element = document.createElement("div");
    element.innerHTML = html;
    return element.textContent || element.innerText || "";
  };
};

export default useSeo;
