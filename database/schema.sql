CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL,
    salary DECIMAL(10, 2) NOT NULL,
    joining_date DATE NOT NULL
);

-- Insert 10 sample records
INSERT INTO employees (name, department, salary, joining_date) VALUES
('Abdul Mueed', 'Engineering', 85000.00, '2026-07-15'),
('Abrar Fahim', 'Marketing', 62000.00, '2022-11-01'),
('Ahmed Tamzid', 'Sales', 55000.00, '2024-02-10'),
('Ahad Raj', 'Engineering', 92000.00, '2021-08-22'),
('Ajmain Mahtab', 'HR', 58000.00, '2023-05-30'),
('Sameer Yamin', 'Finance', 76000.00, '2020-03-14'),
('Adil Ahnaf', 'Marketing', 64000.00, '2023-09-18'),
('Farhan Shahriar', 'Engineering', 88000.00, '2022-07-07'),
('Sadia Zaman', 'Sales', 59000.00, '2024-01-05'),
('Nusrat Jahan', 'HR', 61000.00, '2021-12-01');