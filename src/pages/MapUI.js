import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React, { useState, useEffect } from 'react';
import L from 'leaflet';
import userLocationImg from '../images/userlocation.svg';
import redMarker from '../images/redmarker.svg';
import greenMarker from '../images/greenmarker.svg';


// Example building data: [{ name, position: [lat, lng], inputChanged: bool }]
const buildings = [
    { name: 'Cohon University Center', position: [40.443560, -79.942011], inputChanged: false },
    { name: 'The Hill', position: [40.441503, -79.938749], inputChanged: false },
    { name: 'Highmark Center', position: [40.440940, -79.941303], inputChanged: false },
    { name: 'Posner Hall', position: [40.441265, -79.942164], inputChanged: false },
    { name: 'Hall of the Arts', position: [40.440902, -79.942572], inputChanged: false },
    { name: 'College of Fine Arts', position: [40.441486, -79.942953], inputChanged: false },
    { name: 'Hunt Library', position: [40.441094, -79.943725], inputChanged: false },
    { name: 'Baker Hall', position: [40.441502, -79.944997], inputChanged: false },
    { name: 'Porter Hall', position: [40.441739, -79.946237], inputChanged: false },
    { name: 'ANSYS Hall', position: [40.441955, -79.946629], inputChanged: false },
    { name: 'Hamerschlag Hall', position: [40.442404, -79.946736], inputChanged: false },
    { name: 'Scaife Hall', position: [40.441738, -79.947299], inputChanged: false },
    { name: 'Scott Hall', position: [40.442988, -79.946741], inputChanged: false },
    { name: 'Wean Hall', position: [40.442681, -79.945845], inputChanged: false },
    { name: 'Doherty Hall', position: [40.442477, -79.944621], inputChanged: false },
    { name: 'Newell Simon Hall', position: [40.443363, -79.945673], inputChanged: false },
    { name: 'Gates Hall', position: [40.443400, -79.944627], inputChanged: false },
    { name: 'Purnell Center For The Arts', position: [40.443461, -79.943575], inputChanged: false },
    { name: 'Donner', position: [40.441935, -79.940238], inputChanged: false },
    { name: 'Cyert Hall', position: [40.444265, -79.943930], inputChanged: false },
    { name: 'Margaret Morrison Carnegie Hall', position: [40.442224, -79.941563], inputChanged: false },
    { name: 'Smith Hall', position: [40.443955, -79.945561], inputChanged: false },
    { name: 'Hamburg Hall', position: [40.444273, -79.945604], inputChanged: false },
    { name: 'Tepper', position: [40.445004, -79.945277], inputChanged: false },
    { name: 'Morewood', position: [40.445318, -79.943345], inputChanged: false },
    { name: 'Stever', position: [40.446338, -79.942701], inputChanged: false },
    { name: 'Mudge', position: [40.446902, -79.942964], inputChanged: false },
    { name: 'Greek Quad', position: [40.445253, -79.941976], inputChanged: false },
];

const redIcon = new L.Icon({
    iconUrl: redMarker,
    iconSize: [48, 48],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});
const greenIcon = new L.Icon({
    iconUrl: greenMarker,
    iconSize: [48, 48],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});




