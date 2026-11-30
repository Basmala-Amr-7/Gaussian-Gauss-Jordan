
# Gaussian & Gauss-Jordan Solver

An interactive web application for solving systems of linear equations using **Gaussian Elimination** and **Gauss-Jordan Elimination** methods.

The application provides step-by-step matrix transformations, exact fraction calculations, and detailed solution analysis.

## Project Overview

Gaussian & Gauss-Jordan Solver is a mathematical tool designed to simplify solving systems of linear equations. It transforms an augmented matrix into Row Echelon Form (REF) or Reduced Row Echelon Form (RREF), making it easier to understand each step of the solution process.

## Features

- **Two Solving Methods**
  - Gaussian Elimination (REF).
  - Gauss-Jordan Elimination (RREF).

- **Dynamic Matrix Input**
  - Choose the number of variables and equations.
  - Automatically generate the augmented matrix.
  - Support for systems with up to 6 variables and equations.

- **Exact Fraction Arithmetic**
  - Accurate calculations using JavaScript `BigInt`.
  - Support for fractions and decimal numbers.
  - Avoid floating-point precision errors.

- **Step-by-Step Solution**
  - Display each row operation.
  - Show intermediate matrices.
  - Highlight pivot elements.
  - Follow the elimination process clearly.

- **Solution Analysis**
  - Unique solution.
  - Infinitely many solutions.
  - No solution.
  - Identify free variables and pivot variables.

- **Input Validation**
  - Validate matrix entries.
  - Handle invalid input.
  - Support keyboard navigation.

- **User Interface**
  - Responsive design.
  - Clear matrix visualization.
  - Interactive controls.

## How It Works

The application follows these main steps:

1. Select the number of variables and equations.
2. Enter the coefficients and constants of the system.
3. Choose the solving method.
4. Click the Solve button.
5. The application transforms the augmented matrix using elementary row operations.
6. View the final matrix, solution, and detailed steps.

## Supported Input Formats

The application supports:

- Integers: `5`, `-3`, `0`
- Decimals: `2.5`, `-0.75`
- Fractions: `1/2`, `-3/4`

## Solution Types

The application determines the type of solution based on the resulting matrix:

| Solution Type | Description |
|---|---|
| Unique Solution | Exactly one solution exists. |
| Infinite Solutions | The system has one or more free variables. |
| No Solution | The system is inconsistent. |

## Technologies Used

- **HTML5** – Application structure.
- **CSS3** – Styling and responsive layout.
- **JavaScript (ES6+)** – Application logic and DOM manipulation.
- **BigInt** – Exact integer arithmetic for fraction calculations.

## Project Structure

```text
Gaussian-Gauss-Jordan/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

*Note: File names may differ depending on the project structure.*

## Run Locally

1. Clone the repository:

```bash
git clone https://github.com/Basmala-Amr-7/Gaussian-Gauss-Jordan.git
```

2. Open the project folder.

3. Run `index.html` in your browser.

No additional dependencies or installation steps are required.

## Mathematical Methods

### Gaussian Elimination

Transforms the augmented matrix into Row Echelon Form (REF) using elementary row operations, followed by back substitution to find the solution.

### Gauss-Jordan Elimination

Transforms the augmented matrix into Reduced Row Echelon Form (RREF), allowing the solution to be obtained directly from the final matrix.

## Learning Goals

This project was developed to practice and apply:

- Linear Algebra concepts.
- Gaussian and Gauss-Jordan elimination.
- Matrix operations.
- JavaScript programming.
- DOM manipulation.
- Exact fraction calculations.
- Problem-solving and algorithm implementation.

## Author

**Basmala Amr Elsayed**

- GitHub: [Basmala-Amr-7](https://github.com/Basmala-Amr-7)
- Project Repository: [Gaussian & Gauss-Jordan Solver](https://github.com/Basmala-Amr-7/Gaussian-Gauss-Jordan)
- Live Demo: [Open Project](https://gaussian-gauss-jordan.vercel.app)
- LinkedIn: [Basmala Amr](https://www.linkedin.com/in/basmala-amr-76aa8a37a/)
---

If you find this project useful, feel free to explore the repository!
