# 🔢 Secret Number Game (Multiplayer)

**Secret Number Game** is a real-time multiplayer implementation of the classic logic game "Bulls and Cows" (similar to Mastermind).

Test your deductive reasoning skills against friends! Players secretly choose a 4-7 digit number, then take turns guessing each other's secrets.

## 🚀 Features
- **Real-Time Multiplayer**: Play with friends instantly using a unique Room Code.
- **Lobby System**: Create or join rooms easily.
- **Live Feedback**: See "Bulls" (Correct digit, correct place) and "Cows" (Correct digit, wrong place) instantly.
- **Premium UI**: Sleek, dark-mode design with smooth animations.
- **Flexible Difficulty**: Choose between 4 to 7 digits for your secret code.

## 🎮 How to Play
1.  **Create a Room**: One player creates a room and shares the **Room Code**.
2.  **Join**: Other players enter the code to join the lobby.
3.  **Set Secret**: When the game starts, every player enters their own secret number.
4.  **Guess**: Players take turns guessing an opponent's number.
    - 🐂 **Bulls**: Number of correct digits in the **exact** position.
    - 🐄 **Cows**: Number of correct digits in the **wrong** position.
5.  **Win**: The first player to guess an opponent's number exactly wins!

## 🛠️ Tech Stack
- **Frontend**: React (Vite)
- **Backend**: Node.js + Express
- **Real-time**: Socket.io
- **Styling**: Vanilla CSS (Variables, Flexbox/Grid)

## 📦 Installation
1.  Clone the repo:
    ```bash
    git clone https://github.com/mostafaabosherif/secret-number-game.git
    cd secret-number-game
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the game (Server + Client):
    ```bash
    npm start
    ```
4.  Open `http://localhost:3000` (or the port shown in terminal) in your browser.

## ☁️ Deployment
Ready to deploy? Check out [DEPLOYMENT.md](./DEPLOYMENT.md) for instructions on hosting directly to **Render.com**.
