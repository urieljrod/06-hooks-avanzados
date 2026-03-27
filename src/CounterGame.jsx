import { useReducer, useRef, useEffect, useCallback, useState } from "react";

const initialState = {
  count: 0,
  history: []
};

function reducer(state, action) {
  switch (action.type) {
    case "increment":
      return {
        count: state.count + action.value,
        history: [
          ...state.history,
          `+${action.value} (Nuevo valor: ${state.count + action.value})`
        ]
      };

    case "decrement":
      return {
        count: state.count - 1,
        history: [
          ...state.history,
          `-1 (Nuevo valor: ${state.count - 1})`
        ]
      };

    case "reset":
      return initialState;

    case "undo":
      if (state.history.length === 0) return state;

      const lastAction = state.history[state.history.length - 1];
      let newCount = state.count;

      if (lastAction.includes("+")) {
        const value = parseInt(lastAction.match(/\+(\d+)/)[1]);
        newCount -= value;
      } else {
        newCount += 1;
      }

      return {
        count: newCount,
        history: state.history.slice(0, -1)
      };

    case "load":
      return action.payload;

    default:
      return state;
  }
}

export const CounterGame = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const incrementBtnRef = useRef(null);
  const [inputValue, setInputValue] = useState(1);


  useEffect(() => {
    incrementBtnRef.current.focus();
  }, []);


  useEffect(() => {
    localStorage.setItem("counterState", JSON.stringify(state));
  }, [state]);


  useEffect(() => {
    const saved = localStorage.getItem("counterState");
    if (saved) {
      dispatch({ type: "load", payload: JSON.parse(saved) });
    }
  }, []);

  // useCallback
  const handleIncrement = useCallback(() => {
    dispatch({ type: "increment", value: Number(inputValue) });
  }, [inputValue]);

  const handleDecrement = useCallback(() => {
    dispatch({ type: "decrement" });
  }, []);

  const handleUndo = useCallback(() => {
    dispatch({ type: "undo" });
  }, []);

  return (
    <div>
      <h2>Contador: {state.count}</h2>

      <input
        type="number"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />

      <br /><br />

      <button ref={incrementBtnRef} onClick={handleIncrement}>+</button>
      <button onClick={handleDecrement}>-</button>
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
      <button onClick={handleUndo}>Deshacer</button>

      <h3>Historial:</h3>
      <ul>
        {state.history.map((entry, index) => (
          <li key={index}>{entry}</li>
        ))}
      </ul>
    </div>
  );
};