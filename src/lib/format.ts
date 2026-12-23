const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  
  // 1999 cents -> "$19.99"
  export const formatPrice = (cents: number) => money.format(cents / 100);