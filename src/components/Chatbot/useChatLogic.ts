import { useState } from "react";
import { CHAT_API_URL, generateMessageId, INITIAL_MESSAGE } from "./chatConfig";
import type { ChatMessage, CharacterType } from "./chatConfig";

export const useChatLogic = () => {
  // Commence avec le message d'accueil initial
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    // Ajouter le message de l'utilisateur
    const userMessage: ChatMessage = {
      id: generateMessageId(),
      role: "user",
      text: userText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      if (!response.ok) {
        throw new Error("Échec de la requête");
      }

      const data = await response.json();

      // Obtenir le personnage depuis la réponse JSON - "panther" ou "inspector"
      const character: CharacterType =
        data.character === "inspector" ? "inspector" : "panther";

      const assistantMessage: ChatMessage = {
        id: generateMessageId(),
        role: "assistant",
        text: data.text,
        character: character,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error);

      const errorMessage: ChatMessage = {
        id: generateMessageId(),
        role: "assistant",
        text: "Oups ! Une erreur s'est produite. Veuillez réessayer.",
        character: "panther",
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    // Réinitialiser avec le message d'accueil
    setMessages([INITIAL_MESSAGE]);
  };

  return {
    messages,
    loading,
    sendMessage,
    clearMessages,
  };
};
