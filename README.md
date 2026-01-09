# SUI Saver 🚀

SUI Saver is a premium, leveraged-first DeFi assistant built on top of the **Navi Protocol** on the Sui Network. It allows users to perform complex leveraged deposits and withdrawals in a single transaction using flashloans.

![Application Preview](https://github.com/plutohan/sui-saver/raw/main/preview.png) *(Note: Please update with a real screenshot)*

## ✨ Key Features

-   **One-Click Leverage**: Open leveraged positions (up to 4x+) in a single transaction using Navi flashloans.
-   **Safe Deleverage**: Withdraw collateral and repay debt simultaneously with flashloan-based withdrawals.
-   **Global Health Factor Monitoring**: Real-time simulation of your account health across all positions to prevent liquidation.
-   **Intelligent Gas Management**: Dynamic SUI gas reservation (0.06 SUI) when using the "Max" button, optimizing for small balances.
-   **Nuclear Refresh**: Network-aware data fetching with stabilization delays to ensure absolute accuracy despite RPC propagation lag.
-   **Premium UI**: Sleek dark mode interface with glassmorphism, vibrant accents, and smooth animations.

## 🛠 Tech Stack

-   **Core**: React, TypeScript, Vite
-   **Sui Integration**: `@mysten/dapp-kit`, `@mysten/sui`
-   **Protocol**: `@naviprotocol/lending` SDK
-   **Styling**: Tailwind CSS
-   **State Management**: TanStack Query (React Query)

## 🚀 Getting Started

### Prerequisites

-   Node.js (v18 or higher)
-   npm or yarn
-   Sui Wallet (Sui Wallet, Suiet, Ethos, etc.)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone git@github.com:plutohan/sui-saver.git
    cd sui-saver
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run the development server**:
    ```bash
    npm run dev
    ```

4.  **Build for production**:
    ```bash
    npm run build
    ```

## 🛡 Security & Risk

Leverage involves significant risk. Always monitor your **Health Factor**. SUI Saver provides a 5% safety buffer on "Max" calculations, but users are responsible for managing their liquidation risks.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

-   Built on [Navi Protocol](https://naviprotocol.io/)
-   Powered by [Sui Network](https://sui.io/)
