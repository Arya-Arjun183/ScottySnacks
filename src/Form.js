//Food Available: Food
//Vegan: Vegan
//Vegetarian: Vegetarian
//Gluten-free: NoGluten
//Choose a Location: selectedOption
//Room number: Room
//Starting time: "first":"second" third  (third = AM or PM)
//Ending time: "fourth":"fifth" sixth (sixth = AM or PM)

import './App.css';
import { useAuth, isAdmin } from "./hooks/useAuth";
import { useAddLocations } from "./hooks/useAddLocations";
import { useLocations } from "./hooks/useLocations";
import React, { useEffect, useRef, useState} from "react";
import MapUI from "./pages/MapUI";


const useTextareaAutoHeight = (ref) => {
  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const computedStyle = window.getComputedStyle(el);
    const lineHeight = parseFloat(computedStyle.lineHeight);
    const minHeight = lineHeight || 20;
    const resize = () => {
      el.style.height = "auto";  
      el.style.height = Math.max(el.scrollHeight, minHeight) + "px"; 
    };
    el.addEventListener("input", resize);
    resize();
    return () => {
      el.removeEventListener("input", resize);
    };
  }, [ref]);
};


function Form({ onNavigateToMap }) {
  const { user, error, signInWithGoogle, logout } = useAuth();
  const { addLocation, status, loading: sending } = useAddLocations();
  const { locations, loading: loadingLocations, refreshLocations } = useLocations();

  const [first, setFirst] = useState('12');
  const [second, setSecond] = useState('00');
  const [third, setThird] = useState('AM');
  const [fourth, setFourth] = useState('12');
  const [fifth, setFifth] = useState('00');
  const [sixth, setSixth] = useState('AM');
  const [selectedOption, setSelectedOption] = useState("");
  const [Food, setFood] = useState("");
  const [Room, setRoom] = useState("");
  const [Vegan, setVegan] = useState(false); // Boolean state
  const [Vegetarian, setVegetarian] = useState(false); // Boolean state
  const [NoGluten, setNoGluten] = useState(false); // Boolean state
  const [Club, setClub] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setSelectedOption(event.target.value);
  };



  const handleSubmitBackend = async (dataDict, docId) => {
    // const user = auth.currentUser;
    // if (user) {
    //   const token = await user.getIdToken(); 
    //   console.log("Firebase ID Token:", token);
    // } else {
    //   console.log("No user signed in");
    // }
    const canEdit = await isAdmin(user.email);
    if (!canEdit) {
      alert("You are not authorized to edit locations");
      return;
    }

    await addLocation(user, dataDict, docId);

    await refreshLocations();
  };


  const submit = async () => {
    // Prevent multiple submissions
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    // Check required fields (all except special tags)
    if (!Club.trim() || !Food.trim() || !selectedOption || !Room.trim() || !first || !second || !third || !fourth || !fifth || !sixth) {
      window.alert("Please fill in all required fields before submitting. (Special tags are optional)");
      setIsSubmitting(false);
      return;
    }

    // Convert time to minutes since midnight for easy comparison
    function toMinutes(hour, minute, ampm) {
      let h = Number(hour);
      let m = Number(minute);
      if (ampm === 'PM' && h !== 12) h += 12;
      if (ampm === 'AM' && h === 12) h = 0;
      return h * 60 + m;
    }

    const startMins = toMinutes(first, second, third);
    const endMins = toMinutes(fourth, fifth, sixth);

    if (endMins <= startMins) {
      window.alert("End time must be after start time. Please check your input.");
      setIsSubmitting(false);
      return;
    }

    try {
      await handleSubmitBackend({
        "Food": Food,
        "Vegan": Vegan,
        "Vegetarian": Vegetarian,
        "NoGluten": NoGluten,
        "Room": Room,
        "first": first,
        "second": second,
        "third": third,
        "fourth": fourth,
        "fifth": fifth,
        "sixth": sixth,
        "Club": Club
      }, selectedOption);
      
      // Navigate to map using the parent's navigation function
      if (onNavigateToMap) {
        onNavigateToMap();
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setIsSubmitting(false);
    }
  };




  const ref = useRef();
  useTextareaAutoHeight(ref);

  return (
    <div className="Form" style={{ background: '#f8fafc', borderRadius: 16, boxShadow: '0 4px 24px #0002', padding: 32, maxWidth: 520, margin: '32px auto' }}>
      <header className="Form-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <p>
          <span style={{ fontSize: '36px', fontWeight: 700, color: '#6366f1', letterSpacing: '-1px' }}>
            Enter Food Information
          </span>
        </p>
        <label style={{ fontSize: '18px', lineHeight: '1.2', marginBottom: 12, width: '100%' }}>
          <span style={{ fontWeight: 600 }}>Club/Organization:</span> {" "}
          <input
            type="text"
            value={Club}
            onChange={e => setClub(e.target.value)}
            style={{ fontSize: "16px", marginLeft: 8, marginBottom: 0, borderRadius: 6, border: '1px solid #cbd5e1', padding: '6px 10px', width: '60%' }}
            placeholder="e.g. ACM, SWE, etc."
          />
        </label>
        <label style={{ fontSize: '18px', lineHeight: '1.2', marginBottom: 12, width: '100%' }}>
          <span style={{ fontWeight: 600 }}>Food available (list all):</span> {" "}
          <textarea
            value={Food}
            onChange={(e) => setFood(e.target.value)}
            ref={ref}
            rows={1}
            placeholder="e.g. pizza, samosas, cookies, soda, etc."
            style={{ fontSize: "16px", marginLeft: 8, marginBottom: 0, borderRadius: 6, border: '1px solid #cbd5e1', padding: '6px 10px', width: '60%', verticalAlign: 'middle', display: 'inline-block' }}
          />
        </label>
        <p>
          <span style={{ fontSize: '36px'}}>
            Special Tags:
          </span>{' '}
        </p>
        <label style={{ fontSize: '18px'}}>
          Vegan-friendly<input type="checkbox" 
          name="myCheckbox" 
          checked={Vegan}
          onChange={(e) => setVegan(e.target.checked)} 
          style={{transform:'scale(1.2)', verticalAlign: "text-bottom"}}/>
        </label>
        <label style={{ fontSize: '18px'}}>
          Vegetarian-friendly <input type="checkbox" 
          name="myCheckbox" 
          checked={Vegetarian}
          onChange={(e) => setVegetarian(e.target.checked)} 
          style={{transform:'scale(1.2)', verticalAlign: "text-bottom"}}/>
        </label>
        <label style={{ fontSize: '18px'}}>
          Gluten-free<input type="checkbox" 
          name="myCheckbox" 
          checked={NoGluten} 
          onChange={(e) => setNoGluten(e.target.checked)} 
          style={{transform:'scale(1.2)', verticalAlign: "text-bottom"}}/>
        </label>
        <p>
          <span style={{ fontSize: '36px'}}>
            Other Information:
          </span>{' '}
        </p>
        <label style={{ fontSize: '18px', lineHeight: '1.2' }}>
          Choose a location:{" "}
          <select value={selectedOption} onChange={handleChange}>
            <option value="">--Select Location--</option>
            <option value="ANSYS Hall">ANSYS Hall</option>
            <option value="Baker Hall">Baker Hall</option>
            <option value="College of Fine Arts">College of Fine Arts</option>
            <option value="Cyert Hall">Cyert Hall</option>
            <option value="Doherty Hall">Doherty Hall</option>
            <option value="Donner">Donner</option>
            <option value="Gates Hall">Gates Hall</option>
            <option value="Greek Quad">Greek Quad</option>
            <option value="Hall of the Arts">Hall of the Arts</option>
            <option value="Hamburg Hall">Hamburg Hall</option>
            <option value="Hamerschlag Hall">Hamerschlag Hall</option>
            <option value="Highmark Center">Highmark Center</option>
            <option value="Hunt Library">Hunt Library</option>
            <option value="Margaret Morrison Carnegie Hall">Margaret Morrison Carnegie Hall</option>
            <option value="Morewood">Morewood</option>
            <option value="Mudge">Mudge</option>
            <option value="Newell Simon Hall">Newell Simon Hall</option>
            <option value="Porter Hall">Porter Hall</option>
            <option value="Posner Hall">Posner Hall</option>
            <option value="Purnell Center For The Arts">Purnell Center For The Arts</option>
            <option value="Scaife Hall">Scaife Hall</option>
            <option value="Scott Hall">Scott Hall</option>
            <option value="Smith Hall">Smith Hall</option>
            <option value="Stever">Stever</option>
            <option value="Tepper">Tepper</option>
            <option value="The Hill">The Hill</option>
            <option value="Wean Hall">Wean Hall</option>
          </select>
        </label>
        <label style={{ fontSize: '18px', lineHeight: '1.2', marginBottom: "16px" }}>
          Room number: {" "}
          <textarea
            value={Room}
            onChange={(e) => setRoom(e.target.value)}
            rows={1}
            style={{
              fontSize: "16px",    
              verticalAlign: "text-top",
              transform: "translateY(3px)",     
              display: "inline-block",      
              resize: "none",
              padding: 0,
              boxSizing: "border-box",
              minHeight: 0,
              margin: 0                     
            }}
            />
        </label>
        <div style={{fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Select a starting time: {''}
          <span 
            title="Specify when the event begins and people can start arriving"
            style={{ 
              fontSize: '16px', 
              cursor: 'help', 
              color: '#6366f1', 
              marginLeft: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              border: '1px solid #6366f1',
              fontWeight: 'bold',
              userSelect: 'none'
            }}
            onMouseEnter={(e) => {
              const tooltip = document.createElement('div');
              tooltip.textContent = 'Specify when the event begins and people can start arriving';
              tooltip.style.cssText = `
                position: absolute;
                background: #2d3748;
                color: white;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 14px;
                white-space: nowrap;
                z-index: 1000;
                box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                transform: translate(-50%, -100%);
                margin-top: -8px;
                pointer-events: none;
              `;
              const rect = e.target.getBoundingClientRect();
              tooltip.style.left = rect.left + rect.width / 2 + 'px';
              tooltip.style.top = rect.top + 'px';
              document.body.appendChild(tooltip);
              e.target._tooltip = tooltip;
            }}
            onMouseLeave={(e) => {
              if (e.target._tooltip) {
                document.body.removeChild(e.target._tooltip);
                delete e.target._tooltip;
              }
            }}
          >
            ?
          </span>
          <select value={first} onChange={(e) => setFirst(e.target.value)} style={{ transform: "translateY(3px)" }}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
            <option value="11">11</option>
            <option value="12">12</option>
          </select>

          <span>:</span>

          <select value={second} onChange={(e) => setSecond(e.target.value)} style={{ transform: "translateY(3px)" }}>
            <option value="00">00</option>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
            <option value="25">25</option>
            <option value="30">30</option>
            <option value="35">35</option>
            <option value="40">40</option>
            <option value="45">45</option>
            <option value="50">50</option>
            <option value="55">55</option>
          </select>
          <select value={third} onChange={(e) => setThird(e.target.value)} style={{ transform: "translateY(3px)" }}>
            <option value='AM'>AM</option>
            <option value='PM'>PM</option>
          </select>
        </div>
        <div style={{fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: "16px"  }}>
          Select an ending time: {''}
          <span 
            title="When the food is expected to be finished or no longer available"
            style={{ 
              fontSize: '16px', 
              cursor: 'help', 
              color: '#6366f1', 
              marginLeft: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              border: '1px solid #6366f1',
              fontWeight: 'bold',
              userSelect: 'none'
            }}
            onMouseEnter={(e) => {
              const tooltip = document.createElement('div');
              tooltip.textContent = 'When the food is expected to be finished or no longer available';
              tooltip.style.cssText = `
                position: absolute;
                background: #2d3748;
                color: white;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 14px;
                white-space: nowrap;
                z-index: 1000;
                box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                transform: translate(-50%, -100%);
                margin-top: -8px;
                pointer-events: none;
              `;
              const rect = e.target.getBoundingClientRect();
              tooltip.style.left = rect.left + rect.width / 2 + 'px';
              tooltip.style.top = rect.top + 'px';
              document.body.appendChild(tooltip);
              e.target._tooltip = tooltip;
            }}
            onMouseLeave={(e) => {
              if (e.target._tooltip) {
                document.body.removeChild(e.target._tooltip);
                delete e.target._tooltip;
              }
            }}
          >
            ?
          </span>
          <select value={fourth} onChange={(e) => setFourth(e.target.value)} style={{ transform: "translateY(3px)" }}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
            <option value="11">11</option>
            <option value="12">12</option>
          </select>

          <span>:</span>

          <select value={fifth} onChange={(e) => setFifth(e.target.value)} style={{ transform: "translateY(3px)" }}>
            <option value="00">00</option>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
            <option value="25">25</option>
            <option value="30">30</option>
            <option value="35">35</option>
            <option value="40">40</option>
            <option value="45">45</option>
            <option value="50">50</option>
            <option value="55">55</option>
          </select>
          <select value={sixth} onChange={(e) => setSixth(e.target.value)} style={{ transform: "translateY(3px)" }}>
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
        <div style={{ display: "flex", justifyContent: 'center', marginTop: 18, marginBottom: "16px" }}>
          <button
            onClick={submit}
            disabled={isSubmitting}
            style={{
              background: isSubmitting ? '#9ca3af' : '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              padding: '10px 32px',
              fontSize: 18,
              fontWeight: 700,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 8px rgba(99,102,241,0.10)',
              transition: 'background 0.2s',
            }}
            onMouseOver={e => { if (!isSubmitting) e.target.style.background = '#4f46e5'; }}
            onMouseOut={e => { if (!isSubmitting) e.target.style.background = '#6366f1'; }}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </header>
    </div>
  );
}

export default Form;