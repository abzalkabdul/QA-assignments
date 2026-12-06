// unit test
test('calculateTotal returns correct sum', () => {

    const items = [
        { price: 10, quantity: 2 },
        { price: 5, quantity: 1 },
    ];

    const total = calculateTotal(items);

    expect(total).toBe(25);

});



// Integration test
test('POST /api/cart adds item to database', async () => {

    const response = await request.post('/api/cart', {
        data: {productId, quantity: 2 }
    });

    expect(response.status).toBe(200);

    // Verify the item was actually added to the database
    const cart = await database.getCart();
    expect(cart.items).toHaveLength(1);

});

 
// end to end test
test('user can complete checkout', async ({page}) => {

    await page.goto('/');
    await page.click('text=Add to Cart');
    await page.click('text=Checkout');
    await page.fill('#email', 'user@example.com');

    await expect(page.locator('text=Order Confirmed')).tobeVisible();

});