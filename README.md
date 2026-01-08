# OLX Clone

A modern, responsive clone of the OLX marketplace built with React, Vite, and Firebase. This application allows users to browse products, list their own items for sale, and manage their listings.

## 🚀 Features

-   **User Authentication**: Secure signup and login functionality using **Firebase Authentication** (including Google Sign-In).
-   **Browse Products**: View a list of products available for sale on the Home page.
-   **Product Details**: Click on products to view detailed information including images, price, and descriptions.
-   **Sell Items**: Users can list new products for sale via the "Sell" modal, including uploading product images.
-   **My Ads**: A dedicated dashboard for users to view and manage the products they have listed.
-   **Responsive Design**: Built with **Tailwind CSS** and **Flowbite React** for a seamless experience across devices.

## 🛠️ Tech Stack

-   **Frontend**: [React](https://react.dev/), [Vite](https://vitejs.dev/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Flowbite React](https://flowbite-react.com/)
-   **Routing**: [React Router DOM](https://reactrouter.com/)
-   **Backend / BaaS**: [Firebase](https://firebase.google.com/)
    -   **Authentication**: User management and Google Auth.
    -   **Firestore**: NoSQL database for storing product and user data.
    -   **Storage**: Cloud storage for product images.
-   **Icons**: [Lucide React](https://lucide.dev/)

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed:
-   [Node.js](https://nodejs.org/) (v16 or higher recommended)
-   npm or yarn

## 🔧 Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd olx-clone
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env` file in the root directory and add your Firebase configuration keys. You can find these in your Firebase Console project settings.

    ```env
    VITE_FIREBASE_API_KEY=your_api_key
    VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
    VITE_FIREBASE_PROJECT_ID=your_project_id
    VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
    VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
    VITE_FIREBASE_APP_ID=your_app_id
    ```

4.  **Run the development server**
    ```bash
    npm run dev
    ```

5.  **Build for production**
    ```bash
    npm run build
    ```

## 📂 Project Structure

```
olx-clone/
├── src/
│   ├── Components/
│   │   ├── Card/        # Product listing cards
│   │   ├── Context/     # React Context (Auth, etc.)
│   │   ├── Details/     # Product details view
│   │   ├── Firebase/    # Firebase configuration & services
│   │   ├── Modal/       # Login and Sell modals
│   │   ├── Navbar/      # Application navigation
│   │   └── Pages/       # Main pages (Home, MyAds)
│   ├── App.jsx          # Main application component
│   └── main.jsx         # Entry point
├── .env                 # Environment variables
├── package.json         # Dependencies and scripts
└── vite.config.js       # Vite configuration
```

## 📜 Scripts

-   `npm run dev`: Starts the development server.
-   `npm run build`: Builds the app for production.
-   `npm run lint`: Runs ESLint to check for code quality issues.
-   `npm run preview`: Locally preview the production build.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
