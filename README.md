# Scotty Snacks 🍕

**Your campus food tracker for Carnegie Mellon University**

Scotty Snacks is a web application that helps CMU students discover, share, and track free food events and snack locations happening all around campus. Whether you're looking for a quick bite between classes or want to share leftover food from your club meeting, this app helps you find and contribute to the campus food community.

## Features

- 🗺️ **Interactive Campus Map** - View all campus buildings with real-time food availability
- 📍 **Smart Markers** - Red pins indicate no food available, green pins show active food events
- 🍽️ **Food Event Tracking** - Submit detailed information about food availability including location, time, and dietary restrictions
- 🏢 **Building-Specific Data** - Click on any building to see current and upcoming food events
- 👥 **Community-Driven** - Students can contribute food event information to help their peers
- 🕒 **Time-Based Events** - Set start and end times for food availability
- 🥗 **Dietary Information** - Tag events as vegan-friendly, vegetarian-friendly, or gluten-free
- 🔐 **Google Authentication** - Secure login with CMU Google accounts
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- 🤖 **Gemini Integration** - Summarizes current food availability by reading from database

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account with Firestore database
- Google OAuth credentials

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Arya-Arjun183/ScottySnacks.git
   cd Scotty Snacks
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a new Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Enable Firestore Database
   - Enable Google Authentication
   - Get your Firebase configuration object

4. **Configure Firebase**
   - Update `src/firebase.js` with your Firebase configuration:
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-auth-domain",
     projectId: "your-project-id",
     storageBucket: "your-storage-bucket",
     messagingSenderId: "your-messaging-sender-id",
     appId: "your-app-id"
   };
   ```

5. **Set up Firestore Security Rules**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

6. **Start the development server**
   ```bash
   npm start
   ```

7. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Sign in with your Google account

## How to Use

### For Students Looking for Food

1. **Sign in** with your Google account
2. **Click "Open Map"** to view the campus map
3. **Look for green markers** - these indicate buildings with available food
4. **Click on any marker** to see detailed information about food events including:
   - What food is available
   - Which club/organization is hosting
   - Room number
   - Start and end times
   - Dietary restriction information

### For Students Sharing Food

1. **Sign in** with your Google account (admin access required)
2. **Fill out the food information form** with:
   - Your club/organization name
   - List of available food items
   - Building location and room number
   - Event start and end times
   - Any dietary tags (vegan, vegetarian, gluten-free)
3. **Click Submit** to post your food event
4. **Your event will appear** as a green marker on the map for other students to find

## Project Structure

```
src/
├── components/
├── hooks/
│   ├── useAuth.js          # Authentication logic
│   ├── useAddLocations.js  # Add food event functionality
│   ├── useLocations.js     # Fetch locations data
│   └── ...
├── images/
│   ├── redmarker.svg       # Red map markers
│   ├── greenmarker.svg     # Green map markers
│   └── userlocation.svg    # User location marker
├── pages/
│   └── MapUI.js           # Interactive map component
├── App.js                 # Main application component
├── form.js               # Food submission form
├── firebase.js           # Firebase configuration
└── ...
```

## Technologies Used

- **React** - Frontend framework
- **React Leaflet** - Interactive maps
- **Firebase** - Backend services (Firestore, Authentication)
- **Google OAuth** - User authentication
- **OpenStreetMap** - Map tiles and data

## Available Scripts

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

## Contributing

We welcome contributions! Please feel free to submit pull requests or open issues for bugs and feature requests.

## Development Team

Created by **Shimon, Matteo, Arjun, and Aarush** as part of a hackathon project to improve campus life at Carnegie Mellon University.

## License

This project is open source and available under the [MIT License](LICENSE).

---

**Made with ❤️ for the CMU community**
