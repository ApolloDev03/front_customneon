import axios from "axios";
import { apiUrl } from "../../config";

const fetchSeoData = async (pagePath) => {
  try {
    const response = await axios.post(`${apiUrl}/meta_data`, {
      path: pagePath,
    });

    if (
      response.data.status === 1 &&
      response.data.List &&
      response.data.List.length > 0
    ) {
      // console.log('SEO Data:', response.data.List[0]);
      return response.data.List[0]; // Return the first item from the list
    } else {
      console.error("Unexpected response format or status:", response.data);
      return null;
    }
  } catch (error) {
    console.error("Error fetching SEO data:", error);
    return null;
  }
};

export default fetchSeoData;
