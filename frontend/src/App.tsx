import { useRef, useEffect, useState } from "react";
import spinService from "./services/spin";
import connectionService from "./services/connection";
import { initSlotMachine } from "./pixi/app";
import { spinReels } from "./pixi/app";
import "./App.css";

function App() {
  const pixiContainer = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initialize = async () => {
      try {
        await Promise.all([
          connectionService.checkConnection(),
          pixiContainer.current
            ? initSlotMachine(pixiContainer.current)
            : Promise.reject(new Error("Pixi container not found")),
        ]);

        setIsLoading(false);
      } catch (err) {
        console.error("Initialization failed: ", err);
        setError("Could not connect to the game server.");
      }
    };

    initialize();
  }, []);

  const handleClick = async () => {
    try {
      const res = await spinService.spin();
      spinReels(res.outcome);
    } catch (err) {
      console.error("Spin failed:", err);
      setError("Spin failed. Please try again.");
    }
  };

  const handleRetry = async () => {
    setError(null);
    setIsLoading(true);

    try {
      await Promise.all([
        connectionService.checkConnection(),
        pixiContainer.current
          ? initSlotMachine(pixiContainer.current)
          : Promise.reject(new Error("Pixi container not found")),
      ]);

      setIsLoading(false);
    } catch (err) {
      console.error("Initialization failed:", err);
      setError("Could not connect to the game server.");
    }
  };

  return (
    <div className="screen">
      <div
        className="pixi-container"
        ref={pixiContainer}
        style={{ visibility: isLoading || error ? "hidden" : "visible" }}
      />

      {isLoading || error ? (
        <div className="loading-screen">
          {error ? (
            <>
              <p>{error}</p>
              <button onClick={handleRetry}>Retry</button>
            </>
          ) : (
            <>
              <p>Loading...</p>
              <p>Connecting to game server</p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="button-row">
            <button className="spin-button" onClick={handleClick}>
              Spin
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
