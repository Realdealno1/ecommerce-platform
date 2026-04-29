import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    totalItems: 0,
  },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload;
      state.totalItems = action.payload.reduce((acc, item) => acc + item.quantity, 0);
    },
    clearCartState: (state) => {
      state.items = [];
      state.totalItems = 0;
    },
  },
});

export const { setCart, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
