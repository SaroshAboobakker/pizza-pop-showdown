# Pizza Pop Showdown

Pizza Pop Showdown is a rock-paper-scissors-style game inspired by Pizza, Soda, and Ice Cream.

## Play the Game

Visit the published game:

https://saroshaboobakker.github.io/pizza-pop-showdown/

## How to Play

Choose one of three options:

- Pizza beats Soda.
- Soda beats Ice Cream.
- Ice Cream beats Pizza.

The computer randomly chooses an option. The game then shows whether you win, lose, or draw.

## Features

- Email and password account registration
- Account sign-in and sign-out
- Guest mode
- Random computer choices
- Win, loss, and draw scoreboard
- Game history saved to Supabase for signed-in users
- Game history restored when users sign back in
- Separate game histories for different accounts
- Responsive game interface

## Testing Completed

The following features were manually tested in the browser:

- Creating a new account
- Signing in with an existing account
- Playing multiple game rounds
- Saving game results to the database
- Restoring game history after signing out and signing back in
- Confirming a second account cannot see the first account's game history
- Playing as a guest without saving results to an account

JavaScript syntax and Git whitespace checks also completed successfully using `node --check app.js` and `git diff --check`.

## Current Limitations

- Account registration may require email confirmation before signing in.
- Guest game history is not saved to an account.
- Users need an internet connection to use account authentication and cloud game history.
- Password reset and account deletion features are not currently implemented.

## Technologies Used

- HTML
- CSS
- JavaScript
- Supabase Authentication
- Supabase PostgreSQL Database
- Supabase Row Level Security (RLS)
- GitHub Pages
- Git and GitHub

## Career Research Website

https://saroshaboobakker.github.io/career-research-site/
