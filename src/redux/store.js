import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./reducer/userReducer";
const store= configureStore({
    reducer:{
        auth:authReducer
    }
})
export default store 