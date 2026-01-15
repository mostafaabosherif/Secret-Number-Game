import React, { useState } from 'react';
import { validateInput } from '../logic/gameEngine';

export default function SecretEntry({ playerName, difficulty, onConfirm }) {
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const { isValid, error: validationError } = validateInput(secret, difficulty);
    
    if (!isValid) {
      setError(validationError);
      return;
    }

    onConfirm(secret);
    setSecret('');
    setError('');
  };

  return (
    <div className="secret-entry-container fade-in">
      <h2>{playerName}, enter your Secret Number</h2>
      <p className="subtitle">Length: {difficulty} digits. Keep it hidden!</p>
      
      <form onSubmit={handleSubmit}>
        <div className="password-wrapper">
          <input
            type={isVisible ? "text" : "password"}
            value={secret}
            onChange={(e) => {
                // Allow only digits
                if (/^\d*$/.test(e.target.value)) {
                    setSecret(e.target.value);
                    setError('');
                }
            }}
            maxLength={difficulty}
            placeholder={"?".repeat(difficulty)}
            autoFocus
          />
          <button 
            type="button" 
            className="btn-icon"
            onClick={() => setIsVisible(!isVisible)}
          >
            {isVisible ? '🙈' : '👁️'}
          </button>
        </div>
        
        {error && <div className="error-msg">{error}</div>}

        <button type="submit" className="btn-primary">Confirm Secret</button>
      </form>
    </div>
  );
}