function MapUI({ onBack, locations = [] }) {
    // Removed openPopup state for default popup behavior
    const [userLocation, setUserLocation] = useState(null);

    // Track which entry is visible for each building
    const [entryIndex, setEntryIndex] = useState({});

    // Get user location on mount
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                },
                (err) => {
                    // Optionally handle error
                }
            );
        }
    }, []);

    // Blue marker icon for user
    const blueIcon = new L.Icon({
        iconUrl: userLocationImg,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -36],
    });

    // Helper: find location doc for a building name
    const getLocationDoc = (buildingName) => {
        // Try to find a location doc whose docId matches the building name (case-insensitive, ignoring spaces)
        return locations.find(locDoc =>
            locDoc.docId &&
            locDoc.docId.replace(/\s+/g, '').toLowerCase() === buildingName.replace(/\s+/g, '').toLowerCase()
        );
    };

    return (
        <>
                <button
                    onClick={onBack}
                    style={{
                        position: 'absolute',
                        zIndex: 1000,
                        bottom: 30,
                        left: 30,
                        background: '#6366f1',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        padding: '8px 18px',
                        fontSize: 15,
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(99,102,241,0.08)'
                    }}
                >
                    ← Back
                </button>
        <div style={{ width: '100vw', height: '100vh', margin: 0, position: 'relative', overflow: 'hidden' }}>
            <MapContainer 
                center={[40.4445, -79.9420]} // Centered more to the right (east) and top (north)
                zoom={16} // Start more zoomed in
                minZoom={13} // Allow zooming out further
                style={{ width: '100vw', height: '100vh' }}
                maxBounds={[[40.42, -79.97], [40.46, -79.92]]} // Larger bounds
                maxBoundsViscosity={1.0}
                zoomControl={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                />
                {buildings.map((b, idx) => {
                    const locDoc = getLocationDoc(b.name);
                    const hasFood = locDoc && locDoc.entries && locDoc.entries.length > 0;
                    const currentIdx = entryIndex[b.name] || 0;
                    const totalEntries = hasFood ? locDoc.entries.length : 0;
                    const currentEntry = hasFood ? locDoc.entries[currentIdx] : null;
                    // Popup offset: slightly below marker for all buildings (less than before)
                    const popupOffset = [0, 20];
                    return (
                    <Marker
                        key={b.name}
                        position={b.position}
                        icon={hasFood ? greenIcon : redIcon}
                    >
                        <Popup
                            position={b.position}
                            closeButton={true}
                            autoPan={true}
                            autoPanPadding={[180, 180]}
                            offset={popupOffset}
                        >
                            <div style={{minWidth: 180, maxWidth: 300, background: '#f9fafb', borderRadius: 12, boxShadow: '0 2px 12px #0001', padding: 14, border: '1.5px solid #e0e7ef'}}>
                                <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4}}>
                                    <span role="img" aria-label="building" style={{fontSize: 22}}>🏢</span>
                                    <span style={{fontWeight: 700, fontSize: 18, color: '#2d3748'}}>{b.name}</span>
                                </div>
                                {hasFood ? (
                                    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                                        <div style={{fontWeight: 600, margin: '8px 0 8px 0', color: '#6366f1', fontSize: 15, letterSpacing: 0.2}}>Snack Entry {currentIdx + 1} of {totalEntries}</div>
                                        <div style={{background: '#fff', borderRadius: 8, marginBottom: 10, boxShadow: '0 1px 4px #0001', padding: 8, border: '1px solid #e0e7ef', width: '100%'}}>
                                            <div style={{display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2}}>
                                                <span role="img" aria-label="food">🍽️</span>
                                                <span style={{fontWeight: 600, color: '#222'}}>{currentEntry.Food || 'N/A'}</span>
                                            </div>
                                            <div style={{fontSize: 13, marginBottom: 2}}>
                                                <span role="img" aria-label="club">🎓</span> <b>Club:</b> {currentEntry.Club || 'N/A'}
                                            </div>
                                            <div style={{fontSize: 13, marginBottom: 2}}>
                                                <span role="img" aria-label="room">🚪</span> <b>Room:</b> {currentEntry.Room || 'N/A'}
                                            </div>
                                            <div style={{fontSize: 13, marginBottom: 2}}>
                                                <span role="img" aria-label="allergens">🏷️</span> <b>Special Tags:</b> {currentEntry.Vegan ? 'Vegan, ' : ''}{currentEntry.Vegetarian ? 'Vegetarian, ' : ''}{currentEntry.NoGluten ? 'Gluten-free, ' : ''}{(!currentEntry.Vegan && !currentEntry.Vegetarian && !currentEntry.NoGluten) ? 'None' : ''}
                                            </div>
                                            <div style={{fontSize: 13, marginBottom: 2}}>
                                                <span role="img" aria-label="time">⏰</span> <b>Time:</b> {currentEntry.first && currentEntry.second && currentEntry.third && currentEntry.fourth && currentEntry.fifth && currentEntry.sixth ? `${currentEntry.first}:${String(currentEntry.second).padStart(2, '0')} ${currentEntry.third} - ${currentEntry.fourth}:${String(currentEntry.fifth).padStart(2, '0')} ${currentEntry.sixth}` : 'N/A'}
                                            </div>
                                        </div>
                                        <div style={{display: 'flex', justifyContent: 'center', gap: 10}}>
                                            <button
                                                style={{padding: '2px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#f1f5f9', color: '#222', fontWeight: 500, cursor: 'pointer'}}
                                                disabled={currentIdx === 0}
                                                onClick={e => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setEntryIndex(idx => ({...idx, [b.name]: Math.max(0, (idx[b.name] || 0) - 1)}));
                                                }}
                                            >Prev</button>
                                            <button
                                                style={{padding: '2px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#f1f5f9', color: '#222', fontWeight: 500, cursor: 'pointer'}}
                                                disabled={currentIdx === totalEntries - 1}
                                                onClick={e => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setEntryIndex(idx => ({...idx, [b.name]: Math.min(totalEntries - 1, (idx[b.name] || 0) + 1)}));
                                                }}
                                            >Next</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{color: '#888', fontSize: 13, marginTop: 6, textAlign: 'center'}}>
                                        <span role="img" aria-label="no food" style={{fontSize: 18}}>😕</span> No entries for this building.
                                    </div>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                )})}
                {userLocation && (
                    <Marker position={userLocation} icon={blueIcon}>
                        <Popup>You are here</Popup>
                    </Marker>
                )}
            </MapContainer>
        </div>
        </>
    );
}

export default MapUI;