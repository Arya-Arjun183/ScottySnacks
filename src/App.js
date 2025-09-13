import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import GeminiChatCard from "./components/GeminiChatCard";
import { useAuth } from "./hooks/useAuth";
import { useAddLocations } from "./hooks/useAddLocations";
import { useLocations } from "./hooks/useLocations";
import { auth, googleProvider } from "./firebase";
import { useChat } from "./hooks/useChat";

import MapUI from "./pages/MapUI";
import Form from "./Form.js";
import logo from './favicon.svg';
import "./App.css";

function App() {
  const { user, isInAdmin, isLoadingAdmin, error, signInWithGoogle, logout } = useAuth();
  const { addLocation, status, loading: sending } = useAddLocations();
  const { locations, loading: loadingLocations, refreshLocations } = useLocations();
  const { handleSendRequest, isLoadingMessage } = useChat();

  const [showMap, setShowMap] = useState(false);

  if (showMap) {
    return <MapUI onBack={() => setShowMap(false)} locations={locations} />;
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
      fontFamily: 'Inter, Arial, sans-serif',
    }}>
      <div style={{ position: 'absolute', top: 24, left: 32, display: 'flex', alignItems: 'center', gap: 16 }}>
        <img src={logo} alt="Scotty Snacks logo" style={{ width: 60 }} />
        <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-1.5px', color: '#2d3748' }}>Scotty Snacks</span>
      </div>
      <div style={{ position: 'absolute', top: 24, right: 32, display: 'flex', alignItems: 'center', gap: 18 }}>
        {user && (
          <>
            <span style={{ fontSize: 22, fontWeight: 700, color: '#2d3748', marginRight: 8 }}>Welcome, {user.displayName}</span>
            <img src={user.photoURL} alt="profile" width={44} style={{ borderRadius: '50%', marginRight: 8 }} />
            <button onClick={logout} style={{
              background: '#e53e3e', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', fontSize: 15, fontWeight: 600, cursor: 'pointer'
            }}>Logout</button>
            <button onClick={async () => {
              await refreshLocations();
              setShowMap(true);
            }} style={{
              background: '#6366f1', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginLeft: 8
            }}>Open Map</button>
          </>
        )}
        {!user && (
          <button onClick={signInWithGoogle} style={{
            background: '#6366f1', color: 'white', border: 'none', borderRadius: 6, padding: '12px 28px', fontSize: 18, fontWeight: 700, cursor: 'pointer'
          }}>
            Sign in with Google
          </button>
        )}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {!user ? (
          <div style={{ fontSize: 28, color: '#2d3748', margin: '90px 0 36px 0', maxWidth: 600, textAlign: 'center', fontWeight: 600, lineHeight: 1.35 }}>
            Welcome to <span style={{ color: '#6366f1', fontWeight: 800 }}>Scotty Snacks</span>!<br /><br />
            Scotty Snacks is your campus food tracker. Discover, share, and track free food events and snack locations happening all around campus. Whether you’re looking for a quick bite between classes or want to share leftover food from your club meeting, this app helps you find and contribute to the campus food community.<br /><br />
            Sign in to get started and see what’s available near you!
          </div>
        ) : (
          <div style={{ fontSize: 20, color: '#2d3748', margin: '90px 0 36px 0', maxWidth: 600, textAlign: 'center', fontWeight: 600, lineHeight: 1.35 }}>
            Welcome back! Use the map to find snacks, or enter new food events to help your fellow students.<br /><br />
            Click <strong>Open Map</strong> to get started.
          </div>
        )}

        {/* Gemini chat card component only if locations are populated */}
        {locations.length > 0 && user && (
          <GeminiChatCard locations={locations} handleSendRequest={handleSendRequest} isLoadingMessage={isLoadingMessage} />
        )}
        {error && <p style={{ color: "#e53e3e", marginBottom: 16 }}>{error}</p>}
        {user && isInAdmin && <Form onNavigateToMap={async () => {
          await refreshLocations();
          setShowMap(true);
        }} />}
      </div>
    </div>
  );
}

export default App;