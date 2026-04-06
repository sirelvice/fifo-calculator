# FIFO Cost Basis Calculator

A modern single-page web application for calculating capital gains using the FIFO (First-In, First-Out) method.

## 🚀 Live Demo
https://fifo-calculator-bice.vercel.app

---

## 📌 Overview

Calculating capital gains across multiple transactions can quickly become complex, especially when assets are acquired at different prices over time.

This tool simplifies the process by:
- Automatically applying FIFO logic
- Computing cost basis and profit/loss
- Supporting both manual input and CSV uploads

---

## ✨ Features

- FIFO-based cost calculation
- Profit/loss computation
- CSV upload support
- Downloadable CSV template
- Real-time chart visualization
- Error handling (e.g., insufficient inventory)
- Clean and responsive UI

---

## 🧠 How It Works

The FIFO method assumes that:
> The earliest purchased assets are sold first.

Internally, this is implemented using a **queue data structure**:
- Buys → added to queue
- Sells → consume from oldest entries

---

## 📥 Input Options

### 1. Manual Input
Enter data in this format:
Date,Price,Type,Amount

### 2. CSV Upload
Upload a CSV file with the same structure.

### 3. Template Download
Download a ready-made CSV template and fill in your data.

---

## ⚠️ Error Handling

If you attempt to sell more than you own:
> "Insufficient inventory" error is shown

---

## 🛠 Tech Stack

- React (Vite)
- Tailwind CSS
- Recharts
- FileReader API

---

## 📊 Example

Buy 10 @ $100  
Sell 5 @ $200  

Cost = $500  
Revenue = $1000  
Profit = $500

---

## 🎯 Purpose

This project demonstrates:
- Algorithm design (FIFO queue)
- Financial data processing
- UI/UX design
- Real-world problem solving

---

## 📌 Future Improvements

- Excel (.xlsx) support
- Multiple assets support
- Export results
- Tax summary reports

---

## ⚖️ Disclaimer

This tool is for educational purposes only. Always verify financial calculations independently.

