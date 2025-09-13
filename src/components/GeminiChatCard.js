import React, { useState } from "react";
// ...existing code...
import ReactMarkdown from "react-markdown";

export default function GeminiChatCard({ locations, handleSendRequest, isLoadingMessage }) {
  const [chatResult, setChatResult] = useState("");
  const [chatRequested, setChatRequested] = useState(false);
  const [chatError, setChatError] = useState("");
  const [followUps, setFollowUps] = useState([]); // [{question, result, loading, error}]
  const [customFollowUp, setCustomFollowUp] = useState("");
  const [showModal, setShowModal] = useState(false);

  // Automatically send Gemini request when modal opens
  React.useEffect(() => {
    if (showModal && !chatRequested) {
      sendLocationsToChat();
    }
    // eslint-disable-next-line
  }, [showModal]);

  // Function to send locations data to Gemini
  const sendLocationsToChat = async () => {
    setChatRequested(true);
    setChatError("");
    setFollowUps([]); // Clear previous follow-ups
    const locationsMessage = `${JSON.stringify(locations, null, 2)} This data is from an app where users can upload leftover food for people on the CMU campus to come and grab. based on this information about which food is available where on campus, give me a short blurb summary. you don't need to mention any locations without food and don't have any introduction to the blurb, just get straight into the description of which food is where. Make the info flow smoothly limit the blurb to 2-3 sentences. don't add anything that references the user like "based on the data you provided", just give the information in the most objective but smooth way possible. if multiple places offer the same stuff, you can merge the two places into one scentence to make it more concise. Also use some emojis. the response in bullet points for each food option`;
    try {
      const result = await handleSendRequest(locationsMessage);
      if (!result) {
        setChatError("An error occurred while getting a response from Gemini.");
        setChatResult("");
      } else {
        setChatResult(result);
      }
    } catch (err) {
      setChatError("An error occurred while getting a response from Gemini.");
      setChatResult("");
    }
  };

  // Helper to send a follow-up request
  const sendFollowUp = async (question) => {
    setFollowUps(followUps => [{ question, result: "", loading: true, error: "" }, ...followUps]);
    try {
      const result = await handleSendRequest(question);
      setFollowUps(followUps => [{ ...followUps[0], result, loading: false }, ...followUps.slice(1)]);
    } catch (err) {
      setFollowUps(followUps => [{ ...followUps[0], error: "Error getting Gemini response.", loading: false }, ...followUps.slice(1)]);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        style={{
          background: '#6366f1',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          padding: '8px 18px',
          fontSize: 15,
          fontWeight: 600,
          cursor: 'pointer',
          margin: '24px 0',
          marginLeft: 8
        }}
      >
        Ask Gemini about food options!
      </button>
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(44,62,80,0.18)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            background: 'white',
            borderRadius: 16,
            boxShadow: '0 4px 24px rgba(99,102,241,0.18)',
            padding: '32px 36px',
            maxWidth: 520,
            width: '90%',
            textAlign: 'left',
            border: '1px solid #e0e7ff',
            fontSize: 18,
            color: '#2d3748',
            fontFamily: 'Inter, Arial, sans-serif',
            marginBottom: 24,
            position: 'relative',
            maxHeight: '70vh',
            overflowY: 'auto'
          }}>
            <button onClick={() => setShowModal(false)} style={{
              position: 'absolute',
              top: 18,
              right: 18,
              background: '#e0e7ff',
              color: '#6366f1',
              border: 'none',
              borderRadius: 8,
              padding: '6px 14px',
              fontWeight: 700,
              fontSize: 16,
              cursor: 'pointer'
            }}>Close</button>
            {chatRequested && (
              <div style={{ width: '100%', textAlign: 'center', marginTop: 12 }}>
                {chatError ? (
                  <p style={{ color: '#e53e3e' }}>{chatError}</p>
                ) : (
                  <>
                    <strong style={{ color: '#6366f1', fontSize: 20 }}>Gemini says:</strong>
                    <div style={{ marginTop: 12, textAlign: 'left' }}>
                      {isLoadingMessage ? (
                        <p style={{ color: '#6366f1', fontStyle: 'italic' }}>Gemini is thinking...</p>
                      ) : (
                        <ReactMarkdown>{chatResult}</ReactMarkdown>
                      )}
                    </div>
                    {/* Follow-up buttons */}
                    <div style={{ display: 'flex', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                      <button onClick={() => sendFollowUp('Based on the above, what are the vegan options available?')} style={{ background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, cursor: 'pointer' }}>Vegan Options?</button>
                      <button onClick={() => sendFollowUp('Based on the above, what are the vegetarian options available?')} style={{ background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, cursor: 'pointer' }}>Vegetarian Options?</button>
                      <button onClick={() => sendFollowUp('Based on the above, what are the gluten-free options available?')} style={{ background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, cursor: 'pointer' }}>Gluten-Free Options?</button>
                    </div>
                    {/* Custom follow-up input */}
                    <form style={{ marginTop: 18, display: 'flex', gap: 8, flexWrap: 'wrap' }} onSubmit={e => { e.preventDefault(); if (customFollowUp.trim()) { sendFollowUp(customFollowUp); setCustomFollowUp(""); } }}>
                      <input
                        type="text"
                        value={customFollowUp}
                        onChange={e => setCustomFollowUp(e.target.value)}
                        placeholder="Ask a custom follow-up..."
                        style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid #e0e7ff', fontSize: 16 }}
                      />
                      <button type="submit" style={{ background: '#6366f1', color: 'white', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, cursor: 'pointer' }}>Ask</button>
                    </form>
                    {/* Display follow-up results modularly */}
                    <div style={{ marginTop: 18 }}>
                      {followUps.map((f, i) => (
                        <div key={i} style={{
                          background: '#f8fafc',
                          borderRadius: 10,
                          boxShadow: '0 1px 6px rgba(99,102,241,0.07)',
                          padding: '16px 18px',
                          marginBottom: 12,
                          border: '1px solid #e0e7ff',
                          fontSize: 16,
                          color: '#2d3748',
                          fontFamily: 'Inter, Arial, sans-serif',
                          textAlign: 'left'
                        }}>
                          <div style={{ fontWeight: 600, color: '#6366f1', marginBottom: 6 }}>{f.question}</div>
                          {f.loading ? (
                            <p>Loading...</p>
                          ) : f.error ? (
                            <p style={{ color: '#e53e3e' }}>{f.error}</p>
                          ) : (
                            <ReactMarkdown>{f.result}</ReactMarkdown>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
