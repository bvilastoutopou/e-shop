CREATE TABLE users (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    user_name VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('CUSTOMER', 'ADMIN')) DEFAULT 'CUSTOMER',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE items (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255) NOT NULL,
    category_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    stock INT NOT NULL CHECK (stock >= 0),
    image_url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
);

CREATE TABLE orders (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    status VARCHAR(20) NOT NULL CHECK (status IN ('CART','PENDING','ACCEPTED','SHIPPED','COMPLETED','CANCELED')) DEFAULT 'CART',
    user_id INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

CREATE TABLE order_items (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quantity INT NOT NULL CHECK (quantity > 0),
    price_at_purchase DECIMAL(10,2) NOT NULL CHECK (price_at_purchase >= 0),
    order_id INT NOT NULL,
    item_id INT NOT NULL,
    CONSTRAINT fk_order
    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE CASCADE,
    CONSTRAINT fk_item
    FOREIGN KEY (item_id)
    REFERENCES items(id),
    CONSTRAINT uq_order_item 
    UNIQUE (order_id, item_id)
);

CREATE TABLE audit_logs (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    action_type VARCHAR(20) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


CREATE OR REPLACE PROCEDURE add_to_cart(
    p_user_id INT,
    p_item_id INT,
    p_quantity INT DEFAULT 1
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_item_price DECIMAL(10,2);
    v_item_stock INT;
    v_item_name VARCHAR(50);
    v_order_id INT;
BEGIN
    
    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE EXCEPTION 'Quantity must be greater than 0';
    END IF;

   
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = p_user_id) THEN
        RAISE EXCEPTION 'User with ID % does not exist', p_user_id;
    END IF;

   
    SELECT price, stock, name
    INTO v_item_price, v_item_stock, v_item_name
    FROM items
    WHERE id = p_item_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Item with ID % does not exist', p_item_id;
    END IF;

    IF p_quantity > v_item_stock THEN
        RAISE EXCEPTION 'Insufficient stock for "%". Available: %, Requested: %',
            v_item_name, v_item_stock, p_quantity;
    END IF;

   
    SELECT id
    INTO v_order_id
    FROM orders
    WHERE user_id = p_user_id AND status = 'CART'
    ORDER BY created_at DESC
    LIMIT 1
    FOR UPDATE;

    IF v_order_id IS NULL THEN
        INSERT INTO orders (total_price, status, user_id)
        VALUES (0.00, 'CART', p_user_id)
        RETURNING id INTO v_order_id;
    END IF;

   
    IF EXISTS (
        SELECT 1
        FROM order_items
        WHERE order_id = v_order_id AND item_id = p_item_id
    ) THEN
        RAISE EXCEPTION 'Item "%" is already in the cart', v_item_name;
    END IF;

   
    INSERT INTO order_items (quantity, price_at_purchase, order_id, item_id)
    VALUES (p_quantity, v_item_price, v_order_id, p_item_id);
END;
$$;


