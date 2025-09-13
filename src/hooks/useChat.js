import { useState, useEffect }  from 'react';
import config from '../config.json';

const API_KEY = config.GEMINI_API_KEY;

export function useChat() {
  const [messages, setMessages] = useState([
    {
      message: "Hello, I'm Gemini! Ask me anything!",
      sentTime: "just now",
      sender: "Gemini",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingMessage, setIsLoadingMessage] = useState(false);

  const handleSendRequest = async (message) => {
    const newMessage = {
      message,
      direction: 'outgoing',
      sender: "user",
    };

    setMessages((prevMessages) => [...prevMessages, newMessage]);
    setIsTyping(true);
    setIsLoadingMessage(true);

    try {
      const response = await processMessageToGemini([...messages, newMessage]);
      const content = response;
      if (content) {
        const geminiResponse = {
          message: content,
          sender: "Gemini",
        };
        setMessages((prevMessages) => [...prevMessages, geminiResponse]);
        return content;
      }
    } catch (error) {
      console.error("Error processing message:", error);
    } finally {
      setIsTyping(false);
      setIsLoadingMessage(false);
    }
  };

  async function processMessageToGemini(chatMessages) {
    // Gemini expects a single prompt string, so concatenate all messages
    const prompt = chatMessages.map(m => `${m.sender}: ${m.message}`).join("\n");

    const apiRequestBody = {
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ]
    };

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": API_KEY,
        },
        body: JSON.stringify(apiRequestBody),
      }
    );

    const data = await response.json();
    // Gemini's response structure
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  return { handleSendRequest, isLoadingMessage }
}