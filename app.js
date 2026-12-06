const choices = ["pizza", "soda", "icecream"];

const foodEmojis = {
    pizza: "🍕",
    soda: "🥤",
    icecream: "🍦"
};

const foodNames = {
    pizza: "Pizza",
    soda: "Soda",
    icecream: "Ice Cream"
};

let wins = 0;
let losses = 0;
let draws = 0;

const winsDisplay = document.getElementById("wins");
const lossesDisplay = document.getElementById("losses");
const drawsDisplay = document.getElementById("draws");

const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const battleDisplay = document.getElementById("battle-display");
const playAgainButton = document.getElementById("play-again");

const authSection = document.getElementById("auth-section");
const gameSection = document.getElementById("game-section");
const signupForm = document.getElementById("signup-form");
const authMessage = document.getElementById("auth-message");
const guestButton = document.getElementById("guest-button");
const logoutButton = document.getElementById("logout-button");
const playerMessage = document.getElementById("player-message");
const gameHistory = document.getElementById("game-history");

let history = JSON.parse(sessionStorage.getItem("gameHistory") || "[]");

function startGame(player) {
    sessionStorage.setItem("player", JSON.stringify(player));
    authSection.hidden = true;
    gameSection.hidden = false;

    playerMessage.textContent = player.guest
        ? "Playing as Guest"
        : "Welcome, " + player.name + " (" + player.email + ")";

    showHistory();
}

function showHistory() {
    gameHistory.innerHTML = "";

    if (history.length === 0) {
        gameHistory.innerHTML = "<li>No games played yet.</li>";
        return;
    }

    history.forEach(function(match) {
        const item = document.createElement("li");
        item.textContent =
            match.playerChoice + " vs " + match.computerChoice +
            " — " + match.result;
        gameHistory.appendChild(item);
    });
}

signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();

    if (!name || !email) {
        authMessage.textContent = "Please enter your username and email.";
        return;
    }

    history = [];
    wins = 0;
    losses = 0;
    draws = 0;

    sessionStorage.setItem("gameHistory", JSON.stringify(history));

    startGame({
        name: name,
        email: email,
        guest: false
    });
});

guestButton.addEventListener("click", function() {
    history = [];
    wins = 0;
    losses = 0;
    draws = 0;

    sessionStorage.setItem("gameHistory", JSON.stringify(history));

    startGame({
        name: "Guest",
        email: "",
        guest: true
    });
});

function playRound(playerChoice) {
    const computerChoice =
        choices[Math.floor(Math.random() * choices.length)];

    let result;

    if (playerChoice === computerChoice) {
        result = "Draw";
        draws++;
        resultTitle.textContent = "It's a Draw! 🤝";
        resultMessage.textContent =
            "You both chose " + foodNames[playerChoice] + "!";
    } else if (
        (playerChoice === "pizza" && computerChoice === "soda") ||
        (playerChoice === "soda" && computerChoice === "icecream") ||
        (playerChoice === "icecream" && computerChoice === "pizza")
    ) {
        result = "Win";
        wins++;
        resultTitle.textContent = "You Win! 🎉";
        resultMessage.textContent =
            foodNames[playerChoice] + " beats " +
            foodNames[computerChoice] + "!";
    } else {
        result = "Loss";
        losses++;
        resultTitle.textContent = "You Lost! 😢";
        resultMessage.textContent =
            foodNames[computerChoice] + " beats " +
            foodNames[playerChoice] + "!";
    }

    winsDisplay.textContent = wins;
    lossesDisplay.textContent = losses;
    drawsDisplay.textContent = draws;

    battleDisplay.textContent =
        foodEmojis[playerChoice] + " VS " +
        foodEmojis[computerChoice];

    history.unshift({
        playerChoice: foodNames[playerChoice],
        computerChoice: foodNames[computerChoice],
        result: result
    });

    sessionStorage.setItem("gameHistory", JSON.stringify(history));
    showHistory();

    playAgainButton.hidden = false;
}

document.querySelectorAll(".choice-button").forEach(function(button) {
    button.addEventListener("click", function() {
        playRound(button.dataset.choice);
    });
});

playAgainButton.addEventListener("click", function() {
    resultTitle.textContent = "Choose Your Fighter!";
    resultMessage.textContent =
        "Pick one of the three foods to start another round!";
    battleDisplay.textContent = "";
    playAgainButton.hidden = true;
});

logoutButton.addEventListener("click", function() {
    sessionStorage.clear();

    history = [];
    wins = 0;
    losses = 0;
    draws = 0;

    winsDisplay.textContent = "0";
    lossesDisplay.textContent = "0";
    drawsDisplay.textContent = "0";

    authSection.hidden = false;
    gameSection.hidden = true;
    signupForm.reset();

    resultTitle.textContent = "Ready to Battle?";
    resultMessage.textContent = "Pick your fighter above to start playing!";
    battleDisplay.textContent = "";
    playAgainButton.hidden = true;
});

const savedPlayer = sessionStorage.getItem("player");

if (savedPlayer) {
    startGame(JSON.parse(savedPlayer));
} else {
    authSection.hidden = false;
    gameSection.hidden = true;
}

// RESET SCOREBOARD

document.getElementById("reset-score").addEventListener("click", function() {
    wins = 0;
    losses = 0;
    draws = 0;

    winsDisplay.textContent = "0";
    lossesDisplay.textContent = "0";
    drawsDisplay.textContent = "0";

    resultTitle.textContent = "Scores Reset!";
    resultMessage.textContent = "Your scoreboard is back to zero.";
    battleDisplay.textContent = "";
    playAgainButton.hidden = true;
});
