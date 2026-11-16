# CIAGARS customer identification update

- Dashboard **Operations Overview** now includes a **Recent customer orders** section showing each customer's full name, contact number, order number, status and due date.
- **All orders** now retrieves customers using `orders.customer_id` against `customers.id` instead of assuming the Supabase relationship is an array (`customers[0]`), which caused customer names to appear as Unknown.
- If a saved customer record is genuinely missing or inaccessible, the UI explicitly says `Customer record unavailable` with an identifying order number rather than fabricating a customer name. Check the local terminal for customer query errors.
- No database migrations are required; the existing orders / customers schema is used.
- Copy buttons for order and tracking codes remain unchanged.
- Keep `.env.local` from your existing admin installation in the project root; do not publish secrets.
