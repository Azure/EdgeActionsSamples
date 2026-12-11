// @ts-check

/**
 * URL Rewrite Edge Action using Regular Expressions
 * 
 * This function demonstrates various URL rewriting patterns using regex:
 * 1. Redirecting old paths to new paths
 * 2. Removing trailing slashes
 * 3. Converting old product URLs to new format
 * 4. Rewriting category pages
 * 5. Normalizing file extensions
 * 
 * @param {import("./edge_actions").EdgeActionEvent} event - The event object containing request and response
 * @returns {import("./edge_actions").EdgeActionEvent} - The modified event object
 */
function handler(event) {
    const request = event.request;
    let uri = request.uri;
    
    console.log(`Original URI: ${uri}`);
    
    // Example 1: Rewrite /old-blog/* to /blog/*
    // Pattern: /old-blog/article-name -> /blog/article-name
    const oldBlogPattern = /^\/old-blog\/(.*)$/;
    if (oldBlogPattern.test(uri)) {
        uri = uri.replace(oldBlogPattern, '/blog/$1');
        console.log(`Rewrote old-blog path to: ${uri}`);
    }
    
    // Example 2: Remove trailing slashes (except for root /)
    // Pattern: /path/to/page/ -> /path/to/page
    const trailingSlashPattern = /^(.+)\/$/;
    if (trailingSlashPattern.test(uri)) {
        uri = uri.replace(trailingSlashPattern, '$1');
        console.log(`Removed trailing slash: ${uri}`);
    }
    
    // Example 3: Rewrite product URLs from old format to new format
    // Pattern: /products/item/123 -> /shop/product-123
    const oldProductPattern = /^\/products\/item\/(\d+)$/;
    if (oldProductPattern.test(uri)) {
        uri = uri.replace(oldProductPattern, '/shop/product-$1');
        console.log(`Rewrote product URL to: ${uri}`);
    }
    
    // Example 4: Convert category pages
    // Pattern: /category/electronics/subcategory/phones -> /c/electronics/phones
    const categoryPattern = /^\/category\/([^\/]+)\/subcategory\/([^\/]+)$/;
    if (categoryPattern.test(uri)) {
        uri = uri.replace(categoryPattern, '/c/$1/$2');
        console.log(`Rewrote category URL to: ${uri}`);
    }
    
    // Example 5: Normalize file extensions
    // Pattern: /page.html -> /page
    const htmlExtPattern = /^(.*)\.html?$/;
    if (htmlExtPattern.test(uri)) {
        uri = uri.replace(htmlExtPattern, '$1');
        console.log(`Removed HTML extension: ${uri}`);
    }
    
    // Apply the rewritten URI
    request.uri = uri;
    
    console.log(`Final URI: ${uri}`);
    
    return event;
}