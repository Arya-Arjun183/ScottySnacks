import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import GeminiChatCard from "./components/GeminiChatCard";
import { useAuth } from "./hooks/useAuth";
import { useAddLocations } from "./hooks/useAddLocations";
import { useLocations } from "./hooks/useLocations";
import { auth, googleProvider } from "./firebase";
import { useChat } from "./hooks/useChat";

import MapUI from "./pages/MapUI";
import Form from "./form.js";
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
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px 32px 0 32px',
          gap: 16,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            flex: 1,
            minWidth: 0,
          }}
        >
          <img src={logo} alt="Scotty Snacks logo" style={{ width: 60 }} />
          <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-1.5px', color: '#2d3748', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Scotty Snacks
          </span>
          {/* Gemini chat card component only if user is logged in and locations are populated */}
          {user && locations.length > 0 ? (
            <GeminiChatCard locations={locations} handleSendRequest={handleSendRequest} isLoadingMessage={isLoadingMessage} />
          ) : (
            <div style={{ textAlign: 'center', color: '#6366f1', fontSize: 18, margin: '32px 0' }}>
              {user ? 'Waiting for Gemini...' : ''}
            </div>
          )}
          {user && (
            <button onClick={async () => {
              await refreshLocations();
              setShowMap(true);
            }} style={{
              background: '#6366f1', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginLeft: 8
            }}>Open Map</button>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
            flexDirection: window.innerWidth < 600 ? 'column' : 'row',
            marginTop: window.innerWidth < 600 ? 16 : 0,
          }}
        >
          {user && (
            <>
              <button onClick={logout} style={{
                background: '#e53e3e', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', fontSize: 15, fontWeight: 600, cursor: 'pointer'
              }}>Logout</button>
              <img src={user.photoURL} alt="profile" width={44} style={{ borderRadius: '50%', marginRight: 8 }} />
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
      </div>
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: 24 }}>
        {!user ? (
          <div style={{ fontSize: 28, color: '#2d3748', margin: '90px 0 36px 0', maxWidth: 600, textAlign: 'center', fontWeight: 600, lineHeight: 1.35 }}>
            Welcome to <span style={{ color: '#6366f1', fontWeight: 800 }}>Scotty Snacks</span>!<br /><br />
            Scotty Snacks is your campus food tracker. Discover, share, and track free food events and snack locations happening all around campus. Whether you’re looking for a quick bite between classes or want to share leftover food from your club meeting, this app helps you find and contribute to the campus food community.<br /><br />
            Sign in to get started and see what’s available near you!
          </div>
        ) : (
          <div style={{ fontSize: 20, color: '#2d3748', margin: '90px 0 36px 0', maxWidth: 600, textAlign: 'center', fontWeight: 600, lineHeight: 1.35 }}>
            Welcome, <span style={{ color: '#6366f1', fontWeight: 800 }}>{user.displayName}</span>! 
            Use the map to find snacks, or enter new food events to help your fellow students.
            <br /><br />
            Click <strong>Open Map</strong> to get started.
          </div>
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