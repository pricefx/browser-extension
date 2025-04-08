#!/bin/bash
set -e  # Exit immediately if a command exits with a non-zero status

pushd ../
nix develop \
    --extra-experimental-features nix-command \
    --extra-experimental-features flakes \
    --command bash -c "

    set -e  # Ensure errors within this subshell also cause an exit
    echo \"---------- Current Directory Contents ----------\"
    ls -l

    echo \"---------- Build Directory Contents ----------\"
    ls -l build

    echo \"---------- Install Publish Dependencies ----------\"
    pnpm i @plasmohq/chrome-webstore-api

    echo \"---------- Submit Chrome ----------\"
    env CHROME_APP_ID=$CHROME_APP_ID \
        CHROME_CLIENT_ID=$CHROME_CLIENT_ID \
        CHROME_CLIENT_SECRET=$CHROME_CLIENT_SECRET \
        CHROME_REFRESH_TOKEN=$CHROME_REFRESH_TOKEN \
        node scripts/submit-chrome.mjs
    
" || { echo "Error in Chrome publish process"; exit 1; }
popd