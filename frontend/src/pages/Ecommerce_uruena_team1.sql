DROP DATABASE Ecomerce_uruena_team;

CREATE DATABASE Ecomerce_uruena_team;
USE Ecomerce_uruena_team;

-- Tabla usuarios
CREATE TABLE User (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR (15),
    Address VARCHAR(100),
    Password VARCHAR(255) NULL,
    login ENUM ('GOOGLE', 'Registro') DEFAULT 'Registro',
    Tipe ENUM ('client','admin') DEFAULT 'client',
     TokenPss varchar(255) DEFAULT NULL
);

-- Tabla de categorías
CREATE TABLE Category (
    Id INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Slug VARCHAR(100) UNIQUE NOT NULL,
    Description TEXT,
    Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Tabla de productos
CREATE TABLE Product (
    Id INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(200) NOT NULL,
    Slug VARCHAR(200) UNIQUE NOT NULL,
    Stock INT DEFAULT 0,
    Description TEXT,
    labels VARCHAR(100),
    Is_active BOOLEAN DEFAULT true,
    state ENUM ('Disponible', 'Agotado'),
    Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de imágenes de productos
CREATE TABLE Product_image (
    Id INT PRIMARY KEY AUTO_INCREMENT,
    Image_url VARCHAR(500) NOT NULL,
    Is_primary BOOLEAN DEFAULT false,
    Alt_text VARCHAR(200),
    Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de reviews
CREATE TABLE Product_review (
    Id INT PRIMARY KEY AUTO_INCREMENT,
    Product_id INT NOT NULL,
    Rating TINYINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    Review_text TEXT,
    Reviewer_name VARCHAR(100),
    Is_verified BOOLEAN DEFAULT false,
    Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Product_id) REFERENCES Product(Id)
);

CREATE TABLE Orders (
    Id VARCHAR (100) NOT NULL UNIQUE PRIMARY KEY,
    Id_transaction INT,
    Cart_id INT,
    User_id INT NOT NULL,
    Name_user VARCHAR(100) NOT NULL,
    Address_user VARCHAR(100),
    State ENUM ('En proceso','Despachado','En transito','Entregado') DEFAULT 'En proceso',
    Payment_status ENUM('SALE_APPROVED','SALE_REJECTED','VOID_APPROVED','VOID_REJECTED','Sin estado de pago') DEFAULT 'Sin estado de pago',
    Created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    Updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    Total DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (User_id) REFERENCES User(Id)
);


CREATE TABLE Sizes (
    Id INT AUTO_INCREMENT PRIMARY Key,
    Name ENUM ('Small','Medium','Large')
);

CREATE TABLE Flavor (
    Id INT AUTO_INCREMENT PRIMARY Key,
    Name ENUM ('Fresa','Chocolate','Vainilla')
);


-- Tabla detalle productos

CREATE TABLE Product_Detail (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Product_id INT,
    Category_id INT,
    SizeS_id INT,
    Flavor_id INT,
    Product_image_id INT,
    Price DECIMAL(10,2),
    Price_discount DECIMAL(10,2), 
    Discount DECIMAL(2,2),
    Stock INT DEFAULT 0,
    FOREIGN KEY (Product_id) REFERENCES Product(Id),
    FOREIGN KEY (Category_id) REFERENCES Category(Id),
    FOREIGN KEY (Sizes_id) REFERENCES Sizes(Id),
    FOREIGN KEY (Flavor_id) REFERENCES Flavor(Id),
    FOREIGN KEY (Product_image_id) REFERENCES Product_image(Id)
);

CREATE TABLE Order_detail (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Order_id VARCHAR (100) NOT NULL,
    Product_Detail_id INT NOT NULL,
    Quantity INT NOT NULL,
    FOREIGN KEY (Order_id) REFERENCES Orders(Id),
    FOREIGN KEY (Product_Detail_id) REFERENCES Product_Detail(Id)
);

CREATE TABLE Cart (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    User_id INT,
    Session_id INT,
    State ENUM ('Visible','No visible') DEFAULT 'Visible',
    Created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    Updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (User_id) REFERENCES User(Id)
);

CREATE TABLE Cart_detail (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Cart_id INT,
    Product_Detail_id INT,
    Quantity INT NOT NULL,
    Unite_price DECIMAL (10,2),
    FOREIGN KEY (Cart_id) REFERENCES Cart(Id),
    FOREIGN KEY (Product_Detail_id) REFERENCES Product_Detail(Id)
);

CREATE TABLE Site_config (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  Send INT NOT NULL,
  Send_free INT NOT NULL
);

-- === DATOS DE PRUEBA ===
INSERT INTO Site_config (Send, Send_free) VALUES 
(15000,100000);
-- Usuarios
INSERT INTO User (Name, Email, Phone, Address, Password, Tipe) VALUES
('Laura García', 'laura123@example.com', '3124567890', 'Calle 45 #23-10 Bogotá', 'abc123', 'client'),
('Carlos Ruiz', 'carlosr@example.com', '3007891234', 'Cra 15 #8-50 Medellín', 'xyz456', 'admin'),
('Ana Torres', 'ana.t@example.com', '3101234567', 'Calle 12 #4-23 Cali', 'pass123', 'client'),
('Diego Moreno', 'diegom@example.com', '3019876543', 'Cra 7 #65-32 Bogotá', 'securepass', 'client'),
('Valentina Rojas', 'valen.r@example.com', '3134567890', 'Calle 9 #33-21 Barranquilla', 'mypassword', 'admin');

-- Categorías
INSERT INTO Category (Name, Slug, Description) VALUES
('Proteínas', 'proteinas', 'Suplementos para desarrollo muscular.'),
('Vitaminas', 'vitaminas', 'Complementos vitamínicos.'),
('Creatinas', 'creatinas', 'Mejorar fuerza y rendimiento.'),
('Pre-entreno', 'pre-entreno', 'Energía antes del ejercicio.'),
('Aminoácidos', 'aminoacidos', 'Recuperación muscular efectiva.');

-- Tallas
INSERT INTO Sizes (Name) VALUES
('Small'), ('Medium'), ('Large');

-- Sabores
INSERT INTO Flavor (Name) VALUES
('Fresa'), ('Chocolate'), ('Vainilla');

-- Productos
INSERT INTO Product (Name, Slug, Stock, Description, labels, state) VALUES
('Whey Gold', 'whey-gold', 50, 'Proteína aislada de alta calidad.', 'popular', 'Disponible'),
('Multivitamínico Pro', 'multi-pro', 100, 'Complejo de vitaminas y minerales.', 'nuevo', 'Disponible'),
('Creatina X5', 'creatina-x5', 80, 'Creatina micronizada para fuerza.', 'bestseller', 'Disponible'),
('Pre-Workout Max', 'preworkout-max', 40, 'Explosión de energía para entrenos.', 'intenso', 'Agotado'),
('BCAA Recovery', 'bcaa-recovery', 60, 'Recuperación rápida post entrenamiento.', 'premium', 'Disponible');

-- Imágenes
INSERT INTO Product_image (Image_url, Is_primary, Alt_text) VALUES
('https://picsum.photos/seed/1/400', true, 'Imagen principal Whey Gold'),
('https://picsum.photos/seed/2/400', true, 'Imagen Multivitamínico Pro'),
('https://picsum.photos/seed/3/400', true, 'Imagen Creatina X5'),
('https://picsum.photos/seed/4/400', true, 'Imagen Pre-Workout Max'),
('https://picsum.photos/seed/5/400', true, 'Imagen BCAA Recovery');

-- Reviews
INSERT INTO Product_review (Product_id, Rating, Review_text, Reviewer_name, Is_verified) VALUES
(1, 5, 'Excelente calidad y sabor.', 'Juan Pérez', true),
(2, 4, 'Muy completo, me ha ayudado mucho.', 'Marta Gómez', true),
(3, 3, 'Esperaba más efecto.', 'Luis Alberto', false),
(4, 5, 'Gran energía, lo uso siempre.', 'Camila Díaz', true),
(5, 4, 'Buena recuperación post entreno.', 'Felipe Torres', false);

-- Detalles de producto (con IDs referenciados correctamente según inserciones anteriores)
INSERT INTO Product_Detail (Product_id, Category_id, SizeS_id, Flavor_id, Product_image_id, Price, Price_discount, Discount, Stock) VALUES
(1, 1, 1, 1, 1, 80.00, 75.00, 0.15, 20),
(1, 1, 2, 2, 1, 80.00, 65.00, 0.25, 30),
(2, 2, 2, 2, 2, 30.00, 25.00, 0.10, 15),
(3, 3, 3, 3, 3, 65.00, 60.00, 0.20, 10),
(4, 4, 1, 1, 4, 40.00, 35.00, 0.10, 0),
(5, 5, 2, 2, 5, 50.00, 45.00, 0.05, 12);

-- Órdenes
INSERT INTO Orders (Id, Id_transaction, User_id, Name_user, Address_user, State, Total) VALUES
('ORD001', 10001, 1, 'Laura García', 'Calle 45 #23-10 Bogotá', 'En proceso', 150.00),
('ORD002', 10002, 2, 'Carlos Ruiz', 'Cra 15 #8-50 Medellín', 'Despachado', 75.50),
('ORD003', 10003, 3, 'Ana Torres', 'Calle 12 #4-23 Cali', 'Entregado', 89.90),
('ORD004', 10004, 4, 'Diego Moreno', 'Cra 7 #65-32 Bogotá', 'En transito', 130.40),
('ORD005', 10005, 5, 'Valentina Rojas', 'Calle 9 #33-21 Barranquilla', 'En proceso', 99.99);

-- Detalles de órdenes
INSERT INTO Order_detail (Order_id, Product_Detail_id, Quantity) VALUES
('ORD001', 1, 2),
('ORD002', 2, 1),
('ORD003', 3, 3),
('ORD004', 4, 1),
('ORD005', 5, 2);

-- INSERTS PARA LA TABLA Cart
INSERT INTO Cart (User_id, Session_id) 
VALUES (5, 70412);
INSERT INTO Cart (User_id, Session_id) 
VALUES (2, 45828);
INSERT INTO Cart (User_id, Session_id) 
VALUES (4, 66374);
INSERT INTO Cart (User_id, Session_id) 
VALUES (5, 82427);
INSERT INTO Cart (User_id, Session_id) 
VALUES (4, 73152);

-- INSERTS PARA LA TABLA Cart_detail
INSERT INTO Cart_detail 
(Cart_id, Product_Detail_id, Quantity, Unite_price) 
VALUES (3, 1, 4, 71.37);
INSERT INTO Cart_detail 
(Cart_id, Product_Detail_id, Quantity, Unite_price) 
VALUES (3, 5, 2, 98.93);
INSERT INTO Cart_detail 
(Cart_id, Product_Detail_id, Quantity, Unite_price) 
VALUES (2, 3, 5, 54.34);
INSERT INTO Cart_detail 
(Cart_id, Product_Detail_id, Quantity, Unite_price) 
VALUES (2, 2, 5, 71.5);
INSERT INTO Cart_detail 
(Cart_id, Product_Detail_id, Quantity, Unite_price) 
VALUES (5, 4, 5, 17.05);