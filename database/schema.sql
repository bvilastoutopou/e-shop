CREATE TABLE users (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    user_name VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('CUSTOMER', 'ADMIN')) DEFAULT 'CUSTOMER',
    stripe_customer_id VARCHAR(255) UNIQUE,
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
    stripe_session_id VARCHAR(255) UNIQUE,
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


CREATE OR REPLACE PROCEDURE finalize_order_from_cart(p_order_id INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_status VARCHAR(20);
    v_item_id INT;
    v_item_name VARCHAR(50);
    v_item_stock INT;
    v_qty INT;
BEGIN
   SELECT status
   INTO v_status
   FROM orders
   WHERE id = p_order_id
   FOR UPDATE;

   IF NOT FOUND THEN
      RAISE EXCEPTION 'Order % does not exist', p_order_id;
   END IF;
   
   IF v_status <> 'CART' THEN
      RETURN;
   END IF;
   
   IF NOT EXISTS (
        SELECT 1
          FROM order_items
          WHERE order_id = p_order_id
    ) THEN
        RAISE EXCEPTION 'Order % has no items', p_order_id;
    END IF;
    
    FOR v_item_id, v_qty IN
        SELECT oi.item_id, oi.quantity
          FROM order_items oi
         WHERE oi.order_id = p_order_id
         ORDER BY oi.item_id ASC
    LOOP
        SELECT name, stock
        INTO v_item_name, v_item_stock
        FROM items
        WHERE id = v_item_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Item % does not exist', v_item_id;
        END IF;

        IF v_qty <= 0 OR v_item_stock < v_qty THEN
            RAISE EXCEPTION 'Insufficient stock for "%". Available: %, Requested: %',
            v_item_name, v_item_stock, v_qty;
        END IF;

        UPDATE items
        SET stock = stock - v_qty
        WHERE id = v_item_id;
    END LOOP;
    
    UPDATE orders
    SET status = 'PENDING',
    created_at = CURRENT_TIMESTAMP
    WHERE id = p_order_id;
    
END;
$$;


CREATE OR REPLACE PROCEDURE cancel_order_and_restock(p_order_id INT, p_user_id INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_status VARCHAR(20);
    v_order_user_id INT;
    v_item_id INT;
    v_qty INT;
    v_role VARCHAR(20);
    v_is_owner BOOL := FALSE;
BEGIN
    SELECT status, user_id
    INTO v_status, v_order_user_id
    FROM orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order % does not exist', p_order_id;
    END IF;

    SELECT role
    INTO v_role
    FROM users
    WHERE id = p_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'User % does not exist', p_user_id;
    END IF;

    v_is_owner := (v_order_user_id = p_user_id);

    IF v_role <> 'ADMIN' AND NOT v_is_owner THEN
        RAISE EXCEPTION 'You are not allowed to cancel this order';
    END IF;

    IF v_role <> 'ADMIN' AND v_status = 'SHIPPED' THEN
        RAISE EXCEPTION 'Shipped orders can only be canceled by an admin';
    END IF;

    IF v_status = 'CART' THEN
        RAISE EXCEPTION 'Cannot cancel an active cart';
    END IF;

    IF v_status = 'COMPLETED' THEN
        RAISE EXCEPTION 'Cannot cancel a completed order';
    END IF;

    IF v_status = 'CANCELED' THEN
        RAISE EXCEPTION 'Order % is already canceled', p_order_id;
    END IF;

    IF v_status <> 'SHIPPED' THEN
        FOR v_item_id, v_qty IN
            SELECT oi.item_id, oi.quantity
            FROM order_items oi
            WHERE oi.order_id = p_order_id
            ORDER BY oi.item_id ASC
        LOOP
            UPDATE items
            SET stock = stock + v_qty
            WHERE id = v_item_id;
        END LOOP;
    END IF;

    UPDATE orders
    SET status = 'CANCELED'
    WHERE id = p_order_id;
END;
$$;


CREATE OR REPLACE FUNCTION update_order_total_price()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    target_order_id INT;
BEGIN
    target_order_id := COALESCE(NEW.order_id, OLD.order_id);

    UPDATE orders
    SET total_price = (
        SELECT COALESCE(SUM(quantity * price_at_purchase), 0.00)
        FROM order_items
        WHERE order_id = target_order_id
    )
    WHERE id = target_order_id;

    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_update_order_total_price
AFTER INSERT OR UPDATE OR DELETE ON order_items
FOR EACH ROW
EXECUTE FUNCTION update_order_total_price();



CREATE OR REPLACE FUNCTION log_user_created()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO audit_logs (table_name, action_type, description)
    VALUES (
        'users',
        'INSERT',
        format(
            'New user created: id=%s, username="%s", email="%s", role=%s',
            NEW.id,
            NEW.user_name,
            NEW.email,
            NEW.role
        )
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_user_created
AFTER INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION log_user_created();

CREATE OR REPLACE FUNCTION log_item_created()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_category_name VARCHAR(50);
BEGIN
    SELECT name
    INTO v_category_name
    FROM categories
    WHERE id = NEW.category_id;

    INSERT INTO audit_logs (table_name, action_type, description)
    VALUES (
        'items',
        'INSERT',
        format(
            'New item created: id=%s, name="%s", description="%s", category="%s" (id=%s), price=%s, stock=%s, image_url="%s"',
            NEW.id,
            NEW.name,
            NEW.description,
            COALESCE(v_category_name, 'unknown'),
            NEW.category_id,
            NEW.price,
            NEW.stock,
            NEW.image_url
        )
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_item_created
AFTER INSERT ON items
FOR EACH ROW
EXECUTE FUNCTION log_item_created();


CREATE OR REPLACE FUNCTION log_item_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_old_category VARCHAR(50);
    v_new_category VARCHAR(50);
    v_changes TEXT[] := ARRAY[]::TEXT[];
BEGIN
    IF NEW.name IS DISTINCT FROM OLD.name THEN
        v_changes := array_append(
            v_changes,
            format('name: "%s" -> "%s"', OLD.name, NEW.name)
        );
    END IF;

    IF NEW.description IS DISTINCT FROM OLD.description THEN
        v_changes := array_append(
            v_changes,
            format('description: "%s" -> "%s"', OLD.description, NEW.description)
        );
    END IF;

    IF NEW.category_id IS DISTINCT FROM OLD.category_id THEN
        SELECT name INTO v_old_category FROM categories WHERE id = OLD.category_id;
        SELECT name INTO v_new_category FROM categories WHERE id = NEW.category_id;

        v_changes := array_append(
            v_changes,
            format(
                'category: "%s" (id=%s) -> "%s" (id=%s)',
                COALESCE(v_old_category, 'unknown'),
                OLD.category_id,
                COALESCE(v_new_category, 'unknown'),
                NEW.category_id
            )
        );
    END IF;

    IF NEW.price IS DISTINCT FROM OLD.price THEN
        v_changes := array_append(
            v_changes,
            format('price: %s -> %s', OLD.price, NEW.price)
        );
    END IF;

    IF NEW.stock IS DISTINCT FROM OLD.stock THEN
        v_changes := array_append(
            v_changes,
            format('stock: %s -> %s', OLD.stock, NEW.stock)
        );
    END IF;

    IF NEW.image_url IS DISTINCT FROM OLD.image_url THEN
        v_changes := array_append(
            v_changes,
            format('image_url: "%s" -> "%s"', OLD.image_url, NEW.image_url)
        );
    END IF;

    IF array_length(v_changes, 1) IS NULL THEN
        RETURN NEW;
    END IF;

    INSERT INTO audit_logs (table_name, action_type, description)
    VALUES (
        'items',
        'UPDATE',
        format(
            'Item updated: id=%s, name="%s" | %s',
            NEW.id,
            NEW.name,
            array_to_string(v_changes, ', ')
        )
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_item_updated
AFTER UPDATE ON items
FOR EACH ROW
EXECUTE FUNCTION log_item_updated();



CREATE OR REPLACE FUNCTION log_order_status_changed()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_user_name VARCHAR(255);
BEGIN
    
    IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'CART' THEN
    	SELECT user_name
        INTO v_user_name
        FROM users
        WHERE id = NEW.user_id;
        
        INSERT INTO audit_logs (table_name, action_type, description)
        VALUES (
            'orders',
            'UPDATE',
            format(
                'Order status changed: id=%s, user=%s, status: %s -> %s, total_price=%s',
                NEW.id,
                COALESCE(v_user_name, 'unknown'),
                OLD.status,
                NEW.status,
                NEW.total_price
            )
        );
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_order_status_changed
AFTER UPDATE OF status ON orders
FOR EACH ROW
EXECUTE FUNCTION log_order_status_changed();

CREATE OR REPLACE FUNCTION sync_cart_item_price()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.price IS DISTINCT FROM OLD.price THEN
        UPDATE order_items oi
        SET price_at_purchase = NEW.price
        FROM orders o
        WHERE o.id = oi.order_id
          AND oi.item_id = NEW.id
          AND o.status = 'CART';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_cart_item_price
AFTER UPDATE OF price ON items
FOR EACH ROW
EXECUTE FUNCTION sync_cart_item_price();


