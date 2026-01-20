import { useEffect, useState } from "react";
import { Scene } from "../types";

interface UseTypewriterProps {
  pendingScene: Scene | null;
  onComplete: (scene: Scene) => void;
}

export const useTypewriter = ({
  pendingScene,
  onComplete,
}: UseTypewriterProps) => {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (pendingScene) {
      setIsTyping(true);
      setDisplayedText("");
      const fullText = pendingScene.description.trim();
      let charIndex = 0;

      const interval = setInterval(() => {
        charIndex++;
        setDisplayedText(fullText.substring(0, charIndex));

        if (charIndex >= fullText.length) {
          clearInterval(interval);
          setIsTyping(false);
          onComplete(pendingScene);
        }
      }, 10);

      return () => clearInterval(interval);
    }
  }, [pendingScene, onComplete]);

  return { displayedText, isTyping, setDisplayedText };
};
