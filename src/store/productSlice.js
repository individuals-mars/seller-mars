import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
const API = import.meta.env.VITE_BACKEND_URL + "/api/products"
export const fetchProducts = createAsyncThunk(
    "products/fetchProducts",
    async (_, thunkAPI) => {
        try {
            const request = await axios.get(API);

            console.log("request:", request)
            return request.data.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data)
        }
    }
);

const productsSlice = createSlice({
    name: 'products',
    initialState: {
        products: [],
        selectedproducts: null,
        loading: false,
        error: null
    },
    reducers: {
        views: (state, action) => {
            const index = state.products.find((item => item._id === action.payload._id))
            console.log('bic:', index);
        },
        selectItem: (state, action) => {
            state.selectedproducts = action.payload
        },
        removeItem: (state, action) => {
            state.selectedproducts = null
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false
                state.products = action.payload
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })

    }
})
export const { views,selectItem ,removeItem} = productsSlice.actions
export default productsSlice.reducer;