# Storefront Take-home Notes

### Time
About 5hr 44 minutes.

### Future improvements
If I had more time, I'd definitely add some smoother entrance animations for the product grid and maybe a "slide-in" effect for the cart items. I'd also look into adding skeleton loaders for better perceived performance and a more robust focus trap for the drawer accessibility.

### Persistence
For the cart, I'd use `localStorage`. I'd serialize the cart Map on every update and reload it during the bootstrap phase. The main challenge would be handling stale data—if a product price changes in the Shopify data while the user has an old cart in their browser, I'd need to validate the stored items against the fresh Liquid data before rendering.

### Shopify Theme App Extension
To turn this into a real extension, the CSS/JS would go into the `assets` folder and the HTML would be converted to a Liquid block. I'd replace the mock JSON with a real `collection.products` loop to generate the data object dynamically. The logic stays the same, we just swap the data source.
