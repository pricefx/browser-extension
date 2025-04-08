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
    pnpm i @plasmohq/mozilla-addons-api

    echo \"---------- Submit Firefox ----------\"
    env API_KEY=$FIREFOX_WEB_EXT_API_KEY \
        API_SECRET=$FIREFOX_WEB_EXT_API_SECRET \
        node scripts/submit-firefox.mjs
    
" || { echo "Error in Firefox publish process"; exit 1; }
popd