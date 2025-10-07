import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../config";

const initialState = {
  categories: [],
  topCategories: [],
  products: [],
  productDetails: [],
  relatedProducts: [],
  optionGroupList: [],
  MiniFaq: [],
  productStatus: "idle",
  categoryStatus: "idle",
  topCategoryStatus: "idle",
  productDetailsStatus: "idle",
  error: null,
};

// Async thunk for fetching products from API
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async ({ sectionSlug, page = 1 }, { rejectWithValue }) => {
    try {
      const limit = 40;
      const offset = (page - 1) * limit;

      const response = await axios.post(`${apiUrl}/product_list`, {
        sectionSlug: sectionSlug || "",
        pName: "",
        page,
        limit,
        offset,
      });

      if (
        !response.data ||
        !response.data.List ||
        response.data.List.length === 0
      ) {
        return rejectWithValue("No products available");
      }

      return {
        products: Array.isArray(response.data.List)
          ? response.data.List
          : [response.data.List],
        totalItems: response.data.totalItems,
        meta: {
          currentPage: page,
          hasNextPage: response.data.List.length === limit,
        },
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch products."
      );
    }
  }
);

// Async thunk for fetching categories from API
export const fetchCategories = createAsyncThunk(
  "product/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/categoryproductlist`);
      if (
        !response.data ||
        !response.data.List ||
        response.data.List.length === 0
      ) {
        return rejectWithValue("No categories found.");
      }
      return response.data.List;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch categories."
      );
    }
  }
);

// Async thunk for fetching top categories from API
export const fetchTopCategories = createAsyncThunk(
  "product/fetchTopCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "https://customneon.in/admin/api/topcategorylist"
      );
      if (
        !response.data ||
        !response.data.List ||
        response.data.List.length === 0
      ) {
        return rejectWithValue("No top categories found.");
      }
      return response.data.List;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch top categories."
      );
    }
  }
);

// Async thunk for fetching product details by ID from API
export const fetchProductDetails = createAsyncThunk(
  "product/fetchProductDetails",
  async (pID, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/product_details`, { pID });
      if (!response.data || !response.data.List) {
        return rejectWithValue("Product details not found.");
      }
      return {
        productDetails: response.data.List,
        relatedProducts: response.data.relatedProducts || [],
        optionGroupList: response.data.optionGroupList || [],
        MiniFaq: response.data.MiniFaq || [],
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch product details."
      );
    }
  }
);

// Async thunk for searching products by multiple parameters
export const fetchProductsBySearch = createAsyncThunk(
  "product/fetchProductsBySearch",
  async ({ pName, sectionSlug }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/product_list`, {
        pName: pName || "",
        sectionSlug: sectionSlug || "",
        page: 1,
        limit: 40,
      });

      if (
        !response.data ||
        !response.data.List ||
        response.data.List.length === 0
      ) {
        return rejectWithValue(
          <div className="col-12 text-center mt-5 mb-5">
            <img
              className="mx-auto"
              width={300}
              style={{ mixBlendMode: "darken" }}
              src="/images/vector-illustration-about-concept-no-items-found-no-results-found_675567-6604.avif"
              alt=""
            />
            <h2 className="no-product-av">No products available</h2>
          </div>
        );
      }

      return {
        products: Array.isArray(response.data.List)
          ? response.data.List
          : [response.data.List],
        totalItems: response.data.totalItems,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to search products."
      );
    }
  }
);

// Product slice
const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Handle fetchProducts
      .addCase(fetchProducts.pending, (state) => {
        state.productStatus = "loading";
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.productStatus = "succeeded";
        const { products, meta } = action.payload;

        if (meta.currentPage === 1) {
          state.products = products;
        } else {
          console.log("hello=====");
          state.products = [...state.products, ...products];
        }
      })

      .addCase(fetchProducts.rejected, (state, action) => {
        state.productStatus = "failed";
        state.error = action.payload || "Something went wrong.";
      })

      // Handle fetchCategories
      .addCase(fetchCategories.pending, (state) => {
        state.categoryStatus = "loading";
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoryStatus = "succeeded";
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categoryStatus = "failed";
        state.error = action.payload || action.error.message;
        state.categories = [];
      })

      // Handle fetchProductDetails
      .addCase(fetchProductDetails.pending, (state) => {
        state.productDetailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.productDetailsStatus = "succeeded";
        state.productDetails = action.payload.productDetails;
        state.relatedProducts = action.payload.relatedProducts;
        state.optionGroupList = action.payload.optionGroupList;
        state.MiniFaq = action.payload.MiniFaq;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.productDetailsStatus = "failed";
        state.error = action.payload || action.error.message;
        state.productDetails = [];
        state.relatedProducts = [];
        state.optionGroupList = [];
        state.MiniFaq = [];
      })

      .addCase(fetchTopCategories.pending, (state) => {
        state.topCategoryStatus = "loading";
        state.error = null;
      })
      .addCase(fetchTopCategories.fulfilled, (state, action) => {
        state.topCategoryStatus = "succeeded";
        state.topCategories = action.payload;
      })
      .addCase(fetchTopCategories.rejected, (state, action) => {
        state.topCategoryStatus = "failed";
        state.error = action.payload || action.error.message;
        state.topCategories = [];
      })

      // Handle fetchProductsBySearch
      .addCase(fetchProductsBySearch.pending, (state) => {
        state.productStatus = "loading";
        state.error = null;
      })
      .addCase(fetchProductsBySearch.fulfilled, (state, action) => {
        state.productStatus = "succeeded";
        state.products = action.payload.products;
      })
      .addCase(fetchProductsBySearch.rejected, (state, action) => {
        state.productStatus = "failed";
        state.error = action.payload || action.error.message;
        state.products = [];
      });
  },
});

export default productSlice.reducer;
