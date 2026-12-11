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

const supabaseClient = window.supabase.createClient(
    "https://qjxjjslnciclssrhkaci.supabase.co",
    "sb_publishable_wJ32yWQr0nDEnJQRmhHXoQ_4o6xzwFV"
);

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
const signinForm = document.getElementById("signin-form");
const authMessage = document.getElementById("auth-message");
const guestButton = document.getElementById("guest-button");
const logoutButton = document.getElementById("logout-button");
const playerMessage = document.getElementById("player-message");
const gameHistory = document.getElementById("game-history");
const showSigninButton = document.getElementById("show-signin");
const showSignupButton = document.getElementById("show-signup");

let history = [];
let currentUser = null;
let isGuest = false;

function updateScoreboard() {
    const wins = history.filter(match => match.result === "win").length;
    const losses = history.filter(match => match.result === "loss").length;
    const draws = history.filter(match => match.result === "draw").length;

    winsDisplay.textContent = wins;
    lossesDisplay.textContent = losses;
    drawsDisplay.textContent = draws;
}

function showHistory() {
    gameHistory.innerHTML = "";

    if (history.length === 0) {
        gameHistory.innerHTML = "<li>No games played yet.</li>";
        return;
    }

    history.forEach(function(match) {
        const item = document.createElement("li");
        const playerChoice = foodNames[match.player_choice];
        const computerChoice = foodNames[match.computer_choice];
        const result = match.result.charAt(0).toUpperCase() +
            match.result.slice(1);

        item.textContent =
            playerChoice + " vs " + computerChoice + " — " + result;

        gameHistory.appendChild(item);
    });
}

function startGame(playerName) {
    authSection.hidden = true;
    gameSection.hidden = false;

    playerMessage.textContent = isGuest
        ? "Playing as Guest"
        : "Signed in as " + playerName;

    updateScoreboard();
    showHistory();
}

async function loadAccountHistory(user) {
    const { data, error } = await supabaseClient
        .from("game_history")
        .select("player_choice, computer_choice, result, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    history = data;
    updateScoreboard();
    showHistory();
}

function resetGameScreen() {
    history = [];
    currentUser = null;
    isGuest = false;

    updateScoreboard();
    showHistory();

    authSection.hidden = false;
    gameSection.hidden = true;

    signupForm.reset();
    signinForm.reset();

    resultTitle.textContent = "Ready to Battle?";
    resultMessage.textContent =
        "Pick your fighter above to start playing!";
    battleDisplay.textContent = "";
    playAgainButton.hidden = true;
}

showSigninButton.addEventListener("click", function() {
    signupForm.hidden = true;
    signinForm.hidden = false;
    showSigninButton.hidden = true;
    showSignupButton.hidden = false;
    authMessage.textContent = "";
});

showSignupButton.addEventListener("click", function() {
    signinForm.hidden = true;
    signupForm.hidden = false;
    showSignupButton.hidden = true;
    showSigninButton.hidden = false;
    authMessage.textContent = "";
});

signupForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;

    authMessage.textContent = "Creating your account...";

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                name: name
            }
        }
    });

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    if (!data.session) {
        authMessage.textContent =
            "Account created! Check your email to confirm your account, then sign in.";
        return;
    }

    currentUser = data.user;
    isGuest = false;

    try {
        await loadAccountHistory(currentUser);
        startGame(name);
    } catch (historyError) {
        authMessage.textContent =
            "Your account was created, but history could not load: " +
            historyError.message;
    }
});

signinForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("signin-email").value.trim();
    const password = document.getElementById("signin-password").value;

    authMessage.textContent = "Signing in...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    currentUser = data.user;
    isGuest = false;

    try {
        await loadAccountHistory(currentUser);
        const name = currentUser.user_metadata.name || currentUser.email;
        startGame(name);
        authMessage.textContent = "";
    } catch (historyError) {
        authMessage.textContent =
            "Signed in, but history could not load: " + historyError.message;
    }
});

guestButton.addEventListener("click", function() {
    history = [];
    currentUser = null;
    isGuest = true;

    resultTitle.textContent = "Ready to Battle?";
    resultMessage.textContent =
        "Pick your fighter above to start playing!";
    battleDisplay.textContent = "";
    playAgainButton.hidden = true;

    startGame("Guest");
});

async function playRound(playerChoice) {
    const computerChoice =
        choices[Math.floor(Math.random() * choices.length)];

    let result;

    if (playerChoice === computerChoice) {
        result = "draw";
        resultTitle.textContent = "It's a Draw! 🤝";
        resultMessage.textContent =
            "You both chose " + foodNames[playerChoice] + "!";
    } else if (
        (playerChoice === "pizza" && computerChoice === "soda") ||
        (playerChoice === "soda" && computerChoice === "icecream") ||
        (playerChoice === "icecream" && computerChoice === "pizza")
    ) {
        result = "win";
        resultTitle.textContent = "You Win! 🎉";
        resultMessage.textContent =
            foodNames[playerChoice] + " beats " +
            foodNames[computerChoice] + "!";
    } else {
        result = "loss";
        resultTitle.textContent = "You Lost! 😢";
        resultMessage.textContent =
            foodNames[computerChoice] + " beats " +
            foodNames[playerChoice] + "!";
    }

    battleDisplay.textContent =
        foodEmojis[playerChoice] + " VS " +
        foodEmojis[computerChoice];

    const newMatch = {
        player_choice: playerChoice,
        computer_choice: computerChoice,
        result: result
    };

    if (currentUser) {
        const { error } = await supabaseClient
            .from("game_history")
            .insert({
                user_id: currentUser.id,
                player_choice: playerChoice,
                computer_choice: computerChoice,
                result: result
            });

        if (error) {
            resultMessage.textContent +=
                " Your result could not be saved: " + error.message;
            return;
        }
    }

    history.unshift(newMatch);
    updateScoreboard();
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

logoutButton.addEventListener("click", async function() {
    if (currentUser) {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            authMessage.textContent = error.message;
            return;
        }
    }

    resetGameScreen();
    authMessage.textContent = "";
});

async function checkExistingSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    if (data.session) {
        currentUser = data.session.user;
        isGuest = false;

        try {
            await loadAccountHistory(currentUser);
            const name =
                currentUser.user_metadata.name || currentUser.email;
            startGame(name);
        } catch (historyError) {
            authMessage.textContent =
                "Your session was found, but history could not load: " +
                historyError.message;
        }
    } else {
        authSection.hidden = false;
        gameSection.hidden = true;
    }
}

checkExistingSession();
